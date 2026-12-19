/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { React } from "@webpack/common";
import type { PropsWithChildren } from "react";

// Lives here rather than in the HideSunnycord plugin so the header bar and settings keep working with that plugin removed

let isHidden = false;
const listeners = new Set<() => void>();

export function getIsSunnycordHidden() {
    return isHidden;
}

export function setSunnycordHidden(hidden: boolean) {
    if (isHidden === hidden) return;

    isHidden = hidden;
    // For what only CSS can reach, like the settings sidebar Discord keeps after building it
    document.documentElement.classList.toggle("ec-sunnycord-hidden", hidden);
    listeners.forEach(cb => cb());
}

export function onHiddenChange(cb: () => void) {
    listeners.add(cb);
    return () => { listeners.delete(cb); };
}

/** Whether Sunnycord is hidden, re-rendering the component when that changes */
export function useSunnycordHidden() {
    return React.useSyncExternalStore(onHiddenChange, getIsSunnycordHidden);
}

/**
 * Leaves out what a plugin draws while Sunnycord is hidden. Only the drawing goes: the plugin keeps running, so a
 * fake mute stays a fake mute. The APIs plugins draw through wrap their output in this, so every plugin follows it
 */
export function SunnycordOnly({ children }: PropsWithChildren) {
    return useSunnycordHidden() ? null : <>{children}</>;
}
