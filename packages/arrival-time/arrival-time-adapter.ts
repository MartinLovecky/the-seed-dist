// packages/arrival-time/arrival-time-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const ATTR_DONE = "data-act-done";
const ATTR_ORIG = "data-act-orig";

// ── Domain types ──────────────────────────────────────────────────
export interface PendingEntry {
    cmdId: string;
    url: string;
    cell: HTMLTableCellElement;
    row: HTMLTableRowElement;
}

export interface ArrivalTimeAdapter {
    readonly ATTR_DONE: string;
    readonly ATTR_ORIG: string;

    // Row discovery
    collectPendingRows(alreadyQueued: ReadonlySet<string>): PendingEntry[];
    findArrivalCell(row: HTMLTableRowElement): HTMLTableCellElement | null;
    extractCommandId(row: HTMLTableRowElement): string | null;

    // Fetch + parse
    fetchCommandHtml(url: string, signal?: AbortSignal): Promise<string>;
    parseArrivalFromHtml(html: string): string | null;

    // Result application
    setCellSuccess(cell: HTMLTableCellElement, row: HTMLTableRowElement, displayText: string): void;
    setCellFailure(cell: HTMLTableCellElement, row: HTMLTableRowElement): void;
    restoreOriginals(): void;

    // Lifecycle
    cleanup(): void;
}

// ── Row detection ─────────────────────────────────────────────────
function findArrivalCell(row: HTMLTableRowElement): HTMLTableCellElement | null {
    const tds = row.querySelectorAll<HTMLTableCellElement>("td");
    if (tds.length < 5) return null;

    const cmdLink = row.querySelector<HTMLAnchorElement>('a[href*="s=info_command"]');
    if (!cmdLink) return null;

    const dateTimeRegex =
        /(today|tomorrow|dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|on\s+\d{1,2}\/\d{1,2}(\/\d{2,4})?)\s+(at|v)\s+\d{1,2}:\d{2}(\s+(O'Clock|hodin))?/i;

    for (const td of Array.from(tds)) {
        if (dateTimeRegex.test(td.textContent ?? "")) return td;
    }
    return null;
}

function extractCommandId(row: HTMLTableRowElement): string | null {
    const cmdLink = row.querySelector<HTMLAnchorElement>('a[href*="s=info_command"]');
    if (!cmdLink) return null;
    const m = cmdLink.href.match(/[?&]id=(\d+)/);
    return m ? (m[1] ?? null) : null;
}

function collectPendingRows(alreadyQueued: ReadonlySet<string>): PendingEntry[] {
    const out: PendingEntry[] = [];
    const tables = document.querySelectorAll<HTMLTableElement>("table.borderlist");

    for (const table of Array.from(tables)) {
        for (const tr of Array.from(table.querySelectorAll<HTMLTableRowElement>("tr"))) {
            if (tr.hasAttribute(ATTR_DONE)) continue;
            if (tr.querySelectorAll("td").length < 5) continue;

            const cell = findArrivalCell(tr);
            if (!cell) continue;

            const cmdId = extractCommandId(tr);
            if (!cmdId) continue;
            if (alreadyQueued.has(cmdId)) continue;

            const cmdLink = tr.querySelector<HTMLAnchorElement>('a[href*="s=info_command"]');
            if (!cmdLink) continue;
            const url = cmdLink.href;

            tr.setAttribute(ATTR_DONE, "pending");
            cell.setAttribute(ATTR_ORIG, (cell.textContent ?? "").trim());
            cell.style.opacity = "0.5";

            out.push({ cmdId, url, cell, row: tr });
        }
    }
    return out;
}

// ── Fetch ─────────────────────────────────────────────────────────
async function fetchCommandHtml(url: string, signal?: AbortSignal): Promise<string> {
    const res = await fetch(url, { credentials: "include", signal });
    if (!res.ok) throw new Error("HTTP " + res.status);
    return await res.text();
}

// ── Parse the fetched HTML ────────────────────────────────────────
function parseArrivalFromHtml(html: string): string | null {
    let arrivalText: string | null = null;

    const labelRegex =
        /<td[^>]*>(?:Příjezd|Arrival)[^<]*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i;
    const arrivalCell = html.match(labelRegex)?.[1];
    if (arrivalCell !== undefined) {
        arrivalText = arrivalCell.replace(/<[^>]+>/g, "").trim();
    }

    // 2) Fallback: anchored regex over the whole HTML
    if (!arrivalText) {
        const anchoredRegex =
            /(?:dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|today|tomorrow|on\s+\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s+(?:at\s+|v\s+)?(\d{1,2}:\d{2}:\d{2})(?:\s+(?:O'Clock|hodin))?/i;
        const m = html.match(anchoredRegex);
        if (m) arrivalText = m[0];
    }

    // Safety: reject absurdly long matches
    if (arrivalText && arrivalText.length > 100) {
        Core.SEED?.warn("[ArrivalTime] arrivalText too long, ignoring");
        arrivalText = null;
    }

    if (!arrivalText) return null;

    // Extract time with seconds and optional date
    const timeMatch = arrivalText.match(/(\d{1,2}:\d{2}:\d{2})/);
    const dateMatch = arrivalText.match(
        /(?:dne\s+|on\s+)?(\d{1,2}\.\d{1,2}\.\d{4}|\d{1,2}\.\d{1,2}\.|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i,
    );

    if (timeMatch) {
        const timeStr = timeMatch[1];
        if (timeStr === undefined) return null;
        const [h = "0", m = "00", s = "00"] = timeStr.split(":");
        const formattedTime = h.padStart(2, "0") + ":" + m + ":" + s;

        if (dateMatch && dateMatch[1]) {
            let dateStr = dateMatch[1]
                .replace(/\//g, ".")
                .replace(/\.\s*$/, "")
                .trim();
            if (!dateStr.endsWith(".")) dateStr += ".";
            return dateStr + " " + formattedTime;
        }
        return formattedTime;
    }

    return arrivalText;
}

// ── Apply result / restore ────────────────────────────────────────
function setCellSuccess(
    cell: HTMLTableCellElement,
    row: HTMLTableRowElement,
    displayText: string,
): void {
    cell.textContent = displayText;
    cell.style.opacity = "";
    cell.style.fontFamily = "monospace";
    cell.title = cell.getAttribute(ATTR_ORIG) ?? "";
    row.setAttribute(ATTR_DONE, "done");
}

function setCellFailure(cell: HTMLTableCellElement, row: HTMLTableRowElement): void {
    cell.textContent = cell.getAttribute(ATTR_ORIG) ?? cell.textContent;
    cell.style.opacity = "";
    row.setAttribute(ATTR_DONE, "failed");
}

function restoreOriginals(): void {
    document.querySelectorAll<HTMLElement>("[" + ATTR_ORIG + "]").forEach((cell) => {
        cell.textContent = cell.getAttribute(ATTR_ORIG);
        cell.removeAttribute(ATTR_ORIG);
        cell.style.fontFamily = "";
        cell.style.opacity = "";
        cell.title = "";
    });
    document.querySelectorAll<HTMLElement>("[" + ATTR_DONE + "]").forEach((tr) => {
        tr.removeAttribute(ATTR_DONE);
    });
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    restoreOriginals();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: ArrivalTimeAdapter = {
    ATTR_DONE,
    ATTR_ORIG,
    collectPendingRows,
    findArrivalCell,
    extractCommandId,
    fetchCommandHtml,
    parseArrivalFromHtml,
    setCellSuccess,
    setCellFailure,
    restoreOriginals,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.arrivalTime = adapter;