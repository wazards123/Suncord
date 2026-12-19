/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./style.css";

import { addGlobalContextMenuPatch, findGroupChildrenByChildId, GlobalContextMenuPatchCallback, removeGlobalContextMenuPatch } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { UserAreaButton } from "@api/UserArea";
import { SunnycordModal } from "@components/SunnycordModal";
import { RenderModalProps } from "@sunnycord/discord-types";
import { Devs } from "@utils/constants";
import definePlugin, { OptionType } from "@utils/types";
import { Menu, openModal, useEffect, useRef, useState } from "@webpack/common";

import { equalize, frequencies, isCable, presets, safeBands } from "./engine";

const settings = definePluginSettings({
    bands: { type: OptionType.CUSTOM, default: presets.Flat }
});
let generation = 0;
let running = false;
let session: { stream: MediaStream; audio: HTMLAudioElement; ctx: AudioContext; adjust: (bands: number[]) => void; indicator: HTMLButtonElement; } | undefined;
const listeners = new Set<() => void>();

function stop() {
    generation++;
    const active = session;
    session = undefined;
    if (active) {
        active.stream.getTracks().forEach(track => track.stop());
        active.audio.onerror = null;
        active.audio.pause();
        active.audio.srcObject = null;
        active.indicator.remove();
        void active.ctx.close();
    }
    listeners.forEach(fn => fn());
}

function MicPanel(props: RenderModalProps) {
    const bands = safeBands(settings.use(["bands"]).bands);
    const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
    const [input, setInput] = useState("");
    const [sink, setSink] = useState("");
    const [status, setStatus] = useState(session ? "Routing to cable" : "Idle");
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        const idle = () => setStatus("Idle");
        listeners.add(idle);
        void navigator.mediaDevices?.enumerateDevices().then(list => {
            if (mounted.current) setDevices(list);
        }).catch(() => {});
        return () => {
            mounted.current = false;
            listeners.delete(idle);
            if (!session?.indicator.isConnected) stop();
        };
    }, []);
    function change(next: number[]) {
        settings.store.bands = [...next];
        session?.adjust(next);
    }
    async function start(route: boolean) {
        if (!running || session) return;
        const key = ++generation;
        setStatus("Starting…");
        let stream: MediaStream | undefined;
        let ctx: AudioContext | undefined;
        try {
            stream = await navigator.mediaDevices.getUserMedia({ audio: input ? { deviceId: { exact: input } } : true });
            if (key !== generation || !mounted.current) return;
            const list = await navigator.mediaDevices.enumerateDevices();
            if (key !== generation || !mounted.current) return;
            setDevices(list);
            if (route && /cable output|virtual (audio )?cable|voicemeeter|blackhole/i.test(stream.getAudioTracks()[0].label)) throw Error();
            if (route && (!list.some(d => isCable(d) && d.deviceId === sink) || !input)) throw Error();
            ctx = new AudioContext();
            const chain = equalize(ctx, ctx.createMediaStreamSource(stream), settings.store.bands);
            const audio = new Audio();
            const indicator = document.createElement("button");
            if (route) {
                const destination = ctx.createMediaStreamDestination();
                chain.output.connect(destination);
                await audio.setSinkId(sink);
                if (key !== generation) return;
                if (audio.sinkId !== sink) throw Error();
                audio.onerror = () => { if (key === generation) stop(); };
                audio.srcObject = destination.stream;
            } else {
                const quiet = ctx.createGain();
                quiet.gain.value = 0.18;
                chain.output.connect(quiet).connect(ctx.destination);
            }
            session = { stream, ctx, audio, indicator, adjust: chain.adjust };
            stream.getAudioTracks()[0].addEventListener("ended", () => { if (generation === key) stop(); }, { once: true });
            setTimeout(() => { if (key === generation && !indicator.isConnected) stop(); }, 12000);
            await ctx.resume();
            if (key !== generation) return;
            if (route) {
                await audio.play();
                if (key !== generation) return;
                indicator.className = "sc-mic-live";
                indicator.textContent = "SolarMic live · Stop";
                indicator.onclick = stop;
                document.body.append(indicator);
                setStatus("Routing to cable");
            } else {
                setStatus("Monitoring");
            }
        } catch {
            if (key === generation) {
                stop();
                setStatus("Check mic permissions and audio devices");
            }
        } finally {
            if (session?.stream !== stream) {
                stream?.getTracks().forEach(track => track.stop());
                if (ctx && ctx.state !== "closed") void ctx.close();
            }
        }
    }

    const busy = Boolean(session) || status === "Starting…";
    return (
        <SunnycordModal {...props} title="SolarMic" subtitle="Five-band microphone equalizer" size="md">
            <div className="sc-mic">
                <div className="sc-mic-presets">{Object.entries(presets).map(([name, values]) =>
                    <button key={name} aria-pressed={values.every((v, i) => v === bands[i])} onClick={() => change(values)}>{name}</button>)}</div>
                {bands.map((db, i) => <label key={i}>
                    {frequencies[i]} Hz
                    <input type="range" min={-9} max={9} value={db} onChange={e => change(bands.map((v, j) => i === j ? Number(e.currentTarget.value) : v))} />
                    <output>{db > 0 ? "+" : ""}{db} dB</output>
                </label>)}
                <select aria-label="Microphone" disabled={busy} value={input} onChange={e => setInput(e.currentTarget.value)}>
                    <option value="">System microphone</option>
                    {devices.filter(d => d.kind === "audioinput" && d.deviceId && d.label).map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                </select>
                <p>Use headphones for the 12-second local monitor. It plays your mic back quietly and saves no audio.</p>
                <button disabled={!running} onClick={() => busy ? stop() : start(false)}>{busy ? "Stop microphone" : "Monitor for 12 seconds"}</button>
                <strong role="status">{status}</strong>
                <p>For calls, choose a physical mic above and a virtual cable below. Select the matching cable output as Discord’s input. Routing keeps your mic open even when Discord is muted. Stop it with the live button.</p>
                <select aria-label="Virtual cable" disabled={busy} value={sink} onChange={e => setSink(e.currentTarget.value)}>
                    <option value="">{devices.some(isCable) ? "Choose a cable" : "No virtual cable detected · try monitoring first"}</option>
                    {devices.filter(isCable).map(d => <option key={d.deviceId} value={d.deviceId}>{d.label}</option>)}
                </select>
                <button disabled={!running || busy || !sink || !input || ["default", "communications"].includes(input)} onClick={() => start(true)}>Start live routing</button>
            </div>
        </SunnycordModal>
    );
}

