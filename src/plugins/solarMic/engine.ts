/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const frequencies = [90, 280, 1000, 3300, 9000];
export const presets = {
    Flat: [0, 0, 0, 0, 0],
    Clarity: [-5, -2, 1, 4, 2],
    Broadcast: [3, -2, 0, 3, 1],
    Warm: [3, 2, 0, -1, -3],
    Soft: [0, 0, 1, -2, -5],
    "Less rumble": [-9, -4, 0, 0, 0]
};

export function safeBands(values: number[]) {
    return frequencies.map((_, i) => Number.isFinite(values?.[i]) ? Math.max(-9, Math.min(9, values[i])) : 0);
}

export function equalize(ctx: BaseAudioContext, source: AudioNode, levels: number[]) {
    const filters = frequencies.map((hz, i) => {
        const node = ctx.createBiquadFilter();
        node.type = i === 0 ? "lowshelf" : i === frequencies.length - 1 ? "highshelf" : "peaking";
        node.frequency.value = hz;
        node.Q.value = 1;
        return node;
    });
    const output = ctx.createGain();
    let previous = source;
    for (const filter of filters) {
        previous.connect(filter);
        previous = filter;
    }
    previous.connect(output);
    function adjust(values: number[], smooth = true) {
        const bands = safeBands(values);
        const set = (p: AudioParam, value: number) => {
            if (smooth) p.setTargetAtTime(value, ctx.currentTime, 0.016);
            else p.value = value;
        };
        filters.forEach((f, i) => set(f.gain, bands[i]));
        set(output.gain, 10 ** (-Math.max(0, ...bands) / 20));
    }
    adjust(levels, false);
    return { adjust, output };
}

export const isCable = (d: MediaDeviceInfo) => d.kind === "audiooutput" && !["", "default", "communications"].includes(d.deviceId) && /cable input|virtual (audio )?cable|voicemeeter (aux )?input|blackhole/i.test(d.label);
