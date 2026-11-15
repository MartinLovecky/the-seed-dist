// packages/troop-points/troop-points-adapter.ts
export { };

import { adapterReg } from "../../core/src/registry";
import { createI18n } from "../../core/src/i18n";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const WRAP_CLASS = "kes_tp_wrap";
const TP_ROW_ATTR = "data-kes-tp";
const TP_ROW_ID = "kes_getAllyTroopPoints";

const i18n = createI18n("trooppoints-calc", {
    en: {
        playerBtn:      "Calculate trooppoints of alliance",
        troopPointsLbl: "Trooppoints:",
        playerCol:      "Player",
        troopPointsCol: "Trooppoints",
        overall:        "Overall",
        loading:        "Loading",
        cancel:         "Cancel",
        canceling:      "Canceling…",
        bbCode:         "(kes) BB-Code",
        allyFallback:   "Alliance",
    },
    cs: {
        playerBtn:      "Spočítat trooppoints aliance",
        troopPointsLbl: "Trooppoints:",
        playerCol:      "Hráč",
        troopPointsCol: "Trooppoints",
        overall:        "Celkem",
        loading:        "Načítám",
        cancel:         "Zrušit",
        canceling:      "Ruším…",
        bbCode:         "(kes) BB-Code",
        allyFallback:   "Aliance",
    },
});

function t(key: Parameters<typeof i18n.t>[0]): string {
    return i18n.t(key);
}

// ── Public types ──────────────────────────────────────────────────
export type TroopScore = [troopPoints: number, maxPoints: number];

export interface PlayerProfile {
    name: string;
    score: TroopScore;
}

export interface AllianceRowHandles {
    tr: HTMLTableRowElement;
    setOnClick(fn: () => void): void;
    setProgress(done: number, total: number): void;
    updateProgress(done: number, total: number): void;
    setCancelPending(): void;
    getCancelButton(): HTMLElement | null;
    remove(): void;
}

export interface TroopPointsAdapter {
    prettyNumber(n: number): string;

    // local page scraping
    injectPlayerLine(): void;
    getAllianceMembersLink(): string | null;
    getAllianceName(): string;
    injectAllianceLine(): AllianceRowHandles | null;
    showAllianceData(allyName: string, allyTroopPoints: Array<[string, TroopScore]>): void;

    // remote doc parsing
    parseMemberHrefs(membersHtml: string): string[];
    parsePlayerProfile(html: string): PlayerProfile;

    // lifecycle
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
const _escDiv = document.createElement("div");

function escapeHtml(str: string): string {
    _escDiv.textContent = str;
    return _escDiv.innerHTML;
}

function prettyNumber(n: number): string {
    const s = String(Math.floor(Number(n) || 0));
    return s.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
}

function textNum(s: string | null | undefined): number {
    return Number(String(s || "0").replace(/[.,]/g, "").trim()) || 0;
}

// ── Table detection (local + remote docs) ─────────────────────────
function findPropertiesTableFromDoc(doc: Document): HTMLTableElement | null {
    const tables = Array.from(doc.querySelectorAll<HTMLTableElement>("table.borderlist"));
    let best: HTMLTableElement | null = null;
    let bestScore = -1;

    for (const t of tables) {
        const rows = Array.from(t.querySelectorAll<HTMLTableRowElement>("tr"));
        if (rows.length < 2) continue;
        const hasTwoCols = rows.some((r) => r.querySelectorAll("td").length === 2);
        if (!hasTwoCols) continue;

        const tText = (t.textContent ?? "").toLowerCase();
        if (
            tText.includes("properties") || tText.includes("vlastnosti") ||
            tText.includes("jméno:") || tText.includes("name:") ||
            tText.includes("tag:") || tText.includes("body") ||
            tText.includes("points") || tText.includes("rank")
        ) {
            return t;
        }

        const score = rows.filter((r) => r.querySelectorAll("td").length === 2).length;
        if (score > bestScore) {
            bestScore = score;
            best = t;
        }
    }
    return best ?? tables[0] ?? null;
}

function findSettlementsTableFromDoc(doc: Document): HTMLTableElement | null {
    const tables = Array.from(doc.querySelectorAll<HTMLTableElement>("table.borderlist"));
    let bestCoordCount = -1;
    let bestTable: HTMLTableElement | null = null;

    for (const t of tables) {
        const rows = Array.from(t.querySelectorAll<HTMLTableRowElement>("tr"));
        if (rows.length < 2) continue;

        const tText = (t.textContent ?? "").toLowerCase();
        if (
            tText.includes("properties") || tText.includes("vlastnosti") ||
            tText.includes("points:") || tText.includes("rank:")
        ) continue;

        let coordCount = 0;
        for (const row of rows) {
            const cells = row.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length >= 3) {
                const coordText = (cells[1]?.textContent ?? "").trim();
                if (coordText.match(/\d{3}\|\d{3}/)) coordCount++;
            }
        }
        if (coordCount > bestCoordCount) {
            bestCoordCount = coordCount;
            bestTable = t;
        }

        const headerRow = rows.find((r) => r.querySelector("th"));
        if (headerRow) {
            const thText = (headerRow.textContent ?? "").toLowerCase();
            if (
                (thText.includes("settlements") || thText.includes("osady") || thText.includes("sídla")) &&
                (thText.includes("coordinates") || thText.includes("koordináty"))
            ) return t;
        }
    }
    return bestTable;
}

