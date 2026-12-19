/*
 * Sunnycord, a Discord client mod
 * Copyright (c) 2026 Sunnycord contributors
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import "./sunnyTools.css?screen";

import { addContextMenuPatch, NavContextMenuPatchCallback, removeContextMenuPatch } from "@api/ContextMenu";
import { getIsSunnycordHidden } from "@api/SunnycordVisibility";
import { SunnycordModal } from "@components/SunnycordModal";
import { RenderModalProps } from "@sunnycord/discord-types";
import { copyWithToast } from "@utils/discord";
import { Menu, openModal, useState } from "@webpack/common";

interface Tool {
    name: string;
    group: string;
    description: string;
    example: string;
    transform(text: string): string;
}

const tools = new Map<string, Tool>();
const limit = 8000;

function Workbench({ modal, input }: { modal: RenderModalProps; input: string; }) {
    const [query, search] = useState("");
    const [source, edit] = useState(input);
    const [selected, select] = useState("");
    const [history, remember] = useState<string[]>([]);
    const [error, showError] = useState(false);
    const list = [...tools.values()].filter(tool => [tool.group, tool.name, tool.description].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
        .sort((a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name));
    const active = list.find(tool => tool.name === selected) ?? list[0];
    let result = "";
    let problem = "";
    if (source.length > limit) problem = "Shorten your input to 8,000 characters.";
    else if (active && source.trim()) {
        try {
            result = active.transform(source);
            if (!result.trim()) problem = "No matching content. Try the example.";
            if (result.length > 64000) problem = "Result too large. Try a shorter sample.";
        } catch {
            problem = "Check your input against the example.";
        }
    }

    function replace(value: string) {
        remember([...history.slice(-9), source]);
        edit(value);
    }

    return (
        <SunnycordModal {...modal} size="md" title="Sunny Tools" subtitle="Local preview · No automatic sends or uploads">
            <div className="sc-tools">
                <input type="search" aria-label="Search enabled tools" placeholder="Search enabled tools…" value={query} onChange={e => search(e.currentTarget.value)} />
                <select aria-label="Tool" value={active?.name ?? ""} onChange={e => select(e.currentTarget.value)}>
                    {list.map(t => <option key={t.name} value={t.name}>{t.group} · {t.name}</option>)}
                </select>
                <p>{active?.description ?? "No match. Enable more tools under Plugins."}</p>
                <textarea aria-label="Input" value={source} placeholder={active?.example} onChange={e => edit(e.currentTarget.value)} />
                <div>
                    <button disabled={!active} onClick={() => replace(active.example)}>Try example</button>
                    <button disabled={!history.length} onClick={() => { edit(history.at(-1)!); remember(history.slice(0, -1)); }}>Undo</button>
                    <span>{source.length} / {limit}</span>
                </div>
                <textarea readOnly aria-label="Result" placeholder="Preview" value={problem || result} />
                <div>
                    <button disabled={!!problem || !result} onClick={() => { showError(false); void copyWithToast(result).catch(() => showError(true)); }}>Copy result</button>
                    <button disabled={!!problem || !result || result.length > limit} onClick={() => replace(result)}>Use as input</button>
                    {error && <span>Copy failed</span>}
                </div>
            </div>
        </SunnycordModal>
    );
}

const open = (input: string) => openModal(modal => <Workbench modal={modal} input={input} />, { modalKey: "sc-tools" });
const menu: NavContextMenuPatchCallback = (children, props) => {
    if (typeof props?.message?.content === "string")
        children.push(<Menu.MenuItem id="sc-tools" label="Sunny Tools" action={() => open(props.message.content)} />);
};

function shortcut(e: KeyboardEvent) {
    if (e.code !== "Period" || !(e.ctrlKey || e.metaKey) || !e.shiftKey || e.altKey || e.repeat || e.isComposing || getIsSunnycordHidden()) return;
    e.preventDefault();
    open("");
}

export function registerTool(tool: Tool) {
    if (!tools.size) {
        addContextMenuPatch("message", menu);
        document.addEventListener("keydown", shortcut);
    }
    tools.set(tool.name, tool);
}

export function unregisterTool(name: string) {
    if (tools.delete(name) && !tools.size) {
        removeContextMenuPatch("message", menu);
        document.removeEventListener("keydown", shortcut);
    }
}

export function toolLifecycle(name: string, group: string, example: string, transform: Tool["transform"]) {
    return {
        start(this: { description: string; }) {
            registerTool({ name, group, example, transform, description: this.description });
        },
        stop() {
            unregisterTool(name);
        }
    };
}
