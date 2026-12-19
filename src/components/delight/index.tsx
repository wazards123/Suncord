/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Vendicated and contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { getIsSunnycordHidden } from "@api/SunnycordVisibility";
import ErrorBoundary from "@components/ErrorBoundary";
import { HEART_PALETTE, HEART_ROWS, PixelArt, SUN_PALETTE, SUN_ROWS } from "@components/settings/SpecialCard";
import { classNameFactory } from "@utils/css";
import { t } from "@utils/i18n";
import { createKeySequence } from "@utils/keySequence";
import { Logger } from "@utils/Logger";
import { createRoot, useEffect, useMemo, useRef } from "@webpack/common";
import type { ReactNode } from "react";

// Easter eggs, the same ones the site has. Nothing here loads or sends anything, and everything except the idle
// yawn is triggered by something the user did. The sun's visits are the hidden plugin SunVisits

const cl = classNameFactory("ec-delight-");
const logger = new Logger("Sunnycord", "#ffd27a");

const IDLE_TIME = 90_000;
const RAIN_PIECES = 30;
const RAIN_TIME = 5_000;
const HEART_COUNT = 6;
const HEART_TIME = 1_500;
const VERSION_TAPS = 3;
const VERSION_TAP_WINDOW = 1_500;
const ROLL_TIME = 1_100;

const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];

const SHINE_PALETTE = { Y: "#FFD23F", W: "#FFF6D8", O: "#FF8A1F" };
const GLINT_ROWS = ["..Y..", "..Y..", "YYWYY", "..Y..", "..Y.."];
const DOT_ROWS = [".O.", "OYO", ".O."];

const prefersLessMotion = () => document.documentElement.classList.contains("reduce-motion") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTyping = (element: Element | null) => element instanceof HTMLElement && (element.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName));
const isSettingsTabOpen = () => document.querySelector(".vc-settings-tab") !== null;

function mount(content: ReactNode) {
    const container = document.createElement("div");
    document.body.append(container);

    const root = createRoot(container);
    root.render(<ErrorBoundary noop>{content}</ErrorBoundary>);

    return () => {
        root.unmount();
        container.remove();
    };
}

/** Sunnycord shows no mascot in the corner: the messages that used to pop up there are dropped */
export function peek(_text: string, _time?: number) { }

/** Clicking the logo only wakes it up (in its own component); nothing pops up */
export function boop() { }

/** The whole window does a barrel roll, once */
export function barrelRoll() {
    const app = document.getElementById("app-mount");
    if (!app || prefersLessMotion() || app.classList.contains(cl("roll"))) return;

    app.classList.add(cl("roll"));
    setTimeout(() => app.classList.remove(cl("roll")), ROLL_TIME);
}

/** Message for special dates, or undefined */
export function seasonalLine(date: Date) {
    const day = `${date.getMonth() + 1}-${date.getDate()}`;

    switch (day) {
        case "1-1": return t("happy new year! 🎆");
        case "2-14": return t("you're my favorite person to boop 💙");
        case "4-1": return t("the sun is a moon now. (it isn't)");
        case "10-31": return t("boo! 🎃");
        case "12-24":
        case "12-25":
        case "12-26": return t("sunny holidays! 🎄");
        default: return undefined;
    }
}

function SunshineRain() {
    const pieces = useMemo(() => Array.from({ length: RAIN_PIECES }, (_, index) => ({
        rows: index % 5 === 3 ? SUN_ROWS : index % 2 ? DOT_ROWS : GLINT_ROWS,
        palette: index % 5 === 3 ? SUN_PALETTE : SHINE_PALETTE,
        pixel: index % 5 === 3 ? 2 : 3,
        style: {
            left: `${Math.random() * 100}vw`,
            animationDuration: `${2.4 + Math.random() * 2}s`,
            animationDelay: `${Math.random() * 1.2}s`,
            "--ec-spin": `${Math.round(Math.random() * 540 - 270)}deg`
        }
    })), []);

    return <>{pieces.map(({ rows, palette, pixel, style }, index) => <span key={index} className={cl("fall")} style={style}><PixelArt rows={rows} palette={palette} pixel={pixel} /></span>)}</>;
}

export function sunshineRain() {
    if (getIsSunnycordHidden()) return;

    if (prefersLessMotion()) {
        peek(t("sunshine for everyone ☀️"));
        return;
    }

    setTimeout(mount(<SunshineRain />), RAIN_TIME);
}

