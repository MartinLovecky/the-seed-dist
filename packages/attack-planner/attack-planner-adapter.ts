// packages/attack-planner/attack-planner-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Constants ─────────────────────────────────────────────────────
const PANEL_ID = "seed_ap2_panel";
const LOG_ID = "seed_ap2_log";

export const TROOP_KEYS = [
    "farmer", "sword", "spear", "axe", "bow", "spy",
    "light", "heavy", "ram", "kata", "snob",
] as const;
export type TroopKey = typeof TROOP_KEYS[number];

export const TROOP_LABELS: Readonly<Record<TroopKey, string>> = Object.freeze({
    farmer: "Militia", sword: "Templar", spear: "Squire",
    axe: "Berserker", bow: "Longbow", spy: "Spy",
    light: "Crusader", heavy: "Black Knt", ram: "Ram",
    kata: "Trebuchet", snob: "Count",
});

export const KATA_TARGETS: Readonly<Record<string, string>> = Object.freeze({
    main: "Castle", stone: "Quarry", wood: "Sawmill", iron: "Ore Mine",
    storage: "Warehouse", farm: "Miller", barracks: "Barracks",
    wall: "Town Wall", stable: "Donkey Stable", market: "Market",
    garage: "Alchemist", snob: "Residence", smith: "Goldsmith",
    statue: "Memorial",
});

export const HL_PALETTE: readonly string[] = [
    "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
    "#3b82f6", "#8b5cf6", "#ec4899", "#78716c", "#ffffff",
];

// ── Public types ──────────────────────────────────────────────────
export type SendMode = "attack" | "support" | "silentspy";
export type KataTarget = keyof typeof KATA_TARGETS;
export type HighlightMode = "target" | "start";
export type StartMode = "dropdown" | "coords";
export type ActiveTab = "planner" | "executor" | "highlight" | "cleaner" | "presets";

export interface HlRule { coord: string; colour: string; }

export interface TroopPreset {
    id: string;
    name: string;
    troops: Record<TroopKey, number>;
}

export interface FormDefaults {
    action: string;
    start_x: string; start_y: string;
    day: string; month: string; year: string;
    hour: string; minute: string; second: string;
    troops: Record<TroopKey, string>;
    ownlist: HTMLSelectElement | null;
}

export interface SavedPanelState {
    panelPos: { left?: string; top?: string; w?: string; h?: string };
    fontSize: number;
    activeTab: ActiveTab | string;
    targets: string;
    sendMode: SendMode;
    kataTarget: KataTarget;
    useKata: boolean;
    startMode: StartMode;
    multi: boolean;
    multiSel: string;
    autoref: boolean;
    earlyMs: number;
    prefetchMs: number;
    staggerMs: number;
    arThresh: number;
    hlMode: HighlightMode;
    hlRules: HlRule[];
    debug: boolean;
    presets: TroopPreset[];
    lastPresetId: string;
}

export interface PlannerRow {
    uid: string;
    href: string;
    startTimeText: string;
    arrivalText: string;
    targetDate: Date;
    sendMode: SendMode;
    kataTarget: KataTarget;
    sx: number; sy: number; tx: number; ty: number;
    troops: Record<string, number>;
}

export interface OwnlistOption { value: string; label: string; }

export interface SendModeLookup {
    (sx: string, sy: string, tx: string, ty: string,
        arrivalText: string, urlParams: URLSearchParams): { mode: SendMode; kata: KataTarget };
}

export interface PanelStatusHandles {
    panel: HTMLDivElement;
    setCount(text: string): void;
    setPlannerStatus(msg: string, err?: boolean): void;
    setPlannerProgress(done: number, total: number): void;
    setCleanerStatus(msg: string, err?: boolean): void;
    setCleanerCount(text: string): void;
    setAutoRefLabel(on: boolean): void;
    setPlannerButtons(opts: { planAllDisabled?: boolean; test1Disabled?: boolean; stopDisabled?: boolean }): void;
    setCleanerButton(label: string, disabled: boolean): void;
    setSliders(opts: { earlyMs?: number; prefetchMs?: number; staggerMs?: number; arSec?: number }): void;
    toggleVisibility(): void;
    detach(): void;
    updatePresets(presets: TroopPreset[], lastId: string): void;
    _panel: HTMLDivElement;
}

export interface FormAccessors {
    getStartX(): number | null;
    getStartY(): number | null;
    setStart(x: number, y: number): void;
    getMultiChecked(): boolean;
    getMultiSelection(): Array<{ x: number; y: number }>;
    getTargetsRaw(): string;
    getArrivalFields(): { day: string; month: string; year: string; hour: string; minute: string; second: string };
    getSendMode(): SendMode;
    getKataEnabled(): boolean;
    getKataTarget(): KataTarget;
    getTroops(): Record<TroopKey, number>;
    setTroops(troops: Record<TroopKey, number>): void;
    setPlannerStatus(msg: string, err?: boolean): void;
    setPlannerProgress(done: number, total: number): void;
    setPlannerButtons(opts: { planAllDisabled?: boolean; test1Disabled?: boolean; stopDisabled?: boolean }): void;
    getNewHlInput(): HTMLInputElement | null;
    getHlPaletteColour(): string;
    getPresetNameInput(): HTMLInputElement | null;
    setPresetNameInput(val: string): void;
    getPresetSelectedId(): string;
    setPresetSelectedId(id: string): void;
}

export interface MountPanelOpts {
    defaults: FormDefaults;
    savedState: SavedPanelState;
    onClose(): void;
    onSavePanelPos(left: string, top: string, w: string, h: string): void;
    onSaveSetting(key: string, value: unknown): void;
    onSaveHlRules(rules: HlRule[]): void;
    onPlan1(): void;
    onPlanAll(): void;
    onStop(): void;
    onCopyPage(): void;
    onStartSelChanged?(x: number, y: number): void;
    onAutoRefToggle(): void;
    onCleanerStart(): void;
    onAddHlRule(): void;
    onClearHlRules(): void;
    onHighlightChanged?(): void;
    renderHlRows?(rules: HlRule[]): void;
    getAlias?(coordStr: string): string | null;
    getOwnlistOptions(): OwnlistOption[];
    onSavePreset(): void;
    onDeletePreset(id: string): void;
    onApplyPreset(id: string): void;
}