function findPropertiesTable(): HTMLTableElement | null {
    return findPropertiesTableFromDoc(document);
}

// ── Remote doc scraping ───────────────────────────────────────────
function extractPlayerNameFromPlayerDoc(doc: Document): string {
    const h1 = doc.querySelector("h1");
    let t = (h1?.textContent ?? "").trim();
    t = t.replace(/^(player|jugador|spieler|joueur|игрок|hráč)\s*:?\s+/i, "");
    t = t.replace(/\(.*?\)\s*$/, "").trim();
    if (t) return t;

    const props = findPropertiesTableFromDoc(doc);
    if (props) {
        const rows = Array.from(props.querySelectorAll<HTMLTableRowElement>("tr"));
        for (const r of rows) {
            const low = (r.textContent ?? "").toLowerCase();
            if (low.includes("jméno:") || low.includes("name:") || low.includes("nombre:")) {
                const td = r.querySelector("td:last-child");
                const v = (td?.textContent ?? "").trim();
                if (v) return v;
            }
        }
    }
    return "Unknown";
}

function calculateTroopScoreFromDoc(doc: Document): TroopScore {
    const propsTable = findPropertiesTableFromDoc(doc);
    const cityTable = findSettlementsTableFromDoc(doc);
    if (!propsTable || !cityTable) return [0, 0];

    const cleanLabel = (raw: string | null | undefined): string =>
        (raw || "").replace(/:$/, "").replace(/[\s\u00A0]+/g, " ").trim().toLowerCase();

    const findPropValueExact = (exactLabels: ReadonlySet<string>): number => {
        const rows = Array.from(propsTable.querySelectorAll<HTMLTableRowElement>("tr"));
        for (const r of rows) {
            const cells = r.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length < 2) continue;
            const label = cleanLabel(cells[0].textContent);
            if (exactLabels.has(label)) return textNum(cells[1].textContent);
        }
        return 0;
    };

    let totalScore = findPropValueExact(new Set(["points", "punkte", "puntos", "body"]));
    let cities = findPropValueExact(new Set(["settlements", "osady", "sídla", "stadt", "aldea"]));

    if (!totalScore || !cities) {
        const rows = Array.from(propsTable.querySelectorAll<HTMLTableRowElement>("tr"));
        for (const r of rows) {
            const cells = r.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length < 2) continue;
            const label = cleanLabel(cells[0].textContent);

            if (
                !totalScore &&
                (label.includes("point") || label.includes("body")) &&
                !label.includes("average") &&
                !label.includes("settlement") &&
                !label.includes("osad")
            ) {
                totalScore = textNum(cells[1].textContent);
            }
            if (
                !cities &&
                (label.includes("settlement") || label.includes("osad") || label.includes("sídl")) &&
                !label.includes("average") &&
                !label.includes("point")
            ) {
                cities = textNum(cells[1].textContent);
            }
            if (totalScore && cities) break;
        }
    }

    if (!totalScore && !cities) return [0, 0];

    let bonusScore = 2250 * (cities - 1);
    if (bonusScore < 0) bonusScore = 0;
    const troopScoreMax = 10000 * cities;

    const rows = Array.from(cityTable.querySelectorAll<HTMLTableRowElement>("tr"));
    let startIndex = -1;
    for (let i = 0; i < rows.length; i++) {
        if (rows[i].querySelector("th:last-child")) { startIndex = i; break; }
    }
    if (startIndex < 0) startIndex = 0;

    let cityScore = 0;
    for (let i = startIndex + 1; i < rows.length; i++) {
        const lastTd = rows[i].querySelector<HTMLTableCellElement>("td:last-child");
        if (lastTd) cityScore += textNum(lastTd.textContent);
    }

    return [totalScore - (bonusScore + cityScore), troopScoreMax];
}