/** Pixel hearts float up from an element */
export function floatHearts(element: Element) {
    if (prefersLessMotion()) return;

    const { left, top, width, height } = element.getBoundingClientRect();
    const hearts = Array.from({ length: HEART_COUNT }, (_, index) => (
        <span
            key={index}
            className={cl("heart")}
            style={{
                left: left + width / 2 - 9 + (Math.random() * 30 - 15),
                top: top + height / 3,
                animationDelay: `${index * 80}ms`,
                "--ec-drift": `${Math.round(Math.random() * 60 - 30)}px`
            } as React.CSSProperties}
        >
            <PixelArt rows={HEART_ROWS} palette={HEART_PALETTE} pixel={2} />
        </span>
    ));

    setTimeout(mount(<>{hearts}</>), HEART_TIME);
}

let versionTaps = 0;
let versionTimer: ReturnType<typeof setTimeout> | undefined;

/** Three quick clicks on the version number */
export function tapVersion() {
    versionTaps++;
    clearTimeout(versionTimer);
    versionTimer = setTimeout(() => versionTaps = 0, VERSION_TAP_WINDOW);

    if (versionTaps === VERSION_TAPS) {
        versionTaps = 0;
        peek(t("{version}, made with a lot of sunshine ☀️", { version: VERSION }));
    }
}

let yawned = false;
let greeted = false;

/** One-time message after sitting idle in a settings tab */
export function useIdleSun() {
    useEffect(() => {
        // On special dates, the first settings tab opened in the session shows the message
        if (!greeted) {
            greeted = true;
            const line = seasonalLine(new Date());
            if (line) setTimeout(() => peek(line), 1_200);
        }

        if (yawned) return;

        let timer: ReturnType<typeof setTimeout>;
        const reset = () => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (!document.hasFocus()) return reset();

                yawned = true;
                stop();
                peek(t("*yawn* still there?"));
            }, IDLE_TIME);
        };
        const events = ["pointermove", "keydown", "wheel"];
        const stop = () => {
            clearTimeout(timer);
            events.forEach(event => removeEventListener(event, reset));
        };

        events.forEach(event => addEventListener(event, reset, { passive: true }));
        reset();

        return stop;
    }, []);
}

let reachedTheEnd = false;

/** Footer for long lists, for the people who scroll all the way down */
export function EndOfListSun() {
    const marker = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (reachedTheEnd || !marker.current) return;

        const observer = new IntersectionObserver(([{ isIntersecting }]) => {
            if (!isIntersecting) return;

            reachedTheEnd = true;
            observer.disconnect();
            peek(t("you made it to the end! ☀️"));
        });

        observer.observe(marker.current);
        return () => observer.disconnect();
    }, []);

    return <div ref={marker} />;
}

export function installDelight() {
    const sunny = createKeySequence([..."sunny"], () => peek(t("you called? ☀️")));
    const konami = createKeySequence(KONAMI, () => {
        sunshineRain();
        setTimeout(() => peek(t("↑↑↓↓←→←→BA, a classic")), 1_400);
    });
    const typed = [
        createKeySequence([..."sunshine"], sunshineRain),
        createKeySequence([..."sunnycord"], () => peek(t("that's my house! 🏠"))),
        createKeySequence([..."zzz"], () => peek(t("shh… the sun is napping 💤"))),
        createKeySequence([..."do a barrel roll"], () => {
            barrelRoll();
            if (prefersLessMotion()) peek(t("consider it rolled 🌀"));
        })
    ];

    document.addEventListener("keydown", ({ key }) => {
        // Browsers send keyless events for things like autofill
        if (!key || isTyping(document.activeElement)) return;

        const pressed = key.length === 1 ? key.toLowerCase() : key;
        sunny(pressed);
        konami(pressed);
        typed.forEach(sequence => sequence(pressed));

        if (key === "?" && isSettingsTabOpen()) peek(t("psst: type \"sunshine\", or try ↑↑↓↓←→←→BA"), 5_200);
    });

    // For people who open the console
    Object.assign(window, {
        sun() {
            logger.log(`\n${SUN_ROWS.map(row => row.replace(/[Ww]/g, "█").replace(/k/g, "▓").replace(/[KE]/g, "░").replace(/P/g, "▒").replace(/\./g, " ")).join("\n")}`);
            return "☀️";
        },
        sunshine() {
            sunshineRain();
            return "🌻";
        },
        pet() {
            peek(t("*happy sunny glow*"));
            return "💙";
        },
        roll() {
            barrelRoll();
            return "🌀";
        }
    });

    logger.info("Hi there, curious one! Try sun(), sunshine(), pet() or roll() here.");
}
