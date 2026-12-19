/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

// Adapted from https://github.com/Vendicated/Vencord/blob/69557744dcd57933f60172bb725d8967eb2b1b9f/src/plugins/mutedServersActivityBadge/index.ts
import { Devs } from "@utils/constants";
import definePlugin from "@utils/types";

export default definePlugin({
    name: "MutedServersActivityBadge",
    description: "Keeps activity badges visible on muted servers without turning notifications back on.",
    authors: [Devs.NiNoX],
    tags: ["Servers", "Appearance", "Activity", "Voice"],

    patches: [
        {
            find: '"GuildMediaStateStore"',
            replacement: {
                match: /=\i\.\i\.isMuted\(\i\)/,
                replace: "=false"
            }
        }
    ]
});
