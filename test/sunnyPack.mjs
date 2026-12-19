/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import esbuild from "esbuild";
import { join } from "path";

const examples = {
    sprintPulse: "50%",
    relayOwners: "Unassigned",
    agendaClock: "18:05",
    fairTeams: "A, D",
    roundRobinBoard: "Round 3",
    queueCarousel: "Day 4 · Leo",
    pollTally: "67%",
    overlapBoard: "Tue · 2/2",
    retroBoard: "Experiments",
    deadlineDeck: "Test\n2027",
    actionRadar: "TODO ship",
    decisionLedger: "Accepted",
    sessionBudget: "15 min left",
    breakPlanner: "10:25",
    priorityGrid: "Do now",
    rosterDiff: "+ Eli",
    paragraphBridge: "sunshine today",
    echoEditor: "Line 1",
    breathMarks: "two",
    speechPacer: "150 wpm",
    threadWeaver: "1/1",
    headlineLens: "16 chars",
    outlinePocket: "  • Games",
    quoteMosaic: "— Aya",
    glossaryCards: "**Moon**",
    quizCurtain: "||4||",
    proseMirror: "gold +2",
    phraseRadar: "we play ×2",
    readingSteps: "2 words",
    acronymIndex: "CPU (2)",
    changelogPress: "**feat (1)**\n- EQ",
    pastePolish: "\"hello\" there",
    sentenceShuffle: "2. Ready?",
    questionInbox: "[ ] Ready?",
    cutSheet: "12s",
    beatMap: "2.000s",
    frameCompass: "00:00:01:15",
    streamBudget: "2.77 GB",
    canvasCrops: "1080 × 1080",
    captionClock: "00:00:03,000",
    captionCleaner: "Hello",
    chapterForge: "00:00 Intro",
    shotPlanner: "02 · Logo",
    paletteRamp: "#808080",
    contrastCoach: "21.00:1",
    themeTokens: "--sun-2: #ffbe22",
    colorHarmony: "#00ffff",
    loopTempo: "500 ms",
    mixMinutes: "06:05",
    pitchAtlas: "A4 · 440.00 Hz",
    numberSnapshot: "Median 3",
    sparkStrip: "▁▅█",
    barBoard: "Blue █████",
    deltaTrail: "50.0%",
    gapFinder: "4–5",
    movingLens: "2.00",
    outlierBeacon: "100",
    ratioMixer: "3, 7",
    columnFlip: "A | 1",
    tablePrinter: "Jo  ",
    listConflict: "1, 3",
    naturalShelf: "clip2\nclip10",
    listZipper: "b → 2",
    rangeFold: "2–5, 8",
    unitBoard: "1.00 MiB",
    serverClock: "2023-11-14",
    jsonTrail: "ui.theme",
    schemaSketch: "name · string",
    jsonTable: "day",
    keyCompare: "Changed · a",
    pairObject: "\"color\": \"amber\"",
    indentDoctor: "Line 1",
    logPulse: "WARN (1)",
    stackFold: "×2",
    cssInventory: "--sky",
    selectorWeight: "1, 1, 1",
    versionLadder: "1.0.11",
    caseKit: "solarPanel",
    codeShelf: "Block 1",
    unicodeLens: "U+2600",
    byteGauge: "4 bytes",
    localeAudit: "Missing name",
    pingProof: "[user 123]",
    emoteLedger: "wave (animated)",
    channelIndex: "Line 1",
    linkDigest: "example.org (1)",
    spoilerSafeCopy: "[spoiler 1]",
    quotePeel: "new",
    eventSlate: "**Movie night**",
    reactionBallot: "Forest",
    rulebook: "R02",
    faqDeck: "Q2 · Where?",
    patchNotesBoard: "Added (1)",
    rosterBalance: "1 open",
    countdownKit: "1799999400",
    threadLocator: "Message 789",
    channelBlueprint: "#general-chat",
    inviteChecklist: "Missing · Date"
};

const root = join(import.meta.dirname, "..");
const code = Object.keys(examples).map(key => `export * as ${key} from "./src/plugins/${key}";`).join("\n");
const { outputFiles } = await esbuild.build({
    stdin: {
        contents: `${code}
            export { default as mic } from "./src/plugins/solarMic";
            export { default as feedback, clickTone } from "./src/plugins/solarFeedback";
            export * from "./src/plugins/solarMic/engine";
            export { chime, showGreeting } from "./src/plugins/solarFeedback/welcome";
            export { menus, UserStore } from "@api/ContextMenu";
        `,
        resolveDir: root
    },
    define: { IS_REPORTER: "false" },
    write: false, format: "iife", globalName: "SunnyPack", platform: "browser", bundle: true,
    plugins: [{
        name: "discord-test-stubs",
        setup(build) {
            build.onResolve({ filter: /^(?:@api\/|@components\/|@webpack\/|@utils\/(constants|types|discord|css|misc)$)|\.css/ }, ({ path }) => path === "@components/settings/SpecialCard" ? undefined : ({ path: "discord", namespace: "mock" }));
            build.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
                contents: `
                    export const classNameFactory = () => () => "", classes = () => "", onHiddenChange = () => () => {};
                    export const UserStore = { getCurrentUser: () => null };
                    export const Settings = {}, menus = new Set(), Devs = {}, OptionType = {}, Menu = {};
                    export const addContextMenuPatch = (_, fn) => menus.add(fn);
                    export const removeContextMenuPatch = (_, fn) => menus.delete(fn);
                    export const definePluginSettings = opts => ({store:Object.fromEntries(Object.entries(opts).map(([k,v])=>[k,v.default??v.options?.find(o=>o.default)?.value]))});
                    export const getIsSunnycordHidden = () => false;
                    export function SunnycordModal(){}
                    export function UserAreaButton(){}
                    export function openModal(){}
                    export function useState(){}
                    export function useRef(){}
                    export function useEffect(){}
                    export function copyWithToast(){}
                    export function addGlobalContextMenuPatch(){}
                    export function findGroupChildrenByChildId(){}
                    export function removeGlobalContextMenuPatch(){}
                    export default plugin => plugin;
                `
            }));
        }
    }]
});
const source = outputFiles[0].text;
const { default: pack } = await import(`data:text/javascript;base64,${Buffer.from(`${source}\nexport default SunnyPack;`).toString("base64")}`);
for (const [folder, expected] of Object.entries(examples)) {
    const { transform, example, default: entry } = pack[folder];
    test(entry.name, () => {
        const result = transform(example);
        assert.equal(typeof result, "string");
        assert.ok(result.includes(expected), JSON.stringify(result));
        assert.equal(transform(example), result);
    });
}

