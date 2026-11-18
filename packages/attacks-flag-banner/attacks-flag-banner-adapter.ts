// packages/attacks-flag-banner/attacks-flag-banner-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Element IDs ───────────────────────────────────────────────────
const WRAPPER_ID = "kes_attacks_wrapper";
const HOVERBOX_ID = "kes_attacks_hoverbox";
const ORIGINS_OVERLAY_ID = "kes_origins_overlay";
const ORIGINS_MODAL_ID = "kes_origins_modal";
const EXTRACT_OVERLAY_ID = "kes_extract_overlay";
const EXTRACT_MODAL_ID = "kes_extract_modal";
const LOADING_INDICATOR_ID = "kes_loading_indicator";

// ── Unit tables ───────────────────────────────────────────────────
export type UnitKey =
    | "farmer" | "sword" | "spear" | "axe" | "bow" | "spy"
    | "light" | "heavy" | "ram" | "kata" | "snob";

export const UNIT_IMG: Readonly<Record<UnitKey | "unknown", string>> = {
    farmer: "/img/units/unit_farmer.png",
    sword: "/img/units/unit_sword.png",
    spear: "/img/units/unit_spear.png",
    axe: "/img/units/unit_axe.png",
    bow: "/img/units/unit_bow.png",
    spy: "/img/units/unit_spy.png",
    light: "/img/units/unit_light.png",
    heavy: "/img/units/unit_heavy.png",
    ram: "/img/units/unit_ram.png",
    kata: "/img/units/unit_kata.png",
    snob: "/img/units/unit_snob.png",
    unknown: "/img/command/attack.png",
};

export const UNITS_DISPLAY: Readonly<Record<UnitKey, string>> = {
    spy: "Spy",
    light: "Crusader",
    heavy: "Black Knight",
    axe: "Berserker",
    farmer: "Militia",
    sword: "Templar",
    ram: "Battering Ram",
    kata: "Trebuchet",
    snob: "Count",
    spear: "Squire",
    bow: "Long-bow",
};

// ── Public types ──────────────────────────────────────────────────
export interface ParsedAttack {
    source: string;
    target: string;
    timeRemaining: number;
    arrivalTimestamp: number;
    orderText: string;
    defender: string;
    defenderVillage: string;
    attacker: string;
    attackerVillage: string;
    attackingAlliance: string;
    defenderHref: string;
    attackerHref: string;
    attackingAllianceHref: string;
}

export interface AttackMemoryEntry {
    source: string;
    target: string;
    unit: UnitKey;
    arrivalTimestamp: number;
    sentAt: number;
    firstSeenAt: number;
    firstSeenTimeRemaining: number;
    orderText: string;
    lastRenameText: string;
    swapped: boolean;
    lastSwappedAt?: number;
    previousRenameText?: string;
}

export interface HoverHelpers {
    getServerNowSeconds(): number;
    calculateTravelTimeInSeconds(source: string, target: string, unit: string): number | null;
    formatServerTimeOfDayFromUnix(ts: number): string;
}

export interface MountCustomUIOpts {
    onFilterInput(value: string): void;
    onFilterTypeChange(value: string): void;
    onAlarmChange(value: boolean): void;
    onCountsOnlyChange(value: boolean): void;
    onShowNamesChange(value: boolean): void;
    onIgnoreSelected(): void;
    onManageOrigins(): void;
    onExtractOrigins(): void;
    onRefresh(): void;
}

export interface SettingsSnapshot {
    filterText: string;
    filterType: string;
    alarmEnabled: boolean;
    countsOnly: boolean;
    showNames: boolean;
}

export interface RenderedItem {
    attack: ParsedAttack;
    entry: AttackMemoryEntry;
    key: string;
    unit: UnitKey;
    isSnob: boolean;
    isSwapped: boolean;
    showNames: boolean;
}

export interface VisibleRange {
    start: number;
    end: number;
}

export interface RenderVisibleRowsOpts {
    items: RenderedItem[];
    filteredIndices: number[];
    serverNow: number;
    lastRange: VisibleRange | null;
    formatServerTimeOfDayFromUnix(ts: number): string;
}

export interface RenderVisibleRowsResult {
    lastRange: VisibleRange | null;
    skip?: boolean;
}

export interface TbodyHandlers {
    onMouseOver(e: MouseEvent): void;
    onMouseOut(e: MouseEvent): void;
    onClick(e: MouseEvent): void;
}

export interface IgnoreOriginsHandlers {
    onSave(origins: string[]): void;
    onClearAll(): void;
}

export interface RuntimePrefillData {
    source: string;
    target: string;
    ts: number;
}

export interface AttacksFlagBannerAdapter {
    readonly VIRTUAL_ROW_HEIGHT: number;
    readonly VIRTUAL_MAX_HEIGHT: number;
    readonly UNIT_IMG: typeof UNIT_IMG;
    readonly UNITS_DISPLAY: typeof UNITS_DISPLAY;

    // Helpers
    escapeHtml(s: unknown): string;
    parseCoords(text: string | null | undefined): string | null;
    calculateDistance(source: string, target: string): number;
    buildMapUrl(coords: string): string;
    formatDuration(sec: number): string;
    formatHHMMSSFromSecondsOfDay(sod: number): string;
    getTimeColorClass(seconds: number): string;

    // Scraping
    findAttacksTable(): HTMLTableElement | null;
    getAttackPagesCount(): number;
    getCurrentVillageCoords(): string | null;
    parseAttackRow(tr: HTMLTableRowElement, serverTimestamp: number): ParsedAttack | null;
    parseAttackRowsFromHtml(html: string, fallbackServerTime: number): ParsedAttack[];

