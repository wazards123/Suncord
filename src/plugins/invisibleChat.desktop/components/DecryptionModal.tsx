/*
 * Suncord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { Heading } from "@components/Heading";
import { SuncordModal } from "@components/SuncordModal";
import { buildEmbed, decrypt } from "@plugins/invisibleChat.desktop/index";
import { RenderModalProps } from "@suncord/discord-types";
import { t } from "@utils/i18n";
import { openModal, React, TextInput } from "@webpack/common";

export function DecModal(props: RenderModalProps & { message: any; }) {
    const encryptedMessage: string = props?.message?.content;
    const [password, setPassword] = React.useState("password");

    const onDecrypt = () => {
        const toSend = decrypt(encryptedMessage, password, true);
        if (!toSend || !props?.message) return;
        buildEmbed(props?.message, toSend);
        props.onClose();
    };

    return (
        <SuncordModal
            {...props}
            size="sm"
            title={t("Decrypt Message")}
            actions={[
                {
                    text: "Decrypt",
                    variant: "primary",
                    onClick: onDecrypt
                },
                {
                    text: "Cancel",
                    variant: "secondary",
                    onClick: props.onClose
                }
            ]}
        >
            <Heading style={{ marginTop: "10px" }}>{t("Message with Encryption")}</Heading>
            <TextInput defaultValue={encryptedMessage} disabled={true}></TextInput>
            <Heading style={{ marginTop: "10px" }}>{t("Password")}</Heading>
            <TextInput
                style={{ marginBottom: "20px" }}
                onChange={setPassword}
            />
        </SuncordModal>
    );
}

export function buildDecModal(msg: any): any {
    openModal((props: any) => <DecModal {...props} {...msg} />);
}
