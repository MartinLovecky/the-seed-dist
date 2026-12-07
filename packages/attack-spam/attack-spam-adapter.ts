// packages/attack-spam/attack-spam-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> = (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const TOOLBOX_ID = "seed_attackSpam_toolbox";

export const IDS = {
    toolbox: TOOLBOX_ID,
    status: "seed_attackSpam_status",
    progressBar: "seed_attackSpam_progress_bar",
    btnAttack: "seed_attackSpam_attack_btn",
    btnPause: "seed_attackSpam_pause_btn",
    btnStop: "seed_attackSpam_stop_btn",
    coords: "seed_attackSpam_coords",
    hours: "seed_attackSpam_hours",
    mins: "seed_attackSpam_mins",
    secs: "seed_attackSpam_secs",
    multiCount: "seed_attackSpam_multi_count",
    randomize: "seed_attackSpam_randomize",
    loop: "seed_attackSpam_loop",
    presetSelect: "seed_attackSpam_preset_select",
    presetList: "seed_attackSpam_preset_list",
    mainView: "seed_attackSpam_main_view",
    presetView: "seed_attackSpam_preset_view",
    presetSaveRow: "seed_attackSpam_preset_save_row",
    presetNewName: "seed_attackSpam_preset_new_name",
    btnConfirmSave: "seed_attackSpam_confirm_save_btn",
} as const;

export type TroopField =
    | "farmer" | "sword" | "spear" | "axe" | "bow" | "spy"
    | "light" | "heavy" | "ram" | "kata" | "snob";

export interface TroopTypeDef {
    name: string;
    field: TroopField;
}

export const TROOP_TYPES: readonly TroopTypeDef[] = [
    { name: "Farmer's militia", field: "farmer" },
    { name: "Templar", field: "sword" },
    { name: "Squire", field: "spear" },
    { name: "Berserker", field: "axe" },
    { name: "Long-bow", field: "bow" },
    { name: "Spy", field: "spy" },
    { name: "Crusader", field: "light" },
    { name: "Black knight", field: "heavy" },
    { name: "Battering ram", field: "ram" },
    { name: "Trebuchet", field: "kata" },
    { name: "Count", field: "snob" },
];

interface TroopPreset {
    id: string;
    name: string;
    troops: Record<string, number>;
}

// ── Public types ──────────────────────────────────────────────────
export type Troops = Partial<Record<TroopField, number>>;

export interface SavedPosition {
    left: string;
    top: string;
}

export interface MountToolboxHandlers {
    onStart(): void;
    onPauseToggle(): void;
    onStop(): void;
    onSavePosition(left: string, top: string): void;
    onClose(): void;
}

export interface MountToolboxOpts {
    handlers: MountToolboxHandlers;
    savedPosition: SavedPosition;
}

export interface ToolboxHandles {
    box: HTMLDivElement;
    detachDrag(): void;
}

export interface AttackSpamAdapter {
    readonly IDS: typeof IDS;
    readonly TROOP_TYPES: readonly TroopTypeDef[];

    getSessionToken(): string | null;
    getVillageId(): string;

    setStatus(message: string, isError?: boolean): void;
    setProgress(current: number, total: number): void;
    setButtons(running: boolean): void;
    updatePauseLabel(paused: boolean): void;

    ensureStyles(): void;
    mountToolbox(opts: MountToolboxOpts): ToolboxHandles | null;

    readCoords(): string[];
    readTroops(): Troops;
    readInterval(): number;
    readMultiCount(): number;
    isRandomizeOn(): boolean;
    isLoopOn(): boolean;

    // Preset functionality
    loadPresetsIntoUI(): void;
    applySelectedPreset(): void;

    toggleVisibility(): void;
    showToolbox(): void;

    cleanup(): void;
}

// ── Module-scoped cleanup state ───────────────────────────────────
let _handles: ToolboxHandles | null = null;

// ── Helpers ───────────────────────────────────────────────────────
function el(id: string): HTMLElement | null {
    return document.getElementById(id);
}