    // Hover
    ensureHoverBox(): void;
    showHover(html: string): void;
    hideHover(): void;
    buildHoverHtml(entry: AttackMemoryEntry, helpers: HoverHelpers): string;

    // UI
    mountCustomUI(originalTable: HTMLTableElement, opts: MountCustomUIOpts): HTMLDivElement;
    applySettings(settings: SettingsSnapshot): void;
    showLoadingIndicator(text: string): void;
    updateLoadingIndicator(text: string): void;
    removeLoadingIndicator(): void;

    // Virtual render
    renderVisibleRows(opts: RenderVisibleRowsOpts): RenderVisibleRowsResult;
    updateRenderedCountdowns(serverNow: number): void;
    setSpacerHeight(count: number): void;
    setCountDisplay(count: number): void;
    getFilterValues(): SettingsSnapshot;
    getCheckedRowKeys(): string[];

    // Modals
    showIgnoreOriginsModal(currentOrigins: string[], handlers: IgnoreOriginsHandlers): void;
    closeIgnoreOriginsModal(): void;
    showExtractOriginsModal(origins: string[]): void;
    closeExtractOriginsModal(): void;

    // Runtime calculator
    prefillRuntimeCalculator(data: RuntimePrefillData): void;

    // Listeners
    attachTbodyListeners(handlers: TbodyHandlers): () => void;
    attachScrollListener(handler: () => void): () => void;

