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
export type ActiveTab = "planner" | "executor" | "highlight" | "cleaner";

export interface HlRule {
    coord: string;
    colour: string;
}

export interface FormDefaults {
    action: string;
    start_x: string;
    start_y: string;
    day: string;
    month: string;
    year: string;
    hour: string;
    minute: string;
    second: string;
    troops: Record<TroopKey, string>;
    ownlist: HTMLSelectElement | null;
}

export interface SavedPanelState {
    panelPos: { left?: string; top?: string; w?: string; h?: string };
    fontSize: number;
    activeTab: ActiveTab | string;
    targets: string;
    delay: number;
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
}

export interface PlannerRow {
    uid: string;
    href: string;
    startTimeText: string;
    arrivalText: string;
    targetDate: Date;
    sendMode: SendMode;
    kataTarget: KataTarget;
}

export interface OwnlistOption {
    value: string;
    label: string;
}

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
    setPlannerButtons(opts: {
        planAllDisabled?: boolean;
        test1Disabled?: boolean;
        stopDisabled?: boolean;
    }): void;
    setCleanerButton(label: string, disabled: boolean): void;
    setSliders(opts: {
        earlyMs?: number;
        prefetchMs?: number;
        staggerMs?: number;
        arSec?: number;
    }): void;
    toggleVisibility(): void;
    detach(): void;
    _panel: HTMLDivElement;
}

export interface FormAccessors {
    // start
    getStartX(): number | null;
    getStartY(): number | null;
    setStart(x: number, y: number): void;
    getMultiChecked(): boolean;
    getMultiSelection(): Array<{ x: number; y: number }>;

    // targets
    getTargetsRaw(): string;

    // arrival
    getArrivalFields(): {
        day: string; month: string; year: string;
        hour: string; minute: string; second: string;
    };

    // delay
    getDelay(): number;

    // send mode
    getSendMode(): SendMode;
    getKataEnabled(): boolean;
    getKataTarget(): KataTarget;

    // troops
    getTroops(): Record<TroopKey, number>;

    // panel status
    setPlannerStatus(msg: string, err?: boolean): void;
    setPlannerProgress(done: number, total: number): void;
    setPlannerButtons(opts: {
        planAllDisabled?: boolean;
        test1Disabled?: boolean;
        stopDisabled?: boolean;
    }): void;

    // highlighter inputs
    getNewHlInput(): HTMLInputElement | null;
    getHlPaletteColour(): string;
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
    onSliderChange?(which: string, value: number): void;
    onCleanerStart(): void;
    onAddHlRule(): void;
    onClearHlRules(): void;
    onHighlightChanged?(): void;
    renderHlRows?(rules: HlRule[]): void;
    getAlias?(coordStr: string): string | null;
    getOwnlistOptions(): OwnlistOption[];
}

export interface AttackPlannerAdapter {
    readonly TROOP_KEYS: readonly TroopKey[];
    readonly TROOP_LABELS: Readonly<Record<TroopKey, string>>;
    readonly KATA_TARGETS: Readonly<Record<string, string>>;
    readonly HL_PALETTE: readonly string[];

    // Typed form accessors — the feature's only path into the panel.
    form: FormAccessors;

    // helpers
    /** @internal */
    el(id: string): HTMLElement | null;
    esc(s: unknown): string;
    getPlannerForm(): HTMLFormElement | null;
    readFormDefaults(): FormDefaults | null;

    // panel
    mountPanel(opts: MountPanelOpts): PanelStatusHandles | null;

    // child wiring
    renderHlRows(rules: HlRule[]): void;
    getSelectedHlColour(): string;

    // highlighter
    applyHighlights(rules: HlRule[], mode: HighlightMode): void;
    clearHighlights(): void;

    // scraping
    parsePlannerRows(serverNow: () => number, lookupSendMode: SendModeLookup): PlannerRow[];
    collectDeleteLinks(): string[];
    getAttackPlanerUrl(): string;
    parseDeleteLinksFromHtml(html: string): string[];

    // dropdowns
    refreshDropdowns(
        getAliasByCoords: (coordStr: string) => string | null,
        getSettlementOrder: () => string[],
        getCoordToVid: () => Record<string, string>,
    ): void;

    // log
    appendLog(lines: Array<{ msg: string; isErr: boolean; ts: Date }>): void;