// ── Member table parsing ──────────────────────────────────────────
function pickMembersTable(membersDoc: Document): HTMLTableElement | null {
    const tables = Array.from(membersDoc.querySelectorAll<HTMLTableElement>("table.borderlist"));
    let best: HTMLTableElement | null = null;
    let bestCount = 0;
    for (const t of tables) {
        const links = t.querySelectorAll('a[href*="s=info_player"]');
        if (links.length > bestCount) {
            bestCount = links.length;
            best = t;
        }
    }
    return best;
}

function parsePlayerIdFromHref(href: string): string | null {
    try {
        const u = new URL(href, location.origin);
        if (u.searchParams.get("s") !== "info_player") return null;
        const id = u.searchParams.get("id");
        return id ? String(id) : null;
    } catch {
        if (!String(href).match(/[?&]s=info_player\b/)) return null;
        const idm = String(href).match(/[?&]id=(\d+)/);
        return idm ? idm[1] : null;
    }
}

function parseMemberHrefs(membersHtml: string): string[] {
    const membersDoc = new DOMParser().parseFromString(membersHtml, "text/html");
    const membersTable = pickMembersTable(membersDoc);
    if (!membersTable) return [];

    const anchors = Array.from(membersTable.querySelectorAll<HTMLAnchorElement>('a[href*="s=info_player"]'));
    const hrefs: string[] = [];
    const seen = new Set<string>();
    for (const a of anchors) {
        const href = a.getAttribute("href");
        if (!href) continue;
        const pid = parsePlayerIdFromHref(href);
        if (!pid || seen.has(pid)) continue;
        seen.add(pid);
        hrefs.push(href);
    }
    return hrefs;
}

function parsePlayerProfile(html: string): PlayerProfile {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return {
        name: extractPlayerNameFromPlayerDoc(doc),
        score: calculateTroopScoreFromDoc(doc),
    };
}

// ── Local DOM: player info page ───────────────────────────────────
function injectPlayerLine(): void {
    const table = findPropertiesTable();
    if (!table) return;
    if (table.querySelector(`[${TP_ROW_ATTR}="1"]`)) return;

    const [tp, max] = calculateTroopScoreFromDoc(document);
    const pct = max > 0 ? (tp / max) * 100 : 0;

    const tr = document.createElement("tr");
    tr.setAttribute(TP_ROW_ATTR, "1");
    tr.innerHTML = `<td>${t("troopPointsLbl")}</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
    table.appendChild(tr);
}

function getAllianceMembersLink(): string | null {
    const table = findPropertiesTable();
    if (!table) return null;
    const a = table.querySelector<HTMLAnchorElement>('a[href*="info_member"]');
    return a?.getAttribute("href") ?? null;
}

function getAllianceName(): string {
    const table = findPropertiesTable();
    if (!table) return "";
    const rows = Array.from(table.querySelectorAll<HTMLTableRowElement>("tr"));
    for (const r of rows) {
        const low = (r.textContent ?? "").toLowerCase().trim();
        if (low.startsWith("jméno") || low.startsWith("name") || low.startsWith("název")) {
            const td = r.querySelector("td:last-child");
            return (td?.textContent ?? "").trim();
        }
    }
    return (document.querySelector("h1")?.textContent ?? "").trim();
}

function injectAllianceLine(): AllianceRowHandles | null {
    const table = findPropertiesTable();
    if (!table) return null;
    if (table.querySelector(`#${TP_ROW_ID}`)) return null;

    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="2"><span id="${TP_ROW_ID}" class="kes_tp_btnlike">${t("playerBtn")}</span></td>`;
    table.appendChild(tr);

    const btn = tr.querySelector<HTMLElement>(`#${TP_ROW_ID}`);
    if (!btn) throw new Error("[troopPoints] injected row missing button");
    let wired = false;
    let progressBuilt = false;

    return {
        tr,

        setOnClick(fn: () => void): void {
            if (wired) return;
            wired = true;
            btn.addEventListener("click", () => fn(), { once: true });
        },

        setProgress(done: number, total: number): void {
            if (!progressBuilt) {
                progressBuilt = true;
                tr.innerHTML = `
                    <td class="kes_tp_cell-nowrap">
                        <span data-kes-tp-label>${t("loading")}: 0/0</span>
                    </td>
                    <td class="kes_tp_cell-nowrap">
                        <span class="kes_progressOuter"><span class="kes_progressInner"></span></span>
                        <span class="kes_tp_cancel">${t("cancel")}</span>
                    </td>`;
            }
            // Initial width is 0%; updateProgress applies the real value.
            const bar = tr.querySelector<HTMLElement>(".kes_progressInner");
            if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
            const label = tr.querySelector<HTMLElement>("[data-kes-tp-label]");
            if (label) label.textContent = `${t("loading")}: ${done}/${total}`;
        },

        updateProgress(done: number, total: number): void {
            const label = tr.querySelector<HTMLElement>("[data-kes-tp-label]");
            const bar = tr.querySelector<HTMLElement>(".kes_progressInner");
            if (label) label.textContent = `${t("loading")}: ${done}/${total}`;
            if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
        },

        setCancelPending(): void {
            const el = tr.querySelector<HTMLElement>(".kes_tp_cancel");
            if (!el) return;
            el.textContent = t("canceling");
            el.classList.add("is-pending");
        },

        getCancelButton(): HTMLElement | null {
            return tr.querySelector<HTMLElement>(".kes_tp_cancel");
        },

        remove(): void {
            tr.remove();
        },
    };
}

