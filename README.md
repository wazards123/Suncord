<div align="center">

<img src="assets/banner.svg" width="100%" alt="Sunnycord: a smiling pixel sun next to the words Your Discord, in the sun. 590 plugins, sunny themes, auto-updates">

A warm, fast client mod for Discord: 590 plugins, sunny themes and a brand-new settings panel, right inside the app you already use.

[![Download](https://img.shields.io/badge/Download-Windows-ff8a1f?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/wazards123/Sunnycord/releases/latest/download/SunnycordInstaller.exe)
[![Browser](https://img.shields.io/badge/Browser-Extension-ffc94a?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/wazards123/Sunnycord/releases/latest/download/SunnycordWeb.zip)
[![Release](https://img.shields.io/github/v/release/wazards123/Sunnycord?style=for-the-badge&color=e8731c)](https://github.com/wazards123/Sunnycord/releases/latest)
[![License](https://img.shields.io/badge/License-GPL--3.0-7a3410?style=for-the-badge)](LICENSE)
[![Discord](https://img.shields.io/badge/Discord-suxt-5865F2?style=for-the-badge&logo=discord&logoColor=white)](#-contact)

</div>

---

## ✨ Why Sunnycord

| | |
|---|---|
| 🔌 **590 plugins** | Message logger, translations, custom statuses, Quick CSS and hundreds more. Turn on only what you want. |
| 🎨 **Sunny themes** | Ten built-in presets (Sunnycord, Dawn, Golden Hour, Solar Flare, Desert, Eclipse, Dusk, Citrus, Ember) plus a Theme Studio to make your own. |
| 🌅 **A new look** | A warm sunset settings panel with a sunrise header, pill actions and glowing cards. |
| 🎚️ **Voice Leveler** | Evens out everyone's volume in voice chat, automatically. |
| 📋 **Copy Mentions** | Copy user, channel, role and slash-command mentions from any context menu. |
| 🔒 **Private** | No telemetry, no analytics, no account. Settings stay on your PC. |
| ⚡ **Light** | Plugins load only when you turn them on. Discord keeps its own updates. |

## New in 1.1.1

**Welcome Guest** appears once per launch with the Sunnycord sun, sparkling orbits, a short chime and the **Made by Suxt** credit. Press Esc to dismiss. Under Settings → Plugins → SolarFeedback, turn off the greeting or set its volume to zero independently of click sounds. The animation respects reduced motion.

## New in 1.1.0 · 100 new plugins

**SolarMic** adds a five-band equalizer to the lower microphone controls. It starts flat and never opens a microphone on launch. Use headphones for the 12-second monitor. For desktop calls, select your physical microphone, choose an installed virtual cable, start live routing and select the cable output in Discord. The monitor alone does not affect calls. The red stop button ends the route and closes the microphone. Muting in Discord alone does not close it.

**SolarFeedback** adds quiet click sounds and short visual pulses throughout Discord. Choose Glass, Wood or Droplet, set volume to zero to mute clicks, or turn the animation off independently. Reduced motion suppresses the pulses. Both plugins are enabled by default on new installations.

**Sunny Tools** groups 98 optional plugins under one menu. In Settings → Plugins choose **Sunny Tools** and enable any tools you want. Right-click a message or press **Ctrl+Shift+.** (**Cmd+Shift+.** on Mac) to start with a blank workspace. Search the enabled tools and use **Try example**, **Copy result**, **Use as input** or **Undo**. Processing stays in memory. Nothing is sent automatically.

| Group | Try these |
|---|---|
| Planning | FairTeams, RoundRobinBoard, AgendaClock |
| Writing | ParagraphBridge, QuizCurtain, QuestionInbox |
| Creators | BeatMap, CanvasCrops, CaptionClock |
| Data | SparkStrip, RatioMixer, ColumnFlip |
| Developer | JsonTrail, CssInventory, LocaleAudit |
| Community | EventSlate, ReactionBallot, RosterBalance |

See the [plugin catalog](docs/FILES.md#plugins). Run `pnpm testSunnyPack` to check examples and lifecycle. Set `SUNNYCORD_AUDIO_BROWSER` to the path of a Chromium executable for the synthetic Web Audio test. It uses no microphone.

## New in 1.0.10

- **SunMeet** · Enable it under Plugins, then use the sun clock in the main chat box. Choose up to five cities, set local hours and pick a call length. The planner checks the next 48 hours and flags any compromises. Picking a slot inserts Discord timestamps into your draft. Nothing is sent automatically.
- **SolarShift** · Open Theme Studio and preview the 24-hour cycle with the slider. Switch it on for Eclipse at midnight, Dawn at 06:00, your own colors at noon and Dusk at 18:00. Switching it off restores your saved look. Share codes and CSS exports still use the base design.
- **BetterTimeMention** · Try `1h 30m` or `Europe/Rome 16:00` in the time mention picker. Adapted from [Equicord](https://github.com/Equicord/Equicord/tree/5e7e680dd4dbfe865069a322565c50440948539d/src/equicordplugins/betterTimeMention) by creations.
- **MutedServersActivityBadge** · Keep activity badges on muted servers while leaving notifications muted. Adapted from [Vencord](https://github.com/Vendicated/Vencord/tree/69557744dcd57933f60172bb725d8967eb2b1b9f/src/plugins/mutedServersActivityBadge) by NiNoX.

Run `pnpm testSunnycord` for the focused tests. The two Discord patches are checked against sample module shapes. Live client compatibility still needs verification on each Discord build.

## 📥 Downloads

| Platform | File | Notes |
|---|---|---|
| 🪟 **Windows 10 / 11** | [SunnycordInstaller.exe](https://github.com/wazards123/Sunnycord/releases/latest/download/SunnycordInstaller.exe) | Stable, PTB and Canary |
| 🪟 Windows (zip) | [SunnycordInstaller.zip](https://github.com/wazards123/Sunnycord/releases/latest/download/SunnycordInstaller.zip) | Same installer, if your browser blocks the .exe |
| 🍎 **macOS** | [install.sh](install.sh) | Discord, PTB or Canary in Applications |
| 🐧 **Linux** | [install.sh](install.sh) | Official `.deb`, `.tar.gz` and Flatpak; not Snap |
| 📱 **Android / iOS** | [Open Sunny Tools](https://wazards123.github.io/Sunnycord/tools.html) | 98 tools in a standalone web app. [Add to Home Screen](mobile/README.md). Does not modify Discord mobile. |
| 🌐 **Desktop browser** | [SunnycordWeb.zip](https://github.com/wazards123/Sunnycord/releases/latest/download/SunnycordWeb.zip) | Chrome, Edge, Brave, Opera |

Desktop downloads are on the [latest release](https://github.com/wazards123/Sunnycord/releases/latest).

## 🚀 Install

> Close Discord completely first, then open it again when the installer finishes.
> Remove any other client mod (Vencord, Equicord, BetterDiscord…) before installing.

**Windows** — run `SunnycordInstaller.exe`, click **Install**, start Discord.

**macOS / Linux** — run in Terminal from this folder:

```sh
sh install.sh --install
```

**Browser** — unzip `SunnycordWeb.zip`, open `chrome://extensions`, turn on Developer mode, click **Load unpacked**, pick the folder and reload discord.com.

**Uninstall** — open the installer again and choose **Uninstall**. Your settings stay on disk in case you come back.

## 🛠️ Build it yourself

Node.js 22+ and [pnpm](https://pnpm.io).

```sh
git clone https://github.com/wazards123/Sunnycord.git
cd Sunnycord
pnpm install
pnpm build
pnpm inject
```

`pnpm watch` rebuilds while you edit, `pnpm uninject` removes the local install.

## 📂 Project structure

| Folder | What's inside |
|---|---|
| [`src/`](src) | All of Sunnycord's code: plugin APIs, settings screens, the Electron main process and the webpack patcher |
| [`src/plugins/`](src/plugins) | One folder per plugin |
| [`installer/`](installer) | The Windows installer (C#/WPF) |
| [`browser/`](browser) | The browser extension and userscript |
| [`scripts/`](scripts) | Build, release and maintenance scripts |
| [`test/`](test) | Automated tests (`pnpm test`) |
| [`assets/`](assets) | The sun logo |
| [`docs/`](docs) | Architecture notes and design decisions |

Every folder has its own README, and **[docs/FILES.md](docs/FILES.md)** describes every file and every plugin.

## 💬 Contact

Questions, ideas or bugs? Message me on Discord: **`suxt`**

## ❤️ Credits

Sunnycord is a fork of [Endcord](https://github.com/Endcord/Endcord), itself built on [Vencord](https://github.com/Vendicated/Vencord) by Vendicated and contributors, with many plugins from [Equicord](https://github.com/Equicord/Equicord). The extra plugins [CopyMentions](https://github.com/naystie/vc-copyMentions) and [VoiceLeveler](https://github.com/naystie/vc-voiceLeveler) are by Naystie. Every file keeps its authors and copyright notice. Thank you all.

## 📜 License

[GPL-3.0-or-later](LICENSE), as the code Sunnycord is built on requires.

<div align="center"><sub>Sunnycord is not affiliated with Discord Inc. Client mods are against Discord's Terms of Service; use at your own risk.</sub></div>