    // Lifecycle
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function escapeHtml(s: unknown): string {
    return String(s ?? "").replace(
        /[&<>"']/g,
        (c) =>
            ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string),
    );
}

function parseCoords(text: string | null | undefined): string | null {
    const m = String(text ?? "").match(/(\d{3}\|\d{3})/);
    return m ? m[1]! : null;
}

function coordsToXY(coords: string): { x: number; y: number } {
    const [x = 0, y = 0] = coords.split("|").map(Number);
    return { x, y };
}

function calculateDistance(source: string, target: string): number {
    const a = coordsToXY(source);
    const b = coordsToXY(target);
    const dx = Math.abs(a.x - b.x);
    const dy = Math.abs(a.y - b.y);
    return Math.sqrt(dx * dx + dy * dy);
}

function buildMapUrl(coords: string): string {
    const [x = "", y = ""] = String(coords).split("|");
    const p = new URLSearchParams(location.search);
    const villageId = p.get("village") ?? "";
    const u = new URL(location.origin + "/game.php");
    if (villageId) u.searchParams.set("village", villageId);
    u.searchParams.set("s", "map");
    u.searchParams.set("x", x);
    u.searchParams.set("y", y);
    return u.toString();
}

function decodeHtmlEntities(str: string): string {
    const txt = document.createElement("textarea");
    txt.innerHTML = str;
    return txt.value;
}

function extractVillageName(cell: Element | null): string {
    if (!cell) return "";
    const links = cell.querySelectorAll<HTMLAnchorElement>("a");
    for (const link of Array.from(links)) {
        const href = link.getAttribute("href") ?? link.href ?? "";
        if (href.includes("info_village")) {
            const title = link.getAttribute("title");
            if (title && title.trim()) return title.trim();
            const text = (link.textContent ?? "").trim();
            if (text) return text;
        }
    }
    return "";
}

function formatDuration(sec: number): string {
    sec = Math.max(0, Math.floor(Number(sec) || 0));
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    const pad = (x: number): string => String(x).padStart(2, "0");
    return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function formatHHMMSSFromSecondsOfDay(sod: number): string {
    sod = ((sod % 86400) + 86400) % 86400;
    return (
        String(Math.floor(sod / 3600)).padStart(2, "0") +
        ":" +
        String(Math.floor((sod % 3600) / 60)).padStart(2, "0") +
        ":" +
        String(sod % 60).padStart(2, "0")
    );
}

function getTimeColorClass(seconds: number): string {
    const minutes = seconds / 60;
    if (minutes > 60) return "kes-time-green";
    if (minutes > 30) return "kes-time-yellow";
    return "kes-time-red";
}

// ── Hover box ─────────────────────────────────────────────────────
function ensureHoverBox(): void {
    if (document.getElementById(HOVERBOX_ID)) return;
    const box = document.createElement("div");
    box.id = HOVERBOX_ID;
    document.body.appendChild(box);
}

function showHover(html: string): void {
    const box = document.getElementById(HOVERBOX_ID);
    if (box) {
        box.innerHTML = html;
        box.style.display = "block";
    }
}

function hideHover(): void {
    const box = document.getElementById(HOVERBOX_ID);
    if (box) box.style.display = "none";
}

// ── Table / row finders ───────────────────────────────────────────
function findAttacksTable(): HTMLTableElement | null {
    const tables = Array.from(document.querySelectorAll<HTMLTableElement>("table.borderlist"));
    let bestTable: HTMLTableElement | null = null;
    let bestScore = -1;
    for (const t of tables) {
        const rows = t.querySelectorAll("tr");
        if (rows.length < 2) continue;
        let coordCount = 0;
        for (const row of Array.from(rows)) {
            const cells = row.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length < 5) continue;
            const destText = (cells[1]?.textContent ?? "").trim();
            const origText = (cells[2]?.textContent ?? "").trim();
            if (destText.match(/\d{3}\|\d{3}/) && origText.match(/\d{3}\|\d{3}/)) {
                coordCount++;
            }
        }
        if (coordCount > bestScore) {
            bestScore = coordCount;
            bestTable = t;
        }
    }
    return bestTable;
}

function getAttackPagesCount(): number {
    const attacksNum = document.querySelector("td.lay_tower_right_top_attack");
    if (!attacksNum) return 1;
    const num = parseInt((attacksNum.textContent ?? "").trim(), 10) || 0;
    return Math.ceil(num / 50) || 1;
}

function getCurrentVillageCoords(): string | null {
    const candidates = [
        document.querySelector(".villageName b"),
        document.querySelector("#village_name"),
        document.querySelector(".village_name"),
    ].filter((el): el is Element => el !== null);
    for (const el of candidates) {
        const c = parseCoords(el.textContent);
        if (c) return c;
    }
    return null;
}

// ── Row parsing (from live DOM) ───────────────────────────────────
function parseAttackRow(tr: HTMLTableRowElement, serverTimestamp: number): ParsedAttack | null {
    const tds = tr.querySelectorAll<HTMLTableCellElement>("td");
    if (!tds || tds.length < 5) return null;

    const orderCell = tds[0];
    const destinationCell = tds[1]!;
    const originCell = tds[2]!;
    const remainingCell = tds[4]!;

    const orderText = (orderCell?.textContent ?? "")
        .trim()
        .replace(/\s+/g, " ");
    const target = parseCoords(destinationCell.textContent);
    const source = parseCoords(originCell.textContent);

    const timeSpan = remainingCell.querySelector<HTMLElement>("span[time]");
    let remaining: number;
    if (timeSpan) {
        remaining = parseInt(timeSpan.getAttribute("time") ?? "0", 10);
    } else {
        const remainingText = (remainingCell.textContent ?? "").trim();
        const m = remainingText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
        if (!m) return null;
        remaining = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    }

    if (!source || !target || !Number.isFinite(remaining)) return null;
    const arrivalTimestamp = Math.floor(serverTimestamp + remaining);

    const defenderLink = destinationCell.querySelector<HTMLAnchorElement>("a");
    const defender = defenderLink ? (defenderLink.textContent ?? "").trim() : "";
    const defenderHref = defenderLink ? defenderLink.href : "";
    const defenderVillage = extractVillageName(destinationCell);

    const attackerLinks = originCell.querySelectorAll<HTMLAnchorElement>("a");
    const attacker = attackerLinks[0] ? (attackerLinks[0].textContent ?? "").trim() : "";
    const attackerHref = attackerLinks[0] ? attackerLinks[0].href : "";
    const attackerVillage = extractVillageName(originCell);

    let attackingAlliance = "";
    let attackingAllianceHref = "";
    for (const link of Array.from(attackerLinks)) {
        if (link.href && link.href.includes("info_ally")) {
            attackingAlliance = (link.textContent ?? "").trim().replace(/[\[\]]/g, "");
            attackingAllianceHref = link.href;
            break;
        }
    }

    return {
        source,
        target,
        timeRemaining: remaining,
        arrivalTimestamp,
        orderText,
        defender,
        defenderVillage,
        attacker,
        attackerVillage,
        attackingAlliance,
        defenderHref,
        attackerHref,
        attackingAllianceHref,
    };
}

// ── Row parsing (from fetched HTML) ───────────────────────────────
function parseAttackRowsFromHtml(html: string, fallbackServerTime: number): ParsedAttack[] {
    const stMatch = html.match(/id="servertime"[^>]*time="(\d+)"/);
    const pageServerTime = stMatch ? parseInt(stMatch[1]!, 10) : fallbackServerTime;

    const tableRe = /<table[^>]*class="borderlist"[^>]*>([\s\S]*?)<\/table>/gi;
    let bestTableHtml: string | null = null;
    let bestCount = -1;
    let match: RegExpExecArray | null;
    while ((match = tableRe.exec(html)) !== null) {
        const content = match[1]!;
        const coordMatches = content.match(/\d{3}\|\d{3}/g);
        const count = coordMatches ? coordMatches.length : 0;
        if (count > bestCount) {
            bestCount = count;
            bestTableHtml = content;
        }
    }
    if (!bestTableHtml) return [];

    const rowRe = /<tr>\s*<td class="list[01]">([\s\S]*?)<\/tr>/gi;
    const attacks: ParsedAttack[] = [];
    while ((match = rowRe.exec(bestTableHtml)) !== null) {
        const fullRowHtml = "<td " + match[0].substring(match[0].indexOf("<td"));
        const allCellRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
        const allCells: string[] = [];
        let cm: RegExpExecArray | null;
        while ((cm = allCellRe.exec(fullRowHtml)) !== null) {
            allCells.push(cm[1]!);
        }
        if (allCells.length < 5) continue;

        const orderCell = allCells[0]!;
        const destCell = allCells[1]!;
        const originCell = allCells[2]!;
        const remainCell = allCells[4]!;

        const orderText = decodeHtmlEntities(
            orderCell.replace(/<[^>]+>/g, "").trim().replace(/\s+/g, " "),
        );

        const coordRe = /(\d{3}\|\d{3})/;
        const targetCoord = destCell.match(coordRe);
        const sourceCoord = originCell.match(coordRe);
        if (!targetCoord || !sourceCoord) continue;

        const timeMatch = remainCell.match(/time="(\d+)"/);
        let remaining: number;
        if (timeMatch) {
            remaining = parseInt(timeMatch[1]!, 10);
        } else {
            const tmMatch = remainCell.match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!tmMatch) continue;
            remaining =
                Number(tmMatch[1]) * 3600 +
                Number(tmMatch[2]) * 60 +
                Number(tmMatch[3]);
        }

        const arrivalTimestamp = Math.floor(pageServerTime + remaining);

        const defLinkMatch = destCell.match(
            /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
        );
        const defender = defLinkMatch ? defLinkMatch[2]!.trim() : "";
        const defenderHref = defLinkMatch ? defLinkMatch[1]! : "";

        const defVillMatch = destCell.match(
            /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
        );
        const defenderVillage = defVillMatch
            ? (defVillMatch[1] || defVillMatch[2] || "").trim()
            : "";

        const attLinkMatch = originCell.match(
            /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
        );
        const attacker = attLinkMatch ? attLinkMatch[2]!.trim() : "";
        const attackerHref = attLinkMatch ? attLinkMatch[1]! : "";

        const attVillMatch = originCell.match(
            /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
        );
        const attackerVillage = attVillMatch
            ? (attVillMatch[1] || attVillMatch[2] || "").trim()
            : "";

        const allyMatch = originCell.match(
            /<a[^>]*href="([^"]*info_ally[^"]*)"[^>]*>\[?([^\]<]*)\]?<\/a>/,
        );
        const attackingAlliance = allyMatch ? allyMatch[2]!.trim() : "";
        const attackingAllianceHref = allyMatch ? allyMatch[1]! : "";

