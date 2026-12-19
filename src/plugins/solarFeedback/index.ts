/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings, Settings } from "@api/Settings";
import { getIsSunnycordHidden } from "@api/SunnycordVisibility";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { UserStore } from "@webpack/common";

import { showGreeting } from "./welcome";

const settings = definePluginSettings({
    welcome: { type: OptionType.BOOLEAN, description: "Show Welcome Guest when Discord opens", default: true },
    welcomeVolume: { type: OptionType.SLIDER, description: "Welcome chime volume (0 turns sound off)", markers: [0, 10, 20, 35, 50, 75, 100], default: 40 },
    volume: { type: OptionType.SLIDER, description: "Click volume (0 turns sound off)", markers: [0, 10, 20, 35, 50, 75, 100], default: 25 },
    tone: { type: OptionType.SELECT, description: "Click sound", options: [
        { label: "Glass", value: 880, default: true },
        { label: "Wood", value: 360 },
        { label: "Droplet", value: 620 }
    ] },
    effect: { type: OptionType.SELECT, description: "Click animation (respects reduced motion)", options: [
        { label: "Sunrise", value: "sun", default: true },
        { label: "Orbit", value: "orbit" },
        { label: "None", value: "off" }
    ] }
});

let greeted = false;
let dismiss: (() => void) | undefined;

function greet() {
    if (greeted || IS_REPORTER || !UserStore.getCurrentUser()) return;
    if (document.hidden) {
        document.addEventListener("visibilitychange", greet, { once: true });
        return;
    }
    greeted = true;
    if (!settings.store.welcome || getIsSunnycordHidden() || document.querySelector(".ec-welcome-root")) return;
    dismiss = showGreeting(settings.store.welcomeVolume, Settings.welcomePending);
}

let audio: AudioContext | undefined;
let last = -Infinity;
const rings = new Set<HTMLElement>();

export function clickTone(ctx: BaseAudioContext, tone: number, volume: number, pitch: number) {
    if (volume <= 0) return;
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    const osc = ctx.createOscillator();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.18 * (volume / 100) ** 2, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.085);
    osc.type = tone === 360 ? "triangle" : "sine";
    osc.frequency.setValueAtTime(tone * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(tone * pitch * (tone === 620 ? 1.65 : 0.64), now + 0.055);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
}

function feedback(e: MouseEvent) {
    if (!e.isTrusted || performance.now() - last < 28) return;
    last = performance.now();
    const { volume, effect, tone } = settings.store;
    const switchSound = Settings.uiSounds && e.target instanceof Element && e.target.closest(".vc-switch-container");
    if (volume > 0 && !switchSound) {
        try {
            audio ??= new AudioContext();
            if (audio.state === "suspended") void audio.resume().catch(() => {});
            clickTone(audio, tone, Math.min(100, volume), 0.96 + Math.random() * 0.08);
        } catch { /* Visual feedback still works without an audio device. */ }
    }
    if (effect === "off" || rings.size >= 12 || document.documentElement.classList.contains("reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = !e.detail && e.target instanceof Element ? e.target.getBoundingClientRect() : null;
    const x = rect ? rect.left + rect.width / 2 : e.clientX;
    const y = rect ? rect.top + rect.height / 2 : e.clientY;
    const ring = document.createElement("span");
    ring.setAttribute("aria-hidden", "true");
    Object.assign(ring.style, {
        position: "fixed", left: `${x - 12}px`, top: `${y - 12}px`, width: "24px", height: "24px",
        borderRadius: "50%", pointerEvents: "none", zIndex: "2147483647", boxSizing: "border-box",
        border: effect === "sun" ? "2px solid #ffc55c" : "2px dashed #9ee7ff",
        boxShadow: effect === "sun" ? "0 0 9px #ff8a2ecc, inset 0 0 7px #ffbb44" : "0 0 8px #9988ff"
    });
    document.body.append(ring);
    rings.add(ring);
    const animation = ring.animate([{ transform: "scale(.25)", opacity: 0.85 }, { transform: "scale(1.7) rotate(80deg)", opacity: 0 }], { duration: 340, easing: "ease-out" });
    animation.onfinish = animation.oncancel = () => { rings.delete(ring); ring.remove(); };
}

export default definePlugin({
    name: "SolarFeedback",
    description: "Play soft glass, wood or water sounds and draw a short halo on clicks throughout Discord.",
    authors: [Devs.Sunnycord],
    tags: ["Appearance", "Customisation"],
    enabledByDefault: true,
    settings,
    flux: {
        CONNECTION_OPEN() {
            greet();
        }
    },
    start() {
        greet();
        document.addEventListener("click", feedback, true);
        document.addEventListener("auxclick", feedback, true);
    },
    stop() {
        document.removeEventListener("visibilitychange", greet);
        dismiss?.();
        dismiss = undefined;
        document.removeEventListener("click", feedback, true);
        document.removeEventListener("auxclick", feedback, true);
        rings.forEach(r => r.remove());
        rings.clear();
        void audio?.close().catch(() => {});
        audio = undefined;
    }
});
