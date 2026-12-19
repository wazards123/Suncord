"""Writes docs/FILES.md (a map of every folder, file and plugin) and a README.md in each main folder.
Plugin descriptions come from each plugin's own definePlugin() call, so rerun this after adding plugins:
    python scripts/generateDocs.py
"""
import pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent

# What each path is for. Folders get a README.md built from their entry and their children's entries.
DESCRIPTIONS = {
    # Top level
    ".github": "GitHub settings: CI workflows, issue templates.",
    ".github/workflows": "GitHub Actions: build, tests, CodeQL security scan, installer build and release publishing.",
    ".vscode": "Editor settings and recommended extensions for VS Code.",
    "assets": "Brand images: the sun logo as PNG, ICO and SVG. Regenerate with `scripts/renderLogo.py`.",
    "badge_temp": "Pixel images for supporter badges shown on profiles.",
    "benchmark": "Startup and memory benchmarks comparing Sunnycord with stock Discord and other mods.",
    "browser": "The browser extension (Chrome, Edge, Brave, Opera, Firefox) and the userscript build.",
    "dist": "Built output, committed so the installer can be built without a toolchain. Rebuilt by `pnpm build`.",
    "dist_compressed": "Gzipped copies of the files in `dist`, used as a fallback payload by the installer.",
    "docs": "Project documentation: architecture, design decisions (ADRs) and this file map.",
    "installer": "The Windows installer (C#/WPF): finds Discord installs, patches them, updates and uninstalls.",
    "linux": "A small GUI front end for `install.sh` on Linux.",
    "node-v22": "A portable Node.js 22 kept for building on machines without Node installed.",
    "packages": "Type packages published for plugin authors.",
    "patches": "pnpm patches applied to third-party dependencies.",
    "previews": "Short videos shown next to plugins in the settings panel.",
    "scripts": "Build, release and maintenance scripts.",
    "src": "All of Sunnycord's source code (TypeScript, React, CSS).",
    "test": "Automated tests run by `pnpm test`.",
    "CHANGELOG.md": "What changed in each version.",
    "CODE_OF_CONDUCT.md": "How to behave in the project's spaces.",
    "CONTRIBUTING.md": "How to contribute code or plugins.",
    "LICENSE": "GNU General Public License v3.0, which Sunnycord and all its code are under.",
    "README.md": "The project's front page: features, downloads, install and credits.",
    "SECURITY.md": "How to report a security problem.",
    "eslint.config.mjs": "Lint rules, including the required license header on every file.",
    "install.sh": "Installer for macOS and Linux: `sh install.sh --install`.",
    "package.json": "Package metadata, dependencies and all `pnpm` scripts.",
    "pnpm-lock.yaml": "Exact dependency versions, so every build uses the same packages.",
    "pnpm-workspace.yaml": "pnpm workspace layout (the packages folder).",
    "tsconfig.json": "TypeScript settings and the `@api`, `@components`, `@utils`… import aliases.",
    "version.json": "The current release version, read by the updater.",
    ".editorconfig": "Indentation and line-ending rules for editors.",
    ".gitattributes": "Line-ending and binary-file rules for git.",
    ".gitignore": "Files git leaves out (node_modules, local builds).",
    ".stylelintrc.json": "CSS lint rules.",
    # src
    "src/Sunnycord.ts": "Renderer entry point: starts plugins, settings, themes and the updater inside Discord.",
    "src/SunnycordNative.ts": "The bridge the renderer uses to call the main process (files, settings, updates).",
    "src/preload.ts": "Electron preload script: exposes SunnycordNative safely to the page.",
    "src/pluginChunkLoader.ts": "Loads each plugin's code only when the plugin is turned on.",
    "src/sunnycordUi.css": "Sunnycord's design tokens: the warm sunset palette, corners, fonts and motion.",
    "src/sunnycordTheme.css": "Maps Discord's own color scales to Sunnycord's palette on Sunnycord's screens.",
    "src/discordTokens.css": "Discord design tokens Sunnycord relies on.",
    "src/perf.css": "Styles used by performance mode.",
    "src/fixWeirdAppRegionBug.css": "Fix for a window-dragging bug in Discord's title bar.",
    "src/globals.d.ts": "Global type declarations (build flags like IS_WEB, VERSION).",
    "src/modules.d.ts": "Type declarations for CSS, file and virtual module imports.",
    "src/nativeModules.d.ts": "Type declarations for plugins' native (main-process) modules.",
    "src/api": "Plugin APIs: settings, commands, context menus, message events, badges, notifications, data storage.",
    "src/components": "Shared React components and Sunnycord's screens (settings tabs, welcome, what's new).",
    "src/components/settings": "The Sunnycord settings panel inside Discord: home, plugins, themes, updater, sync, diagnostics.",
    "src/components/settings/tabs": "One folder per settings tab.",
    "src/components/welcome": "First-run welcome screen.",
    "src/components/whatsNew": "The \"What's new\" screen shown after an update.",
    "src/components/safeMode": "Safe mode screen, used when a plugin crashes Discord at startup.",
    "src/components/delight": "Small easter eggs and celebration effects.",
    "src/components/shortcuts": "Keyboard shortcut handling.",
    "src/debug": "Developer tools: patch tracing and lazy-load reports.",
    "src/main": "Electron main process: patches Discord, handles IPC, Quick CSS, themes, CSP and updates.",
    "src/main/updater": "Downloads and verifies signed updates, with rollback.",
    "src/main/themes": "Reads local theme files and watches them for changes.",
    "src/main/csp": "Content Security Policy rules for allowed external hosts.",
    "src/main/utils": "Helpers for the main process.",
    "src/plugins": "Every plugin, one folder each. See the full list in docs/FILES.md.",
    "src/shared": "Code used by both the main process and the renderer.",
    "src/utils": "Helpers: logging, CSS, Discord helpers, i18n, constants, lazy loading.",
    "src/utils/i18n": "Translations of Sunnycord's interface (English, Turkish, Russian, Spanish, French).",
    "src/webpack": "Finds Discord's internal modules and applies plugin patches to them.",
    "src/webpack/common": "Ready-made handles to Discord's common stores, components and utilities.",
    # scripts
    "scripts/build": "esbuild configuration for the desktop and web builds.",
    "scripts/eslint": "Custom lint rules for Sunnycord.",
    "scripts/macInstaller": "The macOS installer binary built by `buildMacInstaller.mjs`.",
    "scripts/buildInstaller.ps1": "Builds `SunnycordInstaller.exe` from `dist/` and runs its self-tests.",
    "scripts/renderLogo.py": "Draws the sun logo into the PNG, ICO and SVG in `assets/`.",
    "scripts/generateDocs.py": "Writes docs/FILES.md and the folder READMEs (this documentation).",
    "scripts/generatePluginList.ts": "Writes a JSON list of all plugins.",
    "scripts/runInstaller.mjs": "`pnpm inject`: builds and opens the installer from local files.",
    "scripts/githubRelease.mjs": "Creates a GitHub release with the built files.",
    "scripts/qualityRatchet.mjs": "Checks code quality never gets worse than the baseline.",
    "scripts/togglePlugins.mjs": "Turns plugins on or off in bulk for testing.",
    "scripts/verifyReproducible.mjs": "Checks two builds of the same code are identical.",
    # installer
    "installer/Core": "Install, update, repair and uninstall logic, payload checks and Discord detection.",
    "installer/UI": "The installer's windows, drawn in Sunnycord's warm palette.",
    "installer/Localization": "The installer's translations.",
    "installer/Tests": "Self-tests run with `SunnycordInstaller.exe --self-test`.",
    "installer/InstallerGUI.cs": "Installer entry point and command-line options.",
    # packages
    "packages/discord-types": "TypeScript types for Discord's internal objects.",
    "packages/sunnycord-types": "TypeScript types for writing Sunnycord plugins.",
}