        attacks.push({
            source: sourceCoord[1]!,
            target: targetCoord[1]!,
            timeRemaining: remaining,
            arrivalTimestamp,
            orderText,
            defender,
            defenderVillage,
            attacker,
            attackerVillage,
            attackingAlliance,
            defenderHref,
            attackerHref,
            attackingAllianceHref,
        });
    }
    return attacks;
}

// ── Hover HTML builder ────────────────────────────────────────────
function buildHoverHtml(entry: AttackMemoryEntry, helpers: HoverHelpers): string {
    const serverNow = Math.floor(helpers.getServerNowSeconds());
    const dist = calculateDistance(entry.source, entry.target);
    const travel =
        helpers.calculateTravelTimeInSeconds(entry.source, entry.target, entry.unit) || 0;
    const returnTs = entry.sentAt ? entry.sentAt + 2 * travel : null;
    const timeLeft = Math.max(0, entry.arrivalTimestamp - serverNow);
    const own = getCurrentVillageCoords();

    const attacking_units: UnitKey[] = ["light", "axe", "ram", "snob"];
    const defending_units: UnitKey[] = ["heavy", "spear", "snob"];

    const unitLines = (from: string | null, to: string, units: UnitKey[]): string => {
        if (!from || !to) {
            return `<span class="kes-dim">Unknown current village</span>`;
        }
        let out = "";
        for (const u of units) {
            const t = helpers.calculateTravelTimeInSeconds(from, to, u);
            out += `<div>${UNITS_DISPLAY[u] || u}: <span class="kes-mono">${t == null ? "?" : formatDuration(t)}</span></div>`;
        }
        return out;
    };

    let html = "";
    if (entry.swapped) {
        const prev = entry.previousRenameText
            ? `"${entry.previousRenameText}"`
            : "rename";
        html += `<div class="kes-warn">⚠ SWAP DETECTED — defender's ${escapeHtml(prev)} was lost, slot was relaunched.</div>`;
        html += `<div class="kes-dim-sm">Original count was cancelled and replaced. Treat with suspicion.</div>`;
        html += `<div class="kes-sep"></div>`;
    }

    html += `<div><b>Detected Unit:</b> <span class="kes-mono">${UNITS_DISPLAY[entry.unit] || entry.unit}</span></div>`;
    html += `<div class="kes-dim-sm">First seen: ${formatDuration(entry.firstSeenTimeRemaining)} remaining</div>`;
    html += `<div class="kes-sep"></div>`;

    if (entry.sentAt) {
        html += `<div>Sent at: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.sentAt)}</span></div>`;
    }
    if (returnTs) {
        html += `<div><b>Attacker returns:</b> <span class="kes-mono"><b>${helpers.formatServerTimeOfDayFromUnix(returnTs)}</b></span></div>`;
    }

    html += `<div>Arrival: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.arrivalTimestamp)}</span></div>`;
    html += `<div>Time left: <span class="kes-mono">${formatDuration(timeLeft)}</span></div>`;
    html += `<div>Distance: <span class="kes-mono">${dist.toFixed(2)}</span> fields</div>`;
    html += `<div class="kes-sep"></div>`;

    html += `<div><b>Travel to attacker (${entry.source}):</b></div>`;
    html += unitLines(own, entry.source, attacking_units);
    html += `<div class="kes-sep-top"><b>Travel to defender (${entry.target}):</b></div>`;
    html += unitLines(own, entry.target, defending_units);

    return html;
}

