/*
 * Suncord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const enum IpcEvents {
    INIT_FILE_WATCHERS = "SuncordInitFileWatchers",

    OPEN_QUICKCSS = "SuncordOpenQuickCss",
    GET_QUICK_CSS = "SuncordGetQuickCss",
    SET_QUICK_CSS = "SuncordSetQuickCss",
    QUICK_CSS_UPDATE = "SuncordQuickCssUpdate",

    GET_SETTINGS = "SuncordGetSettings",
    SET_SETTINGS = "SuncordSetSettings",

    GET_THEMES_LIST = "SuncordGetThemesList",
    GET_THEME_DATA = "SuncordGetThemeData",
    GET_THEME_SYSTEM_VALUES = "SuncordGetThemeSystemValues",
    THEME_UPDATE = "SuncordThemeUpdate",

    OPEN_EXTERNAL = "SuncordOpenExternal",
    OPEN_THEMES_FOLDER = "SuncordOpenThemesFolder",
    OPEN_SETTINGS_FOLDER = "SuncordOpenSettingsFolder",

    GET_UPDATES = "SuncordGetUpdates",
    GET_REPO = "SuncordGetRepo",
    UPDATE = "SuncordUpdate",
    BUILD = "SuncordBuild",
    CONFIRM_UPDATE = "SuncordConfirmUpdate",
    GET_UPDATE_TRUST = "SuncordGetUpdateTrust",
    TAKE_ROLLBACK_NOTICE = "SuncordTakeRollbackNotice",

    BOOT_CONFIRM = "SuncordBootConfirm",
    BOOT_REPORT_CRASH = "SuncordBootReportCrash",
    BOOT_REQUEST_SAFE_MODE = "SuncordBootRequestSafeMode",

    GET_MEMORY_STATS = "SuncordGetMemoryStats",
    TRIM_MEMORY = "SuncordTrimMemory",

    OPEN_MONACO_EDITOR = "SuncordOpenMonacoEditor",
    GET_MONACO_THEME = "SuncordGetMonacoTheme",

    GET_PLUGIN_IPC_METHOD_MAP = "SuncordGetPluginIpcMethodMap",

    CSP_IS_DOMAIN_ALLOWED = "SuncordCspIsDomainAllowed",
    CSP_REMOVE_OVERRIDE = "SuncordCspRemoveOverride",
    CSP_REQUEST_ADD_OVERRIDE = "SuncordCspRequestAddOverride",

    GET_RENDERER_CSS = "SuncordGetRendererCss",
    RENDERER_CSS_UPDATE = "SuncordRendererCssUpdate",
    PRELOAD_GET_RENDERER_JS = "SuncordPreloadGetRendererJs",

    SUPPORTS_WINDOWS_MATERIAL = "SuncordSupportsWindowsMaterial",
}
