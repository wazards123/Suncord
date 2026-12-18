/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2023 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

export const enum IpcEvents {
    INIT_FILE_WATCHERS = "SunnycordInitFileWatchers",

    OPEN_QUICKCSS = "SunnycordOpenQuickCss",
    GET_QUICK_CSS = "SunnycordGetQuickCss",
    SET_QUICK_CSS = "SunnycordSetQuickCss",
    QUICK_CSS_UPDATE = "SunnycordQuickCssUpdate",

    GET_SETTINGS = "SunnycordGetSettings",
    SET_SETTINGS = "SunnycordSetSettings",

    GET_THEMES_LIST = "SunnycordGetThemesList",
    GET_THEME_DATA = "SunnycordGetThemeData",
    GET_THEME_SYSTEM_VALUES = "SunnycordGetThemeSystemValues",
    THEME_UPDATE = "SunnycordThemeUpdate",

    OPEN_EXTERNAL = "SunnycordOpenExternal",
    OPEN_THEMES_FOLDER = "SunnycordOpenThemesFolder",
    OPEN_SETTINGS_FOLDER = "SunnycordOpenSettingsFolder",

    GET_UPDATES = "SunnycordGetUpdates",
    GET_REPO = "SunnycordGetRepo",
    UPDATE = "SunnycordUpdate",
    BUILD = "SunnycordBuild",
    CONFIRM_UPDATE = "SunnycordConfirmUpdate",
    GET_UPDATE_TRUST = "SunnycordGetUpdateTrust",
    TAKE_ROLLBACK_NOTICE = "SunnycordTakeRollbackNotice",

    BOOT_CONFIRM = "SunnycordBootConfirm",
    BOOT_REPORT_CRASH = "SunnycordBootReportCrash",
    BOOT_REQUEST_SAFE_MODE = "SunnycordBootRequestSafeMode",

    GET_MEMORY_STATS = "SunnycordGetMemoryStats",
    TRIM_MEMORY = "SunnycordTrimMemory",

    OPEN_MONACO_EDITOR = "SunnycordOpenMonacoEditor",
    GET_MONACO_THEME = "SunnycordGetMonacoTheme",

    GET_PLUGIN_IPC_METHOD_MAP = "SunnycordGetPluginIpcMethodMap",

    CSP_IS_DOMAIN_ALLOWED = "SunnycordCspIsDomainAllowed",
    CSP_REMOVE_OVERRIDE = "SunnycordCspRemoveOverride",
    CSP_REQUEST_ADD_OVERRIDE = "SunnycordCspRequestAddOverride",

    GET_RENDERER_CSS = "SunnycordGetRendererCss",
    RENDERER_CSS_UPDATE = "SunnycordRendererCssUpdate",
    PRELOAD_GET_RENDERER_JS = "SunnycordPreloadGetRendererJs",

    SUPPORTS_WINDOWS_MATERIAL = "SunnycordSupportsWindowsMaterial",
}