FILE_DESCRIPTIONS = {
    # src/api
    "src/api/Commands": "Slash commands that plugins add to Discord's command picker.",
    "src/api/DataStore": "Key-value storage for plugin data, kept in the browser's IndexedDB.",
    "src/api/Notifications": "Desktop and in-app notifications, plus the notification log.",
    "src/api/SettingsSync": "Backup, restore and cloud sync of Sunnycord settings.",
    "src/api/AudioPlayer.ts": "Plays sounds for plugins, with volume and audio processors.",
    "src/api/Badges.ts": "Adds custom badges to user profiles.",
    "src/api/ChatButton.css": "Styles for buttons in the chat bar.",
    "src/api/ChatButtons.tsx": "Lets plugins add buttons next to the message box.",
    "src/api/ContextMenu.ts": "Lets plugins add items to Discord's right-click menus.",
    "src/api/HeaderBar.tsx": "Lets plugins add buttons to the channel header bar.",
    "src/api/index.ts": "Exports every plugin API in one place.",
    "src/api/MemberListDecorators.tsx": "Lets plugins add icons next to names in the member list.",
    "src/api/MessageAccessories.tsx": "Lets plugins add content under messages.",
    "src/api/MessageDecorations.tsx": "Lets plugins add icons next to usernames in chat.",
    "src/api/MessageEvents.ts": "Run code before a message is sent or edited, or when one is clicked.",
    "src/api/MessagePopover.tsx": "Lets plugins add buttons to the hover menu on messages.",
    "src/api/MessageUpdater.ts": "Changes and re-renders a message already on screen.",
    "src/api/NicknameIcons.tsx": "Lets plugins add icons next to nicknames on profiles.",
    "src/api/Notices.tsx": "The banner queue at the top of Discord.",
    "src/api/PluginConflicts.ts": "Detects plugins that patch the same code and can't work together.",
    "src/api/pluginDefaults.ts": "Turns newly added on-by-default plugins on, once, for existing users.",
    "src/api/PluginHealth.ts": "Finds plugins whose patches no longer match Discord's code.",
    "src/api/PluginManager.ts": "Starts and stops plugins, applies their patches, styles and settings.",
    "src/api/PluginProfiles.ts": "Starter packs and saved sets of plugins.",
    "src/api/ProfileCollections.tsx": "Lets plugins add collections to the user profile panel.",
    "src/api/ProfileSections.tsx": "Lets plugins add sections to the user profile panel.",
    "src/api/SafeMode.ts": "Detects crashing starts and lets the user choose which plugins to load.",
    "src/api/ServerList.tsx": "Lets plugins add elements to the server list.",
    "src/api/Settings.ts": "Sunnycord's settings: defaults, the store and the `useSettings` React hook.",
    "src/api/SettingsSnapshots.ts": "Local daily snapshots of settings, to roll back mistakes.",
    "src/api/Styles.ts": "Injects and removes plugin stylesheets.",
    "src/api/SunnycordVisibility.tsx": "Hides or shows Sunnycord's own buttons and settings.",
    "src/api/SurfaceClasses.ts": "Adds stable attributes to Discord's layout so plugins can style it.",
    "src/api/Themes.ts": "Loads Quick CSS and enabled themes into the page.",
    "src/api/UserArea.tsx": "Lets plugins add buttons to the user panel (bottom left).",
    "src/api/UserSettings.ts": "Reads and changes Discord's own user settings.",
    # src/components
    "src/components/Badge.css": "Styles for small text badges.", "src/components/Badge.tsx": "Small text badge (\"NEW\", \"BETA\").",
    "src/components/BaseText.css": "Text sizes and weights.", "src/components/BaseText.tsx": "Text component with size, weight and color options.",
    "src/components/Button.css": "Button styles.", "src/components/Button.tsx": "Buttons and text buttons.",
    "src/components/Card.css": "Card styles.", "src/components/Card.tsx": "A box that groups content.",
    "src/components/CheckedTextInput.tsx": "Text input that validates what is typed.",
    "src/components/CodeBlock.tsx": "Shows code with syntax highlighting.",
    "src/components/Divider.css": "Divider styles.", "src/components/Divider.tsx": "A horizontal line between sections.",
    "src/components/ErrorBoundary.tsx": "Catches a component's crash and shows an error instead of breaking Discord.",
    "src/components/ErrorCard.css": "Error card styles.", "src/components/ErrorCard.tsx": "A red card for error messages.",
    "src/components/ExpandableCard.css": "Expandable card styles.", "src/components/ExpandableCard.tsx": "A card that opens and closes.",
    "src/components/Flex.tsx": "Flexbox layout helper.",
    "src/components/FormSwitch.css": "Settings switch row styles.", "src/components/FormSwitch.tsx": "A settings row with a title, description and switch.",
    "src/components/Grid.tsx": "CSS grid layout helper.",
    "src/components/handleComponentFailed.ts": "Logs a component that failed to load.",
    "src/components/Heading.css": "Heading styles.", "src/components/Heading.tsx": "Section headings.",
    "src/components/Heart.tsx": "Heart icon.", "src/components/Icons.tsx": "Shared SVG icons.",
    "src/components/iconStyles.css": "Icon sizing styles.", "src/components/index.ts": "Exports the shared components.",
    "src/components/Link.tsx": "A safe external link.", "src/components/margins.ts": "Margin class helpers.",
    "src/components/Notice.css": "Notice styles.", "src/components/Notice.tsx": "Inline info and warning boxes.",
    "src/components/Paragraph.tsx": "Paragraph text.", "src/components/Span.tsx": "Inline text.",
    "src/components/SunnycordIcons.tsx": "Sunnycord's pixel art: the sun logo, the wordmark and icons.",
    "src/components/SunnycordModal.tsx": "Modal dialog in Sunnycord's style.",
    "src/components/Switch.css": "Switch styles.", "src/components/Switch.tsx": "On/off switch.",
    "src/components/TooltipContainer.tsx": "Wraps content with a tooltip.",
    "src/components/TooltipFallback.tsx": "Tooltip used when Discord's isn't available.",
    # src/main
    "src/main/bootGuard.ts": "Counts crashing starts per Discord install to trigger safe mode.",
    "src/main/index.ts": "Main-process entry: sets up the window, CSP, Quick CSS and updates.",
    "src/main/ipcMain.ts": "Handles requests from the renderer (settings, files, themes).",
    "src/main/ipcPlugins.ts": "Runs plugins' native (main-process) code on request.",
    "src/main/memoryTrim.ts": "Frees memory while Discord sits hidden in the tray.",
    "src/main/monacoWin.html": "The window of the Quick CSS editor.",
    "src/main/patcher.ts": "Loads Discord with Sunnycord's preload and changes inside.",
    "src/main/patchWin32Updater.ts": "Keeps Sunnycord installed when Discord updates itself on Windows.",
    "src/main/preOpenRenderer.ts": "Opens the renderer file early so antivirus scans don't slow startup.",
    "src/main/settings.ts": "Reads and writes the settings file on disk.",
    # src/shared
    "src/shared/bootGuard.ts": "Shared rules for counting failed starts and entering safe mode.",
    "src/shared/debounce.ts": "Delays a function until calls stop coming.",
    "src/shared/externalLinks.ts": "Checks a link is safe to open outside Discord.",
    "src/shared/externalLocales.ts": "Reads the translation tables stored after the renderer's code.",
    "src/shared/hosts.ts": "Safe domain matching for URLs.",
    "src/shared/IpcEvents.ts": "Names of the messages between renderer and main process.",
    "src/shared/onceDefined.ts": "Waits for a property to appear on an object.",
    "src/shared/pluginChunks.ts": "Layout of the lazy plugin chunks inside the renderer file.",
    "src/shared/redact.ts": "Removes tokens and keys from text before it is logged.",
    "src/shared/SettingsStore.ts": "The reactive settings store with change listeners.",
    "src/shared/sunnycordUserAgent.ts": "The user agent Sunnycord sends with its own requests.",
    "src/shared/trustedOrigins.ts": "Which web origins count as Discord.",
    # src/utils
    "src/utils/apng.ts": "Decodes animated PNG images.",
    "src/utils/banRisk.ts": "Marks plugins that Discord could notice and punish.",
    "src/utils/ChangeList.ts": "Tracks added and removed items in a set.",
    "src/utils/clipboard.ts": "Copy to and read from the clipboard.",
    "src/utils/constants.ts": "Project constants: repository link, plugin authors, platform flags.",
    "src/utils/cspViolations.ts": "Collects links blocked by the Content Security Policy.",
    "src/utils/css.ts": "CSS helpers: class name factories and Sunnycord's theme wrapper.",
    "src/utils/dependencies.ts": "Remote libraries loaded on demand (code highlighting).",
    "src/utils/discord.tsx": "Discord helpers: translations, current channel and guild, invites.",
    "src/utils/frameLimiter.ts": "Caps Discord's animation frame rate to save power.",
    "src/utils/guards.ts": "Type guards for filtering values.",
    "src/utils/index.ts": "Exports the utilities.",
    "src/utils/intlHash.ts": "Hashes Discord's translation keys.",
    "src/utils/keySequence.ts": "Detects a sequence of key presses.",
    "src/utils/lazy.ts": "Lazy values and proxies, created on first use.",
    "src/utils/lazyReact.tsx": "React components loaded on first render.",
    "src/utils/localStorage.ts": "Access to localStorage, which Discord hides.",
    "src/utils/Logger.ts": "Colored console logging.",
    "src/utils/margins.ts": "Margin class names (old location).",
    "src/utils/mergeDefaults.ts": "Fills missing values from defaults.",
    "src/utils/misc.ts": "Small helpers: class names, sleep, object checks, CSS urls.",
    "src/utils/modal.tsx": "Opens and builds Discord-style modals.",
    "src/utils/native.ts": "Relaunch Discord and show files in the file manager.",
    "src/utils/onlyOnce.ts": "Makes a function run only once.",
    "src/utils/patches.ts": "Prepares plugin patches before they are applied.",
    "src/utils/promptToRestart.tsx": "Asks to restart or reload Discord.",
    "src/utils/Queue.ts": "Runs tasks one after another.",
    "src/utils/react.tsx": "React hooks and helpers.",
    "src/utils/releaseNotes.ts": "Picks which release notes to show after an update.",
    "src/utils/safeRecordMerge.ts": "Merges objects without prototype pollution.",
    "src/utils/text.ts": "Text case conversion helpers.",
    "src/utils/translateHook.ts": "Translation for modules that can't import i18n directly.",
    "src/utils/TTLMap.ts": "A map whose entries expire after a time.",
    "src/utils/types.ts": "`definePlugin()` and the types every plugin uses.",
    "src/utils/uiSounds.ts": "Soft synthesized sounds for Sunnycord's settings.",
    "src/utils/updater.ts": "Checks for and installs Sunnycord updates.",
    "src/utils/web-metadata.ts": "Version and file locations for the browser extension.",
    "src/utils/web.ts": "Saving and choosing files in the browser.",
    "src/utils/wrapMethod.ts": "Safely wraps an object's method.",
    # src/webpack
    "src/webpack/defineExports.ts": "Captures Discord's module exports as modules load.",
    "src/webpack/findCache.ts": "Remembers where each module was found, for faster starts.",
    "src/webpack/index.ts": "Exports the webpack tools.",
    "src/webpack/patchCache.ts": "Remembers which patches matched which modules, for faster starts.",
    "src/webpack/patchWebpack.ts": "Hooks Discord's module loader and applies plugin patches.",
    "src/webpack/types.ts": "Types for Discord's webpack runtime.",
    "src/webpack/webpack.ts": "Finds Discord's modules by their code or exports.",
    # scripts
    "scripts/buildMacInstaller.mjs": "Packs the macOS installer app.",
    "scripts/checkNodeVersion.js": "Stops with a clear message if Node.js is too old.",
    "scripts/generateReport.ts": "Opens Discord and reports plugins whose patches broke.",
    "scripts/header-new.txt": "License header required at the top of new files.",
    "scripts/header-old.txt": "Older long license header, still accepted.",
    "scripts/packageResources.js": "Copies resources into the build.",
    "scripts/publishGithub.ps1": "Creates the GitHub repository, pushes the code and publishes a release.",
    "scripts/quality-baseline.json": "Saved code-quality numbers for the ratchet check.",
    "scripts/suppressExperimentalWarnings.js": "Hides Node's experimental feature warnings during builds.",
    "scripts/syncPublicRepo.mjs": "Copies a release's source into the public repository.",
    "scripts/uploadRelease.mjs": "Builds, checks and publishes a release in one go.",
    "scripts/utils.mjs": "Helpers shared by the build scripts.",
    # test
    "test/chunks.mjs": "Checks every lazy plugin chunk parses and loads.",
    "test/fuzz.mjs": "Sends random hostile input to every validator.",
    "test/mutation.mjs": "Turns off security checks one at a time to prove the tests notice.",
    "test/rules.mjs": "Checks each custom lint rule still catches its mistake.",
    "test/security.mjs": "Attacks the main-process code from outside to test its defenses.",
    "test/sharing.mjs": "Tests what shared custom profiles may contain.",
    "test/sunnycord.mjs": "Checks SunMeet, SolarShift, BetterTimeMention and muted server activity badges.",
    "src/utils/sunnyText.ts": "Shared parsing, layout, counting and color helpers for Sunny Tools.",
    "src/utils/sunnyTools.tsx": "The local tool registry, preview, history and message menu.",
    "src/utils/sunnyTools.css": "Layout and focus styles for Sunny Tools.",
    "test/sunnyPack.mjs": "Checks 98 tool examples, lifecycle, audio defaults and optional offline audio rendering.",
    "test/ui.mjs": "Tests the logic behind Sunnycord's settings screens.",
    "test/webpack.mjs": "Tests the module export capture against real Discord patterns.",
    "test/wrapMethod.mjs": "Tests that plugins wrapping the same method don't break each other.",
    # browser
    "browser/background.js": "Extension background script: adjusts Discord's security headers.",
    "browser/content.js": "Injects Sunnycord into discord.com.",
    "browser/FIREFOX.md": "How to install the extension in Firefox.",
    "browser/GMPolyfill.js": "Network requests for the userscript build.",
    "browser/icon.png": "The extension icon (the sun).",
    "browser/manifest.json": "Chrome extension manifest (Manifest V3).",
    "browser/manifestv2.json": "Firefox extension manifest (Manifest V2).",
    "browser/modifyResponseHeaders.json": "Header rules the Chrome extension applies to Discord.",
    "browser/monaco.ts": "The Quick CSS editor in the browser.",
    "browser/monacoWin.html": "Page of the Quick CSS editor window.",
    "browser/patch-worker.js": "Lets web workers load across origins.",
    "browser/Sunnycord.ts": "Browser entry point.",
    "browser/SunnycordNativeStub.ts": "Browser version of SunnycordNative, using browser storage.",
    "browser/userscript.meta.js": "Header of the Tampermonkey userscript.",
    "installer/app.manifest": "Windows manifest for the installer (DPI awareness, permissions).",
}
DESCRIPTIONS.update(FILE_DESCRIPTIONS)

