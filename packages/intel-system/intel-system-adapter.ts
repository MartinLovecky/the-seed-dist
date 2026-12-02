// packages/intel-system/intel-system-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";
import type {
    IntelRecord,
    IntelResources,
} from "../intel-archive/intel-archive-store";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const BB_MAX_CHARS = 6000;

const UNIT_IMGS: readonly string[] = [
    "/img/units/unit_farmer.png",
    "/img/units/unit_sword.png",
    "/img/units/unit_spear.png",
    "/img/units/unit_axe.png",
    "/img/units/unit_bow.png",
    "/img/units/unit_spy.png",
    "/img/units/unit_light.png",
    "/img/units/unit_heavy.png",
    "/img/units/unit_ram.png",
    "/img/units/unit_kata.png",
    "/img/units/unit_snob.png",
];

const UNIT_TITLES: readonly string[] = [
    "Farmers", "Templars", "Squires", "Bers", "Bows",
    "Spies", "Crusaders", "B.Knights", "Rams", "Trebs", "Counts",
];

const UNIT_BB: readonly string[] = [
    "[img_farmer]", "[img_sword]", "[img_spear]", "[img_axe]", "[img_bow]",
    "[img_spy]", "[img_light]", "[img_heavy]", "[img_ram]", "[img_kata]",
    "[img_snob]",
];

const RES_IMGS: readonly string[] = ["/img/res2.png", "/img/res1.png", "/img/res3.png"];

const PANEL_ID = "seed-intel-panel";
const TAG_ATTR = "data-seed-tag-init";
const CHIP_CLASS = "seed-tag-chip";
const INPUT_CLASS = "seed-tag-input";

// ── Public types ──────────────────────────────────────────────────
export type TagType =
    | "intel"
    | "purple"
    | "orange"
    | "enemy"
    | "ally"
    | "neutral"
    | "default"
    | "empty";

export interface ParsedSpyReport {
    villageId: string;
    villageName: string;
    timestamp: string;
    units: number[];
    resources: IntelResources;
    buildings: number[];
    wallLevel: number;
    hasMemorial: boolean;
    anchorTable: HTMLTableElement;
    unitsOutside: number[];
}

export interface ChipHandlers {
    onChipClick(chip: HTMLElement): void;
    onChipHover(intel: IntelRecord, chip: HTMLElement): void;
    onChipLeave(): void;
}

export interface RemoveLinkHandlers {
    getIntel(vid: string): IntelRecord | null;
    getTag(vid: string): string;
    onRemove(vid: string): void;
}

export interface ExportModalOpts {
    reportCount: number;
    chunks: string[];
}

export interface IntelSystemAdapter {
    readonly BB_MAX_CHARS: number;
    readonly CHIP_CLASS: string;
    readonly TAG_ATTR: string;
    readonly UNIT_IMGS: readonly string[];
    readonly UNIT_TITLES: readonly string[];
    readonly RES_IMGS: readonly string[];

    // formatting
    fmtBB(n: number): string;
    parseUnits(u: unknown): number[];
    formatAge(savedAt: number): string;

    // tag helpers
    getTagType(tag: string | null | undefined): TagType;
    buildChipClass(tag: string, hasIntel: boolean): string;

    // BBCode
    buildBBReport(intel: IntelRecord): string;
    chunkReports(reports: string[], maxChars?: number): string[];

    // map tile
    getVillageIdFromTd(td: HTMLTableCellElement): string | null;
    isOwnTd(td: HTMLTableCellElement): boolean;
    buildChip(savedTag: string, intel: IntelRecord | null, handlers: ChipHandlers): HTMLElement;

    // panel
    showPanel(intel: IntelRecord, chipEl: HTMLElement): void;
    hidePanel(): void;

    // tag editor
    openTagEditor(chip: HTMLElement, initialValue: string, onSave: (val: string) => void): void;

    // spy report page
    parseSpyReport(): ParsedSpyReport | null;
    injectSaveButton(anchorTable: HTMLTableElement, onSave: (span: HTMLElement) => void): (() => void) | null;

    // info village page
    injectRemoveLink(villageId: string, handlers: RemoveLinkHandlers): (() => void) | null;

    // map observer
    startMapObserver(onTick: () => void): void;
    stopMapObserver(): void;

    // export
    openExportModal(opts: ExportModalOpts): void;

    // lifecycle
    cleanup(): void;
}

// ── Generic formatting helpers ────────────────────────────────────
function fmtBB(n: number): string {
    return (n || 0).toLocaleString("cs-CZ").replace(/\u00A0/g, ".");
}

