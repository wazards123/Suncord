/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./styles.css";

import { ChatBarButton, ChatBarButtonFactory } from "@api/ChatButtons";
import { SunnycordModal } from "@components/SunnycordModal";
import { RenderModalProps } from "@sunnycord/discord-types";
import { Devs } from "@utils/constants";
import { insertTextIntoChatInputBox } from "@utils/discord";
import { t } from "@utils/i18n";
import definePlugin, { IconComponent } from "@utils/types";
import { openModal, useEffect, useMemo, useState } from "@webpack/common";

import { inviteText, suggestSlots, WindowPreference } from "./slots";

const MeetIcon: IconComponent = ({ width = 20, height = 20, className }) => (
    <svg width={width} height={height} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="7" />
        <path d="M12 8v4l3 2M12 1v1m0 20v1M1 12h1m20 0h1M4 4l1 1m14 14 1 1M4 20l1-1M19 5l1-1" />
    </svg>
);

const hourOptions = () => Array.from({ length: 24 }, (_, i) => <option key={i} value={i}>{String(i).padStart(2, "0")}:00</option>);
const preference = (zone: string): WindowPreference => ({ zone, start: 9, end: 22 });
const city = (zone: string) => zone.split("/").pop()!.replaceAll("_", " ");

function Planner(props: RenderModalProps) {
    const hours = useMemo(hourOptions, []);
    const local = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    const zones = useMemo(() => Array.from(new Set([local, "UTC", ...Intl.supportedValuesOf("timeZone")])), [local]);
    const [windows, setWindows] = useState(() => [preference(local), preference(local === "UTC" ? "America/New_York" : "UTC")]);
    const [minutes, setMinutes] = useState(60);
    const [now, setNow] = useState(Date.now);
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 30_000);
        return () => clearInterval(timer);
    }, []);

    const slots = useMemo(() => suggestSlots(windows, minutes, now), [windows, minutes, now]);
    const clocks = useMemo(() => windows.map(({ zone }) => new Intl.DateTimeFormat(undefined, {
        weekday: "short", hour: "2-digit", minute: "2-digit", timeZone: zone
    })), [windows]);
    const update = (index: number, values: Partial<WindowPreference>) =>
        setWindows(windows.map((row, i) => i === index ? { ...row, ...values } : row));
    const taken = (zone: string) => windows.some(row => row.zone === zone);

    return (
        <SunnycordModal {...props} size="md" title="SunMeet" subtitle={t("Plan a call in the next 48 hours. Pick a slot to insert it into your draft.")}>
            <div className="sc-meet">
                <p>{t("Choose local hours for each city. Equal hours mean all day.")}</p>
                {windows.map(({ zone, start, end }, i) => (
                    <div className="sc-meet-row" key={i}>
                        {i === 0 ? <strong>{t("You")} · {city(zone)}</strong> : (
                            <select aria-label={t("Time zone")} value={zone} onChange={e => update(i, { zone: e.currentTarget.value })}>
                                {zones.map(z => <option key={z} value={z} disabled={z !== zone && taken(z)}>{z.replaceAll("_", " ")}</option>)}
                            </select>
                        )}
                        <select aria-label={t("Start in {city}", { city: city(zone) })} value={start} onChange={e => update(i, { start: Number(e.currentTarget.value) })}>{hours}</select>
                        <span>–</span>
                        <select aria-label={t("End in {city}", { city: city(zone) })} value={end} onChange={e => update(i, { end: Number(e.currentTarget.value) })}>{hours}</select>
                        {i > 0 && <button aria-label={t("Remove {city}", { city: city(zone) })} onClick={() => setWindows(windows.filter((_, n) => n !== i))}>×</button>}
                    </div>
                ))}
                <div className="sc-meet-tools">
                    <button disabled={windows.length >= 5} onClick={() => setWindows([...windows, preference(zones.find(z => !taken(z))!)])}>{t("+ Add city")}</button>
                    <select aria-label={t("Call length")} value={minutes} onChange={e => setMinutes(Number(e.currentTarget.value))}>
                        {[30, 60, 90].map(n => <option key={n} value={n}>{n} min</option>)}
                    </select>
                </div>
                <strong aria-live="polite">{slots[0]?.misses ? t("No full overlap. Check the marked cities before choosing.") : t("Works for everyone")}</strong>
                {slots.map(({ time, fits }) => (
                    <button className="sc-meet-slot" key={time} onClick={() => {
                        if (time <= Date.now()) return setNow(Date.now());
                        insertTextIntoChatInputBox(inviteText(time, minutes));
                        props.onClose();
                    }}>
                        {windows.map(({ zone }, i) => (
                            <span key={zone} data-outside={!fits[i]}>
                                <b>{city(zone)}</b> {clocks[i].format(time)}
                                {!fits[i] && ` · ${t("Outside hours")}`}
                            </span>
                        ))}
                    </button>
                ))}
            </div>
        </SunnycordModal>
    );
}

const MeetButton: ChatBarButtonFactory = ({ isMainChat }) => isMainChat ? (
    <ChatBarButton tooltip={t("SunMeet · Find a time together")} onClick={() => openModal(props => <Planner {...props} />)} buttonProps={{ "aria-haspopup": "dialog" }}>
        <MeetIcon />
    </ChatBarButton>
) : null;

export default definePlugin({
    name: "SunMeet",
    description: "Find shared call times across up to five cities and insert a local-time invitation into your draft.",
    tags: ["Chat", "Utility"],
    authors: [Devs.Sunnycord],
    chatBarButton: { icon: MeetIcon, render: MeetButton }
});
