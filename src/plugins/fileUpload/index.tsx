/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2024 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import { Settings } from "@api/Settings";
import ErrorBoundary from "@components/ErrorBoundary";
import { OpenExternalIcon } from "@components/Icons";
import { CloudUpload } from "@sunnycord/discord-types";
import { Devs } from "@utils/constants";
import { classNameFactory } from "@utils/css";
import { t } from "@utils/i18n";
import definePlugin from "@utils/types";
import { findByPropsLazy } from "@webpack";
import { ChannelStore, DraftType, FluxDispatcher, Menu, PermissionsBits, PermissionStore, React, SelectedChannelStore, showToast, Toasts, UploadAttachmentStore, UploadHandler, useEffect, UserStore, useState } from "@webpack/common";

import { settings } from "./settings";
import { serviceLabels } from "./types";
import { getMediaUrl } from "./utils/getMediaUrl";
import { canShrink, shrinkToFit } from "./utils/shrink";
import { cancelCurrentUpload, getUploadState, isConfigured, isFileTypeAllowed, logger, resetUploadState, showPreparing, subscribeUploadState, uploadFile, uploadPickedFile, uploadProvidedFiles } from "./utils/upload";
const cl = classNameFactory("vc-file-upload-");
const { getUserMaxFileSize } = findByPropsLazy("getUserMaxFileSize");
let uploadAddFilesInterceptor: ((event: unknown) => void) | null = null;
let pasteEventListener: ((event: ClipboardEvent) => void) | null = null;

type UploadAddFilesEvent = {
    type: string;
    files?: unknown;
    uploads?: unknown;
    items?: unknown;
    draftType?: unknown;
    channelId?: string;
    maxFileSize?: unknown;
    fileSizeLimit?: unknown;
    limits?: {
        fileSize?: unknown;
    };
};

function discordLimitFor(payload: UploadAddFilesEvent): number {
    const directLimit = [payload.maxFileSize, payload.fileSizeLimit, payload.limits?.fileSize].find(limit => Number.isFinite(limit)) as number | undefined;
    return Math.max(0, directLimit ?? getUserMaxFileSize(UserStore.getCurrentUser()));
}

/** FakeNitro's option: a video or picture over the limit is shrunk on this PC and sent as a normal attachment */
const shouldShrinkBigFiles = () => {
    const fakeNitro = Settings.plugins.FakeNitro;
    return Boolean(fakeNitro?.enabled) && fakeNitro.compressBigFiles !== false;
};
const canLinkFiles = () => Boolean(settings.store.bypassDiscordUpload) && isConfigured();

/** The entries of an upload payload list, without the ones holding these files */
function withoutFiles(value: unknown, drop: Set<File>): unknown {
    if (!Array.isArray(value)) return value;
    return value.filter(entry => !extractFilesFromValue([entry]).some(file => drop.has(file)));
}
function extractFilesFromValue(value: unknown): File[] {
    if (value instanceof File) return [value];

    if (!Array.isArray(value)) return [];

    return value.flatMap(entry => {
        if (entry instanceof File) return [entry];

        if (!entry || typeof entry !== "object") return [];

        const uploadFile = "file" in entry ? entry.file : null;
        if (uploadFile instanceof File) return [uploadFile];

        const item = "item" in entry && entry.item && typeof entry.item === "object" ? entry.item : null;
        if (!item || !("file" in item)) return [];

        return item.file instanceof File ? [item.file] : [];
    });
}

function interceptUploadAddFiles(event: unknown): void {
    if (!event || typeof event !== "object" || !("type" in event)) return;

    const payload = event as UploadAddFilesEvent;
    if (payload.type !== "UPLOAD_ATTACHMENT_ADD_FILES") return;

    if (payload.draftType !== DraftType.ChannelMessage) return;

    const shrink = shouldShrinkBigFiles(), link = canLinkFiles();
    if (!shrink && !link) return;

    const files = Array.from(new Set([
        ...extractFilesFromValue(payload.files),
        ...extractFilesFromValue(payload.uploads),
        ...extractFilesFromValue(payload.items)
    ]));
    if (!files.length) return;

    // Everything goes to the host, as the user chose in FileUpload
    if (link && !settings.store.bypassDiscordUploadOnlyOverLimit) {
        const allowed = files.filter(f => isFileTypeAllowed(f));
        if (!allowed.length) return;
        payload.files = [];
        payload.uploads = [];
        payload.items = [];
        void uploadProvidedFiles(allowed);
        return;
    }

    const limit = discordLimitFor(payload);
    const tooBig = files.filter(file => file.size > limit);
    if (!tooBig.length) return;

    // The files that fit stay in Discord's own upload
    const drop = new Set(tooBig);
    payload.files = withoutFiles(payload.files, drop);
    payload.uploads = withoutFiles(payload.uploads, drop);
    payload.items = withoutFiles(payload.items, drop);
    void sendTooBigFiles(tooBig, limit, payload.channelId ?? SelectedChannelStore.getChannelId(), { shrink, link });
}

