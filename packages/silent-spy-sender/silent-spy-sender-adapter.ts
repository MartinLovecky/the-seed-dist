// packages/silent-spy-sender/silent-spy-sender-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Constants ─────────────────────────────────────────────────────
const IDS = {
    toggle: "seed_spy_toggle",
    toolbox: "seed_spy_toolbox",
    status: "seed_spy_status",
    progressBar: "seed_spy_progress_bar",
    progressText: "seed_spy_progress_text",
    btnStart: "seed_spy_start_btn",
    btnPause: "seed_spy_pause_btn",
    btnStop: "seed_spy_stop_btn",
    spyCount: "seed_spy_count",
    coords: "seed_spy_coords",
    minPtsInput: "seed_spy_min_pts",
    filterLabel: "seed_spy_filter_label",
    multiCount: "seed_spy_multi_count",
    multiDelay: "seed_spy_multi_delay",
    debugCheckbox: "seed_spy_debug_checkbox",
    coordCounter: "seed_spy_coord_counter",
} as const;

const STYLE_ID = "seed_spy_style";

// ── Public types ──────────────────────────────────────────────────
export type Ids = typeof IDS;

export interface HoverHandlers {
    isFilterOn(): boolean;
    getMinPts(): number;
    isDebug(): boolean;
    onAccept(coords: string, points: number): void;
    onRejectLow(coords: string, points: number, minPts: number): void;
    onRejectUnreadable(coords: string): void;
}

export interface ToolboxHandlers {
    loadNum(key: string, fallback: number): number;
    saveNum(key: string, value: number): void;
    loadBool(key: string, fallback: boolean): boolean;
    saveBool(key: string, value: boolean): void;
    loadPosition(): { left: string; top: string };
    savePosition(left: string, top: string): void;
    onClose(): void;
    onStart(): void;
    onPauseToggle(): void;
    onStop(): void;
}

export interface ToolboxHandles {
    container: HTMLDivElement;
    cleanup(): void;
}

export interface ButtonStateSpec {
    startText?: string;
    startDisabled?: boolean;
    pauseText?: string;
    pauseDisabled?: boolean;
    stopDisabled?: boolean;
}

export interface ExtractionResult {
    coords: string;
    points: number | null;
}

export interface SilentSpySenderAdapter {
    readonly IDS: Ids;

    getNumber(id: string): number;
    getSpyCount(): number;
    getMultiCount(): number;
    getMultiDelay(): number;
    getVillageId(): string;
    getSessionToken(): string | null;

    tryExtract(target: Element, opts?: { debug?: boolean }): ExtractionResult | null;

    updateStatus(message: string, isError?: boolean): void;
    updateProgress(current: number, total: number): void;
    glowGreen(): void;
    glowRed(): void;

    addCoord(coord: string): boolean;
    updateCoordCounter(): void;
    parseTargetsFromUI(): string[];

    setButtonState(spec: ButtonStateSpec): void;

    attachHover(handlers: HoverHandlers): void;
    detachHover(): void;

    mountToolbox(handlers: ToolboxHandlers): ToolboxHandles | null;
    removeToolbox(): void;
    ensureToggle(onOpen: () => void): void;
    removeToggle(): void;

    cleanup(): void;
}