    // lifecycle
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function el(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function esc(s: unknown): string {
    return String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function getPlannerForm(): HTMLFormElement | null {
    return document.querySelector<HTMLFormElement>('form[name="kingsage"]');
}

function readFormDefaults(): FormDefaults | null {
    const f = getPlannerForm();
    if (!f) return null;

    const g = (n: string): string =>
        f.querySelector<HTMLInputElement>(`input[name="${n}"]`)?.value ?? "";

    const troops = {} as Record<TroopKey, string>;
    for (const k of TROOP_KEYS) troops[k] = g(k) || "0";

    return {
        action: f.action,
        start_x: g("start_x"),
        start_y: g("start_y"),
        day: g("day"),
        month: g("month"),
        year: g("year"),
        hour: g("hour"),
        minute: g("minute"),
        second: g("second"),
        troops,
        ownlist: f.querySelector<HTMLSelectElement>("#ownlist"),
    };
}

// ── Form accessors ────────────────────────────────────────────────
function getSelectedHlColour(): string {
    const sel = el("ap2_hlpal")?.querySelector<HTMLElement>(".ap2-swatch.sel");
    return sel?.dataset.c ?? HL_PALETTE[0] ?? "#ffffff";
}

function getFormAccessors(): FormAccessors {
    const asInput = (id: string): HTMLInputElement | null =>
        document.getElementById(id) as HTMLInputElement | null;
    const asSelect = (id: string): HTMLSelectElement | null =>
        document.getElementById(id) as HTMLSelectElement | null;

    return {
        getStartX(): number | null {
            const v = asInput("ap2_sx")?.value;
            if (!v) return null;
            const n = Number(v);
            return Number.isFinite(n) ? n : null;
        },
        getStartY(): number | null {
            const v = asInput("ap2_sy")?.value;
            if (!v) return null;
            const n = Number(v);
            return Number.isFinite(n) ? n : null;
        },
        setStart(x: number, y: number): void {
            const sx = asInput("ap2_sx");
            const sy = asInput("ap2_sy");
            if (sx) sx.value = String(x);
            if (sy) sy.value = String(y);
        },
        getMultiChecked(): boolean {
            return asInput("ap2_multi")?.checked ?? false;
        },
        getMultiSelection(): Array<{ x: number; y: number }> {
            const box = document.getElementById("ap2_multibox");
            if (!box) return [];
            return Array.from(box.querySelectorAll<HTMLInputElement>('input[data-coords="1"]:checked'))
                .map((c): { x: number; y: number } | null => {
                    const m = (c.value || "").match(/^(\d+)\|(\d+)$/);
                    if (!m) return null;
                    const [, xs, ys] = m;
                    if (xs === undefined || ys === undefined) return null;
                    return { x: Number(xs), y: Number(ys) };
                })
                .filter((v): v is { x: number; y: number } => v !== null);
        },

        getTargetsRaw(): string {
            const t = document.getElementById("ap2_targets") as HTMLTextAreaElement | null;
            return t?.value ?? "";
        },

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

        getDelay(): number {
            const v = asInput("ap2_delay")?.value ?? "0";
            return Math.max(0, parseInt(v, 10) || 0);
        },

        getSendMode(): SendMode {
            const v = asSelect("ap2_sendmode")?.value ?? "attack";
            return (v === "support" || v === "silentspy") ? v : "attack";
        },
        getKataEnabled(): boolean {
            return asInput("ap2_use_kata")?.checked ?? false;
        },
        getKataTarget(): KataTarget {
            const v = asSelect("ap2_katatarget")?.value ?? "main";
            return (v in KATA_TARGETS) ? (v as KataTarget) : "main";
        },

        getTroops(): Record<TroopKey, number> {
            const out = {} as Record<TroopKey, number>;
            for (const k of TROOP_KEYS) {
                const v = asInput("ap2_t_" + k)?.value ?? "0";
                out[k] = parseInt(v, 10) || 0;
            }
            return out;
        },

        setPlannerStatus(msg: string, err?: boolean): void {
            const s = document.getElementById("ap2_status");
            if (!s) return;
            s.textContent = msg;
            s.className = "ap2-status " + (err ? "err" : "ok");
        },
        setPlannerProgress(done: number, total: number): void {
            const b = document.getElementById("ap2_progbar");
            const t = document.getElementById("ap2_progtxt");
            if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
            if (t) t.textContent = `${done} / ${total}`;
        },
        setPlannerButtons(o): void {
            const pa = document.getElementById("ap2_planall") as HTMLButtonElement | null;
            const t1 = document.getElementById("ap2_test1") as HTMLButtonElement | null;
            const st = document.getElementById("ap2_stop") as HTMLButtonElement | null;
            if (pa && o.planAllDisabled !== undefined) pa.disabled = o.planAllDisabled;
            if (t1 && o.test1Disabled !== undefined) t1.disabled = o.test1Disabled;
            if (st && o.stopDisabled !== undefined) st.disabled = o.stopDisabled;
        },

        getNewHlInput(): HTMLInputElement | null {
            return asInput("ap2_hlnew");
        },
        getHlPaletteColour(): string {
            return getSelectedHlColour();
        },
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

    // ── Position + size ────────────────────────────────────────
    try {
        const p = savedState.panelPos || {};
        if (p.left) panel.style.left = p.left;
        if (p.top) panel.style.top = p.top;
        if (p.w) panel.style.width = p.w;
        if (p.h) panel.style.height = p.h;
        if (!p.left && !p.top) {
            panel.style.right = "60px";
            panel.style.bottom = "60px";
        }
    } catch {
        panel.style.right = "60px";
        panel.style.bottom = "60px";
    }

    const fs = savedState.fontSize || 12;
    panel.style.fontSize = fs + "px";
    const activeTab = savedState.activeTab || "planner";

    // ── Build ownlist options + checks ─────────────────────────
    let ownOpts = '<option value="">— select —</option>';
    let ownChecks = "";

    if (defaults.ownlist) {
        const aliased = opts.getOwnlistOptions();
        ownOpts = aliased
            .map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`)
            .join("");
        const savedSel = new Set(
            (savedState.multiSel || "").split(",").filter(Boolean),
        );
        ownChecks = aliased
            .filter((o) => (o.value || "").includes("|"))
            .map(
                (o) => `<label><input type="checkbox" data-coords="1" value="${esc(o.value)}" ${savedSel.has(o.value) ? "checked" : ""
                    }>${esc(o.label)}</label>`
            )
            .join("");
    }

    // ── Initial field values ──────────────────────────────────
    const smDef = savedState.sendMode || "attack";
    const ktDef = savedState.kataTarget || "main";
    const useKataDef = savedState.useKata;
    const useDD = (savedState.startMode || "dropdown") !== "coords";
    const multiOn = savedState.multi;

    panel.innerHTML = `
<div class="ap2-hdr">
    <span class="ap2-title">⚔ Attack Planner</span>
    <span id="ap2_count" class="ap2-count"></span>
    <span class="ap2-close" id="ap2_close">✕</span>
</div>
<div class="ap2-tabs">
    <div class="ap2-tab${activeTab === "planner" ? " active" : ""}" data-tab="planner">Planner</div>
    <div class="ap2-tab${activeTab === "executor" ? " active" : ""}" data-tab="executor">Executor</div>
    <div class="ap2-tab${activeTab === "highlight" ? " active" : ""}" data-tab="highlight">Highlight</div>
    <div class="ap2-tab${activeTab === "cleaner" ? " active" : ""}" data-tab="cleaner">Cleaner</div>
</div>
<div class="ap2-body">
    <div class="ap2-pane${activeTab === "planner" ? " active" : ""}" data-pane="planner">
        <div class="ap2-row">
            <span class="ap2-lbl">Start</span>
            <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_dd" ${useDD ? "checked" : ""}> Drop</label>
            <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_co" ${!useDD ? "checked" : ""}> Coords</label>
            <label class="ap2-radio-label"><input type="checkbox" id="ap2_multi" ${multiOn ? "checked" : ""}> Multi</label>
        </div>
        <select id="ap2_startsel" class="ap2-select is-full">${ownOpts}</select>
        <div id="ap2_multibox" class="ap2-multibox" style="display:none;">${ownChecks}</div>
        <div class="ap2-row">
            <span class="ap2-lbl is-tiny">x</span>
            <input id="ap2_sx" class="ap2-input is-coord" value="${esc(defaults.start_x)}">
            <span class="ap2-lbl is-tiny">y</span>
            <input id="ap2_sy" class="ap2-input is-coord" value="${esc(defaults.start_y)}">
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
            <span class="ap2-lbl">Delay</span>
            <input id="ap2_delay" class="ap2-input is-num-sm" type="number" min="0" value="${esc(savedState.delay || "80")}">
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Send as</span>
            <select id="ap2_sendmode" class="ap2-select is-md">
                <option value="attack" ${smDef === "attack" ? "selected" : ""}>⚔ Attack</option>
                <option value="support" ${smDef === "support" ? "selected" : ""}>🛡 Support</option>
                <option value="silentspy" ${smDef === "silentspy" ? "selected" : ""}>👁 Silent Spy</option>
            </select>
            <div class="ap2-kata-wrap">
                <label class="ap2-kata-label" title="Enable Trebuchet Target">
                    <input type="checkbox" id="ap2_use_kata" class="ap2-kata-check" ${useKataDef ? "checked" : ""}>🎯
                </label>
                <select id="ap2_katatarget" class="ap2-select${useKataDef ? "" : " is-disabled"}" style="min-width:90px;">
                    ${Object.entries(KATA_TARGETS)
            .map(([val, label]) =>
                `<option value="${val}" ${val === ktDef ? "selected" : ""}>${label}</option>`
            )
            .join("")}
                </select>
            </div>
        </div>
        <div class="ap2-units">
            ${TROOP_KEYS.map((k) => `
                <div class="ap2-unit-cell">
                    <span class="ap2-ulbl">${TROOP_LABELS[k]}</span>
                    <input id="ap2_t_${k}" class="ap2-input" type="number" min="0" value="${esc(defaults.troops[k])}">
                </div>`).join("")}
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
            <label class="ap2-radio-label">
                <input type="radio" name="ap2_hlm" value="target" ${(savedState.hlMode || "target") === "target" ? "checked" : ""}> Target
            </label>
            <label class="ap2-radio-label">
                <input type="radio" name="ap2_hlm" value="start" ${(savedState.hlMode || "target") === "start" ? "checked" : ""}> Start
            </label>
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
</div>`;
    document.body.appendChild(panel);

    // ── Tabs ───────────────────────────────────────────────────
    panel.querySelectorAll<HTMLElement>(".ap2-tab").forEach((tab) => {
        tab.addEventListener("click", () => {
            panel.querySelectorAll(".ap2-tab").forEach((t) => t.classList.remove("active"));
            panel.querySelectorAll(".ap2-pane").forEach((p) => p.classList.remove("active"));
            tab.classList.add("active");
            const target = panel.querySelector<HTMLElement>(
                `.ap2-pane[data-pane="${tab.dataset.tab}"]`,
            );
            target?.classList.add("active");
            opts.onSaveSetting("activeTab", tab.dataset.tab ?? "planner");
        });
    });

    // ── Close ──────────────────────────────────────────────────
    el("ap2_close")?.addEventListener("click", () => {
        panel.classList.remove("seed-ap-visible");
        opts.onClose();
    });

    // ── Ctrl+wheel font zoom ───────────────────────────────────
    panel.addEventListener("wheel", (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        let fsz = parseInt(panel.style.fontSize, 10) || 12;
        fsz = Math.max(7, Math.min(16, fsz + (e.deltaY < 0 ? 1 : -1)));
        panel.style.fontSize = fsz + "px";
        opts.onSaveSetting("fontSize", fsz);
    }, { passive: false });

    // ── Drag ───────────────────────────────────────────────────
    const hdr = panel.querySelector<HTMLElement>(".ap2-hdr");
    let dragging = false;
    let ox = 0;
    let oy = 0;

    const onDown = (e: MouseEvent): void => {
        if ((e.target as HTMLElement | null)?.id === "ap2_close") return;
        dragging = true;
        const r = panel.getBoundingClientRect();
        ox = e.clientX - r.left;
        oy = e.clientY - r.top;
        e.preventDefault();
    };
    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        panel.style.left = e.clientX - ox + "px";
        panel.style.top = e.clientY - oy + "px";
        panel.style.right = "auto";
        panel.style.bottom = "auto";
    };
    const onUp = (): void => {
        if (!dragging) return;
        dragging = false;
        savePosition();
    };
    hdr?.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);

    function savePosition(): void {
        opts.onSavePanelPos(
            panel.style.left,
            panel.style.top,
            panel.style.width || panel.offsetWidth + "px",
            panel.style.height || panel.offsetHeight + "px",
        );
    }

    const ro = new ResizeObserver(() => savePosition());
    ro.observe(panel);

    // ── Child wiring ───────────────────────────────────────────
    wirePlannerControls(defaults, opts);
    wireExecutorControls(savedState, opts);
    wireHighlighterControls(opts);
    wireCleanerControls(opts);

    return {
        panel,

        detach(): void {
            hdr?.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
            try { ro.disconnect(); } catch { /* ignore */ }
        },

        toggleVisibility(): void {
            panel.classList.toggle("seed-ap-visible");
        },
        setCount(text: string): void {
            const c = el("ap2_count");
            if (c) c.textContent = text;
        },
        setPlannerStatus(msg: string, err?: boolean): void {
            const s = el("ap2_status");
            if (!s) return;
            s.textContent = msg;
            s.className = "ap2-status " + (err ? "err" : "ok");
        },
        setPlannerProgress(done: number, total: number): void {
            const b = el("ap2_progbar");
            const t = el("ap2_progtxt");
            if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
            if (t) t.textContent = `${done} / ${total}`;
        },
        setCleanerStatus(msg: string, err?: boolean): void {
            const s = el("ap2_cleaner_status");
            if (!s) return;
            s.textContent = msg;
            s.className = "ap2-status " + (err ? "err" : "ok");
        },
        setCleanerCount(text: string): void {
            const c = el("ap2_cleaner_count");
            if (c) c.textContent = text;
        },
        setAutoRefLabel(on: boolean): void {
            const b = el("ap2_autoref");
            if (!b) return;
            b.textContent = on ? "Auto-Refresh: ON" : "Auto-Refresh: OFF";
            b.className = "ap2-autoref" + (on ? " on" : "");
        },
        setPlannerButtons(o): void {
            const pa = el("ap2_planall") as HTMLButtonElement | null;
            const t1 = el("ap2_test1") as HTMLButtonElement | null;
            const st = el("ap2_stop") as HTMLButtonElement | null;
            if (pa && o.planAllDisabled !== undefined) pa.disabled = o.planAllDisabled;
            if (t1 && o.test1Disabled !== undefined) t1.disabled = o.test1Disabled;
            if (st && o.stopDisabled !== undefined) st.disabled = o.stopDisabled;
        },
        setCleanerButton(label: string, disabled: boolean): void {
            const b = el("ap2_clearall") as HTMLButtonElement | null;
            if (!b) return;
            b.textContent = label;
            b.disabled = !!disabled;
        },
        setSliders(o): void {
            const wire = (slId: string, vlId: string, val: number, fmt: (v: number) => string): void => {
                const s = el(slId) as HTMLInputElement | null;
                const v = el(vlId);
                if (!s || !v) return;
                s.value = String(val);
                v.textContent = fmt(val);
            };
            if (o.earlyMs !== undefined) wire("ap2_sl_early", "ap2_v_early", o.earlyMs, (v) => v + "ms");
            if (o.prefetchMs !== undefined) wire("ap2_sl_pf", "ap2_v_pf", o.prefetchMs, (v) => (v / 1000).toFixed(1) + "s");
            if (o.staggerMs !== undefined) wire("ap2_sl_st", "ap2_v_st", o.staggerMs, (v) => v + "ms");
            if (o.arSec !== undefined) wire("ap2_sl_ar", "ap2_v_ar", o.arSec, (v) => v + "s");
        },

        _panel: panel,
    };
}

// ── Child control wiring ─────────────────────────────────────────
function wirePlannerControls(_defaults: FormDefaults, opts: MountPanelOpts): void {
    el("ap2_targets")?.addEventListener("input", () =>
        opts.onSaveSetting("targets", (el("ap2_targets") as HTMLTextAreaElement).value),
    );
    el("ap2_delay")?.addEventListener("change", () =>
        opts.onSaveSetting("delay", parseInt((el("ap2_delay") as HTMLInputElement).value, 10) || 0),
    );
    el("ap2_sendmode")?.addEventListener("change", () =>
        opts.onSaveSetting("sendMode", (el("ap2_sendmode") as HTMLSelectElement).value),
    );
    el("ap2_katatarget")?.addEventListener("change", () =>
        opts.onSaveSetting("kataTarget", (el("ap2_katatarget") as HTMLSelectElement).value),
    );
    el("ap2_sm_dd")?.addEventListener("change", () =>
        opts.onSaveSetting("startMode", "dropdown"),
    );
    el("ap2_sm_co")?.addEventListener("change", () =>
        opts.onSaveSetting("startMode", "coords"),
    );

    const ukCheck = el("ap2_use_kata") as HTMLInputElement | null;
    const ktSel = el("ap2_katatarget");
    if (ukCheck && ktSel) {
        ukCheck.addEventListener("change", () => {
            const on = ukCheck.checked;
            opts.onSaveSetting("useKata", on);
            ktSel.classList.toggle("is-disabled", !on);
        });
    }

    const syncMulti = (): void => {
        const on = (el("ap2_multi") as HTMLInputElement | null)?.checked ?? false;
        opts.onSaveSetting("multi", on);
        const mb = el("ap2_multibox");
        if (mb) mb.style.display = on ? "block" : "none";
        const sel = el("ap2_startsel") as HTMLSelectElement | null;
        if (sel) sel.disabled = !!on;
    };
    el("ap2_multi")?.addEventListener("change", syncMulti);
    syncMulti();

    el("ap2_multibox")?.addEventListener("change", () => {
        const box = el("ap2_multibox");
        if (!box) return;
        const sel = [
            ...box.querySelectorAll<HTMLInputElement>('input[data-coords="1"]:checked'),
        ].map((c) => c.value);
        opts.onSaveSetting("multiSel", sel.join(","));
    });

    const startSel = el("ap2_startsel") as HTMLSelectElement | null;
    startSel?.addEventListener("change", () => {
        const m = startSel.value.match(/^(\d+)\|(\d+)$/);
        if (!m) return;
        const [, xs = "0", ys = "0"] = m;
        const sx = el("ap2_sx") as HTMLInputElement | null;
        const sy = el("ap2_sy") as HTMLInputElement | null;
        if (sx) sx.value = xs;
        if (sy) sy.value = ys;
        opts.onStartSelChanged?.(Number(xs), Number(ys));
    });

    el("ap2_copyfp")?.addEventListener("click", () => opts.onCopyPage());

    el("ap2_test1")?.addEventListener("click", () => opts.onPlan1());
    el("ap2_planall")?.addEventListener("click", () => opts.onPlanAll());
    el("ap2_stop")?.addEventListener("click", () => opts.onStop());
}

function wireExecutorControls(savedState: SavedPanelState, opts: MountPanelOpts): void {
    el("ap2_autoref")?.addEventListener("click", () => opts.onAutoRefToggle());

    const wire = (
        slId: string, vlId: string, key: string,
        getter: () => number, fmt: (v: number) => string,
    ): void => {
        const s = el(slId) as HTMLInputElement | null;
        const v = el(vlId);
        if (!s || !v) return;
        const upd = (val: number): void => { v.textContent = fmt(val); s.value = String(val); };
        s.addEventListener("input", () => {
            const n = +s.value;
            upd(n);
            opts.onSaveSetting(key, n);
        });
        upd(getter());
    };

    wire("ap2_sl_early", "ap2_v_early", "earlyMs",
        () => savedState.earlyMs || 300,
        (v) => v + "ms");
    wire("ap2_sl_pf", "ap2_v_pf", "prefetchMs",
        () => savedState.prefetchMs || 3000,
        (v) => (v / 1000).toFixed(1) + "s");
    wire("ap2_sl_st", "ap2_v_st", "staggerMs",
        () => savedState.staggerMs || 30,
        (v) => v + "ms");

    const arSl = el("ap2_sl_ar") as HTMLInputElement | null;
    const arVl = el("ap2_v_ar");
    if (arSl && arVl) {
        const savedArSec = Math.round((savedState.arThresh || 20000) / 1000);
        arVl.textContent = savedArSec + "s";
        arSl.value = String(savedArSec);
        arSl.addEventListener("input", () => {
            const v = +arSl.value;
            arVl.textContent = v + "s";
            opts.onSaveSetting("arThresh", v * 1000);
        });
    }
}

function wireHighlighterControls(opts: MountPanelOpts): void {
    document.querySelectorAll<HTMLInputElement>('input[name="ap2_hlm"]').forEach((r) => {
        r.addEventListener("change", () => {
            opts.onSaveSetting("hlMode", r.value);
            opts.onHighlightChanged?.();
        });
    });

    const pal = el("ap2_hlpal");
    if (pal) {
        pal.innerHTML = HL_PALETTE
            .map((c, i) => `<div class="ap2-swatch${i === 0 ? " sel" : ""}" data-c="${c}" style="background:${c};" title="${c}"></div>`)
            .join("");
        pal.addEventListener("click", (e) => {
            const sw = (e.target as HTMLElement).closest<HTMLElement>(".ap2-swatch");
            if (!sw) return;
            pal.querySelectorAll(".ap2-swatch").forEach((s) => s.classList.remove("sel"));
            sw.classList.add("sel");
        });
    }

    el("ap2_hladd")?.addEventListener("click", () => opts.onAddHlRule());
    el("ap2_hlnew")?.addEventListener("keydown", (e) => {
        if ((e as KeyboardEvent).key === "Enter") opts.onAddHlRule();
    });
    el("ap2_hlclear")?.addEventListener("click", () => opts.onClearHlRules());

    opts.renderHlRows?.([]);
}

function wireCleanerControls(opts: MountPanelOpts): void {
    el("ap2_clearall")?.addEventListener("click", () => opts.onCleanerStart());
}

// ── Highlighter rendering ─────────────────────────────────────────
function renderHlRows(rules: HlRule[]): void {
    const c = el("ap2_hlrows");
    if (!c) return;
    c.innerHTML = rules
        .map((r, i) => `
        <div class="ap2-hl-row" data-idx="${i}">
            <input class="ap2-input is-hl-row" value="${esc(r.coord)}" readonly>
            <div class="ap2-swatch" style="background:${r.colour};"></div>
            <span class="ap2-hl-del">✕</span>
        </div>`)
        .join("");
}

function applyHighlights(rules: HlRule[], mode: HighlightMode): void {
    try {
        if (!rules.length) {
            clearHighlights();
            return;
        }

        const colIdx = mode === "start" ? 1 : 2;
        const map = new Map<string, string>();
        for (const r of rules) map.set(r.coord, r.colour);

        const tables = document.querySelectorAll<HTMLTableElement>("table.borderlist");
        let tbl: HTMLTableElement | null = null;
        for (const t of Array.from(tables)) {
            const rows = t.querySelectorAll("tr");
            let cnt = 0;
            for (let i = 0; i < rows.length && i < 10; i++) {
                const row = rows[i];
                if (!row) continue;
                if (row.querySelectorAll("td").length >= 6) cnt++;
            }
            if (cnt >= 2) tbl = t;
        }
        if (!tbl) return;

        for (const row of Array.from(tbl.querySelectorAll<HTMLTableRowElement>("tr"))) {
            const tds = row.querySelectorAll<HTMLTableCellElement>("td");
            if (tds.length < 6) continue;
            const first = tds[0];
            if (!first || first.getAttribute("colspan")) continue;

            const m = (tds[colIdx]?.textContent ?? "").match(/(\d{2,3})\|(\d{2,3})/);
            const coord = m ? m[1] + "|" + m[2] : null;
            const bg = coord ? map.get(coord) : undefined;

            if (bg) {
                const hex = bg.replace("#", "");
                const rgba = `rgba(${parseInt(hex.substring(0, 2), 16)},${parseInt(hex.substring(2, 4), 16)},${parseInt(hex.substring(4, 6), 16)},.35)`;
                for (const td of Array.from(tds)) {
                    if (!td.hasAttribute("data-aph-orig")) {
                        td.setAttribute("data-aph-orig", td.getAttribute("style") ?? "");
                    }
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

// ── Planner row parsing ───────────────────────────────────────────
function parsePlannerRows(serverNow: () => number, lookupSendMode: SendModeLookup): PlannerRow[] {
    const rows: PlannerRow[] = [];

    const TOMORROW_WORDS = ["tomorrow", "zítra", "zitra"];
    const OVERDUE_WORDS = ["overdue", "zpoždění"];

    for (const tr of Array.from(document.querySelectorAll<HTMLTableRowElement>("table.borderlist tr, table tr"))) {
        const cells = tr.querySelectorAll<HTMLTableCellElement>("td");
        if (cells.length < 5) continue;

        const link = tr.querySelector<HTMLAnchorElement>('a[href*="build_barracks"][href*="send_x"]');
        if (!link) continue;

        const href = link.getAttribute("href");
        if (!href) continue;

        const countdownText = (cells[cells.length - 1]?.textContent ?? "").toLowerCase();
        if (OVERDUE_WORDS.some((w) => countdownText.includes(w))) continue;

        let startTimeText = "";
        let arrivalText = "";

        for (let i = 2; i < cells.length; i++) {
            const txt = cells[i]?.textContent?.trim() ?? "";
            if (/\d{1,2}:\d{2}:\d{2}/.test(txt)) {
                if (!startTimeText) startTimeText = txt;
                else if (!arrivalText) arrivalText = txt;
            }
        }

        if (!arrivalText) {
            startTimeText = cells[3]?.textContent?.trim() ?? "";
            arrivalText = cells[4]?.textContent?.trim() ?? "";
        }

        // We schedule based on the ARRIVAL time (when the attack lands)
        const tm = arrivalText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
        if (!tm) continue;

        const [, h = "0", m = "0", s = "0"] = tm;
        const target = new Date(serverNow());
        target.setHours(Number(h), Number(m), Number(s), 0);

        const lc = arrivalText.toLowerCase();
        const isTomorrow = TOMORROW_WORDS.some((w) => lc.includes(w));
        if (isTomorrow) {
            target.setDate(target.getDate() + 1);
        } else if (target.getTime() - serverNow() < -60000) {
            target.setDate(target.getDate() + 1);
        }
        const hrefUrl = new URL(href.startsWith("http") ? href : location.origin + href);
        const tx = hrefUrl.searchParams.get("send_x") ?? "0";
        const ty = hrefUrl.searchParams.get("send_y") ?? "0";

        const sm = cells[1]?.textContent?.match(/\((\d{1,3})\|(\d{1,3})\)/);
        const [, sx = "0", sy = "0"] = sm ?? [];
        const modeData = lookupSendMode(sx, sy, tx, ty, arrivalText, hrefUrl.searchParams);

        const abort = tr.querySelector<HTMLAnchorElement>('a[href*="attackPlanerDelete"]');
        const um = abort?.getAttribute("href")?.match(/[?&]id=(\d+)/);
        const uid = um?.[1] ?? href + startTimeText;

        rows.push({
            uid,
            href,
            startTimeText,
            arrivalText,
            targetDate: target,
            sendMode: modeData.mode,
            kataTarget: modeData.kata,
        });
    }
    return rows;
}

// ── Cleaner helpers ───────────────────────────────────────────────
function collectDeleteLinks(): string[] {
    return Array.from(document.querySelectorAll<HTMLAnchorElement>('a[href*="attackPlanerDelete"]'))
        .map((a) => a.href);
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
            return href.startsWith("http")
                ? href
                : location.origin + (href.startsWith("/") ? "" : "/") + href;
        });
}

// ── Dropdown refresh (alias engine) ───────────────────────────────
function refreshDropdowns(
    getAliasByCoords: (coordStr: string) => string | null,
    getSettlementOrder: () => string[],
    getCoordToVid: () => Record<string, string>,
): void {
    if (!getAliasByCoords) return;

    const sel = el("ap2_startsel") as HTMLSelectElement | null;
    if (sel) {
        for (const opt of Array.from(sel.options)) {
            const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
            if (!cm) continue;
            const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
            if (alias) {
                const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                if (opt.textContent !== d) opt.textContent = d;
            }
        }

        if (!sel.hasAttribute("data-seed-sorted")) {
            sel.setAttribute("data-seed-sorted", "1");
            const options = Array.from(sel.options);
            const first = options.shift();
            if (!first) return;

            try {
                const order = getSettlementOrder();
                const coordVidMap = getCoordToVid();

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
                } else {
                    options.sort((a, b) => (a.textContent ?? "").localeCompare(b.textContent ?? ""));
                }
            } catch {
                options.sort((a, b) => (a.textContent ?? "").localeCompare(b.textContent ?? ""));
            }

            sel.innerHTML = "";
            sel.appendChild(first);
            for (const o of options) sel.appendChild(o);
        }
    }

    const ownlist = document.getElementById("ownlist") as HTMLSelectElement | null;
    if (ownlist) {
        for (const opt of Array.from(ownlist.options)) {
            const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
            if (!cm) continue;
            const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
            if (alias) {
                const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                if (opt.textContent !== d) {
                    if (!opt.hasAttribute("data-seed-orig")) {
                        opt.setAttribute("data-seed-orig", opt.textContent ?? "");
                    }
                    opt.textContent = d;
                }
            }
        }
    }

    document.querySelectorAll<HTMLAnchorElement>("table.borderlist td a[href*='info_village']").forEach((a) => {
        const idMatch = (a.getAttribute("href") ?? "").match(/[?&]id=(\d+)/);
        if (!idMatch) return;
        const api = window.__SEED_LocalAliases;
        const id = idMatch?.[1];
        const alias = id !== undefined ? api?.resolveOrReal(id, "") ?? "" : "";
        if (!alias || alias === (a.textContent ?? "").trim()) return;
        if (!a.hasAttribute("data-seed-orig")) {
            a.setAttribute("data-seed-orig", a.textContent ?? "");
        }
        a.textContent = alias;
    });
}

// ── Log rendering ─────────────────────────────────────────────────
function appendLog(lines: Array<{ msg: string; isErr: boolean; ts: Date }>): void {
    const log = el(LOG_ID);
    if (!log) return;
    const frag = document.createDocumentFragment();
    for (const item of lines) {
        const d = document.createElement("div");
        d.className = "log-line" + (item.isErr ? " log-err" : "");
        d.innerHTML = `<span class="log-ts">${item.ts.toLocaleTimeString()}</span>${esc(item.msg)}`;
        frag.appendChild(d);
    }
    const existing = log.firstChild;
    if (existing) log.insertBefore(frag, existing);
    else log.appendChild(frag);
    while (log.children.length > 80 && log.lastChild) log.removeChild(log.lastChild);
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    el(PANEL_ID)?.remove();
    clearHighlights();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: AttackPlannerAdapter = {
    TROOP_KEYS,
    TROOP_LABELS,
    KATA_TARGETS,
    HL_PALETTE,
    form: getFormAccessors(),
    el,
    esc,
    getPlannerForm,
    readFormDefaults,
    mountPanel,
    renderHlRows,
    getSelectedHlColour,
    applyHighlights,
    clearHighlights,
    parsePlannerRows,
    collectDeleteLinks,
    getAttackPlanerUrl,
    parseDeleteLinksFromHtml,
    refreshDropdowns,
    appendLog,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.attackPlanner = adapter;