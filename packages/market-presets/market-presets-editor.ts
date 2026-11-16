// packages/market-presets/market-presets-editor.ts
export { };

import type {
    MarketPresetsDomain,
    Preset,
} from "./market-presets-domain";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface EditorCssClasses {
    page: string;
    scroll: string;
    card: string;
    cardDisabled: string;
    seal: string;
    sealOn: string;
    name: string;
    resGroup: string;
    resWrap: string;
    resLabel: string;
    resInput: string;
    allLabel: string;
    del: string;
    addBtn: string;
    footerNote: string;
}

export interface EditorDeps {
    domain: MarketPresetsDomain;
    css?: EditorCssClasses;
}

const DEFAULT_CSS: EditorCssClasses = {
    page: "mp-page",
    scroll: "mp-scroll",
    card: "mp-card",
    cardDisabled: "mp-disabled",
    seal: "mp-seal",
    sealOn: "on",
    name: "mp-name",
    resGroup: "mp-res-group",
    resWrap: "mp-res-wrap",
    resLabel: "mp-res-lbl",
    resInput: "mp-res-inp",
    allLabel: "mp-all-lbl",
    del: "mp-del",
    addBtn: "mp-add-btn",
    footerNote: "mp-footer-note",
};

// ── Factory ───────────────────────────────────────────────────────
export function renderMarketPresetsEditor(
    container: HTMLElement,
    { domain, css }: EditorDeps,
): void {
    const K = css ?? DEFAULT_CSS;

    const scroll = document.createElement("div");
    scroll.className = K.scroll;

    function buildCard(preset: Preset): HTMLDivElement {
        const ref = { id: preset.id };
        const card = document.createElement("div");
        const findIdx = (data: Preset[]): number =>
            data.findIndex((p) => p.id === ref.id);

        card.className = K.card + (preset.enabled ? "" : " " + K.cardDisabled);

        // Seal (enable/disable toggle)
        const seal = document.createElement("div");
        seal.className = K.seal + (preset.enabled ? " " + K.sealOn : "");
        seal.textContent = preset.enabled ? "✦" : "·";
        seal.title = preset.enabled ? "Disable" : "Enable";
        seal.addEventListener("click", () => {
            domain.toggle(ref.id);
            const list = domain.load();
            const idx = findIdx(list);
            if (idx < 0) return;
            const on = list[idx].enabled;
            card.className = K.card + (on ? "" : " " + K.cardDisabled);
            seal.className = K.seal + (on ? " " + K.sealOn : "");
            seal.textContent = on ? "✦" : "·";
            seal.title = on ? "Disable" : "Enable";
        });

        // Name input
        const nameInp = document.createElement("input");
        nameInp.type = "text";
        nameInp.className = K.name;
        nameInp.value = preset.label || "";
        nameInp.maxLength = 8;
        nameInp.addEventListener("input", () => {
            domain.update(ref.id, { label: nameInp.value });
        });

        card.appendChild(seal);
        card.appendChild(nameInp);

        // Resource inputs OR "sends all" label
        if (preset.isAll) {
            const lbl = document.createElement("div");
            lbl.className = K.allLabel;
            lbl.textContent = "Sends all resources (up to donkey capacity)";
            card.appendChild(lbl);
        } else {
            const resGroup = document.createElement("div");
            resGroup.className = K.resGroup;

            const resDefs: Array<{ key: "stone" | "wood" | "ore"; label: string }> = [
                { key: "stone", label: "Stone" },
                { key: "wood", label: "Wood" },
                { key: "ore", label: "Ore" },
            ];

            for (const res of resDefs) {
                const w = document.createElement("div");
                w.className = K.resWrap;
                w.dataset.res = res.key;

                const lbl = document.createElement("div");
                lbl.className = K.resLabel;
                lbl.textContent = res.label;

                const inp = document.createElement("input");
                inp.type = "number";
                inp.className = K.resInput;
                inp.min = "0";
                inp.max = "9999999";
                inp.value = String(preset[res.key] ?? 0);
                inp.addEventListener("input", () => {
                    const v = parseInt(inp.value, 10) || 0;
                    domain.update(ref.id, { [res.key]: v } as Partial<Preset>);
                });

                w.appendChild(lbl);
                w.appendChild(inp);
                resGroup.appendChild(w);
            }

            card.appendChild(resGroup);
        }

        // Delete button
        const del = document.createElement("div");
        del.className = K.del;
        del.textContent = "✕";
        del.title = "Remove preset";
        del.addEventListener("click", () => {
            domain.remove(ref.id);
            card.remove();
        });
        card.appendChild(del);

        return card;
    }

    domain.load().forEach((preset) => scroll.appendChild(buildCard(preset)));

    // Add-new button
    const addBtn = document.createElement("div");
    addBtn.className = K.addBtn;
    addBtn.innerHTML = `<span style="font-size:14px;line-height:1;">＋</span> Add Preset`;
    addBtn.addEventListener("click", () => {
        const newPreset: Preset = {
            id: domain.newId(),
            label: "New",
            isAll: false,
            enabled: true,
            stone: 10000,
            wood: 10000,
            ore: 10000,
        };
        domain.add(newPreset);
        const newCard = buildCard(newPreset);
        scroll.insertBefore(newCard, addBtn);
        newCard.querySelector<HTMLInputElement>("." + K.name)?.focus();
        setTimeout(() => { scroll.scrollTop = scroll.scrollHeight; }, 50);
    });

    scroll.appendChild(addBtn);
    container.appendChild(scroll);

    const note = document.createElement("div");
    note.className = K.footerNote;
    note.textContent = "Each preset appears as a button on the Market page.";
    container.appendChild(note);
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.renderMarketPresetsEditor = renderMarketPresetsEditor;