// ── Custom UI construction ────────────────────────────────────────
function mountCustomUI(originalTable: HTMLTableElement, opts: MountCustomUIOpts): HTMLDivElement {
    originalTable.style.display = "none";
    const paginationRow = originalTable.querySelector<HTMLTableCellElement>(
        "tr:first-child td[colspan]",
    );
    if (paginationRow) paginationRow.style.display = "none";

    const wrapper = document.createElement("div");
    wrapper.id = WRAPPER_ID;

    // ── Header table ───────────────────────────────────────────
    const headerTable = document.createElement("table");
    headerTable.id = "kes_attacks_header_table";
    headerTable.className = "borderlist";

    const headerRow1 = document.createElement("tr");
    headerRow1.innerHTML = `
        <th colspan="2">Attacks</th>
        <th colspan="2">Filter</th>
        <th colspan="2">Controls</th>
    `;

    const headerRow2 = document.createElement("tr");
    headerRow2.innerHTML = `
        <td colspan="2">
            <span id="kes_attacks_count">0</span>
        </td>
        <td colspan="2">
            <div class="kes-filter-section">
                <span>Coordinates:</span>
                <input type="text" id="kes_filter_text" placeholder="">
                <div>
                    <label><input type="radio" name="kes_filter_type" value="attacker" id="kes_filter_attacker" checked> Attacker</label>
                    <label><input type="radio" name="kes_filter_type" value="defender" id="kes_filter_defender"> Defender</label>
                </div>
            </div>
        </td>
        <td colspan="2">
            <div class="kes-top-controls">
                <label><input type="checkbox" id="kes_alarm_checkbox"> Alarm</label>
                <label><input type="checkbox" id="kes_counts_only"> Counts only</label>
                <label><input type="checkbox" id="kes_show_names"> Settlement Names</label>
                <button class="kes-btn-small" id="kes_ignore_selected_btn">Ignore Selected</button>
                <button class="kes-btn-small" id="kes_manage_origins_btn">Ignore Origins</button>
                <button class="kes-btn-small" id="kes_extract_origins_btn">Extract Origins</button>
                <button class="kes-btn-small" id="kes_refresh_btn" title="Clear cache and reload fresh attack data">↻ Refresh</button>
            </div>
        </td>
    `;

    headerTable.appendChild(headerRow1);
    headerTable.appendChild(headerRow2);

    // ── Scroll container ───────────────────────────────────────
    const scrollContainer = document.createElement("div");
    scrollContainer.id = "kes_scroll_container";

    const spacer = document.createElement("div");
    spacer.id = "kes_scroll_spacer";
    scrollContainer.appendChild(spacer);

    // ── Main table ─────────────────────────────────────────────
    const mainTable = document.createElement("table");
    mainTable.id = "kes_attacks_table";
    mainTable.className = "borderlist";

    const mainTbody = document.createElement("tbody");
    mainTbody.id = "kes_attacks_tbody";

    const mainHeader = document.createElement("tr");
    mainHeader.innerHTML = `
        <th><input type="checkbox" id="kes_select_all" title="Select all visible"></th>
        <th>Order</th>
        <th>Target</th>
        <th>Origin</th>
        <th>Arrival time</th>
        <th>Time remaining</th>
    `;
    mainTbody.appendChild(mainHeader);
    mainTable.appendChild(mainTbody);
    scrollContainer.appendChild(mainTable);

    wrapper.appendChild(headerTable);
    wrapper.appendChild(scrollContainer);

    originalTable.parentNode?.insertBefore(wrapper, originalTable.nextSibling);

    // ── Wire event listeners ───────────────────────────────────
    document.getElementById("kes_filter_text")?.addEventListener("input", (e) => {
        opts.onFilterInput((e.target as HTMLInputElement).value);
    });

    document.querySelectorAll<HTMLInputElement>('input[name="kes_filter_type"]').forEach((radio) => {
        radio.addEventListener("change", (e) => {
            opts.onFilterTypeChange((e.target as HTMLInputElement).value);
        });
    });

    document.getElementById("kes_alarm_checkbox")?.addEventListener("change", (e) => {
        opts.onAlarmChange((e.target as HTMLInputElement).checked);
    });

    document.getElementById("kes_counts_only")?.addEventListener("change", (e) => {
        opts.onCountsOnlyChange((e.target as HTMLInputElement).checked);
    });

    document.getElementById("kes_show_names")?.addEventListener("change", (e) => {
        opts.onShowNamesChange((e.target as HTMLInputElement).checked);
    });

    document.getElementById("kes_select_all")?.addEventListener("change", (e) => {
        const checked = (e.target as HTMLInputElement).checked;
        document
            .querySelectorAll<HTMLInputElement>("#kes_attacks_tbody input.kes-row-checkbox")
            .forEach((cb) => { cb.checked = checked; });
    });

    document.getElementById("kes_ignore_selected_btn")?.addEventListener("click", opts.onIgnoreSelected);
    document.getElementById("kes_manage_origins_btn")?.addEventListener("click", opts.onManageOrigins);
    document.getElementById("kes_extract_origins_btn")?.addEventListener("click", opts.onExtractOrigins);
    document.getElementById("kes_refresh_btn")?.addEventListener("click", opts.onRefresh);

    return wrapper;
}

// ── Load settings into the UI ─────────────────────────────────────
function applySettings(settings: SettingsSnapshot): void {
    const filterText = document.getElementById("kes_filter_text") as HTMLInputElement | null;
    const filterAttacker = document.getElementById("kes_filter_attacker") as HTMLInputElement | null;
    const filterDefender = document.getElementById("kes_filter_defender") as HTMLInputElement | null;
    const alarmCheckbox = document.getElementById("kes_alarm_checkbox") as HTMLInputElement | null;
    const countsOnly = document.getElementById("kes_counts_only") as HTMLInputElement | null;
    const showNames = document.getElementById("kes_show_names") as HTMLInputElement | null;

    if (filterText) filterText.value = settings.filterText || "";
    if (settings.filterType === "defender" && filterDefender) {
        filterDefender.checked = true;
    } else if (filterAttacker) {
        filterAttacker.checked = true;
    }
    if (alarmCheckbox) alarmCheckbox.checked = !!settings.alarmEnabled;
    if (countsOnly) countsOnly.checked = !!settings.countsOnly;
    if (showNames) showNames.checked = !!settings.showNames;
}

