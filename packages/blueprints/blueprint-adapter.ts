// packages/blueprints/blueprint-adapter.ts
import { getAdapterReg } from "../../core/src/registry";
import type { I18n } from "../../core/src/i18n";
import type { BlueprintStrings } from "./blueprint-i18n";
import type {
    BlueprintAdapter, BobAdapter, PanelHandlers, PanelSavedPos, PanelState,
    KnownVillage, BuildingCatalogItem, Preview,
} from "./blueprint-types";

// ── i18n bridge ───────────────────────────────────────────────────
function getI18n(): I18n<BlueprintStrings> | null {
    const Core = window.__SEED_CORE__;
    return (Core?.Features as any)?.blueprintI18n ?? null;
}

function T<K extends keyof BlueprintStrings>(
    key: K,
    ...args: BlueprintStrings[K] extends (...a: infer A) => string ? A : never[]
): string {
    const i18n = getI18n();
    if (!i18n) return String(key);
    return i18n.t(key, ...args);
}

function getLang(): "en" | "cs" {
    return getI18n()?.getLang() ?? "en";
}

function setLang(lang: string): void {
    if (lang === "en" || lang === "cs") getI18n()?.setLang(lang);
}

// ── Building name translation bridge ──────────────────────────────
//
// Bob publishes:
//   Core.Features.BobBuilderTranslations = {
//     en: { buildingName: { castle: "Castle", quarry: "Quarry", … }, … },
//     cz: { buildingName: { castle: "Hrad", quarry: "Kamenolom", … }, … },
//   }
//   Core.Features.BobBuilderBuildingKeys = {
//     castle: "main", quarry: "stone", sawmill: "wood", …
//   }
//
// Our internal `build` key is the *value* (main, stone, …), but the
// translations use the *key* (castle, quarry, …). And Bob uses "cz"
// (not "cs") for Czech.

const FALLBACK_BUILD_TO_TRANSLATION_KEY: Readonly<Record<string, string>> = {
    main: "castle",
    stone: "quarry",
    wood: "sawmill",
    iron: "oreMine",
    storage: "warehouse",
    farm: "miller",
    hide: "hideout",
    barracks: "barracks",
    wall: "townWall",
    market: "market",
    stable: "donkeyStable",
    garage: "alchemist",
    snob: "residence",
    smith: "goldsmith",
    statue: "memorial",
};

function getBuildKeyToTranslationKey(): Record<string, string> {
    const Core = window.__SEED_CORE__;
    const keys = Core?.Features?.BobBuilderBuildingKeys as
        | Record<string, string>
        | undefined;

    if (keys && typeof keys === "object") {
        // BUILDING_KEYS is { castle: "main", quarry: "stone", … } — invert it
        const inv: Record<string, string> = {};
        for (const [translationKey, buildKey] of Object.entries(keys)) {
            if (typeof buildKey === "string") inv[buildKey] = translationKey;
        }
        if (Object.keys(inv).length > 0) return inv;
    }

    return { ...FALLBACK_BUILD_TO_TRANSLATION_KEY };
}

function getTranslatedBuildingName(buildKey: string, uiLang: "en" | "cs"): string {
    const Core = window.__SEED_CORE__;
    const tr = Core?.Features?.BobBuilderTranslations as
        | Record<string, { buildingName?: Record<string, string> }>
        | undefined;
    if (!tr || typeof tr !== "object") return "";

    // Bob's language code for Czech is "cz", not "cs".
    const bobLang = uiLang === "cs" ? "cz" : "en";
    const table = tr[bobLang]?.buildingName;
    if (!table || typeof table !== "object") return "";

    const translationKey = getBuildKeyToTranslationKey()[buildKey];
    if (!translationKey) return "";

    const val = table[translationKey];
    return typeof val === "string" ? val : "";
}