function parseUnits(u: unknown): number[] {
    if (Array.isArray(u)) return u as number[];
    if (typeof u === "string") {
        try {
            const parsed = JSON.parse(u);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }
    return [];
}

function formatAge(savedAt: number): string {
    const diff = Date.now() - savedAt;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(mins / 60);
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ${hours % 24}h ago`;
    if (hours > 0) return `${hours}h ${mins % 60}m ago`;
    return `${mins}m ago`;
}

// ── Tag-type mapping ──────────────────────────────────────────────
function getTagType(tag: string | null | undefined): TagType {
    const t = (tag || "").toLowerCase();
    if (t.includes("spy") || t.includes("report")) return "intel";
    if (t.includes("vip") || t.includes("priority") || t.includes("high value")) return "purple";
    if (t.includes("incoming") || t.includes("scout") || t.includes("raid") || t.includes("attack")) return "orange";
    if (t.includes("enemy") || t.includes("hostile")) return "enemy";
    if (t.includes("ally") || t.includes("alliance")) return "ally";
    if (t.includes("neutral") || t.includes("farm")) return "neutral";
    return "default";
}

function buildChipClass(tag: string, hasIntel: boolean): string {
    const type = getTagType(tag);
    const classes: string[] = [CHIP_CLASS];
    classes.push(tag ? type : "empty");
    if (hasIntel) classes.push("has-intel");
    return classes.join(" ");
}

// ── BBCode report builder ─────────────────────────────────────────
function buildBBReport(intel: IntelRecord): string {
    const name = intel.villageName || "Unknown";
    const units = parseUnits(intel.units);

    const unitParts: string[] = [];
    units.forEach((v, i) => {
        if (v > 0 && UNIT_BB[i]) unitParts.push(`${UNIT_BB[i]} ${fmtBB(v)}`);
    });

    if (!unitParts.length) return "";

    const coordMatch = name.match(/\((\d+\|\d+)\)/);
    if (coordMatch) {
        return `[village]${coordMatch[1]}[/village]\n${unitParts.join(" ")}`;
    }
    return `${name}\n${unitParts.join(" ")}`;
}

function chunkReports(reports: string[], maxChars = BB_MAX_CHARS): string[] {
    const chunks: string[] = [];
    let cur: string[] = [];
    let curLen = 0;

    for (const r of reports) {
        const sep = cur.length ? 1 : 0;
        const len = r.length + sep;

        if (len > maxChars) {
            if (cur.length) {
                chunks.push(cur.join("\n"));
                cur = [];
                curLen = 0;
            }
            const lines = r.split("\n");
            let part: string[] = [];
            let partLen = 0;
            for (const line of lines) {
                const llen = line.length + (part.length ? 1 : 0);
                if (partLen + llen > maxChars && part.length) {
                    chunks.push(part.join("\n"));
                    part = [line];
                    partLen = line.length;
                } else {
                    part.push(line);
                    partLen += llen;
                }
            }
            if (part.length) chunks.push(part.join("\n"));
            continue;
        }

        if (curLen + len > maxChars && cur.length) {
            chunks.push(cur.join("\n"));
            cur = [r];
            curLen = r.length;
        } else {
            cur.push(r);
            curLen += len;
        }
    }
    if (cur.length) chunks.push(cur.join("\n"));

    return chunks;
}

// ── Intel panel ───────────────────────────────────────────────────
let _panel: HTMLElement | null = null;

function getPanel(): HTMLElement {
    if (_panel && _panel.isConnected) return _panel;
    let p = document.getElementById(PANEL_ID);
    if (!p) {
        p = document.createElement("div");
        p.id = PANEL_ID;
        p.style.display = "none";
        document.body.appendChild(p);
    }
    _panel = p;
    return p;
}

function renderPanelHtml(intel: IntelRecord): string {
    const units = parseUnits(intel.units);
    const unitCells = units
        .map((v, i) => ({ img: UNIT_IMGS[i], title: UNIT_TITLES[i] || `u${i}`, val: v }))
        .filter((u) => u.val > 0);

    const r = intel.resources || {};
    const resVals = [r.stone || 0, r.wood || 0, r.ore || 0];
    const hasRes = resVals.some((v) => v > 0);

    let html = `
        <div class='sip-header'>
            <span class='sip-header-name'>${intel.villageName}</span>
            <span class='sip-age'>📡 ${formatAge(intel.savedAt)}</span>
        </div>
        <div class='sip-section'><div class='sip-units-row'>`;

    if (unitCells.length) {
        unitCells.forEach((u) => {
            html += `<div class='sip-unit-cell' title='${u.title}'>
                <img src='${u.img}' alt='${u.title}' />
                <span class='sip-unit-val'>${u.val.toLocaleString()}</span>
            </div>`;
        });
    } else {
        html += `<span class='sip-empty'>No unit data</span>`;
    }

    html += `</div></div><div class='sip-section'><div class='sip-res-row'>`;
    if (hasRes) {
        resVals.forEach((v, i) => {
            html += `<div class='sip-res-cell'>
                <img src='${RES_IMGS[i]}' alt='' />
                <span class='sip-res-val'>${v.toLocaleString()}</span>
            </div>`;
        });
    } else {
        html += `<span class='sip-empty'>No resource data</span>`;
    }
    html += `</div></div>`;
    return html;
}

function showPanel(intel: IntelRecord, chipEl: HTMLElement): void {
    try {
        const panel = getPanel();
        panel.innerHTML = renderPanelHtml(intel);
        panel.style.display = "block";
        panel.style.visibility = "hidden";

        const chipRect = chipEl.getBoundingClientRect();
        const panelRect = panel.getBoundingClientRect();
        const gap = 6;
        let top = chipRect.top - panelRect.height - gap;
        let left = chipRect.left;

        if (top < 4) top = chipRect.bottom + gap;

        const vw = document.documentElement.clientWidth;
        if (left + panelRect.width > vw - 4) left = vw - panelRect.width - 4;
        if (left < 4) left = 4;

        const vh = document.documentElement.clientHeight;
        if (top + panelRect.height > vh - 4) top = vh - panelRect.height - 4;

        panel.style.left = left + "px";
        panel.style.top = top + "px";
        panel.style.visibility = "visible";
    } catch (e) {
        Core.SEED?.warn("[Intel] showPanel error:", (e as Error).message);
    }
}

function hidePanel(): void {
    const panel = getPanel();
    panel.style.display = "none";
}

// ── Map tile scraping ─────────────────────────────────────────────
function getVillageIdFromTd(td: HTMLTableCellElement): string | null {
    const a = td.querySelector<HTMLAnchorElement>("a[href*='info_village']");
    if (!a) return null;
    try {
        return new URL(a.href).searchParams.get("id");
    } catch {
        return null;
    }
}

function isOwnTd(td: HTMLTableCellElement): boolean {
    const bg = (td.style.background || td.style.backgroundColor || "")
        .replace(/\s/g, "")
        .toLowerCase();
    return (
        bg === "#000000" ||
        bg === "#ffffff" ||
        bg === "rgb(0,0,0)" ||
        bg === "rgb(255,255,255)"
    );
}

function buildChip(
    savedTag: string,
    intel: IntelRecord | null,
    handlers: ChipHandlers,
): HTMLElement {
    const chip = document.createElement("div");
    chip.className = buildChipClass(savedTag, !!intel);
    chip.textContent = savedTag || "✎";

    chip.addEventListener("click", (e) => {
        e.stopPropagation();
        e.preventDefault();
        handlers.onChipClick(chip);
    });

    if (intel) {
        chip.addEventListener("mouseenter", () => handlers.onChipHover(intel, chip));
        chip.addEventListener("mouseleave", handlers.onChipLeave);
    }

    return chip;
}

// ── Tag editor input ──────────────────────────────────────────────
function openTagEditor(
    chip: HTMLElement,
    initialValue: string,
    onSave: (val: string) => void,
): void {
    const input = document.createElement("input");
    input.type = "text";
    input.className = INPUT_CLASS;
    input.maxLength = 10;
    input.value = initialValue;
    input.placeholder = "tag…";

    const cr = chip.getBoundingClientRect();
    input.style.top = `${cr.bottom + 2}px`;
    input.style.left = `${cr.left}px`;

    const save = (): void => {
        if (!input.isConnected) return;
        const val = input.value.trim().slice(0, 10);
        onSave(val);
        input.removeEventListener("blur", save);
        input.remove();
    };

    input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") save();
        if (e.key === "Escape") {
            input.removeEventListener("blur", save);
            input.remove();
        }
    });

    input.addEventListener("blur", save);
    document.body.appendChild(input);
    input.focus();
    input.select();
}

// ── Export modal ──────────────────────────────────────────────────
function openExportModal({ reportCount, chunks }: ExportModalOpts): void {
    const modal = document.createElement("div");
    modal.id = "seed-bb-export-modal";

    const box = document.createElement("div");
    box.className = "bb-box";

    const header = document.createElement("div");
    header.className = "bb-header";
    header.innerHTML = `<b>BBCode Export — ${reportCount} reportů / ${chunks.length} zpráv (limit ${BB_MAX_CHARS})</b>`;

    const closeBtn = document.createElement("button");
    closeBtn.className = "bb-close";
    closeBtn.textContent = "✕";
    closeBtn.onclick = () => modal.remove();
    header.appendChild(closeBtn);

    const tabs = document.createElement("div");
    tabs.className = "bb-tabs";

    const ta = document.createElement("textarea");

    const copyBtn = document.createElement("button");
    copyBtn.className = "bb-copy-btn";
    copyBtn.textContent = "📋 Kopírovat tuto zprávu";

    function selectChunk(i: number): void {
        const chunk = chunks[i];
        if (chunk === undefined) return;
        ta.value = chunk;
        Array.from(tabs.children).forEach((b, idx) => {
            b.classList.toggle("is-active", idx === i);
        });
    }

    chunks.forEach((chunk, i) => {
        const b = document.createElement("button");
        const len = chunk.length;
        const over = len > BB_MAX_CHARS;
        b.className = "bb-chunk-tab" + (over ? " is-over" : "");
        b.textContent = `Zpráva ${i + 1} (${len}/${BB_MAX_CHARS})`;
        b.onclick = () => selectChunk(i);
        tabs.appendChild(b);
    });

    copyBtn.onclick = () => {
        ta.select();
        navigator.clipboard.writeText(ta.value).then(() => {
            copyBtn.textContent = "✓ Zkopírováno!";
            setTimeout(() => (copyBtn.textContent = "📋 Kopírovat tuto zprávu"), 1500);
        });
    };

    box.appendChild(header);
    box.appendChild(tabs);
    box.appendChild(ta);
    box.appendChild(copyBtn);
    modal.appendChild(box);
    modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.remove();
    });
    document.body.appendChild(modal);

    if (chunks.length) selectChunk(0);
}

// ── Spy report parsing ────────────────────────────────────────────
function parseSpyReport(): ParsedSpyReport | null {
    const villageLinks = document.querySelectorAll<HTMLAnchorElement>(
        "a[href*='info_village'][href*='id=']",
    );
    if (villageLinks.length < 2) return null;

    const defenderLink = villageLinks[1];
    if (!defenderLink) return null;
    const villageId = new URL(defenderLink.href).searchParams.get("id");
    const villageName = (defenderLink.textContent ?? "").trim();
    if (!villageId) return null;

    const defTable = defenderLink.closest<HTMLTableElement>("table");
    if (!defTable) return null;

    const units: number[] = [];
    const unitOrder: number[] = [];

    const allRows = Array.from(defTable.querySelectorAll<HTMLTableRowElement>("tr"));
    const headerRow = allRows.find((row) => row.querySelector("img[src*='unit_']"));
    if (headerRow) {
        const imgs = headerRow.querySelectorAll<HTMLImageElement>("img");
        imgs.forEach((img) => {
            const src = img.getAttribute("src") ?? "";
            unitOrder.push(UNIT_IMGS.indexOf(src));
        });
    }

    for (const row of Array.from(defTable.querySelectorAll<HTMLTableRowElement>("tr"))) {
        const cells = row.querySelectorAll<HTMLTableCellElement>("td");
        if (!cells.length) continue;
        const firstCell = cells[0];
        if (!firstCell) continue;
        const label = (firstCell.textContent ?? "").trim().replace(/:$/, "");
        if (label === "Amount" || label === "Množství") {
            for (let i = 0; i < 11; i++) units[i] = 0;

            for (let i = 1; i < cells.length; i++) {
                const cell = cells[i];
                if (!cell) continue;
                const val =
                    parseInt(
                        (cell.textContent ?? "")
                            .trim()
                            .replace(/\./g, "")
                            .replace(/,/g, ""),
                        10,
                    ) || 0;

                const targetIndex = unitOrder[i - 1];
                if (targetIndex !== undefined && targetIndex !== -1) {
                    units[targetIndex] = val;
                } else {
                    units[i - 1] = val;
                }
            }
            break;
        }
    }
    let unitsOutside: number[] = [];
    const outsideHeader = Array.from(
        document.querySelectorAll<HTMLElement>("th")
    ).find((th) => {
        const t = (th.textContent ?? "").trim();
        return t === "Units outside:" || t === "Jednotky venku:";
    });

    if (outsideHeader) {
        const outsideTable = outsideHeader.closest<HTMLTableElement>("table");
        if (outsideTable) {
            // row[1] = header with unit images, row[2] = numbers
            const rows = outsideTable.querySelectorAll<HTMLTableRowElement>("tr");
            const imgRow = rows[1];
            const numRow = rows[2];

            if (imgRow && numRow) {
                const order: number[] = [];
                imgRow.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
                    const src = img.getAttribute("src") ?? "";
                    order.push(UNIT_IMGS.indexOf(src));
                });

                for (let i = 0; i < 11; i++) unitsOutside[i] = 0;

                numRow.querySelectorAll<HTMLTableCellElement>("td").forEach((td, i) => {
                    const val = parseInt(
                        (td.textContent ?? "")
                            .trim()
                            .replace(/\./g, "")
                            .replace(/,/g, ""),
                        10,
                    ) || 0;
                    const target = order[i];
                    if (target !== undefined && target !== -1) {
                        unitsOutside[target] = val;
                    } else {
                        unitsOutside[i] = val;
                    }
                });
            }
        }
    }
    let timestamp = "";
    const tsMatch = document.body.innerText.match(
        /(?:Received|Obdrženo):\s*(\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}:\d{2})/,
    );
    const ts = tsMatch?.[1];
    if (ts !== undefined) timestamp = ts;

    let resources: IntelResources = { stone: 0, wood: 0, ore: 0, warehouse: 0 };
    const resHeader = Array.from(document.querySelectorAll<HTMLElement>("th")).find((th) => {
        const t = (th.textContent ?? "").trim();
        return t === "Espied resources:" || t === "Špehované suroviny:";
    });
    if (resHeader) {
        const resTable = resHeader.closest<HTMLTableElement>("table");
        if (resTable) {
            const tds = Array.from(
                resTable.querySelectorAll<HTMLTableCellElement>("tr:nth-child(2) td"),
            );
            if (tds.length >= 7) {
                const n = (td: HTMLTableCellElement | undefined): number =>
                    parseInt(
                        (td?.textContent ?? "").replace(/\./g, "").replace(/,/g, "").trim(),
                        10,
                    ) || 0;
                resources = {
                    stone: n(tds[1]),
                    wood: n(tds[3]),
                    ore: n(tds[5]),
                    warehouse: n(tds[6]),
                };
            }
        }
    }

    const buildings: number[] = [];
    let wallLevel = 0;
    let hasMemorial = false;

    const bldHeader = Array.from(document.querySelectorAll<HTMLElement>("th")).find((th) => {
        const t = (th.textContent ?? "").trim();
        return t === "Espied buildings:" || t === "Špehované budovy:";
    });
    if (bldHeader) {
        const bldTable = bldHeader.closest<HTMLTableElement>("table");
        if (bldTable) {
            const rows = Array.from(bldTable.querySelectorAll<HTMLTableRowElement>("tr"));
            for (let i = 1; i < rows.length; i++) {
                const row = rows[i];
                if (!row) continue;
                const td = row.querySelector<HTMLTableCellElement>("td");
                if (!td) continue;

                const img = td.querySelector<HTMLImageElement>("img");
                let buildingName = (td.textContent ?? "").trim();
                if (img) {
                    const alt = img.getAttribute("alt") ?? "";
                    if (alt) buildingName = alt;
                }

                const bold = td.querySelector("b");
                let level = 0;
                if (bold) {
                    const match = (bold.textContent ?? "").trim().match(/\d+/);
                    const digits = match?.[0];
                    if (digits !== undefined) level = parseInt(digits, 10);
                }

                if (level > 0) {
                    buildings.push(level);
                    const lowerName = buildingName.toLowerCase();
                    if (lowerName.includes("wall") || lowerName.includes("hradby")) {
                        wallLevel = level;
                    }
                    if (
                        lowerName.includes("památník") ||
                        lowerName.includes("statue") ||
                        lowerName.includes("monument")
                    ) {
                        hasMemorial = true;
                    }
                }
            }
        }
    }

    if (wallLevel === 0 && buildings.length > 0) {
        const first = buildings[0];
        if (first !== undefined && first <= 20) wallLevel = first;
    }

    return {
        villageId,
        villageName,
        timestamp,
        units,
        unitsOutside,
        resources,
        buildings,
        wallLevel,
        hasMemorial,
        anchorTable: defTable,
    };
}

// ── Save button ───────────────────────────────────────────────────
function injectSaveButton(
    anchorTable: HTMLTableElement,
    onSave: (span: HTMLElement) => void,
): (() => void) | null {
    const BTN_ID = "seed-spy-save-btn";
    if (document.getElementById(BTN_ID)) return null;

    const wrapper = document.createElement("div");
    wrapper.className = "smallButton";
    const a = document.createElement("a");
    a.id = BTN_ID;
    a.href = "#";
    const span = document.createElement("span");
    span.textContent = "Save to Map";
    a.appendChild(span);
    wrapper.appendChild(a);

    a.addEventListener("click", (e) => {
        e.preventDefault();
        onSave(span);
    });

    const btnRow = document.querySelector("div.smallButton")?.parentElement;
    if (btnRow) btnRow.appendChild(wrapper);
    else anchorTable.parentElement?.insertBefore(wrapper, anchorTable);

    return function unmount(): void {
        wrapper.remove();
    };
}

// ── Info village remove link ──────────────────────────────────────
function injectRemoveLink(
    villageId: string,
    { getIntel, getTag, onRemove }: RemoveLinkHandlers,
): (() => void) | null {
    const LINK_ID = "seed-remove-from-map";
    if (document.getElementById(LINK_ID)) return null;

    const hasIntel = !!getIntel(villageId);
    const hasTag = !!getTag(villageId);
    if (!hasIntel && !hasTag) return null;

    const markLink = Array.from(document.querySelectorAll<HTMLAnchorElement>("a")).find((a) =>
        a.getAttribute("href")?.includes("edit_player_colors"),
    );
    if (!markLink) return null;

    const br = document.createElement("br");
    const link = document.createElement("a");
    link.id = LINK_ID;
    link.href = "#";

    const updateLink = (): void => {
        const intel = !!getIntel(villageId);
        const tag = !!getTag(villageId);
        if (!intel && !tag) {
            link.parentElement?.removeChild(br);
            link.remove();
            return;
        }
        const parts: string[] = [];
        if (intel) parts.push("intel");
        if (tag) parts.push("tag");
        link.innerHTML =
            `<img src='/img/arrow_right_raquo.png' alt='' /> Remove from Map (${parts.join(" & ")})`;
    };

    link.addEventListener("click", (e) => {
        e.preventDefault();
        onRemove(villageId);
        updateLink();
    });

    updateLink();
    markLink.before(br);
    br.before(link);
    link.before(document.createElement("br"));

    return function unmount(): void {
        br.remove();
        link.remove();
    };
}

// ── Map observer ──────────────────────────────────────────────────
let _mapObserver: MutationObserver | null = null;

function startMapObserver(onTick: () => void): void {
    if (_mapObserver) return;

    let debounceTimer: ReturnType<typeof setTimeout> | undefined;
    _mapObserver = new MutationObserver(() => {
        if (debounceTimer) clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => onTick(), 200);
    });

    const mapEl = document.getElementById("map");
    if (mapEl) {
        _mapObserver.observe(mapEl, { childList: true, subtree: true });
    } else {
        _mapObserver = null;
    }
}

function stopMapObserver(): void {
    if (_mapObserver) {
        _mapObserver.disconnect();
        _mapObserver = null;
    }
}

// ── Full cleanup ──────────────────────────────────────────────────
function cleanup(): void {
    document.querySelectorAll(`.${CHIP_CLASS}`).forEach((el) => el.remove());
    document.querySelectorAll(`[${TAG_ATTR}]`).forEach((el) =>
        el.removeAttribute(TAG_ATTR),
    );
    document.getElementById(PANEL_ID)?.remove();
    document.querySelectorAll(`.${INPUT_CLASS}`).forEach((el) => el.remove());
    document.getElementById("seed-bb-export-modal")?.remove();
    stopMapObserver();
    _panel = null;
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: IntelSystemAdapter = {
    BB_MAX_CHARS,
    CHIP_CLASS,
    TAG_ATTR,
    UNIT_IMGS,
    UNIT_TITLES,
    RES_IMGS,
    fmtBB,
    parseUnits,
    formatAge,
    getTagType,
    buildChipClass,
    buildBBReport,
    chunkReports,
    getVillageIdFromTd,
    isOwnTd,
    buildChip,
    showPanel,
    hidePanel,
    openTagEditor,
    parseSpyReport,
    injectSaveButton,
    injectRemoveLink,
    startMapObserver,
    stopMapObserver,
    openExportModal,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.intelSystem = adapter;