# Folders that get a README.md (skipped where one already exists)
README_DIRS = ["assets", "browser", "dist", "dist_compressed", "installer", "scripts", "src", "src/api",
               # Not src/plugins: the build loads every file there as a plugin, and a README.md breaks it
               "src/components", "src/main", "src/shared", "src/utils", "src/webpack", "test",
               "linux", "patches", "packages", "badge_temp", ".github/workflows"]

# Descriptions may use any quote style, or be wrapped in t("...") for translation
PLUGIN_RE = re.compile(r'definePlugin\(\{\s*name:\s*"([^"]+)"[\s\S]{0,1500}?description:\s*(?:t\()?(["\'`])(.+?)\2', re.S)


def plugins():
    out = []
    for d in sorted((ROOT / "src/plugins").iterdir(), key=lambda p: p.name.lower()):
        if not d.is_dir():
            continue
        src = next((d / f for f in ("index.tsx", "index.ts") if (d / f).exists()), None)
        if src is None:
            continue
        m = PLUGIN_RE.search(src.read_text(encoding="utf-8"))
        name, desc = (m.group(1), m.group(3)) if m else (d.name, "")
        out.append((d.name, name, " ".join(desc.split()).replace("|", "\\|")))
    return out


def describe(rel: str) -> str:
    return DESCRIPTIONS.get(rel, "")


