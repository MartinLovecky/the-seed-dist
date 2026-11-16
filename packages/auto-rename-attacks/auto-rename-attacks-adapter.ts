// packages/auto-rename-attacks/auto-rename-attacks-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const PANEL_ID = "ara_panel";
const STATUS_ID = "ara_status";
const LOG_ID = "ara_log";

// ── Public types ──────────────────────────────────────────────────
export interface ParsedAttack {
    commandId: string;
    currentLabel: string;
    srcCoords: string;
    tgtCoords: string;
    originName: string;
    arrivalTimestamp: number;
}

export interface LogEntry {
    t: number;
    m: string;
}

export interface PanelStrings {
    panelTitle: string;
    infoText: string;
    status: string;
    start: string;
    stop: string;
    runNow: string;
    clearMemory: string;
    logLabel: string;
    noRenames: string;
}

export interface MountPanelOpts {
    strings: PanelStrings;
    isRunning(): boolean;
    onStart(): void;
    onStop(): void;
    onRunNow(): void;
    onClearMemory(): void;
    onClose(): void;
    loadPosition(): { left: string; top: string };
    savePosition(left: string, top: string): void;
    getLog(): LogEntry[];
}

export interface PanelHandles {
    panel: HTMLDivElement;
    show(): void;
    hide(): void;
    isVisible(): boolean;
    setStatus(text: string): void;
    setButtonState(running: boolean): void;
    renderLog(): void;
    detachDrag(): void;
}

export interface AutoRenameAttacksAdapter {
    readonly PANEL_ID: string;

    detectLang(): "cs" | "en";

    // URL helpers
    getCurrentVillageId(): string;
    getAvSuffix(): string;
    attacksListUrl(): string;
    commandDetailUrl(commandId: string): string;
    renameCommandUrl(commandId: string): string;

    // Text
    sanitise(s: unknown): string;
    parseCoords(text: string | null | undefined): string | null;

    // Parsers
    parseAttacksPage(html: string, pageServerTime: number): ParsedAttack[];
    extractServerTime(html: string): number;
    extractMaxStart(html: string): number;
    parseExactArrival(html: string): string | null;

    // UI
    mountPanel(opts: MountPanelOpts): PanelHandles | null;
    cleanup(): void;
}

// ── Language detection ────────────────────────────────────────────
function detectLang(): "cs" | "en" {
    const h1 = document.querySelector("h1");
    if (h1 && /\bAttacks\b/i.test(h1.textContent ?? "")) return "en";
    return "cs";
}

// ── URL helpers ───────────────────────────────────────────────────
function getCurrentVillageId(): string {
    try { return new URL(location.href).searchParams.get("village") ?? ""; }
    catch { return ""; }
}

function getAvSuffix(): string {
    try {
        const m = location.href.match(/[?&]av=([^&]+)/);
        return m ? "&av=" + m[1] : "";
    } catch { return ""; }
}

function urlParam(url: string | null | undefined, key: string): string | null {
    const m = String(url ?? "").match(new RegExp("[?&]" + key + "=([^&]+)"));
    return m ? decodeURIComponent(m[1]) : null;
}

// ── Text helpers ──────────────────────────────────────────────────
function sanitise(s: unknown): string {
    return String(s || "").replace(/\s+/g, " ").trim().substring(0, 80);
}

