/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Command } from "@sunnycord/discord-types";
export { ApplicationCommandInputType, ApplicationCommandOptionType, ApplicationCommandType } from "@sunnycord/discord-types/enums";

export interface SunnycordCommand extends Command {
    isSunnycordCommand?: boolean;
}