def listing(rel: str, link_prefix: str = "") -> str:
    """link_prefix: path from the file holding the table to `rel`'s folder ("" when the table is inside it)"""
    rows = []
    for p in sorted((ROOT / rel).iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
        if p.name == "README.md":
            continue
        child = f"{rel}/{p.name}"
        link = link_prefix + p.name
        name = f"[`{p.name}/`]({link})" if p.is_dir() else f"[`{p.name}`]({link})"
        rows.append(f"| {name} | {describe(child)} |")
    return "| Path | What it is |\n|---|---|\n" + "\n".join(rows)


def folder_readme(rel: str) -> str:
    title = rel.split("/")[-1]
    body = f"# {title}\n\n{describe(rel)}\n\n"
    if rel == "src/plugins":
        body += "Each folder is one plugin; its `index.ts(x)` calls `definePlugin()`. The full list with descriptions is in [docs/FILES.md](../../docs/FILES.md#plugins).\n\n_Generated by `scripts/generateDocs.py`._\n"
        return body
    return body + listing(rel) + "\n\n_Generated by `scripts/generateDocs.py`._\n"


def files_md() -> str:
    parts = ["# Sunnycord file map\n",
             "Every folder and file in the repository, what it does, and every plugin. "
             "Generated by `scripts/generateDocs.py`; rerun it after changes.\n",
             "## Top level\n", listing_root(), ""]
    for rel in ["src", "src/api", "src/components", "src/main", "src/shared", "src/utils", "src/webpack",
                "scripts", "installer", "browser", "test", "packages"]:
        parts += [f"## `{rel}/`\n", describe(rel) + "\n", listing(rel, f"../{rel}/"), ""]
    ps = plugins()
    parts += [f"## Plugins\n", f"{len(ps)} plugins, one folder each in `src/plugins/`.\n",
              "| Folder | Plugin | What it does |\n|---|---|---|"]
    parts += [f"| [`{d}`](../src/plugins/{d}) | **{n}** | {desc} |" for d, n, desc in ps]
    return "\n".join(parts) + "\n"


def listing_root() -> str:
    rows = []
    for p in sorted(ROOT.iterdir(), key=lambda p: (not p.is_dir(), p.name.lower())):
        if p.name in {".git", "node_modules"} or p.name.endswith(".exe") or p.name.endswith(".log"):
            continue
        name = f"[`{p.name}/`](../{p.name})" if p.is_dir() else f"[`{p.name}`](../{p.name})"
        rows.append(f"| {name} | {describe(p.name)} |")
    return "| Path | What it is |\n|---|---|\n" + "\n".join(rows)


if __name__ == "__main__":
    ps = plugins()
    assert len(ps) > 400 and sum(1 for *_, d in ps if d) > 0.9 * len(ps), "plugin descriptions not found"
    (ROOT / "docs/FILES.md").write_bytes(files_md().encode("utf-8"))
    written = 0
    for rel in README_DIRS:
        target = ROOT / rel / "README.md"
        # Rewrites READMEs this script made; leaves hand-written ones alone
        if (ROOT / rel).is_dir() and (not target.exists() or "scripts/generateDocs.py" in target.read_text(encoding="utf-8")):
            target.write_bytes(folder_readme(rel).encode("utf-8"))
            written += 1
    print(f"docs/FILES.md: {len(ps)} plugins; folder READMEs written: {written}")