export interface AttackPlannerAdapter {
    readonly TROOP_KEYS: readonly TroopKey[];
    readonly TROOP_LABELS: Readonly<Record<TroopKey, string>>;
    readonly KATA_TARGETS: Readonly<Record<string, string>>;
    readonly HL_PALETTE: readonly string[];
    form: FormAccessors;
    el(id: string): HTMLElement | null;
    esc(s: unknown): string;
    getPlannerForm(): HTMLFormElement | null;
    readFormDefaults(): FormDefaults | null;
    mountPanel(opts: MountPanelOpts): PanelStatusHandles | null;
    renderHlRows(rules: HlRule[]): void;
    getSelectedHlColour(): string;
    applyHighlights(rules: HlRule[], mode: HighlightMode): void;
    clearHighlights(): void;
    parsePlannerRows(serverNow: () => number, lookupSendMode: SendModeLookup): PlannerRow[];
    collectDeleteLinks(): string[];
    getAttackPlanerUrl(): string;
    parseDeleteLinksFromHtml(html: string): string[];
    refreshDropdowns(
        getAliasByCoords: (coordStr: string) => string | null,
        getSettlementOrder: () => string[],
        getCoordToVid: () => Record<string, string>,
    ): void;
    appendLog(lines: Array<{ msg: string; isErr: boolean; ts: Date }>): void;
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function el(id: string): HTMLElement | null { return document.getElementById(id); }

function esc(s: unknown): string {
    return String(s ?? "")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;")
        .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function getPlannerForm(): HTMLFormElement | null {
    return document.querySelector<HTMLFormElement>('form[name="kingsage"]');
}

function readFormDefaults(): FormDefaults | null {
    const f = getPlannerForm();
    if (!f) return null;
    const g = (n: string): string => f.querySelector<HTMLInputElement>(`input[name="${n}"]`)?.value ?? "";
    const troops = {} as Record<TroopKey, string>;
    for (const k of TROOP_KEYS) troops[k] = g(k) || "0";
    return {
        action: f.action,
        start_x: g("start_x"), start_y: g("start_y"),
        day: g("day"), month: g("month"), year: g("year"),
        hour: g("hour"), minute: g("minute"), second: g("second"),
        troops, ownlist: f.querySelector<HTMLSelectElement>("#ownlist"),
    };
}

function getSelectedHlColour(): string {
    const sel = el("ap2_hlpal")?.querySelector<HTMLElement>(".ap2-swatch.sel");
    return sel?.dataset.c ?? HL_PALETTE[0] ?? "#ffffff";
}

function getFormAccessors(): FormAccessors {
    const asInput = (id: string): HTMLInputElement | null => document.getElementById(id) as HTMLInputElement | null;
    const asSelect = (id: string): HTMLSelectElement | null => document.getElementById(id) as HTMLSelectElement | null;

    return {
        getStartX(): number | null {
            const v = asInput("ap2_sx")?.value; if (!v) return null;
            const n = Number(v); return Number.isFinite(n) ? n : null;
        },
        getStartY(): number | null {
            const v = asInput("ap2_sy")?.value; if (!v) return null;
            const n = Number(v); return Number.isFinite(n) ? n : null;
        },
        setStart(x, y) {
            const sx = asInput("ap2_sx"); const sy = asInput("ap2_sy");
            if (sx) sx.value = String(x); if (sy) sy.value = String(y);
        },
        getMultiChecked() { return asInput("ap2_multi")?.checked ?? false; },
        getMultiSelection() {
            const box = document.getElementById("ap2_multibox"); if (!box) return [];
            return Array.from(box.querySelectorAll<HTMLInputElement>('input[data-coords="1"]:checked'))
                .map((c) => {
                    const m = (c.value || "").match(/^(\d+)\|(\d+)$/);
                    return m ? { x: Number(m[1]), y: Number(m[2]) } : null;
                })
                .filter((v): v is { x: number; y: number } => v !== null);
        },
        getTargetsRaw() { return (document.getElementById("ap2_targets") as HTMLTextAreaElement | null)?.value ?? ""; },
        getArrivalFields() {
            return {
                day: asInput("ap2_day")?.value ?? "",
                month: asInput("ap2_month")?.value ?? "",
                year: asInput("ap2_year")?.value ?? "",
                hour: asInput("ap2_hour")?.value ?? "",
                minute: asInput("ap2_min")?.value ?? "",
                second: asInput("ap2_sec")?.value ?? "",
            };
        },
        getSendMode() {
            const v = asSelect("ap2_sendmode")?.value ?? "attack";
            return (v === "support" || v === "silentspy") ? v : "attack";
        },
        getKataEnabled() { return asInput("ap2_use_kata")?.checked ?? false; },
        getKataTarget() {
            const v = asSelect("ap2_katatarget")?.value ?? "main";
            return (v in KATA_TARGETS) ? (v as KataTarget) : "main";
        },
        getTroops() {
            const out = {} as Record<TroopKey, number>;
            for (const k of TROOP_KEYS) out[k] = parseInt(asInput("ap2_t_" + k)?.value ?? "0", 10) || 0;
            return out;
        },
        setTroops(troops: Record<TroopKey, number>) {
            for (const k of TROOP_KEYS) {
                const i = asInput("ap2_t_" + k);
                if (i) i.value = String(troops[k] || 0);
            }
        },
        setPlannerStatus(msg, err) {
            const s = document.getElementById("ap2_status"); if (!s) return;
            s.textContent = msg; s.className = "ap2-status " + (err ? "err" : "ok");
        },
        setPlannerProgress(done, total) {
            const b = document.getElementById("ap2_progbar"); const t = document.getElementById("ap2_progtxt");
            if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
            if (t) t.textContent = `${done} / ${total}`;
        },
        setPlannerButtons(o) {
            const pa = document.getElementById("ap2_planall") as HTMLButtonElement | null;
            const t1 = document.getElementById("ap2_test1") as HTMLButtonElement | null;
            const st = document.getElementById("ap2_stop") as HTMLButtonElement | null;
            if (pa && o.planAllDisabled !== undefined) pa.disabled = o.planAllDisabled;
            if (t1 && o.test1Disabled !== undefined) t1.disabled = o.test1Disabled;
            if (st && o.stopDisabled !== undefined) st.disabled = o.stopDisabled;
        },
        getNewHlInput() { return asInput("ap2_hlnew"); },
        getHlPaletteColour() { return getSelectedHlColour(); },
        getPresetNameInput() { return asInput("ap2_preset_name"); },
        setPresetNameInput(val: string) { const i = asInput("ap2_preset_name"); if (i) i.value = val; },
        getPresetSelectedId() { return asSelect("ap2_preset_sel")?.value ?? ""; },
        setPresetSelectedId(id: string) {
            const s = asSelect("ap2_preset_sel");
            if (s) s.value = id;
        }
    };
}

// ── Panel ─────────────────────────────────────────────────────────
function mountPanel(opts: MountPanelOpts): PanelStatusHandles | null {
    if (el(PANEL_ID)) return null;
    const { defaults, savedState } = opts;
    if (!defaults) return null;

    const panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.classList.add("seed-ap-visible");

    try {
        const p = savedState.panelPos || {};
        if (p.left) panel.style.left = p.left;
        if (p.top) panel.style.top = p.top;
        if (p.w) panel.style.width = p.w;
        if (p.h) panel.style.height = p.h;
        if (!p.left && !p.top) { panel.style.right = "60px"; panel.style.bottom = "60px"; }
    } catch { panel.style.right = "60px"; panel.style.bottom = "60px"; }

    const fs = savedState.fontSize || 12;
    panel.style.fontSize = fs + "px";
    const activeTab = savedState.activeTab || "planner";

    let ownOpts = '<option value="">— select —</option>';
    let ownChecks = "";
    if (defaults.ownlist) {
        const aliased = opts.getOwnlistOptions();
        ownOpts = aliased.map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`).join("");
        const savedSel = new Set((savedState.multiSel || "").split(",").filter(Boolean));
        ownChecks = aliased.filter((o) => (o.value || "").includes("|"))
            .map((o) => `<label data-name="${esc(o.label.toLowerCase())}"><input type="checkbox" data-coords="1" value="${esc(o.value)}" ${savedSel.has(o.value) ? "checked" : ""}>${esc(o.label)}</label>`).join("");
    }

    const smDef = savedState.sendMode || "attack";
    const ktDef = savedState.kataTarget || "main";
    const useKataDef = savedState.useKata;
    const multiOn = savedState.multi;
    const debugOn = !!savedState.debug;

    panel.innerHTML = `
<div class="ap2-hdr">
    <span class="ap2-title">⚔ Attack Planner</span>
    <span id="ap2_count" class="ap2-count"></span>
    <label class="ap2-debug-wrap" title="Enable verbose debug logging"><input type="checkbox" id="ap2_debug" ${debugOn ? "checked" : ""}>🐞</label>
    <span class="ap2-close" id="ap2_close">✕</span>
</div>
<div class="ap2-tabs">
    <div class="ap2-tab${activeTab === "planner" ? " active" : ""}" data-tab="planner">Planner</div>
    <div class="ap2-tab${activeTab === "executor" ? " active" : ""}" data-tab="executor">Executor</div>
    <div class="ap2-tab${activeTab === "highlight" ? " active" : ""}" data-tab="highlight">Highlight</div>
    <div class="ap2-tab${activeTab === "cleaner" ? " active" : ""}" data-tab="cleaner">Cleaner</div>
    <div class="ap2-tab${activeTab === "presets" ? " active" : ""}" data-tab="presets">Presets</div>
</div>
<div class="ap2-body">
    <div class="ap2-pane${activeTab === "planner" ? " active" : ""}" data-pane="planner">
        
        <div class="ap2-row" style="justify-content: space-between; margin-bottom: 2px;">
            <span class="ap2-lbl" style="margin-bottom:0;">Start Village</span>
            <label class="ap2-radio-label" style="font-weight:700; color:var(--seed-text);">
                <input type="checkbox" id="ap2_multi" ${multiOn ? "checked" : ""}> Multi-Select
            </label>
        </div>

        <select id="ap2_startsel" class="ap2-select is-full">${ownOpts}</select>
        
        <div id="ap2_multibox" class="ap2-multibox" style="display:none;">
            <div class="ap2-multi-header">
                <input type="text" id="ap2_multi_search" class="ap2-input" placeholder="Search villages..." style="flex:1; font-size:11px; height:26px;">
                <label style="font-size:10px; display:flex; align-items:center; gap:4px; cursor:pointer; margin-left:6px; white-space:nowrap;">
                    <input type="checkbox" id="ap2_multi_all"> Select All
                </label>
            </div>
            <div class="ap2-multi-list">
                ${ownChecks}
            </div>
        </div>

        <div class="ap2-row">
            <span class="ap2-lbl is-tiny">x</span><input id="ap2_sx" class="ap2-input is-coord" value="${esc(defaults.start_x)}">
            <span class="ap2-lbl is-tiny">y</span><input id="ap2_sy" class="ap2-input is-coord" value="${esc(defaults.start_y)}">
            <button class="ap2-btn is-tiny" id="ap2_copyfp">Copy page</button>
        </div>
        <div class="ap2-row is-top">
            <span class="ap2-lbl">Targets</span>
            <textarea id="ap2_targets" class="ap2-ta" placeholder="514|517&#10;520|520">${esc(savedState.targets || "")}</textarea>
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Arrival</span>
            <div class="ap2-arrival">
                <input id="ap2_day" class="ap2-input" value="${esc(defaults.day)}"><span>.</span>
                <input id="ap2_month" class="ap2-input" value="${esc(defaults.month)}"><span>.</span>
                <input id="ap2_year" class="ap2-input yr" value="${esc(defaults.year)}"><span>–</span>
                <input id="ap2_hour" class="ap2-input" value="${esc(defaults.hour)}"><span>:</span>
                <input id="ap2_min" class="ap2-input" value="${esc(defaults.minute)}"><span>:</span>
                <input id="ap2_sec" class="ap2-input" value="${esc(defaults.second)}">
            </div>
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Send as</span>
            <select id="ap2_sendmode" class="ap2-select is-md">
                <option value="attack" ${smDef === "attack" ? "selected" : ""}>⚔ Attack</option>
                <option value="support" ${smDef === "support" ? "selected" : ""}>🛡 Support</option>
                <option value="silentspy" ${smDef === "silentspy" ? "selected" : ""}>👁 Silent Spy</option>
            </select>
            <div class="ap2-kata-wrap">
                <label class="ap2-kata-label" title="Enable Trebuchet Target"><input type="checkbox" id="ap2_use_kata" class="ap2-kata-check" ${useKataDef ? "checked" : ""}>🎯</label>
                <select id="ap2_katatarget" class="ap2-select${useKataDef ? "" : " is-disabled"}" style="min-width:90px;">
                    ${Object.entries(KATA_TARGETS).map(([val, label]) => `<option value="${val}" ${val === ktDef ? "selected" : ""}>${label}</option>`).join("")}
                </select>
            </div>
        </div>
        <div class="ap2-preset-row" style="margin-top: 6px;">
            <span class="ap2-lbl">Preset</span>
            <select id="ap2_preset_sel" class="ap2-select" style="flex:1;"></select>
            <button class="ap2-btn" id="ap2_preset_apply">Apply</button>
        </div>
        <div class="ap2-units">
            ${TROOP_KEYS.map((k) => `<div class="ap2-unit-cell"><span class="ap2-ulbl">${TROOP_LABELS[k]}</span><input id="ap2_t_${k}" class="ap2-input" type="number" min="0" value="${esc(defaults.troops[k])}"></div>`).join("")}
        </div>
        <div class="ap2-row is-actions">
            <button class="ap2-btn" id="ap2_test1">Plan 1</button>
            <button class="ap2-btn primary" id="ap2_planall">Plan All</button>
            <button class="ap2-btn" id="ap2_stop" disabled>Stop</button>
        </div>
        <div class="ap2-progress"><div id="ap2_progbar" class="ap2-progress-bar"></div></div>
        <div id="ap2_progtxt" class="ap2-progtxt">0 / 0</div>
        <div id="ap2_status" class="ap2-status"></div>
    </div>
    <div class="ap2-pane${activeTab === "executor" ? " active" : ""}" data-pane="executor">
        <div id="ap2_autoref" class="ap2-autoref">Auto-Refresh: OFF</div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Lead (Ping)</span><input id="ap2_sl_early" type="range" min="0" max="2000" step="50"><span id="ap2_v_early" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Pre-fetch</span><input id="ap2_sl_pf" type="range" min="1000" max="10000" step="500"><span id="ap2_v_pf" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Stagger</span><input id="ap2_sl_st" type="range" min="0" max="200" step="5"><span id="ap2_v_st" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Refresh ></span><input id="ap2_sl_ar" type="range" min="5" max="300" step="5"><span id="ap2_v_ar" class="ap2-slider-val"></span></div>
        <div id="${LOG_ID}" class="ap2-log-wrap"><div class="ap2-empty">Scanning planner…</div></div>
    </div>
    <div class="ap2-pane${activeTab === "highlight" ? " active" : ""}" data-pane="highlight">
        <div class="ap2-row is-tight">
            <span class="ap2-lbl">Match</span>
            <label class="ap2-radio-label"><input type="radio" name="ap2_hlm" value="target" ${(savedState.hlMode || "target") === "target" ? "checked" : ""}> Target</label>
            <label class="ap2-radio-label"><input type="radio" name="ap2_hlm" value="start" ${(savedState.hlMode || "target") === "start" ? "checked" : ""}> Start</label>
        </div>
        <div id="ap2_hlrows"></div>
        <div class="ap2-row is-mt-sm">
            <input id="ap2_hlnew" class="ap2-input is-hl-new" placeholder="xxx|xxx">
            <div class="ap2-palette" id="ap2_hlpal"></div>
        </div>
        <div class="ap2-row is-mt-xs">
            <button class="ap2-btn" id="ap2_hladd">+ Add</button>
            <button class="ap2-btn is-right" id="ap2_hlclear">Clear</button>
        </div>
        <div class="ap2-hint">Rows matching coords get coloured backgrounds.</div>
    </div>
    <div class="ap2-pane${activeTab === "cleaner" ? " active" : ""}" data-pane="cleaner">
        <div class="ap2-cleaner-info">Deletes all planned entries from the Attack Planner. Handles pagination automatically.</div>
        <div id="ap2_cleaner_count" class="ap2-cleaner-count"></div>
        <button class="ap2-btn danger is-full-lg" id="ap2_clearall">🗑 Clear All Attacks</button>
        <div id="ap2_cleaner_status" class="ap2-status is-mt-md"></div>
    </div>
    <div class="ap2-pane${activeTab === "presets" ? " active" : ""}" data-pane="presets">
        <div class="ap2-cleaner-info">Save your current planner troops as a preset.</div>
        <div class="ap2-row">
            <input id="ap2_preset_name" class="ap2-input" placeholder="Preset Name..." style="flex:1;">
            <button class="ap2-btn primary" id="ap2_preset_save">Save</button>
        </div>
        <div id="ap2_preset_list" class="ap2-preset-list"></div>
    </div>
</div>`;
    document.body.appendChild(panel);

    // Tabs
    panel.querySelectorAll<HTMLElement>(".ap2-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            panel.querySelectorAll(".ap2-tab").forEach((t) => t.classList.remove("active"));
            panel.querySelectorAll(".ap2-pane").forEach((p) => p.classList.remove("active"));
            tab.classList.add("active");
            panel.querySelector<HTMLElement>(`.ap2-pane[data-pane="${tab.dataset.tab}"]`)?.classList.add("active");
            opts.onSaveSetting("activeTab", tab.dataset.tab ?? "planner");
        });
    });

    el("ap2_close")?.addEventListener("click", () => { panel.classList.remove("seed-ap-visible"); opts.onClose(); });

    // Dragging & Resize
    panel.addEventListener("wheel", (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        let fsz = parseInt(panel.style.fontSize, 10) || 12;
        fsz = Math.max(7, Math.min(16, fsz + (e.deltaY < 0 ? 1 : -1)));
        panel.style.fontSize = fsz + "px";
        opts.onSaveSetting("fontSize", fsz);
    }, { passive: false });

    const hdr = panel.querySelector<HTMLElement>(".ap2-hdr");
    let dragging = false, ox = 0, oy = 0;
    const onDown = (e: MouseEvent): void => {
        const tgt = e.target as HTMLElement | null;
        if (tgt?.id === "ap2_close" || tgt?.id === "ap2_debug" || tgt?.closest("label")) return;
        dragging = true;
        const r = panel.getBoundingClientRect();
        ox = e.clientX - r.left; oy = e.clientY - r.top;
        e.preventDefault();
    };
    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        panel.style.left = e.clientX - ox + "px";
        panel.style.top = e.clientY - oy + "px";
        panel.style.right = "auto"; panel.style.bottom = "auto";
    };
    const onUp = (): void => { if (!dragging) return; dragging = false; savePosition(); };
    hdr?.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);

    function savePosition(): void {
        opts.onSavePanelPos(panel.style.left, panel.style.top, panel.style.width || panel.offsetWidth + "px", panel.style.height || panel.offsetHeight + "px");
    }
    const ro = new ResizeObserver(() => savePosition());
    ro.observe(panel);

    // Wiring
    const dbgCheck = el("ap2_debug") as HTMLInputElement | null;
    dbgCheck?.addEventListener("change", () => opts.onSaveSetting("debug", dbgCheck.checked));

    el("ap2_targets")?.addEventListener("input", () => opts.onSaveSetting("targets", (el("ap2_targets") as HTMLTextAreaElement).value));
    el("ap2_sendmode")?.addEventListener("change", () => opts.onSaveSetting("sendMode", (el("ap2_sendmode") as HTMLSelectElement).value));
    el("ap2_katatarget")?.addEventListener("change", () => opts.onSaveSetting("kataTarget", (el("ap2_katatarget") as HTMLSelectElement).value));

    const ukCheck = el("ap2_use_kata") as HTMLInputElement | null;
    const ktSel = el("ap2_katatarget");
    if (ukCheck && ktSel) {
        ukCheck.addEventListener("change", () => {
            opts.onSaveSetting("useKata", ukCheck.checked);
            ktSel.classList.toggle("is-disabled", !ukCheck.checked);
        });
    }

    const syncMulti = (): void => {
        const on = (el("ap2_multi") as HTMLInputElement | null)?.checked ?? false;
        opts.onSaveSetting("multi", on);

        const mb = el("ap2_multibox");
        if (mb) mb.style.display = on ? "flex" : "none";

        const sel = el("ap2_startsel") as HTMLSelectElement | null;
        if (sel) sel.style.display = on ? "none" : "block";
    };
    el("ap2_multi")?.addEventListener("change", syncMulti);
    syncMulti();

    el("ap2_multibox")?.addEventListener("change", () => {
        const box = el("ap2_multibox"); if (!box) return;
        const sel = [...box.querySelectorAll<HTMLInputElement>('input[data-coords="1"]:checked')].map((c) => c.value);
        opts.onSaveSetting("multiSel", sel.join(","));
    });

    // Multi-select search & select all
    const searchBox = el("ap2_multi_search") as HTMLInputElement | null;
    const allCheck = el("ap2_multi_all") as HTMLInputElement | null;

    if (searchBox) {
        searchBox.addEventListener("input", () => {
            const term = searchBox.value.toLowerCase();
            const labels = panel.querySelectorAll<HTMLElement>("#ap2_multibox label");
            labels.forEach(lbl => {
                const name = lbl.dataset.name || "";
                lbl.style.display = name.includes(term) ? "flex" : "none";
            });
        });
    }

    if (allCheck) {
        allCheck.addEventListener("change", () => {
            const isChecked = allCheck.checked;
            const labels = panel.querySelectorAll<HTMLElement>("#ap2_multibox label");
            labels.forEach(lbl => {
                if (lbl.style.display !== "none") {
                    const cb = lbl.querySelector("input") as HTMLInputElement;
                    if (cb) cb.checked = isChecked;
                }
            });
            el("ap2_multibox")?.dispatchEvent(new Event("change"));
        });
    }

    const startSel = el("ap2_startsel") as HTMLSelectElement | null;
    startSel?.addEventListener("change", () => {
        const m = startSel.value.match(/^(\d+)\|(\d+)$/); if (!m) return;
        const [, xs = "0", ys = "0"] = m;
        const sx = el("ap2_sx") as HTMLInputElement | null;
        const sy = el("ap2_sy") as HTMLInputElement | null;
        if (sx) sx.value = xs; if (sy) sy.value = ys;
        opts.onStartSelChanged?.(Number(xs), Number(ys));
    });

    el("ap2_copyfp")?.addEventListener("click", () => opts.onCopyPage());
    el("ap2_test1")?.addEventListener("click", () => opts.onPlan1());
    el("ap2_planall")?.addEventListener("click", () => opts.onPlanAll());
    el("ap2_stop")?.addEventListener("click", () => opts.onStop());
    el("ap2_autoref")?.addEventListener("click", () => opts.onAutoRefToggle());

    // Presets
    el("ap2_preset_save")?.addEventListener("click", () => opts.onSavePreset());
    el("ap2_preset_apply")?.addEventListener("click", () => {
        const id = (el("ap2_preset_sel") as HTMLSelectElement)?.value;
        if (id) opts.onApplyPreset(id);
    });

    const wire = (slId: string, vlId: string, key: string, getter: () => number, fmt: (v: number) => string): void => {
        const s = el(slId) as HTMLInputElement | null;
        const v = el(vlId);
        if (!s || !v) return;
        const upd = (val: number): void => { v.textContent = fmt(val); s.value = String(val); };
        s.addEventListener("input", () => { const n = +s.value; upd(n); opts.onSaveSetting(key, n); });
        upd(getter());
    };
    wire("ap2_sl_early", "ap2_v_early", "earlyMs", () => savedState.earlyMs || 300, (v) => v + "ms");
    wire("ap2_sl_pf", "ap2_v_pf", "prefetchMs", () => savedState.prefetchMs || 3000, (v) => (v / 1000).toFixed(1) + "s");
    wire("ap2_sl_st", "ap2_v_st", "staggerMs", () => savedState.staggerMs || 30, (v) => v + "ms");

    const arSl = el("ap2_sl_ar") as HTMLInputElement | null;
    const arVl = el("ap2_v_ar");
    if (arSl && arVl) {
        const savedArSec = Math.round((savedState.arThresh || 20000) / 1000);
        arVl.textContent = savedArSec + "s"; arSl.value = String(savedArSec);
        arSl.addEventListener("input", () => { const v = +arSl.value; arVl.textContent = v + "s"; opts.onSaveSetting("arThresh", v * 1000); });
    }

    document.querySelectorAll<HTMLInputElement>('input[name="ap2_hlm"]').forEach((r) => {
        r.addEventListener("change", () => { opts.onSaveSetting("hlMode", r.value); opts.onHighlightChanged?.(); });
    });

    const pal = el("ap2_hlpal");
    if (pal) {
        pal.innerHTML = HL_PALETTE.map((c, i) => `<div class="ap2-swatch${i === 0 ? " sel" : ""}" data-c="${c}" style="background:${c};" title="${c}"></div>`).join("");
        pal.addEventListener("click", (e) => {
            const sw = (e.target as HTMLElement).closest<HTMLElement>(".ap2-swatch"); if (!sw) return;
            pal.querySelectorAll(".ap2-swatch").forEach((s) => s.classList.remove("sel"));
            sw.classList.add("sel");
        });
    }

    el("ap2_hladd")?.addEventListener("click", () => opts.onAddHlRule());
    el("ap2_hlnew")?.addEventListener("keydown", (e) => { if ((e as KeyboardEvent).key === "Enter") opts.onAddHlRule(); });
    el("ap2_hlclear")?.addEventListener("click", () => opts.onClearHlRules());
    el("ap2_clearall")?.addEventListener("click", () => opts.onCleanerStart());

    opts.renderHlRows?.([]);

    return {
        panel,
        detach(): void {
            hdr?.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            try { ro.disconnect(); } catch { /* ignore */ }
        },
        toggleVisibility(): void { panel.classList.toggle("seed-ap-visible"); },
        setCount(text: string): void { const c = el("ap2_count"); if (c) c.textContent = text; },
        setPlannerStatus(msg: string, err?: boolean): void { const s = el("ap2_status"); if (!s) return; s.textContent = msg; s.className = "ap2-status " + (err ? "err" : "ok"); },
        setPlannerProgress(done: number, total: number): void { const b = el("ap2_progbar"); const t = el("ap2_progtxt"); if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%"; if (t) t.textContent = `${done} / ${total}`; },
        setCleanerStatus(msg: string, err?: boolean): void { const s = el("ap2_cleaner_status"); if (!s) return; s.textContent = msg; s.className = "ap2-status " + (err ? "err" : "ok"); },
        setCleanerCount(text: string): void { const c = el("ap2_cleaner_count"); if (c) c.textContent = text; },
        setAutoRefLabel(on: boolean): void { const b = el("ap2_autoref"); if (!b) return; b.textContent = on ? "Auto-Refresh: ON" : "Auto-Refresh: OFF"; b.className = "ap2-autoref" + (on ? " on" : ""); },
        setPlannerButtons(o): void {
            const pa = el("ap2_planall") as HTMLButtonElement | null;
            const t1 = el("ap2_test1") as HTMLButtonElement | null;
            const st = el("ap2_stop") as HTMLButtonElement | null;
            if (pa && o.planAllDisabled !== undefined) pa.disabled = o.planAllDisabled;
            if (t1 && o.test1Disabled !== undefined) t1.disabled = o.test1Disabled;
            if (st && o.stopDisabled !== undefined) st.disabled = o.stopDisabled;
        },
        setCleanerButton(label: string, disabled: boolean): void { const b = el("ap2_clearall") as HTMLButtonElement | null; if (!b) return; b.textContent = label; b.disabled = !!disabled; },
        setSliders(o): void {
            const w = (slId: string, vlId: string, val: number, fmt: (v: number) => string): void => {
                const s = el(slId) as HTMLInputElement | null; const v = el(vlId);
                if (!s || !v) return; s.value = String(val); v.textContent = fmt(val);
            };
            if (o.earlyMs !== undefined) w("ap2_sl_early", "ap2_v_early", o.earlyMs, (v) => v + "ms");
            if (o.prefetchMs !== undefined) w("ap2_sl_pf", "ap2_v_pf", o.prefetchMs, (v) => (v / 1000).toFixed(1) + "s");
            if (o.staggerMs !== undefined) w("ap2_sl_st", "ap2_v_st", o.staggerMs, (v) => v + "ms");
            if (o.arSec !== undefined) w("ap2_sl_ar", "ap2_v_ar", o.arSec, (v) => v + "s");
        },
        updatePresets(presets: TroopPreset[], lastId: string): void {
            const sel = el("ap2_preset_sel") as HTMLSelectElement | null;
            if (sel) {
                sel.innerHTML = '<option value="">— select —</option>' + presets.map(p => `<option value="${esc(p.id)}" ${p.id === lastId ? "selected" : ""}>${esc(p.name)}</option>`).join("");
            }
            const list = el("ap2_preset_list");
            if (list) {
                list.innerHTML = presets.length === 0 ? '<div class="ap2-empty">No presets saved.</div>' : presets.map(p => `
                    <div class="ap2-preset-item">
                        <span>${esc(p.name)}</span>
                        <button class="ap2-btn danger" data-del-preset="${esc(p.id)}">Delete</button>
                    </div>
                `).join("");
                list.querySelectorAll("[data-del-preset]").forEach(btn => {
                    btn.addEventListener("click", (e) => {
                        const id = (e.target as HTMLElement).dataset.delPreset;
                        if (id) opts.onDeletePreset(id);
                    });
                });
            }
        },
        _panel: panel,
    };
}

// (Keep renderHlRows, applyHighlights, clearHighlights, parsePlannerRows, collectDeleteLinks, getAttackPlanerUrl, parseDeleteLinksFromHtml, refreshDropdowns, appendLog, cleanup as they were...)

function renderHlRows(rules: HlRule[]): void {
    const c = el("ap2_hlrows"); if (!c) return;
    c.innerHTML = rules.map((r, i) => `
        <div class="ap2-hl-row" data-idx="${i}">
            <input class="ap2-input is-hl-row" value="${esc(r.coord)}" readonly>
            <div class="ap2-swatch" style="background:${r.colour};"></div>
            <span class="ap2-hl-del">✕</span>
        </div>`).join("");
}

function applyHighlights(rules: HlRule[], mode: HighlightMode): void {
    try {
        if (!rules.length) { clearHighlights(); return; }
        const colIdx = mode === "start" ? 1 : 2;
        const map = new Map<string, string>();
        for (const r of rules) map.set(r.coord, r.colour);

        const tables = document.querySelectorAll<HTMLTableElement>("table.borderlist");
        let tbl: HTMLTableElement | null = null;
        for (const t of Array.from(tables)) {
            const rows = t.querySelectorAll("tr"); let cnt = 0;
            for (let i = 0; i < rows.length && i < 10; i++) {
                const row = rows[i]; if (!row) continue;
                if (row.querySelectorAll("td").length >= 6) cnt++;
            }
            if (cnt >= 2) tbl = t;
        }
        if (!tbl) return;

        for (const row of Array.from(tbl.querySelectorAll<HTMLTableRowElement>("tr"))) {
            const tds = row.querySelectorAll<HTMLTableCellElement>("td");
            if (tds.length < 6) continue;
            const first = tds[0]; if (!first || first.getAttribute("colspan")) continue;
            const m = (tds[colIdx]?.textContent ?? "").match(/(\d{2,3})\|(\d{2,3})/);
            const coord = m ? m[1] + "|" + m[2] : null;
            const bg = coord ? map.get(coord) : undefined;
            if (bg) {
                const hex = bg.replace("#", "");
                const rgba = `rgba(${parseInt(hex.substring(0, 2), 16)},${parseInt(hex.substring(2, 4), 16)},${parseInt(hex.substring(4, 6), 16)},.35)`;
                for (const td of Array.from(tds)) {
                    if (!td.hasAttribute("data-aph-orig")) td.setAttribute("data-aph-orig", td.getAttribute("style") ?? "");
                    td.setAttribute("style", `background:${rgba} !important;`);
                }
                row.setAttribute("data-aph", "1");
            } else if (row.getAttribute("data-aph")) {
                for (const td of Array.from(tds)) {
                    td.setAttribute("style", td.getAttribute("data-aph-orig") ?? "");
                    td.removeAttribute("data-aph-orig");
                }
                row.removeAttribute("data-aph");
            }
        }
    } catch { /* ignore */ }
}

function clearHighlights(): void {
    document.querySelectorAll<HTMLTableRowElement>("tr[data-aph]").forEach((row) => {
        row.querySelectorAll<HTMLTableCellElement>("td").forEach((td) => {
            td.setAttribute("style", td.getAttribute("data-aph-orig") ?? "");
            td.removeAttribute("data-aph-orig");
        });
        row.removeAttribute("data-aph");
    });
}

function parsePlannerRows(serverNow: () => number, lookupSendMode: SendModeLookup): PlannerRow[] {
    const rows: PlannerRow[] = [];
    for (const tr of Array.from(document.querySelectorAll<HTMLTableRowElement>("table.borderlist tr, table tr"))) {
        const cells = tr.querySelectorAll<HTMLTableCellElement>("td");
        if (cells.length < 6) continue;

        const link = tr.querySelector<HTMLAnchorElement>('a[href*="build_barracks"][href*="send_x"]');
        if (!link) continue;
        const href = link.getAttribute("href");
        if (!href) continue;

        const countdownText = (cells[5]?.textContent ?? "").trim();
        if (countdownText.startsWith("-") || /overdue/i.test(countdownText)) continue;

        const startTimeText = (cells[3]?.textContent ?? "").trim();
        const arrivalText = (cells[4]?.textContent ?? "").trim();

        const tm = startTimeText.match(/(\d{1,2}):(\d{2}):(\d{2})/) ?? arrivalText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
        if (!tm) continue;

        const [, h = "0", m = "0", s = "0"] = tm;
        const target = new Date(serverNow());
        target.setHours(Number(h), Number(m), Number(s), 0);
        if (target.getTime() - serverNow() < -120000) target.setDate(target.getDate() + 1);

        const hrefUrl = new URL(href.startsWith("http") ? href : location.origin + href);
        const tx = hrefUrl.searchParams.get("send_x") ?? "0";
        const ty = hrefUrl.searchParams.get("send_y") ?? "0";

        const troops: Record<string, number> = {};
        for (const k of TROOP_KEYS) {
            const v = hrefUrl.searchParams.get(k);
            troops[k] = v ? parseInt(v, 10) || 0 : 0;
        }

        const sm = cells[1]?.textContent?.match(/\((\d{1,3})\|(\d{1,3})\)/);
        const [, sx = "0", sy = "0"] = sm ?? [];
        const modeData = lookupSendMode(sx, sy, tx, ty, arrivalText, hrefUrl.searchParams);

        const abort = tr.querySelector<HTMLAnchorElement>('a[href*="attackPlanerDelete"]');
        const um = abort?.getAttribute("href")?.match(/[?&]id=(\d+)/);
        const uid = um?.[1] ?? href + arrivalText;

        rows.push({ uid, href, startTimeText, arrivalText, targetDate: target, sendMode: modeData.mode, kataTarget: modeData.kata, sx: Number(sx), sy: Number(sy), tx: Number(tx), ty: Number(ty), troops });
    }
    return rows;
}

function collectDeleteLinks(): string[] {
    return Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href*="attackPlanerDelete"]')).map((a) => a.href);
}

function getAttackPlanerUrl(): string {
    const u = new URL(location.href);
    return `${location.origin}/?village=${u.searchParams.get("village") ?? ""}&s=tools&m=attack_planer`;
}

function parseDeleteLinksFromHtml(html: string): string[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[href*="attackPlanerDelete"]'))
        .map((a) => {
            const href = a.getAttribute("href") ?? "";
            return href.startsWith("http") ? href : location.origin + (href.startsWith("/") ? "" : "/") + href;
        });
}

function refreshDropdowns(
    getAliasByCoords: (coordStr: string) => string | null,
    getSettlementOrder: () => string[],
    getCoordToVid: () => Record<string, string>,
): void {
    if (!getAliasByCoords) return;
    const sel = el("ap2_startsel") as HTMLSelectElement | null;
    if (sel) {
        for (const opt of Array.from(sel.options)) {
            const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/); if (!cm) continue;
            const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
            if (alias) { const d = alias + " (" + cm[1] + "|" + cm[2] + ")"; if (opt.textContent !== d) opt.textContent = d; }
        }
        if (!sel.hasAttribute("data-seed-sorted")) {
            sel.setAttribute("data-seed-sorted", "1");
            const options = Array.from(sel.options);
            const first = options.shift(); if (!first) return;
            try {
                const order = getSettlementOrder(); const coordVidMap = getCoordToVid();
                if (Array.isArray(order) && order.length > 0) {
                    const vidToPos = new Map<string, number>();
                    order.forEach((vid, i) => vidToPos.set(String(vid), i));
                    const coordToPos = new Map<string, number>();
                    for (const [coord, vid] of Object.entries(coordVidMap)) {
                        const pos = vidToPos.get(vid);
                        if (pos !== undefined) coordToPos.set(coord, pos);
                    }
                    options.sort((a, b) => {
                        const pa = coordToPos.get(a.value) ?? 99999;
                        const pb = coordToPos.get(b.value) ?? 99999;
                        return pa !== pb ? pa - pb : (a.textContent ?? "").localeCompare(b.textContent ?? "");
                    });
                } else options.sort((a, b) => (a.textContent ?? "").localeCompare(b.textContent ?? ""));
            } catch { options.sort((a, b) => (a.textContent ?? "").localeCompare(b.textContent ?? "")); }
            sel.innerHTML = ""; sel.appendChild(first);
            for (const o of options) sel.appendChild(o);
        }
    }

    const ownlist = document.getElementById("ownlist") as HTMLSelectElement | null;
    if (ownlist) {
        for (const opt of Array.from(ownlist.options)) {
            const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/); if (!cm) continue;
            const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
            if (alias) {
                const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                if (opt.textContent !== d) {
                    if (!opt.hasAttribute("data-seed-orig")) opt.setAttribute("data-seed-orig", opt.textContent ?? "");
                    opt.textContent = d;
                }
            }
        }
    }

    document.querySelectorAll<HTMLAnchorElement>("table.borderlist td a[href*='info_village']").forEach((a) => {
        const idMatch = (a.getAttribute("href") ?? "").match(/[?&]id=(\d+)/); if (!idMatch) return;
        const api = window.__SEED_LocalAliases;
        const id = idMatch?.[1];
        const alias = id !== undefined ? api?.resolveOrReal(id, "") ?? "" : "";
        if (!alias || alias === (a.textContent ?? "").trim()) return;
        if (!a.hasAttribute("data-seed-orig")) a.setAttribute("data-seed-orig", a.textContent ?? "");
        a.textContent = alias;
    });
}

function appendLog(lines: Array<{ msg: string; isErr: boolean; ts: Date }>): void {
    const log = el(LOG_ID); if (!log) return;
    const frag = document.createDocumentFragment();
    for (const item of lines) {
        const d = document.createElement("div");
        d.className = "log-line" + (item.isErr ? " log-err" : "");
        d.innerHTML = `<span class="log-ts">${item.ts.toLocaleTimeString()}</span>${esc(item.msg)}`;
        frag.appendChild(d);
    }
    const existing = log.firstChild;
    if (existing) log.insertBefore(frag, existing); else log.appendChild(frag);
    while (log.children.length > 80 && log.lastChild) log.removeChild(log.lastChild);
}

function cleanup(): void {
    el(PANEL_ID)?.remove();
    clearHighlights();
}

const adapter: AttackPlannerAdapter = {
    TROOP_KEYS, TROOP_LABELS, KATA_TARGETS, HL_PALETTE,
    form: getFormAccessors(),
    el, esc, getPlannerForm, readFormDefaults, mountPanel, renderHlRows, getSelectedHlColour,
    applyHighlights, clearHighlights, parsePlannerRows, collectDeleteLinks, getAttackPlanerUrl,
    parseDeleteLinksFromHtml, refreshDropdowns, appendLog, cleanup,
};

const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.attackPlanner = adapter;