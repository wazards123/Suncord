/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import assert from "node:assert/strict";
import { test } from "node:test";

import esbuild from "esbuild";
import { join } from "path";

// Use the shipped logic and patch compiler. Only Discord's UI, i18n and plugin registration are stand-ins.
const root = join(import.meta.dirname, "..");
const { outputFiles } = await esbuild.build({
    stdin: {
        contents: `
            export * from "./src/plugins/sunMeet/slots";
            export * from "./src/plugins/themeStudio/solar";
            export { DISCORD_DESIGN, PRESETS } from "./src/plugins/themeStudio/design";
            export { canonicalizeReplacement } from "./src/utils/patches";
            export { default as time } from "./src/plugins/betterTimeMention";
            export { default as badge } from "./src/plugins/mutedServersActivityBadge";
        `,
        resolveDir: root
    },
    bundle: true, write: false, format: "esm", platform: "node",
    plugins: [{
        name: "discord-stubs",
        setup(build) {
            build.onResolve({ filter: /^@utils\/(constants|types|discord)$/ }, ({ path }) => ({ path, namespace: "mock" }));
            build.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
                contents: "export const Devs = {}, getIntlMessage = key => key; export default plugin => plugin;"
            }));
        }
    }]
});
const { inviteText, suggestSlots, insideWindow, solarDesign, localMinute, DISCORD_DESIGN, PRESETS, canonicalizeReplacement, time, badge } =
    await import(`data:text/javascript;base64,${Buffer.from(outputFiles[0].text).toString("base64")}`);

const windowIn = (zone, start, end) => ({ zone, start, end });
const now = Date.parse("2026-01-05T08:00:00Z");
const hour = 3600000;

test("SunMeet handles midnight, all-day windows and exclusive ends", () => {
    assert.equal(insideWindow(0, 22, 6), true);
    assert.equal(insideWindow(6, 22, 6), false);
    assert.equal(insideWindow(9, 9, 17), true);
    assert.equal(insideWindow(17, 9, 17), false);
    assert.equal(insideWindow(17, 0, 0), true);
});

test("SunMeet ranks full overlaps first, in the future, within 48 hours", () => {
    const slots = suggestSlots([windowIn("Europe/Rome", 9, 18), windowIn("America/New_York", 9, 18)], 60, now);
    assert.equal(slots[0].time, Date.parse("2026-01-05T14:00:00Z"));
    assert.equal(slots.length, 3);
    for (const [i, slot] of slots.entries()) {
        assert.deepEqual(slot.fits, [true, true]);
        assert.ok(slot.time > now && slot.time + hour <= now + 48 * hour);
        if (i) assert.ok(slot.time - slots[i - 1].time >= hour);
    }
});

test("SunMeet checks the entire call, including fractional offsets", () => {
    const nepal = [windowIn("Asia/Kathmandu", 14, 15)];
    const short = suggestSlots(nepal, 60, now)[0];
    assert.equal(short.time, now + 15 * 60000);
    assert.equal(short.misses, 0);
    assert.equal(suggestSlots(nepal, 90, now)[0].misses, 1);
});

test("SunMeet explicitly flags compromises and rejects invalid durations", () => {
    const incompatible = [windowIn("UTC", 9, 11), windowIn("Europe/Rome", 18, 19)];
    assert.equal(suggestSlots(incompatible, 30, now)[0].misses, 1);
    assert.deepEqual(suggestSlots(incompatible, 0, now), []);
    assert.deepEqual(suggestSlots([], 30, now), []);
});

test("SunMeet skips missing wall times on spring forward and accepts the repeated hour in autumn", () => {
    const spring = Date.parse("2026-03-29T00:15:00Z");
    const fall = Date.parse("2026-10-25T00:15:00Z");
    const rome = [windowIn("Europe/Rome", 2, 3)];
    assert.equal(suggestSlots(rome, 60, spring)[0].time, Date.parse("2026-03-30T00:00:00Z"));
    assert.equal(suggestSlots(rome, 90, fall)[0].time, fall + 15 * 60000);
});

test("SunMeet invitation contains only Discord timestamps, never city names", () => {
    assert.equal(inviteText(1800000000000, 90), "<t:1800000000:f> – <t:1800005400:t> (<t:1800000000:R>) ");
});

const preset = name => PRESETS.find(p => p.name === name).design;
test("SolarShift hits the four color stops and wraps seamlessly", () => {
    const base = preset("Citrus");
    for (const [minute, name] of [[0, "Eclipse"], [360, "Dawn"], [720, "Citrus"], [1080, "Dusk"], [1440, "Eclipse"]]) {
        const { background, accent } = preset(name);
        assert.deepEqual(solarDesign(base, minute), { ...base, background, accent });
    }
    assert.equal(localMinute(new Date(2026, 0, 1, 21, 17)), 1277);
});

test("SolarShift preserves saved styles and generates valid colors for every minute", () => {
    const base = Object.freeze({ ...DISCORD_DESIGN, font: "mono", glass: 16 });
    const colors = new Set();
    for (let i = 0; i < 1440; i++) {
        const result = solarDesign(base, i);
        assert.match(result.accent, /^#[0-9a-f]{6}$/);
        assert.match(result.background, /^#[0-9a-f]{6}$/);
        assert.equal(result.font, "mono");
        assert.equal(result.glass, 16);
        colors.add(result.accent);
    }
    assert.ok(colors.size > 200);
    assert.equal(base.accent, "");
});

test("BetterTimeMention prefers native matches and parses signed durations", context => {
    context.mock.method(Date, "now", () => now);
    const original = [{ description: "native" }];
    assert.equal(time.choose("30m", original), original);
    assert.equal(Number(time.choose("1h 30m", [])[0].mention.timestamp), now / 1000 + 5400);
    assert.equal(Number(time.parseQuery("-1.5 min")[0].mention.timestamp), now / 1000 - 90);
    assert.equal(time.parseQuery("30s")[0].mention.format, "S");
});

test("BetterTimeMention resolves named zones, UTC offsets and tomorrow", context => {
    context.mock.method(Date, "now", () => now);
    for (const query of ["Europe/Rome 16:00", "15:00 UTC", "1730 GMT+2:30"]) {
        assert.equal(Number(time.parseQuery(query)[0].mention.timestamp), (now + 7 * hour) / 1000);
    }
    assert.equal(Number(time.parseQuery("07:00 UTC")[0].mention.timestamp), (now + 23 * hour) / 1000);
    for (const q of ["UTC 25:00", "US/Nowhere 9:00", "a".repeat(65), "1h garbage"]) assert.equal(time.parseQuery(q), null);
});

function patched(plugin, sample) {
    const patch = plugin.patches[0];
    assert.ok(sample.includes(patch.find));
    const replacement = { ...patch.replacement };
    canonicalizeReplacement(replacement, "plugin");
    return sample.replace(replacement.match, replacement.replace);
}

test("BetterTimeMention wraps the native autocomplete result in a sample factory", () => {
    const sample = 'autocompleteInputElementType:"timestampMentionInput";let r=b(q,x);if(!r)return{mentions:[]}';
    assert.equal(patched(time, sample), sample.replace("b(q,x)", "plugin.choose(arguments[0],b(q,x))"));
});

test("MutedServersActivityBadge changes the badge condition only in the sample media store", () => {
    const sample = '"GuildMediaStateStore";let muted=m.Z.isMuted(g),visible=!muted;';
    assert.equal(patched(badge, sample), '"GuildMediaStateStore";let muted=false,visible=!muted;');
});