async function sendTooBigFiles(files: File[], limit: number, channelId: string, { shrink, link }: { shrink: boolean; link: boolean; }) {
    const channel = ChannelStore.getChannel(channelId);
    for (const file of files) {
        if (shrink && canShrink(file)) {
            try {
                const small = await shrinkToFit(file, limit, (percent, status) => showPreparing(file.name, percent, status));
                if (small && small.size <= limit && channel) {
                    UploadHandler.promptToUpload([small], channel, DraftType.ChannelMessage);
                    continue;
                }
            } catch (error) {
                logger.error("Couldn't shrink", file.name, error);
            } finally {
                resetUploadState();
            }
        }

        if (link && isFileTypeAllowed(file)) await uploadProvidedFiles([file]);
        else showToast(t("{name} is too big for Discord and can't be made smaller", { name: file.name }), Toasts.Type.FAILURE);
    }
}
function handlePaste(event: ClipboardEvent) {
    const files = Array.from(event.clipboardData?.files || []);
    if (files.length === 0) return;

    if (!settings.store.autoUploadPastedFiles || !isConfigured()) return;

    const allowed = files.filter(f => isFileTypeAllowed(f));
    if (allowed.length === 0) return;

    event.preventDefault();
    event.stopPropagation();

    void uploadProvidedFiles(allowed);
}

function formatBytes(bytes: number): string {
    if (!bytes) return "";

    const units = ["B", "KB", "MB", "GB"];
    let value = bytes;
    let unitIndex = 0;

    while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex++;
    }

    return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

const ProgressBarInner = () => {
    const [state, setState] = useState(getUploadState);

    useEffect(() => subscribeUploadState(() => setState(getUploadState())), []);

    if (state.phase === "idle") return null;

    const percentage = Math.max(0, Math.min(100, state.percent));
    const progressLabel = state.totalBytes > 0
        ? `${Math.round(percentage)}% - ${formatBytes(state.transferredBytes)} of ${formatBytes(state.totalBytes)}`
        : `${Math.round(percentage)}%`;

    return (
        <div
            className={cl("progress-wrap")}
            data-phase={state.phase}
        >
            <div className={cl("progress-head")}>
                <div className={cl("progress-label")}>
                    {state.status || "Uploading..."}
                </div>
                <div className={cl("progress-meta")}>
                    <span className={cl("progress-percent")}>
                        {progressLabel}
                    </span>
                    <span className={cl("progress-attempt")}>
                        {state.attempt > 0 && state.totalAttempts > 0 ? `${state.attempt}/${state.totalAttempts}` : ""}
                    </span>
                    {state.canCancel && (
                        <button
                            className={cl("progress-cancel")}
                            type="button"
                            onClick={cancelCurrentUpload}
                        >
                            {t("Cancel")}</button>
                    )}
                </div>
            </div>
            <div className={cl("progress-track")}>
                <div
                    className={cl("progress-fill")}
                    style={{ width: `${percentage}%` }}
                />
            </div>
            <div className={cl("progress-file")}>
                {state.fileName || ""}{state.currentServiceLabel ? ` • ${state.currentServiceLabel}` : ""}
            </div>
        </div>
    );
};

const ProgressBar = ErrorBoundary.wrap(ProgressBarInner, { noop: true });

const messageContextMenuPatch: NavContextMenuPatchCallback = (children, props) => {
    if (!props) return;

    const { itemSrc, itemHref, target } = props;
    const url = getMediaUrl({ src: itemSrc, href: itemHref, target });

    if (!url) return;

    const group = findGroupChildrenByChildId("open-native-link", children)
        ?? findGroupChildrenByChildId("copy-link", children);

    if (group && !group.some(child => child?.props?.id === "file-upload")) {
        const { serviceType } = settings.store;
        const serviceName = serviceLabels[serviceType];

        group.push(
            <Menu.MenuItem
                label={`Upload to ${serviceName}`}
                key="file-upload"
                id="file-upload"
                action={() => uploadFile(url)}
            />
        );
    }
};

const imageContextMenuPatch: NavContextMenuPatchCallback = (children, props) => {
    if (!props) return;

    if ("href" in props && !props.src) return;

    const url = getMediaUrl(props);
    if (!url) return;

    if (children.some(child => child?.props?.id === "file-upload-group")) return;

    const { serviceType } = settings.store;
    const serviceName = serviceLabels[serviceType];

    children.push(
        <Menu.MenuGroup id="file-upload-group">
            <Menu.MenuItem
                label={`Upload to ${serviceName}`}
                key="file-upload"
                id="file-upload"
                action={() => uploadFile(url)}
            />
        </Menu.MenuGroup>
    );
};

