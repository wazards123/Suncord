/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { Button } from "@components/Button";
import { Heading } from "@components/Heading";
import { Paragraph } from "@components/Paragraph";
import { SettingsTab, wrapTab } from "@components/settings/tabs/BaseTab";
import { classNameFactory } from "@utils/css";
import { copyWithToast } from "@utils/discord";
import { useI18n } from "@utils/i18n";

const cl = classNameFactory("ec-donate-");

// The maintainer's wallet. Donations are optional: Sunnycord stays free and open source either way
const SOLANA_ADDRESS = "GXAM6oVVA6crdUfbd7kWgfRDT4m6gDLndaGC3kbNdGYq";

function DonateTab() {
    const { t } = useI18n();
    return (
        <SettingsTab>
            <div className={cl("card")}>
                <Heading tag="h3">{t("Support Sunnycord")}</Heading>
                <Paragraph>
                    {t("Sunnycord is free and open source, and it stays that way. If it makes your Discord better and you'd like to say thanks, you can send a tip in Solana.")}
                </Paragraph>

                <Heading tag="h4" className={cl("label")}>{t("Solana (SOL) address")}</Heading>
                <div className={cl("address-row")}>
                    <code className={cl("address")}>{SOLANA_ADDRESS}</code>
                    <Button onClick={() => copyWithToast(SOLANA_ADDRESS, t("Address copied"))}>{t("Copy")}</Button>
                </div>

                <Paragraph className={cl("note")}>
                    {t("Only send SOL or Solana tokens to this address, on the Solana network. Crypto transfers can't be undone, so check the address before you send.")}
                </Paragraph>
            </div>
        </SettingsTab>
    );
}

export default wrapTab(DonateTab, "Donate");