function parseCoords(text: string | null | undefined): string | null {
    const m = String(text ?? "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
    return m ? m[1].padStart(3, "0") + "|" + m[2].padStart(3, "0") : null;
}

function normalizeTime(t: string): string {
    const parts = t.split(":");
    return String(parseInt(parts[0], 10)).padStart(2, "0") + ":" + parts[1] + ":" + parts[2];
}

// ── Attacks page parsing ──────────────────────────────────────────
function parseAttacksPage(html: string, pageServerTime: number): ParsedAttack[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const tables = doc.querySelectorAll<HTMLTableElement>("table.borderlist");
    const out: ParsedAttack[] = [];
    const candidates: HTMLTableElement[] = [];

    if (tables[3]) candidates.push(tables[3]);
    for (let i = 0; i < tables.length; i++) {
        if (i !== 3) candidates.push(tables[i]);
    }

    for (const tbl of candidates) {
        const rows = tbl.querySelectorAll<HTMLTableRowElement>("tr");
        let found = 0;

        for (let r = 1; r < rows.length; r++) {
            const tds = rows[r].querySelectorAll<HTMLTableCellElement>("td");
            if (tds.length < 5 || tds[0].getAttribute("colspan")) continue;

            const cmdA = tds[0].querySelector<HTMLAnchorElement>("a[href*='id=']");
            if (!cmdA) continue;

            const commandId = urlParam(cmdA.getAttribute("href"), "id");
            if (!commandId) continue;

            const labelSpan = tds[0].querySelector<HTMLElement>("span[id^='qeText']");
            const currentLabel = labelSpan
                ? (labelSpan.getAttribute("title") ?? labelSpan.textContent ?? "").trim()
                : (tds[0].textContent ?? "").trim().split(/\s+/)[0] || "Attack";

            const tgtCoords = parseCoords(tds[1].textContent);

            const originLinks = tds[2].querySelectorAll<HTMLAnchorElement>("a");
            let originName = "";
            let srcCoords: string | null = null;

            if (originLinks.length >= 1) {
                originName = (
                    originLinks[0].getAttribute("title") ??
                    originLinks[0].textContent ??
                    ""
                ).trim();
            }
            if (originLinks.length >= 2) {
                srcCoords =
                    parseCoords(originLinks[1].textContent) ||
                    parseCoords(tds[2].textContent);
            } else {
                srcCoords = parseCoords(tds[2].textContent);
            }

            let remaining = 0;
            const timeSpan = tds[4].querySelector<HTMLElement>("span[time]");
            if (timeSpan) {
                remaining = parseInt(timeSpan.getAttribute("time") ?? "0", 10) || 0;
            } else {
                const m = (tds[4].textContent ?? "").match(/(\d+):(\d+):(\d+)/);
                if (m) remaining = +m[1] * 3600 + +m[2] * 60 + +m[3];
            }

            if (!commandId || !srcCoords || !tgtCoords || remaining <= 0) continue;

            out.push({
                commandId,
                currentLabel,
                srcCoords,
                tgtCoords,
                originName,
                arrivalTimestamp: Math.floor(pageServerTime + remaining),
            });
            found++;
        }

        if (found > 0) break;
    }
    return out;
}

function extractServerTime(html: string): number {
    const m = html.match(/id="servertime"[^>]*time="(\d+)"/);
    if (m) return parseInt(m[1], 10);

    const live = document.getElementById("servertime");
    const t = live ? parseInt(live.getAttribute("time") ?? "", 10) : 0;
    return t || Math.floor(Date.now() / 1000);
}

function extractMaxStart(html: string): number {
    const doc = new DOMParser().parseFromString(html, "text/html");
    let maxStart = 0;
    for (const a of Array.from(doc.querySelectorAll<HTMLAnchorElement>('a[href*="start="]'))) {
        const s = urlParam(a.getAttribute("href"), "start");
        if (s) maxStart = Math.max(maxStart, parseInt(s, 10));
    }
    return maxStart;
}

function parseExactArrival(html: string): string | null {
    let m = html.match(/at\s+(\d{1,2}:\d{2}:\d{2})\s+O'Clock/i);
    if (m) return normalizeTime(m[1]);
    m = html.match(/v\s+(\d{1,2}:\d{2}:\d{2})(?:\s+hodin)?/i);
    if (m) return normalizeTime(m[1]);
    return null;
}

// ── URLs ──────────────────────────────────────────────────────────
function attacksListUrl(): string {
    const vid = getCurrentVillageId();
    return "/game.php?village=" + vid +
        "&s=overview_villages&m=6&type=all&subtype=attacks" + getAvSuffix();
}

function commandDetailUrl(commandId: string): string {
    const vid = getCurrentVillageId();
    return "/game.php?village=" + vid +
        "&s=info_command&id=" + commandId + getAvSuffix();
}

function renameCommandUrl(commandId: string): string {
    return "/zjax.php?func=renamecommand&fclass=game&id=" +
        encodeURIComponent(commandId) + "&type=2" + getAvSuffix();
}

// ── Panel ─────────────────────────────────────────────────────────
let _activeHandles: PanelHandles | null = null;

function mountPanel(opts: MountPanelOpts): PanelHandles | null {
    document.getElementById(PANEL_ID)?.remove();

    const panel = document.createElement("div");
    panel.id = PANEL_ID;

    const bar = document.createElement("div");
    bar.className = "ara-bar";
    bar.innerHTML = "<span>" + opts.strings.panelTitle + "</span>";
    const xBtn = document.createElement("span");
    xBtn.className = "ara-x";
    xBtn.textContent = "✕";
    xBtn.addEventListener("click", () => opts.onClose());
    bar.appendChild(xBtn);

    const body = document.createElement("div");
    body.className = "ara-body";

    const info = document.createElement("div");
    info.className = "ara-info";
    info.textContent = opts.strings.infoText;
    body.appendChild(info);

    const msg = document.createElement("div");
    msg.id = STATUS_ID;
    msg.className = "ara-msg";
    msg.textContent = opts.strings.status || "";
    body.appendChild(msg);

    const btns = document.createElement("div");
    btns.className = "ara-btns";

    const startBtn = document.createElement("div");
    startBtn.id = "ara_startbtn";
    const running = opts.isRunning();
    startBtn.className = "ara-b " + (running ? "ara-by" : "ara-bg");
    startBtn.textContent = running ? opts.strings.stop : opts.strings.start;
    startBtn.addEventListener("click", () => {
        if (opts.isRunning()) opts.onStop();
        else opts.onStart();
    });

    const nowBtn = document.createElement("div");
    nowBtn.className = "ara-b ara-br";
    nowBtn.textContent = opts.strings.runNow;
    nowBtn.addEventListener("click", () => opts.onRunNow());

    const clearBtn = document.createElement("div");
    clearBtn.className = "ara-b ara-bw";
    clearBtn.textContent = opts.strings.clearMemory;
    clearBtn.addEventListener("click", () => opts.onClearMemory());

    btns.append(startBtn, nowBtn, clearBtn);
    body.appendChild(btns);

    const logLabel = document.createElement("div");
    logLabel.className = "ara-log-label";
    logLabel.textContent = opts.strings.logLabel;

    const logDiv = document.createElement("div");
    logDiv.id = LOG_ID;
    logDiv.className = "ara-log";

    body.append(logLabel, logDiv);
    panel.append(bar, body);
    document.body.appendChild(panel);

    const saved = opts.loadPosition();
    if (saved.left && saved.top) {
        panel.style.left = saved.left;
        panel.style.top = saved.top;
    }

    let ox = 0, oy = 0, sx = 0, sy = 0;
    let onMove: ((ev: MouseEvent) => void) | null = null;
    let onUp: (() => void) | null = null;

    const onDown = (e: MouseEvent): void => {
        if (e.button !== 0 || (e.target as HTMLElement).classList.contains("ara-x")) return;
        const r = panel.getBoundingClientRect();
        ox = e.clientX - r.left;
        oy = e.clientY - r.top;
        sx = e.clientX;
        sy = e.clientY;

        onMove = (ev: MouseEvent): void => {
            if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
            panel.style.left = ev.clientX - ox + "px";
            panel.style.top = ev.clientY - oy + "px";
            panel.style.right = "auto";
            panel.style.bottom = "auto";
        };
        onUp = (): void => {
            if (onMove) document.removeEventListener("mousemove", onMove);
            if (onUp) document.removeEventListener("mouseup", onUp);
            opts.savePosition(panel.style.left, panel.style.top);
            onMove = null;
            onUp = null;
        };
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    };
    bar.addEventListener("mousedown", onDown);

    const handles: PanelHandles = {
        panel,

        show(): void { panel.style.display = "block"; },
        hide(): void { panel.style.display = "none"; },
        isVisible(): boolean { return panel.style.display !== "none"; },

        setStatus(text: string): void {
            const e = document.getElementById(STATUS_ID);
            if (e) e.textContent = text;
        },

        setButtonState(isRunning: boolean): void {
            const b = document.getElementById("ara_startbtn");
            if (!b) return;
            b.textContent = isRunning ? opts.strings.stop : opts.strings.start;
            b.className = "ara-b " + (isRunning ? "ara-by" : "ara-bg");
        },

        renderLog(): void {
            const e = document.getElementById(LOG_ID);
            if (!e) return;
            try {
                const log = opts.getLog();
                e.innerHTML = log.slice().reverse().map((entry) => {
                    const ts = new Date(entry.t)
                        .toLocaleTimeString("en-GB", { hour12: false });
                    return `<div class="ara-lrow"><span class="ara-lts">${ts}</span> ${entry.m}</div>`;
                }).join("") ||
                    `<div class="ara-empty-log">${opts.strings.noRenames}</div>`;
            } catch {
                e.innerHTML = "";
            }
        },

        detachDrag(): void {
            bar.removeEventListener("mousedown", onDown);
            if (onMove) document.removeEventListener("mousemove", onMove);
            if (onUp) document.removeEventListener("mouseup", onUp);
        },
    };

    _activeHandles = handles;
    return handles;
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    if (_activeHandles) {
        try { _activeHandles.detachDrag(); } catch { /* ignore */ }
        _activeHandles = null;
    }
    document.getElementById(PANEL_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: AutoRenameAttacksAdapter = {
    PANEL_ID,
    detectLang,
    getCurrentVillageId,
    getAvSuffix,
    attacksListUrl,
    commandDetailUrl,
    renameCommandUrl,
    sanitise,
    parseCoords,
    parseAttacksPage,
    extractServerTime,
    extractMaxStart,
    parseExactArrival,
    mountPanel,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.autoRenameAttacks = adapter;