async function handleUploadFileFromDraft(upload: CloudUpload) {
    const file = upload.item?.file;
    if (!file) return;

    if (!isFileTypeAllowed(file)) {
        showToast("File type not allowed by current filter", Toasts.Type.FAILURE);
        return;
    }

    if (!isConfigured()) {
        showToast("Please configure FileUpload settings first", Toasts.Type.FAILURE);
        return;
    }

    try {
        await uploadProvidedFiles([file], true);
        upload.removeFromMsgDraft();
    } catch (e) {
        logger.warn("Draft upload encountered an unexpected error", e);
    }
}

const ExternalIcon = () => <OpenExternalIcon height={24} width={24} />;

const channelAttachMenuPatch: NavContextMenuPatchCallback = (children, props) => {
    const channel = props?.channel;
    if (!channel) return;
    if (channel.guild_id && !PermissionStore.can(PermissionsBits.SEND_MESSAGES, channel)) return;
    if (children.some(child => child?.props?.id === "file-upload-manual" || child?.props?.id === "file-upload-uploads")) return;

    const uploads = UploadAttachmentStore.getUploads(channel.id, DraftType.ChannelMessage);
    const draftUploads = Array.isArray(uploads) ? uploads.filter((u: CloudUpload) => u.item?.file && isFileTypeAllowed(u.item.file)) : [];

    if (draftUploads.length > 0) {
        children.splice(1, 0,
            <Menu.MenuItem
                id="file-upload-uploads"
                key="file-upload-uploads"
                label={t("Upload to Host")}
                iconLeft={ExternalIcon}
                leadingAccessory={{
                    type: "icon",
                    icon: ExternalIcon
                }}
            >
                {draftUploads.map((upload: CloudUpload) => (
                    <Menu.MenuItem
                        id={`file-upload-draft-${upload.id}`}
                        key={upload.id}
                        label={upload.filename}
                        action={() => handleUploadFileFromDraft(upload)}
                    />
                ))}
                <Menu.MenuSeparator />
                <Menu.MenuItem
                    id="file-upload-manual"
                    key="file-upload-manual"
                    label={t("Choose File...")}
                    action={() => uploadPickedFile()}
                />
            </Menu.MenuItem>
        );
    } else {
        children.splice(1, 0,
            <Menu.MenuItem
                id="file-upload-manual"
                key="file-upload-manual"
                label={t("Upload to Host")}
                iconLeft={ExternalIcon}
                leadingAccessory={{
                    type: "icon",
                    icon: ExternalIcon
                }}
                action={() => uploadPickedFile()}
            />
        );
    }
};

export default definePlugin({
    name: "FileUpload",
    description: "Upload files to hosting services like Zipline, Nest, S3, and WebDAV",
    tags: ["Media"],
    authors: [Devs.rootpoi, Devs.kraethis, Devs.ewlle],
    settings,
    patches: [
        {
            find: ".CREATE_FORUM_POST||",
            replacement: {
                match: /(textValue:.{0,50}channelId:\i\.id\}\))(?:,\i(,))?/,
                replace: "$1,$self.renderUploadProgress()$2"
            }
        },
        // forces an early return on the file size limit nitro upsell modal
        {
            find: "#{intl::UPLOAD_AREA_TOO_LARGE_HELP_PREMIUM_TIER_1}",
            replacement: {
                match: /(?<=#{intl::UPLOAD_AREA_TOO_LARGE_HELP}.{0,250})Array\.from\(\i\)\.some/,
                replace: "$self.shouldBypassDiscordUploadSizeCheck()?false:$&"
            }
        },
    ],
    contextMenus: {
        "message": messageContextMenuPatch,
        "image-context": imageContextMenuPatch,
        "channel-attach": channelAttachMenuPatch
    },
    start() {
        if (uploadAddFilesInterceptor) {
            return;
        }

        uploadAddFilesInterceptor = event => interceptUploadAddFiles(event);
        FluxDispatcher.addInterceptor(uploadAddFilesInterceptor);

        pasteEventListener = event => handlePaste(event);
        document.addEventListener("paste", pasteEventListener, true);
    },
    stop() {
        if (!uploadAddFilesInterceptor) {
            return;
        }

        const index = FluxDispatcher._interceptors.indexOf(uploadAddFilesInterceptor);
        if (index > -1) {
            FluxDispatcher._interceptors.splice(index, 1);
        }

        uploadAddFilesInterceptor = null;

        if (pasteEventListener) {
            document.removeEventListener("paste", pasteEventListener, true);
            pasteEventListener = null;
        }
    },
    shouldBypassDiscordUploadSizeCheck(): boolean {
        return canLinkFiles() || shouldShrinkBigFiles();
    },
    renderUploadProgress() {
        return <ProgressBar />;
    }
});