// ── Loading indicator ─────────────────────────────────────────────
function showLoadingIndicator(text: string): void {
    const wrapper = document.getElementById(WRAPPER_ID);
    if (!wrapper || document.getElementById(LOADING_INDICATOR_ID)) return;
    const loader = document.createElement("div");
    loader.id = LOADING_INDICATOR_ID;
    loader.textContent = text;
    wrapper.appendChild(loader);
}

function updateLoadingIndicator(text: string): void {
    const loader = document.getElementById(LOADING_INDICATOR_ID);
    if (loader) loader.textContent = text;
}

function removeLoadingIndicator(): void {
    document.getElementById(LOADING_INDICATOR_ID)?.remove();
}

// ── Virtualized rendering ─────────────────────────────────────────
const VIRTUAL_ROW_HEIGHT = 32;
const VIRTUAL_OVERSCAN = 10;
const VIRTUAL_MAX_HEIGHT = 600;

function renderVisibleRows(opts: RenderVisibleRowsOpts): RenderVisibleRowsResult {
    const scrollContainer = document.getElementById("kes_scroll_container");
    const tbody = document.getElementById("kes_attacks_tbody");
    if (!scrollContainer || !tbody) return { lastRange: opts.lastRange };

    const scrollTop = scrollContainer.scrollTop;
    const viewportHeight = scrollContainer.clientHeight || VIRTUAL_MAX_HEIGHT;

    const startIdx = Math.max(
        0,
        Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN,
    );
    const endIdx = Math.min(
        opts.filteredIndices.length,
        Math.ceil((scrollTop + viewportHeight) / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN,
    );

    if (
        opts.lastRange &&
        opts.lastRange.start === startIdx &&
        opts.lastRange.end === endIdx
    ) {
        return { lastRange: opts.lastRange, skip: true };
    }

    const newRange: VisibleRange = { start: startIdx, end: endIdx };
    const serverNow = opts.serverNow;
    const showNames = opts.items.length ? opts.items[0]!.showNames : false;

    const fragments: string[] = [];
    if (startIdx > 0) {
        fragments.push(
            `<tr style="height:${startIdx * VIRTUAL_ROW_HEIGHT}px;"><td colspan="6"></td></tr>`,
        );
    }

    for (let vi = startIdx; vi < endIdx; vi++) {
        const idx = opts.filteredIndices[vi];
        if (idx == null) continue;
        const item = opts.items[idx];
        if (!item) continue;
        const { attack, entry } = item;

        const timeLeft = Math.max(0, attack.arrivalTimestamp - serverNow);
        const targetMapHref = buildMapUrl(attack.target);
        const sourceMapHref = buildMapUrl(attack.source);

        const defenderNameHtml = attack.defenderHref
            ? `<a class="kes-attack-link" href="${attack.defenderHref}">${escapeHtml(attack.defender)}</a>`
            : escapeHtml(attack.defender);

        const attackerNameHtml = attack.attackerHref
            ? `<a class="kes-attack-link" href="${attack.attackerHref}">${escapeHtml(attack.attacker)}</a>`
            : escapeHtml(attack.attacker);

        const allyHtml = attack.attackingAlliance
            ? attack.attackingAllianceHref
                ? ` <a class="kes-attack-link" href="${attack.attackingAllianceHref}">[${escapeHtml(attack.attackingAlliance)}]</a>`
                : ` [${escapeHtml(attack.attackingAlliance)}]`
            : "";

        const targetVillagePart =
            showNames && attack.defenderVillage
                ? `${escapeHtml(attack.defenderVillage)} - `
                : "";
        const sourceVillagePart =
            showNames && attack.attackerVillage
                ? `${escapeHtml(attack.attackerVillage)} - `
                : "";

        const swapWarn = item.isSwapped
            ? `<span class="kes-swap-warning" title="SWAP DETECTED — defender's rename ${entry.previousRenameText
                ? "(\u201c" + escapeHtml(entry.previousRenameText) + "\u201d) "
                : ""
            }was lost. Original count cancelled and replaced.">⚠</span>`
            : "";

        const linkText = escapeHtml(attack.orderText || "Attack");

        const classes: string[] = [];
        if (item.isSnob) classes.push("kes-snob-row");
        if (item.isSwapped) classes.push("kes-swapped-row");

        fragments.push(
            `<tr class="${classes.join(" ")}" data-vidx="${vi}" data-pidx="${idx}" data-source="${attack.source}" data-target="${attack.target}" data-arrival="${attack.arrivalTimestamp}" data-key="${item.key}" data-remaining="${attack.timeRemaining}" data-order="${escapeHtml(attack.orderText || "")}">
                <td><input type="checkbox" class="kes-row-checkbox" data-key="${item.key}"></td>
                <td>
                    ${swapWarn}<img src="${UNIT_IMG[entry.unit] || UNIT_IMG.unknown}" class="kes-unit-icon" title="${UNITS_DISPLAY[entry.unit] || entry.unit}">
                    <a href="#" class="kes-attack-link kes-attack-action" data-source="${attack.source}" data-target="${attack.target}">${linkText}</a>
                </td>
                <td>(<a class="kes-attack-link" href="${targetMapHref}">${escapeHtml(attack.target)}</a>) ${targetVillagePart}${defenderNameHtml}</td>
                <td>(<a class="kes-attack-link" href="${sourceMapHref}">${escapeHtml(attack.source)}</a>) ${sourceVillagePart}${attackerNameHtml}${allyHtml}</td>
                <td class="kes-arrival-cell">${opts.formatServerTimeOfDayFromUnix(attack.arrivalTimestamp)}</td>
                <td class="kes-remaining-cell ${getTimeColorClass(timeLeft)}">${formatDuration(timeLeft)}</td>
            </tr>`,
        );
    }

    const bottomSpace =
        Math.max(0, opts.filteredIndices.length - endIdx) * VIRTUAL_ROW_HEIGHT;
    if (bottomSpace > 0) {
        fragments.push(
            `<tr style="height:${bottomSpace}px;"><td colspan="6"></td></tr>`,
        );
    }

    const headerRow = tbody.querySelector("tr:first-child");
    tbody.innerHTML = "";
    if (headerRow) tbody.appendChild(headerRow);

    const temp = document.createElement("template");
    temp.innerHTML = fragments.join("");
    tbody.appendChild(temp.content);

    return { lastRange: newRange };
}

function updateRenderedCountdowns(serverNow: number): void {
    const tbody = document.getElementById("kes_attacks_tbody");
    if (!tbody) return;
    const rows = tbody.querySelectorAll<HTMLTableRowElement>("tr[data-arrival]");
    for (const tr of Array.from(rows)) {
        const arrivalTs = parseInt(tr.dataset.arrival ?? "0", 10);
        const timeLeft = Math.max(0, arrivalTs - serverNow);
        const cell = tr.querySelector<HTMLTableCellElement>(".kes-remaining-cell");
        if (cell) {
            cell.textContent = formatDuration(timeLeft);
            cell.className = `kes-remaining-cell ${getTimeColorClass(timeLeft)}`;
        }
    }
}

function setSpacerHeight(count: number): void {
    const spacer = document.getElementById("kes_scroll_spacer");
    if (spacer) spacer.style.height = count * VIRTUAL_ROW_HEIGHT + "px";
}

function setCountDisplay(count: number): void {
    const countEl = document.getElementById("kes_attacks_count");
    if (countEl) countEl.textContent = String(count);
}

function getFilterValues(): SettingsSnapshot {
    return {
        filterText: ((document.getElementById("kes_filter_text") as HTMLInputElement | null)?.value ?? "")
            .trim()
            .toLowerCase(),
        filterType:
            (document.querySelector<HTMLInputElement>('input[name="kes_filter_type"]:checked')?.value) ||
            "attacker",
        countsOnly: (document.getElementById("kes_counts_only") as HTMLInputElement | null)?.checked ?? false,
        alarmEnabled: (document.getElementById("kes_alarm_checkbox") as HTMLInputElement | null)?.checked ?? false,
        showNames: (document.getElementById("kes_show_names") as HTMLInputElement | null)?.checked ?? false,
    };
}

function getCheckedRowKeys(): string[] {
    const out: string[] = [];
    document
        .querySelectorAll<HTMLInputElement>("#kes_attacks_tbody input.kes-row-checkbox:checked")
        .forEach((cb) => {
            const k = cb.dataset.key;
            if (k) out.push(k);
        });
    return out;
}

// ── Modals ────────────────────────────────────────────────────────
function showIgnoreOriginsModal(currentOrigins: string[], handlers: IgnoreOriginsHandlers): void {
    if (!document.getElementById(ORIGINS_OVERLAY_ID)) {
        const overlay = document.createElement("div");
        overlay.id = ORIGINS_OVERLAY_ID;
        overlay.addEventListener("click", () => closeIgnoreOriginsModal());
        document.body.appendChild(overlay);
    }

    if (!document.getElementById(ORIGINS_MODAL_ID)) {
        const modal = document.createElement("div");
        modal.id = ORIGINS_MODAL_ID;
        modal.innerHTML = `
            <h3>Ignore Origins</h3>
            <textarea id="kes_origins_textarea" placeholder="Enter coordinates to ignore, one per line:&#10;494|506&#10;507|519&#10;..."></textarea>
            <div class="kes-modal-hint">All attacks from these villages will be automatically hidden.<br>Accepts formats: 494|506, (494|506), etc.</div>
            <button id="kes_origins_save">Save</button>
            <button id="kes_origins_cancel">Cancel</button>
            <button id="kes_origins_clear" class="kes-btn-clear">Clear All Ignored</button>
        `;
        modal.addEventListener("click", (e) => e.stopPropagation());
        document.body.appendChild(modal);

        document.getElementById("kes_origins_save")?.addEventListener("click", () => {
            const textarea = document.getElementById("kes_origins_textarea") as HTMLTextAreaElement | null;
            if (!textarea) return;
            const lines = textarea.value
                .split("\n")
                .map((l) => {
                    const m = l.match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                    if (!m) return null;
                    return `${m[1]!.padStart(3, "0")}|${m[2]!.padStart(3, "0")}`;
                })
                .filter((v): v is string => v !== null);
            handlers.onSave([...new Set(lines)]);
            closeIgnoreOriginsModal();
        });

        document.getElementById("kes_origins_cancel")?.addEventListener("click", () => closeIgnoreOriginsModal());
        document.getElementById("kes_origins_clear")?.addEventListener("click", () => {
            if (confirm("Clear all ignored attacks AND origins list?")) {
                handlers.onClearAll();
                closeIgnoreOriginsModal();
            }
        });
    }

    const ta = document.getElementById("kes_origins_textarea") as HTMLTextAreaElement | null;
    if (ta) ta.value = (currentOrigins || []).join("\n");

    const o = document.getElementById(ORIGINS_OVERLAY_ID);
    const m = document.getElementById(ORIGINS_MODAL_ID);
    if (o) o.style.display = "block";
    if (m) m.style.display = "block";
}

function closeIgnoreOriginsModal(): void {
    const o = document.getElementById(ORIGINS_OVERLAY_ID);
    const m = document.getElementById(ORIGINS_MODAL_ID);
    if (o) o.style.display = "none";
    if (m) m.style.display = "none";
}

function showExtractOriginsModal(origins: string[]): void {
    if (!document.getElementById(EXTRACT_OVERLAY_ID)) {
        const overlay = document.createElement("div");
        overlay.id = EXTRACT_OVERLAY_ID;
        overlay.addEventListener("click", closeExtractOriginsModal);
        document.body.appendChild(overlay);
    }

    if (!document.getElementById(EXTRACT_MODAL_ID)) {
        const modal = document.createElement("div");
        modal.id = EXTRACT_MODAL_ID;
        modal.innerHTML = `
            <h3>Extract Origins</h3>
            <textarea id="kes_extract_textarea" readonly></textarea>
            <div class="kes-modal-hint">Unique origin coordinates of all loaded attacks (one per line).</div>
            <button id="kes_extract_close">Close</button>
        `;
        modal.addEventListener("click", (e) => e.stopPropagation());
        document.body.appendChild(modal);

        document.getElementById("kes_extract_close")?.addEventListener("click", closeExtractOriginsModal);
    }

    const ta = document.getElementById("kes_extract_textarea") as HTMLTextAreaElement | null;
    if (ta) ta.value = (origins || []).join("\n");

    const o = document.getElementById(EXTRACT_OVERLAY_ID);
    const m = document.getElementById(EXTRACT_MODAL_ID);
    if (o) o.style.display = "block";
    if (m) m.style.display = "block";
}

function closeExtractOriginsModal(): void {
    const o = document.getElementById(EXTRACT_OVERLAY_ID);
    const m = document.getElementById(EXTRACT_MODAL_ID);
    if (o) o.style.display = "none";
    if (m) m.style.display = "none";
}

// ── Runtime calculator prefill ────────────────────────────────────
function prefillRuntimeCalculator(data: RuntimePrefillData): void {
    if (!data.source || !data.target) return;
    if (Date.now() - (data.ts || 0) > 120000) return;

    const [sx = "", sy = ""] = data.source.split("|");
    const [tx = "", ty = ""] = data.target.split("|");

    const startX = document.getElementById("start_x") as HTMLInputElement | null;
    const startY = document.getElementById("start_y") as HTMLInputElement | null;
    const targetX = document.getElementById("target_x") as HTMLInputElement | null;
    const targetY = document.getElementById("target_y") as HTMLInputElement | null;

    if (startX) startX.value = sx;
    if (startY) startY.value = sy;
    if (targetX) targetX.value = tx;
    if (targetY) targetY.value = ty;

    const btn =
        document.querySelector<HTMLButtonElement>('input[type="submit"][value="Calculate"]') ||
        document.querySelector<HTMLButtonElement>('button[type="submit"]') ||
        document.querySelector<HTMLButtonElement>('input[type="submit"], button[type="submit"]');
    if (btn) setTimeout(() => btn.click(), 50);
}

// ── Tbody listener attach/detach ──────────────────────────────────
function attachTbodyListeners(handlers: TbodyHandlers): () => void {
    const tbody = document.getElementById("kes_attacks_tbody");
    if (!tbody) return () => { /* noop */ };

    tbody.addEventListener("mouseover", handlers.onMouseOver);
    tbody.addEventListener("mouseout", handlers.onMouseOut);
    tbody.addEventListener("click", handlers.onClick);

    return function detach(): void {
        tbody.removeEventListener("mouseover", handlers.onMouseOver);
        tbody.removeEventListener("mouseout", handlers.onMouseOut);
        tbody.removeEventListener("click", handlers.onClick);
    };
}

// ── Scroll listener attach/detach ─────────────────────────────────
function attachScrollListener(handler: () => void): () => void {
    const scrollContainer = document.getElementById("kes_scroll_container");
    if (!scrollContainer) return () => { /* noop */ };

    scrollContainer.addEventListener("scroll", handler, { passive: true });
    return function detach(): void {
        scrollContainer.removeEventListener("scroll", handler);
    };
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    [
        WRAPPER_ID,
        HOVERBOX_ID,
        ORIGINS_OVERLAY_ID,
        ORIGINS_MODAL_ID,
        EXTRACT_OVERLAY_ID,
        EXTRACT_MODAL_ID,
        LOADING_INDICATOR_ID,
    ].forEach((id) => document.getElementById(id)?.remove());

    const originalTable = findAttacksTable();
    if (originalTable) originalTable.style.display = "";
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: AttacksFlagBannerAdapter = {
    VIRTUAL_ROW_HEIGHT,
    VIRTUAL_MAX_HEIGHT,
    UNIT_IMG,
    UNITS_DISPLAY,
    escapeHtml,
    parseCoords,
    calculateDistance,
    buildMapUrl,
    formatDuration,
    formatHHMMSSFromSecondsOfDay,
    getTimeColorClass,
    findAttacksTable,
    getAttackPagesCount,
    getCurrentVillageCoords,
    parseAttackRow,
    parseAttackRowsFromHtml,
    ensureHoverBox,
    showHover,
    hideHover,
    buildHoverHtml,
    mountCustomUI,
    applySettings,
    showLoadingIndicator,
    updateLoadingIndicator,
    removeLoadingIndicator,
    renderVisibleRows,
    updateRenderedCountdowns,
    setSpacerHeight,
    setCountDisplay,
    getFilterValues,
    getCheckedRowKeys,
    showIgnoreOriginsModal,
    closeIgnoreOriginsModal,
    showExtractOriginsModal,
    closeExtractOriginsModal,
    prefillRuntimeCalculator,
    attachTbodyListeners,
    attachScrollListener,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.attacksFlagBanner = adapter;