/*
 * Suncord, a Discord client mod
 * Copyright (c) 2025 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Command } from "@suncord/discord-types";
export { ApplicationCommandInputType, ApplicationCommandOptionType, ApplicationCommandType } from "@suncord/discord-types/enums";

export interface SuncordCommand extends Command {
    isSuncordCommand?: boolean;
}
