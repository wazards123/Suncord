/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./welcome.css";

import { getIsSunnycordHidden, onHiddenChange } from "@api/SunnycordVisibility";
import { SUN_PALETTE, SUN_ROWS } from "@components/settings/SpecialCard";

export function chime(ctx: BaseAudioContext, volume: number) {
    if (volume <= 0) return;
    const bus = ctx.createGain();
    bus.gain.value = 0.32 * (Math.min(volume, 100) / 100) ** 2;
    bus.connect(ctx.destination);
    const start = ctx.currentTime + 0.02;
    for (const [offset, hz, level] of [[0, 392, 0.75], [0.14, 587.33, 0.58], [0.33, 783.99, 0.52], [0.38, 987.77, 0.22]]) {
        const t = start + offset;
        const tone = ctx.createOscillator();
        const env = ctx.createGain();
        tone.frequency.value = hz;
        env.gain.setValueAtTime(0, t);
        env.gain.linearRampToValueAtTime(level, t + 0.018);
        env.gain.exponentialRampToValueAtTime(0.0001, t + 1.12);
        tone.connect(env).connect(bus);
        tone.start(t);
        tone.stop(t + 1.14);
    }
}

export function showGreeting(volume: number, firstRun: boolean) {
    const root = document.createElement("div");
    root.className = "sc-arrival";
    root.setAttribute("role", "status");
    const panel = document.createElement("div");
    const sky = document.createElement("div");
    sky.className = "sc-arrival-sky";
    sky.setAttribute("aria-hidden", "true");
    const sun = document.createElement("canvas");
    sun.width = SUN_ROWS[0].length;
    sun.height = SUN_ROWS.length;
    const pen = sun.getContext("2d");
    if (pen) SUN_ROWS.forEach((row, y) => [...row].forEach((pixel, x) => {
        if (pixel === ".") return;
        pen.fillStyle = SUN_PALETTE[pixel as keyof typeof SUN_PALETTE];
        pen.fillRect(x, y, 1, 1);
    }));
    sky.append(sun);
    for (const [x, y, size] of [[8, 58, 12], [23, 21, 7], [74, 13, 14], [90, 50, 8], [68, 87, 6], [28, 79, 10]]) {
        const star = document.createElement("i");
        Object.assign(star.style, { left: `${x}%`, top: `${y}%`, width: `${size}px`, animationDelay: `${x * 4}ms` });
        sky.append(star);
    }
    const title = document.createElement("div");
    const guest = document.createElement("b");
    guest.textContent = "Guest";
    title.append("Welcome ", guest);
    const credit = document.createElement("div");
    credit.textContent = "Made by Suxt";
    panel.append(sky, title, credit);
    root.append(panel);
    document.body.append(root);

    const events = new AbortController();
    const { signal } = events;
    let audio: AudioContext | undefined;
    let played = false;
    function play() {
        if (played || !audio || audio.state !== "running" || signal.aborted) return;
        played = true;
        chime(audio, volume);
    }
    if (volume > 0) {
        try {
            audio = new AudioContext();
            audio.addEventListener("statechange", play, { signal });
            play();
            if (!played) {
                void audio.resume().catch(() => {});
                window.addEventListener("pointerdown", () => void audio?.resume().catch(() => {}), { once: true, signal });
            }
        } catch { /* The greeting works without audio hardware. */ }
    }
    const unsubscribe = onHiddenChange(() => { if (getIsSunnycordHidden()) close(); });
    const timer = setTimeout(close, firstRun ? 1850 : 2800);
    if (firstRun) root.classList.add("sc-arrival-short");
    function close() {
        if (signal.aborted) return;
        events.abort();
        clearTimeout(timer);
        unsubscribe();
        root.remove();
        void audio?.close().catch(() => {});
    }
    window.addEventListener("keydown", e => { if (e.key === "Escape") close(); }, { signal });
    document.addEventListener("visibilitychange", () => { if (document.hidden) close(); }, { signal });
    return close;
}