// ── Low-level element helpers ─────────────────────────────────────
function ID(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function getNumber(id: string): number {
    const el = ID(id) as HTMLInputElement | null;
    const v = el?.value ?? "0";
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : 0;
}

// ── Points / coordinate extraction ────────────────────────────────
function parsePointsFromString(str: string | null | undefined): number | null {
    if (!str) return null;
    const cleaned = str.replace(/[.,]/g, "");
    const m = cleaned.match(/\d+/);
    if (!m) return null;
    const pts = parseInt(m[0], 10);
    return Number.isFinite(pts) ? pts : null;
}

function extractPointsFromOnmouseover(omo: string | null): number | null {
    if (!omo) return null;
    let m = omo.match(/tooltipDetails\s*\(\s*[^,]+,\s*[^,]+,\s*['"]?([\d.,]+)['"]?/i);
    if (m?.[1]) return parsePointsFromString(m[1]);
    m = omo.match(/tooltipDetails[^)]*?(\d{4,7})/);
    if (m?.[1]) return parseInt(m[1], 10);
    return null;
}

function extractPointsFromDOM(target: Element, debug = false): number | null {
    const row = target.closest<HTMLTableRowElement>("tr");
    if (!row) return null;

    if (debug) {
        console.log("[SpySender] === Row HTML ===");
        console.log(row.outerHTML);
    }

    const cells = row.querySelectorAll<HTMLTableCellElement>("td");

    const pointsSelectors = ["td.points", "td.score", ".points", ".score", "td.points_value"];
    for (const sel of pointsSelectors) {
        const cell = row.querySelector<HTMLTableCellElement>(sel);
        if (cell) {
            const pts = parsePointsFromString((cell.textContent ?? "").trim());
            if (pts !== null && pts > 0 && pts < 1_000_000) return pts;
        }
    }

    for (let i = 1; i < cells.length; i++) {
        const cell = cells[i];
        if (!cell) continue;
        if (cell.querySelector(".seed-tag-chip")) continue;
        const text = (cell.textContent ?? "").trim();
        if (text.includes("|")) continue;
        const pts = parsePointsFromString(text);
        if (pts !== null && pts > 0 && pts < 1_000_000) return pts;
    }

    return null;
}

function extractCoordsFromUrl(url: string): string | null {
    try {
        const u = new URL(url, location.origin);
        const x = u.searchParams.get("x");
        const y = u.searchParams.get("y");
        if (!x || !y) return null;
        return `${parseInt(x, 10)}|${parseInt(y, 10)}`;
    } catch {
        return null;
    }
}

function tryExtract(
    target: Element,
    { debug = false }: { debug?: boolean } = {},
): ExtractionResult | null {
    const anchor =
        target.closest("td.occupied a[onmouseover]") ??
        target.closest('a[onmouseover*="tooltipDetails"]');

    let coords: string | null = null;
    let points: number | null = null;

    if (anchor) {
        const omo = anchor.getAttribute("onmouseover") ?? "";
        const coordMatch = omo.match(/\((\d{2,3})\|(\d{2,3})\)/);
        if (coordMatch) {
            const cx = coordMatch[1] ?? "";
            const cy = coordMatch[2] ?? "";
            coords = `${parseInt(cx, 10)}|${parseInt(cy, 10)}`;
            points = extractPointsFromOnmouseover(omo);
        }
    }

    if (!coords) {
        const coordLink = target.closest<HTMLAnchorElement>('a[href*="s=map&x="]');
        if (coordLink) coords = extractCoordsFromUrl(coordLink.href);
    }

    if (!coords) return null;
    if (points === null) points = extractPointsFromDOM(target, debug);

    return { coords, points };
}

// ── Session token ─────────────────────────────────────────────────
function getSessionToken(): string | null {
    try {
        const w = window as unknown as { csrf_token?: string };
        if (w.csrf_token) return w.csrf_token;
    } catch { /* ignore */ }

    const hInput = document.querySelector<HTMLInputElement>('input[name="h"]');
    if (hInput?.value) return hInput.value;

    for (const form of Array.from(document.querySelectorAll<HTMLFormElement>("form"))) {
        const input = form.querySelector<HTMLInputElement>('input[name="h"]');
        if (input?.value) return input.value;
    }

    for (const script of Array.from(document.getElementsByTagName("script"))) {
        const text = script.textContent ?? "";
        if (!text || text.length < 20) continue;
        const patterns = [
            /name="h"\s+value="([^"]+)"/,
            /csrf_token\s*=\s*['"]([^'"]+)['"]/,
            /var\s+h\s*=\s*['"]([^'"]+)['"]/,
            /h:\s*['"]([^'"]+)['"]/,
            /authenticity_token\s*=\s*['"]([^'"]+)['"]/,
            /['"]h['"]\s*:\s*['"]([^'"]+)['"]/,
            /['"]csrf_token['"]\s*:\s*['"]([^'"]+)['"]/,
            /['"]token['"]\s*:\s*['"]([^'"]+)['"]/,
        ];
        for (const pat of patterns) {
            const m = text.match(pat);
            if (m?.[1]) return m[1];
        }
    }
    return null;
}

// ── Feedback ──────────────────────────────────────────────────────
function updateStatus(message: string, isError = false): void {
    const el = ID(IDS.status);
    if (!el) return;
    el.textContent = message;
    el.style.color = isError ? "#fca5a5" : "#93c5fd";
}

function updateProgress(current: number, total: number): void {
    const bar = ID(IDS.progressBar);
    const text = ID(IDS.progressText);
    if (!bar || !text) return;
    const pct = total > 0 ? (current / total) * 100 : 0;
    bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
    text.textContent = `${current} / ${total} spies sent`;
}

function glowGreen(): void {
    const tool = ID(IDS.toolbox);
    if (!tool) return;
    tool.classList.add("capture-glow");
    setTimeout(() => tool.classList.remove("capture-glow"), 600);
}

function glowRed(): void {
    const tool = ID(IDS.toolbox);
    if (!tool) return;
    tool.classList.add("capture-glow-red");
    setTimeout(() => tool.classList.remove("capture-glow-red"), 400);
}

// ── Coordinate textarea ───────────────────────────────────────────
function addCoord(coord: string): boolean {
    const ta = ID(IDS.coords) as HTMLTextAreaElement | null;
    if (!ta) return false;
    const lines = ta.value.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.includes(coord)) return false;
    ta.value += (ta.value ? "\n" : "") + coord;
    updateCoordCounter();
    return true;
}

function updateCoordCounter(): void {
    const ta = ID(IDS.coords) as HTMLTextAreaElement | null;
    const counter = document.getElementById(IDS.coordCounter);
    if (!ta || !counter) return;
    const lines = ta.value.split("\n").map((l) => l.trim()).filter(Boolean);
    counter.textContent = `Villages: ${lines.length}`;
}

function parseTargetsFromUI(): string[] {
    const ta = ID(IDS.coords) as HTMLTextAreaElement | null;
    return (ta?.value ?? "").split("\n").map((x) => x.trim()).filter(Boolean);
}

function setButtonState(spec: ButtonStateSpec): void {
    const a = ID(IDS.btnStart) as HTMLButtonElement | null;
    const p = ID(IDS.btnPause) as HTMLButtonElement | null;
    const s = ID(IDS.btnStop) as HTMLButtonElement | null;
    if (a) {
        if (spec.startText !== undefined) a.textContent = spec.startText;
        if (spec.startDisabled !== undefined) a.disabled = spec.startDisabled;
    }
    if (p) {
        if (spec.pauseText !== undefined) p.textContent = spec.pauseText;
        if (spec.pauseDisabled !== undefined) p.disabled = spec.pauseDisabled;
    }
    if (s && spec.stopDisabled !== undefined) s.disabled = spec.stopDisabled;
}

function getSpyCount(): number { return getNumber(IDS.spyCount); }
function getMultiCount(): number { return Math.max(1, getNumber(IDS.multiCount)); }
function getMultiDelay(): number { return Math.max(0, getNumber(IDS.multiDelay)); }

function getVillageId(): string {
    try {
        const m = location.href.match(/[?&]village=(\d+)/);
        if (m?.[1]) return m[1];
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

// ── Hover capture ─────────────────────────────────────────────────
let hoverListener: ((e: MouseEvent) => void) | null = null;
const recentCoords = new Map<string, number>();
const RECENT_CAP = 100;

function attachHover(handlers: HoverHandlers): void {
    if (hoverListener) return;
    hoverListener = (e) => {
        if (!e.shiftKey) return;
        const target = e.target as Element | null;
        if (!target) return;
        const result = tryExtract(target, { debug: handlers.isDebug() });
        if (!result) return;

        const now = Date.now();
        const last = recentCoords.get(result.coords);
        if (last !== undefined && now - last < 400) return;

        recentCoords.set(result.coords, now);
        if (recentCoords.size > RECENT_CAP) {
            // Keep map bounded
            const firstKey = recentCoords.keys().next().value;
            if (firstKey !== undefined) recentCoords.delete(firstKey);
        }

        if (result.points === null) {
            glowRed();
            handlers.onRejectUnreadable(result.coords);
            return;
        }

        if (handlers.isFilterOn() && result.points < handlers.getMinPts()) {
            glowRed();
            handlers.onRejectLow(result.coords, result.points, handlers.getMinPts());
            return;
        }

        if (addCoord(result.coords)) {
            glowGreen();
            handlers.onAccept(result.coords, result.points);
        } else {
            glowGreen();
        }
    };
    document.addEventListener("mouseover", hoverListener, true);
}

function detachHover(): void {
    if (hoverListener) {
        document.removeEventListener("mouseover", hoverListener, true);
        hoverListener = null;
    }
}

// ── UI construction ───────────────────────────────────────────────
function mountToolbox(handlers: ToolboxHandlers): ToolboxHandles | null {
    if (ID(IDS.toolbox)) return null;

    const container = document.createElement("div");
    container.id = IDS.toolbox;

    const header = document.createElement("div");
    header.className = "spy_header";
    header.innerHTML = `<span class="spy_title"><span class="spy_emoji">🕵️</span> Silent Spy Sender</span><span class="spy_close">×</span>`;
    container.appendChild(header);

    // ── Drag-to-move ───────────────────────────────────────────
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener("mousedown", (e) => {
        if (e.target === header.querySelector(".spy_close")) return;
        dragging = true;
        offsetX = e.clientX - container.offsetLeft;
        offsetY = e.clientY - container.offsetTop;
    });
    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        container.style.left = e.clientX - offsetX + "px";
        container.style.top = e.clientY - offsetY + "px";
    };
    const onUp = (): void => {
        if (!dragging) return;
        dragging = false;
        handlers.savePosition(container.style.left, container.style.top);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);

    header.querySelector(".spy_close")?.addEventListener("click", () => {
        container.remove();
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
        handlers.onClose();
    });

    // ── Content ────────────────────────────────────────────────
    const content = document.createElement("div");
    content.className = "spy_content";

    const hint = document.createElement("div");
    hint.className = "spy_hint";
    hint.innerHTML = `<strong>✨ Works from ANY page!</strong> Burst multi-spy per target. Shift+hover to capture coords. Min delay 700ms.`;
    content.appendChild(hint);

    // Spies per mission
    const spySection = document.createElement("div");
    spySection.className = "spy_section";
    spySection.innerHTML = `<div class="spy_section_title">🎯 Spies per mission</div>
        <input id="${IDS.spyCount}" type="number" min="1" value="${handlers.loadNum("spyCount", 11)}">`;
    content.appendChild(spySection);

    // Multi × delay
    const burstRow = document.createElement("div");
    burstRow.className = "spy_burst_row";
    burstRow.innerHTML = `
        <span>Multi:</span>
        <input id="${IDS.multiCount}" type="number" min="1" value="${handlers.loadNum("multiCount", 1)}" title="Missions per target">
        <span>×</span>
        <span>Delay(ms):</span>
        <input id="${IDS.multiDelay}" type="number" min="0" value="${handlers.loadNum("multiDelay", 0)}" title="Delay between each confirm (min 700ms)">`;
    content.appendChild(burstRow);

    // Coordinates + filter + debug
    const coordSection = document.createElement("div");
    coordSection.className = "spy_section";
    coordSection.innerHTML = `
        <div class="spy_section_title">📋 Target Coordinates</div>
        <div style="font-size:12px;color:#64748b;margin-bottom:8px;">One per line (xxx|yyy). Shift+hover adds them.</div>
        <div class="spy_filter_row">
            <span>Ignore below</span>
            <input type="number" id="${IDS.minPtsInput}" min="0" step="100" value="${handlers.loadNum("minPts", 500)}" />
            <span>pts</span>
            <span id="${IDS.filterLabel}" style="margin-left:4px;"></span>
            <label style="margin-left:auto;">
                <input type="checkbox" id="${IDS.debugCheckbox}"> Debug
            </label>
        </div>
        <textarea id="${IDS.coords}" rows="8" placeholder="498|521&#10;498|515&#10;496|518"></textarea>`;
    content.appendChild(coordSection);

    const counterDiv = document.createElement("div");
    counterDiv.id = IDS.coordCounter;
    counterDiv.style.cssText = "font-size:12px; color:#93c5fd; margin-top:6px;";
    counterDiv.textContent = "Villages: 0";
    coordSection.appendChild(counterDiv);

    // Progress bar
    const progressSection = document.createElement("div");
    progressSection.className = "spy_progress_container";
    progressSection.innerHTML = `
        <div class="spy_progress_text" id="${IDS.progressText}">0 / 0 spies sent</div>
        <div class="spy_progress_bar_outer"><div id="${IDS.progressBar}"></div></div>`;
    content.appendChild(progressSection);

    // Status
    const status = document.createElement("div");
    status.id = IDS.status;
    content.appendChild(status);

    // Buttons
    const buttonContainer = document.createElement("div");
    buttonContainer.className = "spy_button_container";

    const startBtn = document.createElement("button");
    startBtn.id = IDS.btnStart;
    startBtn.textContent = "Start Spying";
    startBtn.addEventListener("click", () => {
        if (startBtn.disabled) return;
        handlers.onStart();
    });

    const pauseBtn = document.createElement("button");
    pauseBtn.id = IDS.btnPause;
    pauseBtn.textContent = "Pause";
    pauseBtn.disabled = true;
    pauseBtn.addEventListener("click", () => handlers.onPauseToggle());

    const stopBtn = document.createElement("button");
    stopBtn.id = IDS.btnStop;
    stopBtn.textContent = "Stop";
    stopBtn.disabled = true;
    stopBtn.addEventListener("click", () => handlers.onStop());

    buttonContainer.append(startBtn, pauseBtn, stopBtn);
    content.appendChild(buttonContainer);
    container.appendChild(content);

    // Position
    const pos = handlers.loadPosition();
    container.style.left = pos.left;
    container.style.top = pos.top;

    document.body.appendChild(container);

    // ── Wire post-append (elements exist now) ──────────────────
    requestAnimationFrame(() => {
        const spyInp = ID(IDS.spyCount) as HTMLInputElement | null;
        if (spyInp) spyInp.addEventListener("change", () => handlers.saveNum("spyCount", Number(spyInp.value)));

        const mc = ID(IDS.multiCount) as HTMLInputElement | null;
        const md = ID(IDS.multiDelay) as HTMLInputElement | null;
        if (mc) mc.addEventListener("change", () => handlers.saveNum("multiCount", Number(mc.value)));
        if (md) md.addEventListener("change", () => handlers.saveNum("multiDelay", Number(md.value)));

        const minInput = ID(IDS.minPtsInput) as HTMLInputElement | null;
        const label = ID(IDS.filterLabel);
        const debugCheck = ID(IDS.debugCheckbox) as HTMLInputElement | null;

        if (debugCheck) {
            debugCheck.checked = handlers.loadBool("debug", false);
            debugCheck.addEventListener("change", () => handlers.saveBool("debug", debugCheck.checked));
        }

        const updateLabel = (): void => {
            if (!label) return;
            const v = handlers.loadNum("minPts", 500);
            if (v <= 0) {
                label.textContent = "Filter off";
                label.style.color = "#94a3b8";
            } else {
                label.textContent = `Ignoring < ${v}`;
                label.style.color = "#ffcccc";
            }
        };

        const coordTA = ID(IDS.coords);
        if (coordTA) coordTA.addEventListener("input", updateCoordCounter);

        if (minInput) {
            const handler = (): void => {
                let v = parseInt(minInput.value, 10);
                if (isNaN(v) || v < 0) v = 0;
                handlers.saveNum("minPts", v);
                updateLabel();
            };
            minInput.addEventListener("input", handler);
            minInput.addEventListener("change", handler);
        }
        updateLabel();
    });

    updateCoordCounter();
    updateStatus("Ready! 🕵️");

    return {
        container,
        cleanup(): void {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        },
    };
}

// ── Toggle button ─────────────────────────────────────────────────
function ensureToggle(onOpen: () => void): void {
    if (ID(IDS.toggle)) return;
    const b = document.createElement("div");
    b.id = IDS.toggle;
    b.textContent = "🕵️";
    b.title = "Silent Spy Sender";
    b.addEventListener("click", (e) => {
        e.preventDefault();
        b.remove();
        onOpen();
    });
    document.body.appendChild(b);
}

function removeToggle(): void {
    ID(IDS.toggle)?.remove();
}

// ── Cleanup ───────────────────────────────────────────────────────
function removeToolbox(): void {
    const tool = ID(IDS.toolbox);
    if (tool) {
        try {
            const c = tool as HTMLElement & { _seed_spy_cleanup?: () => void };
            c._seed_spy_cleanup?.();
        } catch { /* ignore */ }
        tool.remove();
    }
}

function cleanup(): void {
    detachHover();
    removeToolbox();
    removeToggle();
    document.getElementById(STYLE_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: SilentSpySenderAdapter = {
    IDS,
    getNumber,
    getSpyCount,
    getMultiCount,
    getMultiDelay,
    getVillageId,
    getSessionToken,
    tryExtract,
    updateStatus,
    updateProgress,
    glowGreen,
    glowRed,
    addCoord,
    updateCoordCounter,
    parseTargetsFromUI,
    setButtonState,
    attachHover,
    detachHover,
    mountToolbox,
    removeToolbox,
    ensureToggle,
    removeToggle,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.silentSpySender = adapter;