// ── Local DOM: alliance results table ─────────────────────────────
function showAllianceData(
    allyName: string,
    allyTroopPoints: Array<[string, TroopScore]>,
): void {
    document.querySelectorAll(`.${WRAP_CLASS}`).forEach((n) => n.remove());

    allyTroopPoints.sort((a, b) => (b[1][0] || 0) - (a[1][0] || 0));

    let allTroopPoints = 0;
    let allDenom = 0;

    const wrap = document.createElement("div");
    wrap.className = WRAP_CLASS;

    const toggle = document.createElement("span");
    toggle.className = "kes_tp_btnlike";
    toggle.textContent = t("bbCode");

    const bb = document.createElement("textarea");
    bb.className = "kes_bbcode_box";

    const table = document.createElement("table");
    table.className = "borderlist kes_tp_table";

    const head = document.createElement("tr");
    head.innerHTML = `<th>${t("playerCol")}</th><th>${t("troopPointsCol")}</th>`;
    table.appendChild(head);

    let bbText = `[b]${allyName || t("allyFallback")}[/b]\n`;

    for (const [name, score] of allyTroopPoints) {
        const tp = score?.[0] || 0;
        const denom = score?.[1] || 0;
        const pct = denom > 0 ? (tp / denom) * 100 : 0;
        allTroopPoints += tp;
        allDenom += denom;
        const tr = document.createElement("tr");
        tr.innerHTML = `<td>${escapeHtml(name)}</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
        table.appendChild(tr);
        bbText += `[b]${name}[/b] ${prettyNumber(tp)} (${pct.toFixed(2)}%)\n`;
    }

    const overallPct = allDenom > 0 ? (allTroopPoints / allDenom) * 100 : 0;
    const overall = document.createElement("tr");
    overall.innerHTML = `<th>${t("overall")}</th><th>${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)</th>`;
    table.appendChild(overall);
    bbText += `\n[b]${t("overall")}[/b] ${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)\n`;
    bb.value = bbText;

    toggle.addEventListener("click", () => {
        const on = bb.style.display !== "none" && bb.style.display !== "";
        bb.style.display = on ? "none" : "block";
        if (!on) { bb.focus(); bb.select(); }
    });

    wrap.appendChild(toggle);
    wrap.appendChild(table);
    wrap.appendChild(bb);

    const anchor = findPropertiesTable()?.parentElement ?? document.body;
    anchor.appendChild(wrap);
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    document.querySelectorAll(`[${TP_ROW_ATTR}="1"]`).forEach((el) => el.remove());
    document.querySelectorAll(`#${TP_ROW_ID}`).forEach((el) => el.closest("tr")?.remove());
    document.querySelectorAll(`.${WRAP_CLASS}`).forEach((el) => el.remove());
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: TroopPointsAdapter = {
    prettyNumber,
    injectPlayerLine,
    getAllianceMembersLink,
    getAllianceName,
    injectAllianceLine,
    showAllianceData,
    parseMemberHrefs,
    parsePlayerProfile,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = adapterReg(Core);
reg.KingAge ??= {};
reg.KingAge.troopPoints = adapter;