function Icon({ className }: { className?: string; }) {
    return <svg className={className} width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 6v12m8-15v18m8-15v12M2 9h4m4 6h4m4-5h4" />
    </svg>;
}

const open = () => openModal(props => <MicPanel {...props} />, { modalKey: "sunnycord-mic" });
const micMenu: GlobalContextMenuPatchCallback = (nav, children) => {
    if (/^(audio-input|audio-device|voice-input|input-device|audio-settings)(-context|-menu)?$/.test(nav) || findGroupChildrenByChildId(["input-device", "input-volume", "noise-suppression"], children))
        children.push(<Menu.MenuItem id="sc-solar-mic" label="SolarMic Equalizer" action={open} />);
};

export default definePlugin({
    name: "SolarMic",
    description: "Five-band mic EQ beside your voice controls with local monitoring and optional virtual cable routing.",
    authors: [Devs.Sunnycord],
    tags: ["Voice"],
    enabledByDefault: true,
    dependencies: ["UserAreaAPI"],
    settings,
    userAreaButton: {
        icon: Icon,
        render: props => <UserAreaButton tooltipText="SolarMic Equalizer" aria-label="SolarMic Equalizer" icon={<Icon className={props.iconForeground} />} plated={props.nameplate != null} onClick={open} />
    },
    start() {
        running = true;
        addGlobalContextMenuPatch(micMenu);
        window.addEventListener("pagehide", stop);
        navigator.mediaDevices?.addEventListener("devicechange", stop);
    },
    stop() {
        running = false;
        stop();
        removeGlobalContextMenuPatch(micMenu);
        window.removeEventListener("pagehide", stop);
        navigator.mediaDevices?.removeEventListener("devicechange", stop);
    }
});
