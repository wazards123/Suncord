/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { deflateSync, inflateSync } from "fflate";

// Only generated text tables use this format. Executable plugin code stays independently loadable.
export function packTable(text) {
    return "sc1:" + Buffer.from(deflateSync(new TextEncoder().encode(text))).toString("base64");
}

export function unpackTable(value) {
    if (!value.startsWith("sc1:")) throw Error("Unknown Sunnycord table format");
    const bytes = Uint8Array.from(atob(value.slice(4)), c => c.charCodeAt(0));
    return new TextDecoder().decode(inflateSync(bytes));
}