export const blueprintAdapter: BlueprintAdapter = (function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const PANEL_ID = "seed-bp-panel";
    const CAPTURE_KEY = "__seedBpCaptureHandler";

    const FALLBACK_CATALOG: BuildingCatalogItem[] = [
        { key: "main", name: "Castle", maxLevel: 50 },
        { key: "stone", name: "Quarry", maxLevel: 50 },
        { key: "wood", name: "Sawmill", maxLevel: 50 },
        { key: "iron", name: "Ore Mine", maxLevel: 50 },
        { key: "storage", name: "Warehouse", maxLevel: 50 },
        { key: "farm", name: "Miller", maxLevel: 50 },
        { key: "hide", name: "Hideout", maxLevel: 30 },
        { key: "barracks", name: "Barracks", maxLevel: 30 },
        { key: "wall", name: "Town Wall", maxLevel: 20 },
        { key: "market", name: "Market", maxLevel: 30 },
        { key: "stable", name: "Donkey Stable", maxLevel: 30 },
        { key: "garage", name: "Alchemist", maxLevel: 5 },
        { key: "snob", name: "Residence", maxLevel: 10 },
        { key: "smith", name: "Goldsmith", maxLevel: 5 },
        { key: "statue", name: "Memorial", maxLevel: 1 },
    ];

    function getStructure(): Record<string, { name?: string; maxLevel?: number; littleImg?: string }> | null {
        return (Core.Features?.BobBuilderStructure as any) || null;
    }

    function bobAdapter(): BobAdapter | undefined {
        return Core.Adapter?.KingAge?.bobTheBuilder as BobAdapter | undefined;
    }

    function el<T extends HTMLElement = HTMLElement>(id: string): T | null {
        return document.getElementById(id) as T | null;
    }

    function esc(s: unknown): string {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c] as string));
    }

    const adapter: BlueprintAdapter = {
        PANEL_ID,
        CAPTURE_KEY,
        FALLBACK_CATALOG,
        esc,

        getBuildingCatalog(): BuildingCatalogItem[] {
            const S = getStructure();
            const lang = getLang();
            const base = S
                ? Object.keys(S).map(key => ({
                    key,
                    name: S[key].name || key,
                    maxLevel: S[key].maxLevel || 1,
                }))
                : FALLBACK_CATALOG.slice();

            return base.map(b => {
                const translated = getTranslatedBuildingName(b.key, lang);
                return translated ? { ...b, name: translated } : b;
            });
        },
        getBuildingName(key: string): string {
            const translated = getTranslatedBuildingName(key, getLang());
            if (translated) return translated;
            const S = getStructure();
            if (S && S[key]) return S[key].name || key;
            const f = FALLBACK_CATALOG.find(b => b.key === key);
            return f ? f.name : key;
        },
        getBuildingMaxLevel(key: string): number {
            const S = getStructure();
            if (S && S[key]) return S[key].maxLevel || 1;
            const f = FALLBACK_CATALOG.find(b => b.key === key);
            return f ? f.maxLevel : 1;
        },
        getBuildingIconUrl(key: string): string {
            const S = getStructure();
            if (S && S[key] && S[key].littleImg) return S[key].littleImg!;
            return "";
        },

        getVillageId(): number {
            const b = bobAdapter();
            if (b && typeof b.getVillageID === "function") {
                try {
                    const v = b.getVillageID();
                    return v > 0 ? v : -1;
                } catch { /* ignore */ }
            }
            try {
                const m = window.location.href.match(/[?&]village=(\d+)/i);
                if (m) return parseInt(m[1], 10);
            } catch { /* ignore */ }
            return -1;
        },
        getGameVersion(): { big: number; mid: number; low: number } {
            const b = bobAdapter();
            if (b && typeof b.getGameVersion === "function") {
                try { return b.getGameVersion(); } catch { /* ignore */ }
            }
            return { big: 0, mid: 0, low: 0 };
        },
        getCurLevels(): Record<string, number> {
            const out: Record<string, number> = {};
            const b = bobAdapter();
            if (!b) return out;
            try {
                const modern = b.isModernStyle && b.isModernStyle("mainBuild");
                const LoB = b.getListOfBuildings && b.getListOfBuildings(modern);
                if (!LoB) return out;
                const state = {
                    curLevels: {} as Record<string, number>,
                    resources: {
                        stone: { amount: 0 }, wood: { amount: 0 },
                        iron: { amount: 0 }, workers: { amount: 0 },
                    },
                };
                b.setCurrentLevels(LoB, modern, state);
                return state.curLevels || {};
            } catch { return out; }
        },

        isBuildPage(): boolean {
            try {
                const u = new URL(window.location.href);
                if (u.searchParams.get("s") !== "build_main") return false;
                const m = u.searchParams.get("m");
                return !m || m === "build" || m === "BUILD";
            } catch { return false; }
        },

        installCaptureHandler(cb: (payload: { buildKey: string }) => void): void {
            const w = window as any;
            if (w[CAPTURE_KEY]) return;
            let lastKey = "";
            let lastTime = 0;
            const handler = (ev: Event) => {
                const target = ev.target as HTMLElement;
                let anchor = target.closest && (target.closest('a[id^="RxR_"]') as HTMLAnchorElement | null);
                let key: string | null = null;

                if (anchor) {
                    key = anchor.id.slice("RxR_".length);
                } else {
                    anchor = target.closest && (target.closest('a[href*="a=buildBuilding"]') as HTMLAnchorElement | null);
                    if (anchor) {
                        const href = anchor.getAttribute("href") || "";
                        const m = href.match(/[?&]build=([a-z]+)/i);
                        if (m) key = m[1];
                    }
                }

                if (!key) return;

                const now = Date.now();
                if (key === lastKey && now - lastTime < 250) {
                    ev.preventDefault();
                    ev.stopImmediatePropagation();
                    ev.stopPropagation();
                    return;
                }
                lastKey = key;
                lastTime = now;

                ev.preventDefault();
                ev.stopImmediatePropagation();
                ev.stopPropagation();
                try { cb({ buildKey: key }); }
                catch (e) { console.warn("[Blueprint] capture failed:", e); }
            };
            window.addEventListener("click", handler, true);
            w[CAPTURE_KEY] = handler;
        },
        removeCaptureHandler(): void {
            const w = window as any;
            const h = w[CAPTURE_KEY];
            if (!h) return;
            window.removeEventListener("click", h, true);
            delete w[CAPTURE_KEY];
        },

        isPanelOpen(): boolean {
            const p = el(PANEL_ID);
            return !!p && p.style.display !== "none";
        },
        openPanel(): void {
            const p = el(PANEL_ID);
            if (p) p.style.display = "flex";
        },
        closePanel(): void {
            const p = el(PANEL_ID);
            if (p) p.style.display = "none";
        },

        getKnownVillagesForBulk(): KnownVillage[] {
            const map = new Map<number, KnownVillage>();

            let hidden: number[] = [];
            if (Core.Modules) {
                try {
                    const raw = Core.Modules.getModuleData<unknown>("blueprint", "hiddenVillages", []);
                    hidden = Array.isArray(raw) ? raw.map(v => parseInt(String(v), 10)) : [];
                } catch { /* ignore */ }
            }
            const hiddenSet = new Set(hidden);

            function put(
                vidRaw: unknown, name: unknown, xRaw: unknown, yRaw: unknown, isAlias: boolean,
            ): void {
                const vid = parseInt(String(vidRaw), 10);
                if (!Number.isFinite(vid) || vid <= 0) return;
                if (hiddenSet.has(vid)) return;

                const rec = map.get(vid) || { vid, name: "", x: 0, y: 0 };

                if (name) {
                    if (isAlias || !rec.name) rec.name = String(name);
                }

                rec.x = parseInt(String(xRaw), 10) || rec.x || 0;
                rec.y = parseInt(String(yRaw), 10) || rec.y || 0;
                map.set(vid, rec);
            }

            // 1) localAliases
            if (Core.Modules) {
                let aliasesRaw: unknown = null;
                try { aliasesRaw = Core.Modules.getModuleData<unknown>("localAliases", "aliases", null); }
                catch { /* ignore */ }
                if (typeof aliasesRaw === "string") {
                    try { aliasesRaw = JSON.parse(aliasesRaw); }
                    catch { aliasesRaw = null; }
                }

                if (Array.isArray(aliasesRaw)) {
                    for (const v of aliasesRaw as Array<Record<string, unknown>>) {
                        if (!v || !v.name) continue;
                        put(v.vid, v.name, v.x, v.y, true);
                    }
                } else if (aliasesRaw && typeof aliasesRaw === "object") {
                    for (const [vid, name] of Object.entries(aliasesRaw as Record<string, unknown>)) {
                        put(vid, name, 0, 0, true);
                    }
                }
            }

            // 2) settlementNavigator
            if (Core.Modules) {
                let sn: unknown = null;
                try { sn = Core.Modules.getModuleData<unknown>("settlementNavigator", "villages", null); }
                catch { /* ignore */ }
                if (sn == null) {
                    try { sn = Core.Modules.getModuleData<unknown>("settlement-navigator", "villages", null); }
                    catch { /* ignore */ }
                }
                if (typeof sn === "string") {
                    try { sn = JSON.parse(sn); } catch { sn = null; }
                }
                if (Array.isArray(sn)) {
                    for (const v of sn as Array<Record<string, unknown>>) {
                        if (!v) continue;
                        let x = 0, y = 0;
                        if (v.coords) {
                            const m = String(v.coords).match(/(\d{1,3})\s*\|\s*(\d{1,3})/);
                            if (m) { x = +m[1]; y = +m[2]; }
                        }
                        put(v.vid, v.name, x, y, false);
                    }
                }
            }

            return [...map.values()].sort(
                (a, b) => (a.name || "").localeCompare(b.name || "") || a.vid - b.vid,
            );
        },

        destroyPanel(): void {
            el(PANEL_ID)?.remove();
        },

        mountPanel({ handlers, savedPos }: { handlers: PanelHandlers; savedPos: PanelSavedPos | null }): HTMLElement | null {
            const existing = el(PANEL_ID);
            if (existing) return existing;
            const panel = document.createElement("div");
            panel.id = PANEL_ID;
            panel.style.display = "none";

            if (savedPos && savedPos.left && savedPos.top) {
                panel.style.left = savedPos.left;
                panel.style.top = savedPos.top;
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            }

            panel.innerHTML = `
            <div class="bp-hdr" id="bp-hdr">
                <span class="bp-title">${esc(T("panelTitle"))}</span>
            <div class="bp-tabs">
                <div class="bp-tab is-active" id="bp-tab-builder">🏗 Blueprint</div>
                <div class="bp-tab" id="bp-tab-bob">⚒ Bob's Queue</div>
            </div>
            <span class="bp-close" id="bp-close">✕</span>
            </div>
            <div class="bp-body" id="bp-body"></div>
            <div class="bp-body" id="bp-bob-body" style="display:none;"></div>
            `;

            document.body.appendChild(panel);

            const hdr = panel.querySelector("#bp-hdr") as HTMLElement;
            let dragging = false, ox = 0, oy = 0;
            const tabBuilder = panel.querySelector("#bp-tab-builder") as HTMLElement;
            const tabBob = panel.querySelector("#bp-tab-bob") as HTMLElement;
            const bodyBuilder = panel.querySelector("#bp-body") as HTMLElement;
            const bodyBob = panel.querySelector("#bp-bob-body") as HTMLElement;
            const switchTab = (tab: "builder" | "bob") => {
                if (tab === "builder") {
                    tabBuilder.classList.add("is-active");
                    tabBob.classList.remove("is-active");
                    bodyBuilder.style.display = "flex";
                    bodyBob.style.display = "none";
                } else {
                    tabBob.classList.add("is-active");
                    tabBuilder.classList.remove("is-active");
                    bodyBuilder.style.display = "none";
                    bodyBob.style.display = "block";
                    handlers.onOpenBobQueue?.(bodyBob);
                }
            };
            tabBuilder.addEventListener("click", () => switchTab("builder"));
            tabBob.addEventListener("click", () => switchTab("bob"));
            const onDown = (ev: MouseEvent) => {
                if ((ev.target as HTMLElement).id === "bp-close") return;
                dragging = true;
                const r = panel.getBoundingClientRect();
                ox = ev.clientX - r.left;
                oy = ev.clientY - r.top;
                ev.preventDefault();
            };
            const onMove = (ev: MouseEvent) => {
                if (!dragging) return;
                panel.style.left = (ev.clientX - ox) + "px";
                panel.style.top = (ev.clientY - oy) + "px";
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                handlers.onSavePosition?.(panel.style.left, panel.style.top);
            };
            hdr.addEventListener("mousedown", onDown);
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
            (panel as any)._bpDetachDrag = () => {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
            };

            panel.querySelector("#bp-close")!.addEventListener("click", () => {
                adapter.closePanel();
                handlers.onClose?.();
            });

            return panel;
        },

        renderBody(state: PanelState, handlers: PanelHandlers): void {
            const body = el("bp-body");
            if (!body) return;

            const { blueprints, activeId, captureOn, bobAvailable, curLevels, buildPageOk } = state;

            const list = Object.values(blueprints || {}).sort(
                (a, b) => (a.name || "").localeCompare(b.name || ""),
            );
            const active = blueprints[activeId] || null;

            const opts = list.map(bp =>
                `<option value="${esc(bp.id)}" ${bp.id === activeId ? "selected" : ""}>${esc(bp.name || T("unnamed"))}</option>`,
            ).join("") || `<option value="">${esc(T("noneOption"))}</option>`;

            const steps = (active && Array.isArray(active.steps)) ? active.steps : [];
            const stepRows = steps.map((s, i) => {
                const max = adapter.getBuildingMaxLevel(s.build);
                const name = adapter.getBuildingName(s.build);
                const iconUrl = adapter.getBuildingIconUrl(s.build);
                const cur = curLevels && curLevels[s.build] != null ? curLevels[s.build] : null;
                let lvlCell = "";
                if (s.repeat) {
                    lvlCell = `<span class="bp-lvl">→ max</span>`;
                } else {
                    const targetVal = s.targetLevel ?? s.level;
                    const isDisabled = s.repeat ? "disabled" : "";
                    lvlCell = `
                        <input class="bp-lvl-inp bp-lvl-from" type="number" value="${s.level}" readonly title="${esc(T("fromLevel"))}">
                        <span class="bp-lvl">→</span>
                        <input class="bp-lvl-inp bp-lvl-to" type="number" ${isDisabled} min="${s.level}" max="${max}" value="${targetVal}" data-idx="${i}" data-target="1" title="${esc(T("toLevel"))}">
                    `;
                }

                const repeatCell = `<label class="bp-rep" title="${esc(T("repeatTitle"))}"><input type="checkbox" data-idx="${i}" ${s.repeat ? "checked" : ""}> ⟳</label>`;
                const curLabel = cur != null ? `<span class="bp-cur" title="${esc(T("currentLevel", cur))}">${esc(T("currentLevel", cur))}</span>` : "";
                const img = iconUrl ? `<img src="${esc(iconUrl)}" alt="">` : "";
                return `
                    <div class="bp-step" data-idx="${i}">
                        <span class="bp-step-i">${i + 1}.</span>
                        <span class="bp-step-ico">${img}</span>
                        <span class="bp-step-name">${esc(name)}</span>
                        ${lvlCell}
                        ${curLabel}
                        ${repeatCell}
                        <span class="bp-step-actions">
                            <button class="bp-mini" data-act="up"   data-idx="${i}" title="${esc(T("moveUp"))}"   ${i === 0 ? "disabled" : ""}>↑</button>
                            <button class="bp-mini" data-act="down" data-idx="${i}" title="${esc(T("moveDown"))}" ${i === steps.length - 1 ? "disabled" : ""}>↓</button>
                            <button class="bp-mini bp-mini-del" data-act="del" data-idx="${i}" title="${esc(T("remove"))}">✕</button>
                        </span>
                    </div>`;
            }).join("") || `<div class="bp-empty">${esc(T("noStepsYet"))}</div>`;

            const catalogOpts = adapter.getBuildingCatalog().map(b =>
                `<option value="${esc(b.key)}" data-max="${b.maxLevel}">${esc(b.name)}</option>`,
            ).join("");

            const warnBits: string[] = [];
            if (!bobAvailable) warnBits.push(`<span class="bp-warn">${esc(T("bobDisabled"))}</span>`);
            if (!buildPageOk) warnBits.push(`<span class="bp-warn">${esc(T("notBuildPage"))}</span>`);

            const langSelect = `
                <select id="bp-lang" class="bp-select" style="flex:0 0 auto;width:auto;" title="${esc(T("langTitle"))}">
                    <option value="en" ${getLang() === "en" ? "selected" : ""}>EN</option>
                    <option value="cs" ${getLang() === "cs" ? "selected" : ""}>CS</option>
                </select>
            `;

            body.innerHTML = `
    <div class="bp-pane bp-pane-bp">

        <!-- Top Toolbar -->
        <div class="bp-toolbar">
            <select id="bp-select" class="bp-select">${opts}</select>
            <button id="bp-new"   class="bp-btn" title="New blueprint">${esc(T("newBp"))}</button>
            <button id="bp-dup"   class="bp-btn" title="Duplicate" ${active ? "" : "disabled"}>${esc(T("duplicate"))}</button>
            <button id="bp-rename" class="bp-btn" title="Rename blueprint" ${active ? "" : "disabled"}>${esc(T("rename"))}</button>
            <button id="bp-del"   class="bp-btn bp-btn-danger" title="Delete" ${active ? "" : "disabled"}>${esc(T("delete"))}</button>
            ${langSelect}
        </div>
        ${warnBits.join("")}

        <!-- Action Row -->
        <div class="bp-row" style="margin-top: 4px;">
            <button id="bp-apply-bob" class="bp-btn bp-btn-primary" style="flex:1;" ${bobAvailable && steps.length ? "" : "disabled"} title="Queue these steps in Bob">
                ${esc(T("applyToBob"))}
            </button>
            <label style="display:flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;color:var(--seed-text-2);">
                <input type="checkbox" id="bp-apply-clear"> ${esc(T("clearFirst"))}
            </label>
            <button id="bp-capture" class="bp-capture ${captureOn ? "on" : "off"}" ${bobAvailable && buildPageOk ? "" : "disabled"}>
                ${captureOn ? esc(T("captureOn")) : esc(T("captureOff"))}
            </button>
            <span class="bp-count">${esc(T("steps", steps.length))}</span>
        </div>

        <!-- Steps List -->
        <div class="bp-steps" id="bp-steps">${stepRows}</div>

        <!-- Add Step Box -->
        <div class="bp-add">
            <span class="bp-add-lbl">${esc(T("addStep"))}</span>
            <select id="bp-add-build" class="bp-select">${catalogOpts}</select>
            <input id="bp-add-level" class="bp-num" type="number" min="1" value="1">
            <label class="bp-rep"><input id="bp-add-repeat" type="checkbox"> ⟳</label>
            <button id="bp-add-btn" class="bp-btn bp-btn-primary">${esc(T("addBtn"))}</button>
        </div>

        <!-- Preview -->
        <details class="bp-preview" id="bp-preview">
            <summary>${esc(T("previewTitle"))}</summary>
            <div id="bp-preview-body" class="bp-preview-body">
                <div class="bp-preview-hint">${esc(T("previewLoading"))}</div>
            </div>
        </details>

        <!-- Bulk Apply -->
        <details class="bp-bulk" id="bp-bulk">
            <summary>${esc(T("bulkTitle"))}</summary>
            <div class="bp-bulk-body">
                <input type="text" id="bp-bulk-filter" class="bp-select" placeholder="${esc(T("bulkFilterPlaceholder"))}">
                
                <div id="bp-bulk-list" class="bp-bulk-list-container">
                    <div style="color:var(--seed-text-mute); padding:8px; font-style:italic; text-align:center;">${esc(T("bulkLoading"))}</div>
                </div>
                
                <div class="bp-row">
                    <button id="bp-bulk-apply-btn" class="bp-btn bp-btn-primary" style="flex:1;">${esc(T("bulkApplyBtn"))}</button>
                    <button id="bp-bulk-select-all" class="bp-btn">${esc(T("bulkSelectAll"))}</button>
                </div>
                
                <div id="bp-bulk-status" class="bp-bulk-status"></div>
                
                <div class="bp-warn" style="margin: 0; font-size: 11px;">${T("bulkNote")}</div>
            </div>
        </details>

        <!-- Export / Import -->
        <details class="bp-export">
            <summary>${esc(T("expTitle"))}</summary>
            <div class="bp-exp-lbl">${esc(T("expCompactLabel"))}</div>
            <textarea id="bp-exp-compact" readonly></textarea>
            <div class="bp-exp-actions" style="margin-bottom: 16px;">
                <button id="bp-exp-copy-compact" class="bp-btn bp-btn-primary">${esc(T("expCopy"))}</button>
            </div>
            
            <div class="bp-exp-lbl">${esc(T("impLabel"))}</div>
            <textarea id="bp-imp-ta" placeholder='BP1.eyJuIjoi...'></textarea>
            <div class="bp-exp-actions">
                <button id="bp-imp-btn" class="bp-btn bp-btn-primary">${esc(T("impBtn"))}</button>
                <span id="bp-imp-status" class="bp-imp-status"></span>
            </div>
        </details>

    </div>
            `;

            bindBody(handlers);
        },
    };

    function bindBody(handlers: PanelHandlers): void {
        const body = el("bp-body");
        if (!body) return;

        // Language selector
        (body.querySelector("#bp-lang") as HTMLSelectElement | null)?.addEventListener("change", (e) => {
            const val = (e.target as HTMLSelectElement).value;
            setLang(val);
            handlers.onLangChange?.(val === "cs" ? "cs" : "en");
        });

        (body.querySelector("#bp-select") as HTMLSelectElement | null)?.addEventListener("change", (e) => {
            handlers.onSelect?.((e.target as HTMLSelectElement).value);
        });
        body.querySelector("#bp-new")?.addEventListener("click", () => handlers.onNew?.());
        body.querySelector("#bp-rename")?.addEventListener("click", () => handlers.onRename?.());
        body.querySelector("#bp-dup")?.addEventListener("click", () => handlers.onDuplicate?.());
        body.querySelector("#bp-del")?.addEventListener("click", () => handlers.onDelete?.());
        body.querySelector("#bp-capture")?.addEventListener("click", () => handlers.onToggleCapture?.());

        body.querySelectorAll<HTMLElement>(".bp-step").forEach(row => {
            const idx = parseInt(row.dataset.idx || "0", 10);
            row.querySelectorAll<HTMLButtonElement>(".bp-mini").forEach(btn => {
                btn.addEventListener("click", () => {
                    const act = btn.dataset.act;
                    if (act === "up") handlers.onMoveStep?.(idx, -1);
                    if (act === "down") handlers.onMoveStep?.(idx, +1);
                    if (act === "del") handlers.onRemoveStep?.(idx);
                });
            });
            (row.querySelector(".bp-rep input") as HTMLInputElement | null)?.addEventListener("change", (e) => {
                handlers.onSetStep?.(idx, { repeat: (e.target as HTMLInputElement).checked });
            });
            row.querySelectorAll<HTMLInputElement>(".bp-lvl-inp").forEach(input => {
                if (input.readOnly) return;
                input.addEventListener("change", (e) => {
                    const v = parseInt((e.target as HTMLInputElement).value, 10) || 1;
                    if (input.dataset.target) handlers.onSetStep?.(idx, { targetLevel: v });
                    else handlers.onSetStep?.(idx, { level: v });
                });
            });
        });

        // ── Bulk Apply widget ─────────────────────────────────
        const bulkList = body.querySelector("#bp-bulk-list") as HTMLElement | null;
        const bulkBtn = body.querySelector("#bp-bulk-apply-btn") as HTMLButtonElement | null;
        const bulkSelectAll = body.querySelector("#bp-bulk-select-all") as HTMLButtonElement | null;
        const bulkStatus = body.querySelector("#bp-bulk-status") as HTMLElement | null;
        const bulkFilter = body.querySelector("#bp-bulk-filter") as HTMLInputElement | null;

        if (bulkList && bulkBtn) {
            const paint = (): boolean => {
                const villages = adapter.getKnownVillagesForBulk();
                const filterText = (bulkFilter?.value || "").toLowerCase().trim();
                const filtered = villages.filter(v => {
                    if (!filterText) return true;
                    if ((v.name || "").toLowerCase().includes(filterText)) return true;
                    if (String(v.vid).includes(filterText)) return true;
                    if (v.x && v.y && `${v.x}|${v.y}`.includes(filterText)) return true;
                    return false;
                });
                if (!villages.length) {
                    bulkList.innerHTML = `<div style="color:#64748b; padding:4px;">${esc(T("bulkNoVillages"))}</div>`;
                    return false;
                }
                if (!filtered.length) {
                    bulkList.innerHTML = `<div style="color:#64748b; padding:4px;">${esc(T("bulkNoMatch"))}</div>`;
                    return true;
                }
                const currentVid = (() => {
                    try { return parseInt(new URL(location.href).searchParams.get("village") || "0", 10) || 0; }
                    catch { return 0; }
                })();

                bulkList.innerHTML = filtered.map(v => {
                    const checked = (v.vid === currentVid) ? "checked" : "";
                    const mark = (v.vid === currentVid) ? " " + T("bulkCurrentMark") : "";
                    const coord = (v.x && v.y) ? ` (${v.x}|${v.y})` : "";
                    return `
                    <div class="bp-bulk-row">
                        <label class="bp-bulk-label">
                            <input type="checkbox" class="bp-bulk-vid" value="${v.vid}" ${checked}>
                            <span class="bp-bulk-name">${esc(v.name || ("Village " + v.vid))}${esc(mark)}${esc(coord)}</span>
                            <span class="bp-bulk-vid-label">@${v.vid}</span>
                        </label>
                        <button class="bp-mini bp-mini-del bp-bulk-hide" data-vid="${v.vid}" title="${esc(T("bulkRemoveTitle"))}">✕</button>
                    </div>`;
                }).join("");

                bulkList.querySelectorAll<HTMLButtonElement>(".bp-bulk-hide").forEach(btn => {
                    btn.addEventListener("click", (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        const vid = parseInt(btn.dataset.vid || "0", 10);
                        if (!vid) return;

                        let hidden: number[] = [];
                        try {
                            const raw = Core.Modules?.getModuleData<unknown>("blueprint", "hiddenVillages", []);
                            hidden = Array.isArray(raw) ? raw.map(v => parseInt(String(v), 10)) : [];
                        } catch { /* ignore */ }

                        if (!hidden.includes(vid)) {
                            hidden.push(vid);
                            Core.Modules?.setModuleData("blueprint", "hiddenVillages", hidden);
                        }

                        paint();
                    });
                });
                return true;
            };

            if (bulkFilter) {
                bulkFilter.addEventListener("input", () => { paint(); });
            }

            if (!paint()) {
                let tries = 0;
                const iv = setInterval(() => {
                    tries++;
                    if (paint() || tries > 20) clearInterval(iv);
                }, 500);
            }

            if (bulkSelectAll) {
                bulkSelectAll.addEventListener("click", () => {
                    const boxes = bulkList.querySelectorAll<HTMLInputElement>(".bp-bulk-vid");
                    const allChecked = Array.from(boxes).every(c => c.checked);
                    boxes.forEach(c => { c.checked = !allChecked; });
                    bulkSelectAll.textContent = allChecked ? T("bulkSelectAll") : T("bulkDeselectAll");
                });
            }

            bulkBtn.addEventListener("click", () => {
                const vids = Array.from(bulkList.querySelectorAll<HTMLInputElement>(".bp-bulk-vid:checked"))
                    .map(c => parseInt(c.value, 10))
                    .filter(Number.isFinite);
                if (!vids.length) {
                    if (bulkStatus) bulkStatus.textContent = T("bulkSelectAtLeast");
                    return;
                }
                const bp = (window as any).__SEED_BP_FEATURE?.getActive?.();
                if (!bp || !bp.steps || !bp.steps.length) {
                    if (bulkStatus) bulkStatus.textContent = T("bulkNoActive");
                    return;
                }
                if (!confirm(T("bulkConfirm", bp.name, vids.length))) return;

                bulkBtn.disabled = true;
                bulkBtn.textContent = T("bulkWorking");

                Promise.resolve()
                    .then(() => handlers.onBulkApply?.(bp, vids, (msg) => {
                        if (bulkStatus) bulkStatus.textContent = msg;
                    }))
                    .catch((e: unknown) => {
                        if (bulkStatus) bulkStatus.textContent = "Error: " + (e instanceof Error ? e.message : String(e));
                    })
                    .finally(() => {
                        bulkBtn.disabled = false;
                        bulkBtn.textContent = T("bulkApplyBtn");
                    });
            });
        }

        const addBuild = body.querySelector("#bp-add-build") as HTMLSelectElement | null;
        const addLevel = body.querySelector("#bp-add-level") as HTMLInputElement | null;
        const addRepeat = body.querySelector("#bp-add-repeat") as HTMLInputElement | null;
        const syncMax = (): void => {
            if (!addBuild || !addLevel || !addRepeat) return;
            const opt = addBuild.selectedOptions[0];
            const max = parseInt(opt?.dataset.max || "50", 10) || 50;
            addLevel.max = String(max);
            if (parseInt(addLevel.value, 10) > max) addLevel.value = String(max);
            addLevel.disabled = !!addRepeat.checked;
        };
        addBuild?.addEventListener("change", syncMax);
        addRepeat?.addEventListener("change", syncMax);
        syncMax();

        body.querySelector("#bp-add-btn")?.addEventListener("click", () => {
            if (!addBuild || !addLevel || !addRepeat) return;
            const build = addBuild.value;
            const repeat = !!addRepeat.checked;
            const level = repeat ? 1 : Math.max(1, parseInt(addLevel.value, 10) || 1);
            handlers.onAddStep?.({ build, level, repeat });
        });

        body.querySelector("#bp-imp-btn")?.addEventListener("click", () => {
            const ta = body.querySelector("#bp-imp-ta") as HTMLTextAreaElement | null;
            const status = body.querySelector("#bp-imp-status") as HTMLElement | null;
            const text = (ta?.value || "").trim();
            if (!text) { if (status) status.textContent = T("impEmpty"); return; }
            const res = handlers.onImport?.(text);
            if (status) {
                status.textContent = res && res.ok
                    ? T("impOk")
                    : ("✕ " + ((res && !res.ok && res.error) || T("impFail")));
                status.style.color = res && res.ok ? "#34d399" : "#f87171";
                setTimeout(() => { status.textContent = ""; }, 2500);
            }
            if (res && res.ok && ta) ta.value = "";
        });

        body.querySelector("#bp-apply-bob")?.addEventListener("click", () => {
            const clear = !!(body.querySelector("#bp-apply-clear") as HTMLInputElement | null)?.checked;
            handlers.onApplyToBob?.(clear);
        });

        const compactTa = body.querySelector("#bp-exp-compact") as HTMLTextAreaElement | null;
        if (compactTa) {
            compactTa.value = (window as any).__SEED_BP_FEATURE?.encodeActive?.() || "";
        }
        body.querySelector("#bp-exp-copy-compact")?.addEventListener("click", async () => {
            const ta = body.querySelector("#bp-exp-compact") as HTMLTextAreaElement | null;
            if (!ta || !ta.value) return;
            try {
                await navigator.clipboard.writeText(ta.value);
                handlers.onToast?.(T("expCopied"));
            } catch {
                ta.select();
                handlers.onToast?.(T("expCopyFailed"), true);
            }
        });

        const previewEl = body.querySelector("#bp-preview") as HTMLDetailsElement | null;
        const previewBody = body.querySelector("#bp-preview-body") as HTMLElement | null;
        const renderPreview = (): void => {
            if (!previewBody) return;
            const res: Preview | undefined = (window as any).__SEED_BP_FEATURE?.computePreview?.();
            if (!res || !res.ok) {
                previewBody.innerHTML = `<div class="bp-preview-hint">${esc((res && !res.ok && res.reason) || T("previewUnavailable"))}</div>`;
                return;
            }
            if (!res.rows.length) {
                previewBody.innerHTML = `<div class="bp-preview-hint">${esc(T("previewEmpty"))}</div>`;
                return;
            }
            const fmtNum = (n: number): string => Math.round(n).toLocaleString(getLang() === "cs" ? "cs-CZ" : "en-US");
            const fmtMs = (ms: number): string => {
                const s = Math.round(ms / 1000);
                const h = Math.floor(s / 3600);
                const m = Math.floor((s % 3600) / 60);
                return h ? `${h}h ${m}m` : `${m}m`;
            };
            let html = `<table class="bp-preview-table"><thead><tr>
            <th>${esc(T("colBuilding"))}</th><th>${esc(T("colLv"))}</th><th>${esc(T("colStone"))}</th><th>${esc(T("colWood"))}</th><th>${esc(T("colIron"))}</th><th>${esc(T("colWorkers"))}</th><th>${esc(T("colTime"))}</th>
        </tr></thead><tbody>`;
            for (const row of res.rows) {
                if (row.skip) {
                    html += `<tr class="bp-preview-skip"><td colspan="7">${esc(T("alreadyAtTarget", adapter.getBuildingName(row.step.build)))}</td></tr>`;
                    continue;
                }
                const r = row.res || { stone: 0, wood: 0, iron: 0, workers: 0 };
                html += `<tr>
                <td>${esc(adapter.getBuildingName(row.step.build))}</td>
                <td>${row.from}→${row.to}${row.step.repeat ? " ⟳" : ""}</td>
                <td>${fmtNum(r.stone)}</td>
                <td>${fmtNum(r.wood)}</td>
                <td>${fmtNum(r.iron)}</td>
                <td>${fmtNum(r.workers)}</td>
                <td>${fmtMs(row.ms || 0)}</td>
            </tr>`;
            }
            html += `</tbody><tfoot><tr class="bp-preview-total">
            <td colspan="2"><b>${esc(T("totalRow"))}</b></td>
            <td>${fmtNum(res.total.stone)}</td>
            <td>${fmtNum(res.total.wood)}</td>
            <td>${fmtNum(res.total.iron)}</td>
            <td>${fmtNum(res.total.workers)}</td>
            <td>${fmtMs(res.totalMs)}${!res.timeOk ? " ⚠" : ""}</td>
        </tr></tfoot></table>`;
            previewBody.innerHTML = html;
        };

        if (previewEl) {
            renderPreview();
            previewEl.addEventListener("toggle", () => { if (previewEl.open) renderPreview(); });
        }
    }

    return adapter;
})();

// ── Publish ───────────────────────────────────────────────────────
{
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const reg = getAdapterReg();
    reg.KingAge = reg.KingAge || {};
    reg.KingAge.blueprint = blueprintAdapter;
}

// ── Re-export for adapters.d.ts ───────────────────────────────────
export type { BlueprintAdapter } from "./blueprint-types";