// ── Session token scraping ────────────────────────────────────────
function getSessionToken(): string | null {
    try {
        const w = window as unknown as { csrf_token?: string };
        if (w.csrf_token) return w.csrf_token;
    } catch { /* ignore */ }

    const hInputs = document.querySelectorAll<HTMLInputElement>('input[name="h"]');
    if (hInputs.length > 0) return hInputs[0]!.value;

    for (const form of Array.from(document.querySelectorAll<HTMLFormElement>("form"))) {
        for (const input of Array.from(form.querySelectorAll<HTMLInputElement>('input[type="hidden"]'))) {
            if (input.name === "h") return input.value;
        }
    }

    const html = document.documentElement.innerHTML;
    const matches = [
        html.match(/name="h"\s+value="([^"]+)"/),
        html.match(/csrf_token\s*=\s*['"]([^'"]+)['"]/),
        html.match(/var\s+h\s*=\s*['"]([^'"]+)['"]/),
        html.match(/h:\s*['"]([^'"]+)['"]/),
        html.match(/authenticity_token\s*=\s*['"]([^'"]+)['"]/),
    ];
    for (const m of matches) if (m && m[1]) return m[1];

    for (const script of Array.from(document.getElementsByTagName("script"))) {
        const text = script.textContent ?? "";
        if (!text) continue;
        const patterns = [
            /['"]h['"]\s*:\s*['"]([^'"]+)['"]/,
            /['"]csrf_token['"]\s*:\s*['"]([^'"]+)['"]/,
            /['"]token['"]\s*:\s*['"]([^'"]+)['"]/,
            /h\s*=\s*['"]([^'"]+)['"]/,
            /csrf_token\s*=\s*['"]([^'"]+)['"]/,
            /token\s*=\s*['"]([^'"]+)['"]/,
        ];
        for (const p of patterns) {
            const m = text.match(p);
            if (m && m[1]) return m[1];
        }
    }
    return null;
}

// ── Village ID scraping ───────────────────────────────────────────
function getVillageId(): string {
    try {
        const m = location.href.match(/[?&]village=(\d+)/);
        if (m && m[1]) return m[1];
    } catch { /* ignore */ }
    try {
        const w = window as unknown as {
            game_data?: { village?: { id?: string | number } };
        };
        const id = w.game_data?.village?.id;
        if (id) return String(id);
    } catch { /* ignore */ }
    return "";
}

// ── Progress + status ─────────────────────────────────────────────
function setStatus(message: string, isError = false): void {
    const e = el(IDS.status);
    if (!e) return;
    e.textContent = message;
    e.classList.remove("is-err", "is-ok");
    e.classList.add(isError ? "is-err" : "is-ok");
}

function setProgress(current: number, total: number): void {
    const bar = el(IDS.progressBar);
    if (!bar) return;
    const pct = total > 0 ? (current / total) * 100 : 0;
    bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
}

function setButtons(running: boolean): void {
    const a = el(IDS.btnAttack) as HTMLButtonElement | null;
    const p = el(IDS.btnPause) as HTMLButtonElement | null;
    const s = el(IDS.btnStop) as HTMLButtonElement | null;
    if (a) {
        a.disabled = running;
        a.textContent = running ? "Attacking..." : "Start Attack";
    }
    if (p) { p.disabled = !running; p.textContent = "Pause"; }
    if (s) s.disabled = !running;
}

function updatePauseLabel(paused: boolean): void {
    const p = el(IDS.btnPause);
    if (p) p.textContent = paused ? "Resume" : "Pause";
}

// ── Styles ────────────────────────────────────────────────────────
function ensureStyles(): void {
    // Styles bundled in core/ui/styles/adapters/attack-spam.css
}

// ── Preset Storage ────────────────────────────────────────────────
function getSavedPresets(): TroopPreset[] {
    try {
        const raw = Core.Storage?.get<any>("troopPresets", []);
        let parsed: unknown = raw;
        if (typeof raw === "string") {
            try { parsed = JSON.parse(raw); } catch { parsed = []; }
        }
        return Array.isArray(parsed) ? parsed as TroopPreset[] : [];
    } catch {
        return [];
    }
}

function savePresetsToDisk(presets: TroopPreset[]): void {
    try {
        Core.Storage?.set("troopPresets", presets);
    } catch (e) {
        console.warn("[AttackSpam] Failed to save presets:", e);
    }
}

// ── Toolbox construction ──────────────────────────────────────────
function mountToolbox(opts: MountToolboxOpts): ToolboxHandles | null {
    ensureStyles();
    if (el(TOOLBOX_ID)) return null;

    const box = document.createElement("div");
    box.id = TOOLBOX_ID;

    const header = document.createElement("div");
    header.className = "hdr";
    header.innerHTML = `
        <span class="title">⚔️ Command-Center</span>
        <span class="close">×</span>
    `;
    box.appendChild(header);

    const content = document.createElement("div");
    content.className = "content";

    // ── MAIN VIEW ──────────────────────────────────────────────
    const mainView = document.createElement("div");
    mainView.id = IDS.mainView;

    const hint = document.createElement("div");
    hint.className = "hint";
    hint.innerHTML = `Works from ANY page. <a href="#" id="seed_attackSpam_toggle_presets">Manage Presets</a>`;
    mainView.appendChild(hint);

    // Preset Dropdown + Apply
    const presetRow = document.createElement("div");
    presetRow.className = "inline";
    presetRow.innerHTML = `
        <span style="font-weight:600; color:var(--seed-text-dim);">Preset:</span>
        <select id="${IDS.presetSelect}" style="flex:1; min-width:0;"></select>
        <button id="seed_attackSpam_apply_preset"
                style="flex:0 0 auto; padding:6px 12px; font-size:11px;
                       text-transform:uppercase; letter-spacing:.04em;
                       background:var(--seed-accent-bg); border:1px solid var(--seed-accent-brd);
                       color:var(--seed-accent-lo); border-radius:6px; cursor:pointer;
                       font-weight:600;">Apply</button>
    `;
    mainView.appendChild(presetRow);

    // Save Row (Always Visible)
    const saveRow = document.createElement("div");
    saveRow.id = IDS.presetSaveRow;
    saveRow.className = "inline";
    saveRow.style.marginTop = "4px";
    saveRow.style.marginBottom = "12px";
    saveRow.innerHTML = `
        <input type="text" id="${IDS.presetNewName}" placeholder="New preset name..." style="flex:1; min-width:0;">
        <button id="${IDS.btnConfirmSave}" class="btn-save-confirm">Save</button>
    `;
    mainView.appendChild(saveRow);

    const coordsLabel = document.createElement("div");
    coordsLabel.className = "section-label";
    coordsLabel.textContent = "Target coordinates (one per line: xxx|yyy)";
    mainView.appendChild(coordsLabel);

    const coords = document.createElement("textarea");
    coords.id = IDS.coords;
    coords.placeholder = "498|521\n498|515\n496|518";
    mainView.appendChild(coords);

    const unitsWrap = document.createElement("div");
    unitsWrap.className = "units";
    for (const t of TROOP_TYPES) {
        const lbl = document.createElement("div");
        lbl.textContent = t.name;
        const inp = document.createElement("input");
        inp.type = "number";
        inp.min = "0";
        inp.value = "0";
        inp.dataset.field = t.field;
        unitsWrap.appendChild(lbl);
        unitsWrap.appendChild(inp);
    }
    mainView.appendChild(unitsWrap);

    const row1 = document.createElement("div");
    row1.className = "inline";
    row1.innerHTML = `
        <span style="font-weight:700;">Interval:</span>
        <input id="${IDS.hours}" type="number" min="0" value="0" title="Hours" style="width:40px !important;"><span>h</span>
        <input id="${IDS.mins}" type="number" min="0" value="0" title="Minutes" style="width:40px !important;"><span>m</span>
        <input id="${IDS.secs}" type="number" min="0" value="1" title="Seconds" style="width:40px !important;"><span>s</span>
    `;
    mainView.appendChild(row1);

    const row2 = document.createElement("div");
    row2.className = "inline";
    row2.innerHTML = `
        <span style="font-weight:700;">Multi:</span>
        <input id="${IDS.multiCount}" type="number" min="1" value="1" title="Attacks per target">
        <span style="opacity:.85;">x</span>
    `;
    mainView.appendChild(row2);

    const row4 = document.createElement("div");
    row4.className = "inline";
    row4.style.display = "block";
    row4.innerHTML = `
    <label class="toggle-card">
        <input id="${IDS.randomize}" type="checkbox">
        <span class="toggle-text">
            <b>Randomize</b>
            Shuffle target order
        </span>
    </label>
`;
    mainView.appendChild(row4);

    const row5 = document.createElement("div");
    row5.className = "inline";
    row5.style.display = "block";
    row5.innerHTML = `
    <label class="toggle-card">
        <input id="${IDS.loop}" type="checkbox">
        <span class="toggle-text">
            <b>Loop</b>
            Repeat until stopped or out of troops
        </span>
    </label>
`;
    mainView.appendChild(row5);

    const btnRow = document.createElement("div");
    btnRow.className = "btnrow";

    const btnAttack = document.createElement("button");
    btnAttack.id = IDS.btnAttack;
    btnAttack.textContent = "Start Attack";
    btnAttack.addEventListener("click", () => {
        if (!btnAttack.disabled) opts.handlers.onStart();
    });

    const btnPause = document.createElement("button");
    btnPause.id = IDS.btnPause;
    btnPause.textContent = "Pause";
    btnPause.disabled = true;
    btnPause.addEventListener("click", () => opts.handlers.onPauseToggle());

    const btnStop = document.createElement("button");
    btnStop.id = IDS.btnStop;
    btnStop.textContent = "Stop";
    btnStop.disabled = true;
    btnStop.addEventListener("click", () => opts.handlers.onStop());

    btnRow.append(btnAttack, btnPause, btnStop);
    mainView.appendChild(btnRow);

    content.appendChild(mainView);

    // ── PRESET MANAGER VIEW ────────────────────────────────────
    const presetView = document.createElement("div");
    presetView.id = IDS.presetView;
    presetView.style.display = "none";

    const pvHint = document.createElement("div");
    pvHint.className = "hint";
    pvHint.innerHTML = `Manage saved troop presets. <a href="#" id="seed_attackSpam_toggle_main">← Back</a>`;
    presetView.appendChild(pvHint);

    const pvList = document.createElement("div");
    pvList.id = IDS.presetList;
    pvList.className = "preset-list-container";
    presetView.appendChild(pvList);

    content.appendChild(presetView);

    const status = document.createElement("div");
    status.id = IDS.status;
    content.appendChild(status);

    const barOuter = document.createElement("div");
    barOuter.className = "barOuter";
    const bar = document.createElement("div");
    bar.id = IDS.progressBar;
    barOuter.appendChild(bar);
    content.appendChild(barOuter);

    box.appendChild(content);

    if (opts.savedPosition.left && opts.savedPosition.top) {
        box.style.left = opts.savedPosition.left;
        box.style.top = opts.savedPosition.top;
    } else {
        box.style.left = "120px";
        box.style.top = "120px";
    }

    document.body.appendChild(box);

    // ── Wiring ─────────────────────────────────────────────────
    el("seed_attackSpam_apply_preset")?.addEventListener("click", () => {
        applySelectedPreset();
    });

    // Commit Save
    const commitSave = () => {
        const input = el(IDS.presetNewName) as HTMLInputElement;
        const name = input.value.trim();
        if (!name) {
            input.focus();
            setStatus("Please enter a preset name.", true);
            return;
        }

        const troops = readTroops();
        if (!Object.values(troops).some((v) => (v ?? 0) > 0)) {
            setStatus("No troops set — nothing to save.", true);
            return;
        }

        const cleanTroops: Record<string, number> = {};
        for (const [k, v] of Object.entries(troops)) {
            if (typeof v === "number" && v > 0) cleanTroops[k] = v;
        }

        const presets = getSavedPresets();
        const newId = Date.now().toString();
        presets.push({ id: newId, name, troops: cleanTroops });
        savePresetsToDisk(presets);

        input.value = "";
        loadPresetsIntoUI();

        setTimeout(() => {
            const sel = el(IDS.presetSelect) as HTMLSelectElement | null;
            if (sel) sel.value = newId;
        }, 10);

        setStatus(`Saved preset "${name}"`);
    };

    el(IDS.btnConfirmSave)?.addEventListener("click", commitSave);
    el(IDS.presetNewName)?.addEventListener("keydown", (e) => {
        if ((e as KeyboardEvent).key === "Enter") commitSave();
    });

    el("seed_attackSpam_toggle_presets")?.addEventListener("click", (e) => {
        e.preventDefault();
        mainView.style.display = "none";
        presetView.style.display = "block";
        renderPresetList();
    });

    el("seed_attackSpam_toggle_main")?.addEventListener("click", (e) => {
        e.preventDefault();
        mainView.style.display = "block";
        presetView.style.display = "none";
        loadPresetsIntoUI();
    });

    // ── Drag handling ──────────────────────────────────────────
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onDown = (e: MouseEvent): void => {
        if ((e.target as HTMLElement | null)?.classList.contains("close")) return;
        dragging = true;
        offsetX = e.clientX - box.offsetLeft;
        offsetY = e.clientY - box.offsetTop;
    };
    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        box.style.left = e.clientX - offsetX + "px";
        box.style.top = e.clientY - offsetY + "px";
    };
    const onUp = (): void => {
        if (!dragging) return;
        dragging = false;
        opts.handlers.onSavePosition(box.style.left, box.style.top);
    };

    header.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);

    header.querySelector(".close")?.addEventListener("click", () => {
        opts.handlers.onClose();
    });

    const handles: ToolboxHandles = {
        box,
        detachDrag(): void {
            header.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        },
    };
    _handles = handles;
    return handles;
}

// ── Value readers ─────────────────────────────────────────────────
function readCoords(): string[] {
    const t = el(IDS.coords) as HTMLTextAreaElement | null;
    const raw = String(t?.value ?? "");
    return raw.split("\n").map((s) => s.trim()).filter(Boolean);
}

function readTroops(): Troops {
    const box = el(TOOLBOX_ID);
    if (!box) return {};
    const out: Troops = {};
    box.querySelectorAll<HTMLInputElement>('input[type="number"][data-field]').forEach((inp) => {
        const f = inp.dataset.field as TroopField | undefined;
        if (!f) return;
        const n = parseInt(String(inp.value || "0"), 10);
        out[f] = Number.isFinite(n) && n > 0 ? n : 0;
    });
    return out;
}

function readInterval(): number {
    const hh = Math.max(0, parseInt((el(IDS.hours) as HTMLInputElement | null)?.value ?? "0", 10) || 0);
    const mm = Math.max(0, parseInt((el(IDS.mins) as HTMLInputElement | null)?.value ?? "0", 10) || 0);
    const ss = Math.max(0, parseInt((el(IDS.secs) as HTMLInputElement | null)?.value ?? "0", 10) || 0);
    return hh * 3600 + mm * 60 + ss;
}

function readMultiCount(): number {
    return Math.max(1, parseInt((el(IDS.multiCount) as HTMLInputElement | null)?.value ?? "1", 10) || 1);
}

function isRandomizeOn(): boolean {
    return (el(IDS.randomize) as HTMLInputElement | null)?.checked ?? false;
}

function isLoopOn(): boolean {
    return (el(IDS.loop) as HTMLInputElement | null)?.checked ?? false;
}

// ── Presets Logic ─────────────────────────────────────────────────
function loadPresetsIntoUI(): void {
    const sel = el(IDS.presetSelect) as HTMLSelectElement | null;
    if (!sel) return;

    const presets = getSavedPresets();
    sel.innerHTML = "";

    const defaultOpt = document.createElement("option");
    defaultOpt.value = "";
    defaultOpt.textContent = "— select —";
    sel.appendChild(defaultOpt);

    for (const p of presets) {
        const opt = document.createElement("option");
        opt.value = p.id;
        opt.textContent = p.name;
        sel.appendChild(opt);
    }
}

function applySelectedPreset(): void {
    const sel = el(IDS.presetSelect) as HTMLSelectElement | null;
    if (!sel || !sel.value) return;

    const presets = getSavedPresets();
    const preset = presets.find(p => p.id === sel.value);
    if (!preset) return;

    const box = el(TOOLBOX_ID);
    if (!box) return;

    box.querySelectorAll<HTMLInputElement>('input[type="number"][data-field]').forEach((inp) => {
        const f = inp.dataset.field as TroopField | undefined;
        if (!f) return;
        inp.value = String(preset.troops[f] || 0);
    });

    setStatus(`Applied preset: ${preset.name}`);
}

function renderPresetList(): void {
    const list = el(IDS.presetList);
    if (!list) return;

    const presets = getSavedPresets();

    if (presets.length === 0) {
        list.innerHTML = '<div class="preset-empty">No presets saved yet.<br><span style="opacity:.7;">Use the <b>Save</b> button below the preset dropdown.</span></div>';
        return;
    }

    const labelFor = (field: string): string =>
        TROOP_TYPES.find((t) => t.field === field)?.name ?? field;

    list.innerHTML = presets.map((p) => {
        const summary = Object.entries(p.troops)
            .filter(([, n]) => (n as number) > 0)
            .map(([f, n]) => `<span class="preset-troop">${n} ${labelFor(f)}</span>`)
            .join("");
        return `
            <div class="preset-row" data-id="${p.id}">
                <div class="preset-info">
                    <div class="preset-name">${p.name}</div>
                    <div class="preset-summary">${summary || "<em>empty</em>"}</div>
                </div>
                <button class="seed-del-preset" data-id="${p.id}" type="button">Delete</button>
            </div>
        `;
    }).join("");

    list.querySelectorAll<HTMLButtonElement>(".seed-del-preset").forEach((btn) => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            const id = btn.dataset.id;
            if (!id) return;
            const filtered = getSavedPresets().filter((x) => x.id !== id);
            savePresetsToDisk(filtered);
            renderPresetList();
            loadPresetsIntoUI();
            setStatus("Preset deleted.");
        });
    });
}

// ── Toolbox visibility ────────────────────────────────────────────
function toggleVisibility(): void {
    const box = el(TOOLBOX_ID);
    if (box) {
        const isVisible = box.classList.toggle("seed-cc-visible");
        if (isVisible) loadPresetsIntoUI();
    }
}

function showToolbox(): void {
    const box = el(TOOLBOX_ID);
    if (box) {
        box.classList.add("seed-cc-visible");
        loadPresetsIntoUI();
    }
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    if (_handles) {
        try { _handles.detachDrag(); } catch { /* ignore */ }
        _handles = null;
    }
    el(TOOLBOX_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: AttackSpamAdapter = {
    IDS,
    TROOP_TYPES,
    getSessionToken,
    getVillageId,
    setStatus,
    setProgress,
    setButtons,
    updatePauseLabel,
    ensureStyles,
    mountToolbox,
    readCoords,
    readTroops,
    readInterval,
    readMultiCount,
    isRandomizeOn,
    isLoopOn,
    loadPresetsIntoUI,
    applySelectedPreset,
    toggleVisibility,
    showToolbox,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.attackSpam = adapter;