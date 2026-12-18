/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { loadFFmpeg } from "./apngToGif";

// Discord's servers refuse attachments over the account's limit, so a big video or picture is re-encoded on this PC
// until it fits, and then goes as a normal attachment

const VIDEO = /\.(mp4|m4v|mov|mkv|webm|avi|wmv|flv|mpe?g|3gp|ts)$/i;
const IMAGE = /\.(png|jpe?g|webp|bmp|avif)$/i;
// The whole file sits in the WebAssembly heap while ffmpeg works on it
const MAX_VIDEO_INPUT = 700 * 1024 * 1024;
// Below this the picture is a smear; a link shows it better
const MIN_VIDEO_KBPS = 90;
// Room for the MP4 container and bitrate the encoder overshoots by
const HEADROOM = .9;

export const canShrink = (file: File) => VIDEO.test(file.name) || IMAGE.test(file.name);

type Progress = (percent: number, status: string) => void;

/** A smaller copy of the file that fits in `limit` bytes, or null when it can't be made to fit */
export function shrinkToFit(file: File, limit: number, onProgress: Progress): Promise<File | null> {
    return VIDEO.test(file.name) ? shrinkVideo(file, limit, onProgress) : shrinkImage(file, limit);
}

const baseName = (name: string) => name.replace(/\.[^.]+$/, "");

async function shrinkImage(file: File, limit: number) {
    const bitmap = await createImageBitmap(file);
    try {
        let scale = Math.min(1, 4096 / Math.max(bitmap.width, bitmap.height)), quality = .9;
        for (let attempt = 0; attempt < 10; attempt++) {
            const canvas = new OffscreenCanvas(Math.max(1, Math.round(bitmap.width * scale)), Math.max(1, Math.round(bitmap.height * scale)));
            canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            // WebP keeps transparency and is much smaller than PNG; Discord shows it inline
            const blob = await canvas.convertToBlob({ type: "image/webp", quality });
            if (blob.size <= limit * HEADROOM) return new File([blob], `${baseName(file.name)}.webp`, { type: "image/webp" });
            if (quality > .6) quality -= .15;
            else { scale *= .75; quality = .85; }
        }
        return null;
    } finally {
        bitmap.close();
    }
}

/** The video's length in seconds when the browser can read the file, NaN otherwise */
async function durationOf(file: File) {
    const video = document.createElement("video");
    const url = URL.createObjectURL(file);
    try {
        video.preload = "metadata";
        video.src = url;
        const seconds = await new Promise<number>(resolve => {
            video.onloadedmetadata = () => resolve(video.duration);
            video.onerror = () => resolve(NaN);
            setTimeout(() => resolve(NaN), 5000);
        });
        return seconds;
    } finally {
        video.removeAttribute("src");
        URL.revokeObjectURL(url);
    }
}

function durationFromLog(log: string) {
    const match = /Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/.exec(log);
    return match ? +match[1] * 3600 + +match[2] * 60 + +match[3] : NaN;
}

/** Picks the bitrates and the height for a size budget. Null when the video would come out unwatchable */
export function planVideo(limit: number, seconds: number) {
    const totalKbps = limit * HEADROOM * 8 / 1000 / seconds;
    const audioKbps = totalKbps > 600 ? 128 : totalKbps > 250 ? 64 : 32;
    const videoKbps = Math.floor(totalKbps - audioKbps);
    if (!(videoKbps >= MIN_VIDEO_KBPS)) return null;
    const height = videoKbps > 3000 ? 1080 : videoKbps > 1400 ? 720 : videoKbps > 600 ? 480 : videoKbps > 300 ? 360 : 240;
    return { videoKbps, audioKbps, height };
}

let jobs = 0;

async function shrinkVideo(file: File, limit: number, onProgress: Progress) {
    if (file.size > MAX_VIDEO_INPUT) return null;

    onProgress(2, "Loading the video compressor...");
    const ff = await loadFFmpeg();
    const id = jobs++, input = `shrink_in_${id}${/\.[^.]+$/.exec(file.name)?.[0] ?? ".video"}`, output = `shrink_out_${id}.mp4`;
    let log = "";
    const onLog = ({ message }: { message: string; }) => { log += `${message}\n`; };
    const onFfProgress = ({ progress }: { progress: number; }) => {
        if (progress >= 0 && progress <= 1) onProgress(5 + Math.round(progress * 90), `Compressing ${file.name} to fit Discord...`);
    };
    ff.on("log", onLog);
    ff.on("progress", onFfProgress);

    try {
        await ff.writeFile(input, new Uint8Array(await file.arrayBuffer()));
        let seconds = await durationOf(file);
        if (!(seconds > 0)) {
            // Formats the browser can't open (mkv, avi...): ffmpeg prints the length when it reads the file
            await ff.exec(["-hide_banner", "-i", input]).catch(() => undefined);
            seconds = durationFromLog(log);
        }
        let plan = seconds > 0 ? planVideo(limit, seconds) : null;

        // A second try with less bitrate if the encoder went over
        for (let attempt = 0; plan && attempt < 2; attempt++) {
            const { videoKbps, audioKbps, height } = plan;
            const code = await ff.exec([
                "-hide_banner", "-i", input,
                "-map", "0:v:0", "-map", "0:a:0?",
                "-vf", `scale=-2:'min(${height},ih)'`, "-fpsmax", "30",
                "-c:v", "libx264", "-preset", "superfast", "-pix_fmt", "yuv420p",
                "-b:v", `${videoKbps}k`, "-maxrate", `${Math.round(videoKbps * 1.2)}k`, "-bufsize", `${videoKbps * 2}k`,
                "-c:a", "aac", "-b:a", `${audioKbps}k`, "-ac", "2",
                "-movflags", "+faststart", "-y", output
            ]);
            if (code !== 0) return null;

            const data = await ff.readFile(output);
            if (typeof data === "string") return null;
            if (data.byteLength <= limit) return new File([new Uint8Array(data)], `${baseName(file.name)}.mp4`, { type: "video/mp4" });

            plan = { ...plan, videoKbps: Math.floor(videoKbps * limit * .85 / data.byteLength) };
            if (plan.videoKbps < MIN_VIDEO_KBPS) return null;
        }
        return null;
    } finally {
        ff.off("log", onLog);
        ff.off("progress", onFfProgress);
        await ff.deleteFile(input).catch(() => undefined);
        await ff.deleteFile(output).catch(() => undefined);
    }
}