test("All tools share one context menu and unregister on stop", () => {
    const events = new Set();
    globalThis.document = {
        addEventListener: (_, fn) => events.add(fn),
        removeEventListener: (_, fn) => events.delete(fn)
    };
    try {
        const plugins = Object.keys(examples).map(key => pack[key].default);
        assert.equal(new Set(plugins.map(p => p.name)).size, 98);
        plugins.forEach(plugin => plugin.start());
        assert.equal(pack.menus.size, 1);
        assert.equal(events.size, 1);
        plugins.reverse().forEach(plugin => plugin.stop());
        assert.equal(pack.menus.size, 0);
        assert.equal(events.size, 0);
    } finally {
        delete globalThis.document;
    }
});

test("SolarMic defaults to flat and excludes ordinary speakers", () => {
    assert.ok(pack.mic.enabledByDefault && pack.feedback.enabledByDefault);
    assert.deepEqual(pack.mic.settings.store.bands, [0, 0, 0, 0, 0]);
    assert.deepEqual(pack.safeBands([100, -12, NaN, 4]), [9, -9, 0, 4, 0]);
    const d = { kind: "audiooutput", deviceId: "example" };
    assert.equal(pack.isCable({ ...d, label: "Speakers" }), false);
    assert.equal(pack.isCable({ ...d, label: "CABLE Input (VB-Audio)" }), true);
    assert.equal(pack.isCable({ ...d, label: "CABLE Input", deviceId: "default" }), false);
});

if (process.env.SUNNYCORD_AUDIO_BROWSER) test("Real Web Audio rendering and click cleanup without microphone access", async () => {
    const { default: puppeteer } = await import("puppeteer-core");
    const browser = await puppeteer.launch({ executablePath: process.env.SUNNYCORD_AUDIO_BROWSER, headless: true });
    try {
        const page = await browser.newPage();
        await page.addScriptTag({ content: source });
        const measurements = await page.evaluate(async () => {
            const pack = window.SunnyPack;
            async function peak(render) {
                const ctx = new OfflineAudioContext(1, 9600, 48000);
                render(ctx);
                const buffer = await ctx.startRendering();
                return Math.max(...buffer.getChannelData(0).map(Math.abs));
            }
            const clicks = [];
            for (const tone of [360, 620, 880]) clicks.push(await peak(ctx => pack.clickTone(ctx, tone, 25, 1)));
            const mic = [];
            for (const bands of [pack.presets.Flat, pack.presets["Less rumble"]]) {
                mic.push(await peak(ctx => {
                    const osc = ctx.createOscillator();
                    osc.frequency.value = 40;
                    pack.equalize(ctx, osc, bands).output.connect(ctx.destination);
                    osc.start();
                }));
            }
            pack.feedback.start();
            const muted = await peak(ctx => pack.clickTone(ctx, 360, 0, 1));
            const intro = await peak(ctx => pack.chime(ctx, 40));
            const silent = await peak(ctx => pack.chime(ctx, 0));
            return { clicks, mic, muted, intro, silent };
        });
        assert.ok(measurements.intro > 0.01 && measurements.intro < 0.15);
        assert.equal(measurements.silent, 0);
        assert.equal(measurements.muted, 0);
        assert.ok(measurements.clicks.every(v => v > 0.001 && v < 0.04));
        assert.ok(measurements.mic[0] > 0.98 && measurements.mic[1] < 0.8);
        await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "no-preference" }]);
        await page.mouse.click(100, 100);
        assert.equal(await page.evaluate(() => document.body.querySelectorAll("span").length), 1);
        await page.evaluate(() => window.SunnyPack.feedback.stop());
        assert.equal(await page.evaluate(() => document.body.querySelectorAll("span").length), 0);
        await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
        await page.evaluate(() => window.SunnyPack.feedback.start());
        await new Promise(resolve => setTimeout(resolve, 50));
        await page.mouse.click(75, 75);
        assert.equal(await page.evaluate(() => document.body.querySelectorAll("span").length), 0);
        await page.evaluate(() => window.SunnyPack.feedback.stop());
        await page.evaluate(() => {
            const { feedback } = window.SunnyPack;
            window.SunnyPack.UserStore.getCurrentUser = () => ({});
            feedback.start();
            feedback.flux.CONNECTION_OPEN();
        });
        assert.equal(await page.$$eval(".sc-arrival", nodes => nodes.length), 1);
        assert.equal(await page.$eval(".sc-arrival", node => node.innerText.includes("Welcome Guest") && node.innerText.includes("Made by Suxt")), true);
        await page.keyboard.press("Escape");
        await page.evaluate(() => window.SunnyPack.feedback.flux.CONNECTION_OPEN());
        assert.equal(await page.$(".sc-arrival"), null);
        await page.evaluate(() => window.SunnyPack.feedback.stop());
    } finally {
        await browser.close();
    }
});
