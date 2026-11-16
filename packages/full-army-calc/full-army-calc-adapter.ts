// packages/full-army-calc/full-army-calc-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";
import type { FullArmyCalcStrings } from "./full-army-calc-i18n";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const WRAPPER_ID = "army-calculator-wrapper";
const CONTAINER_ID = "army-points-calculator";

// ── Public types ──────────────────────────────────────────────────
export interface DynamicUnitDef {
    name: string;
    file: string;
    baseDef: number;
}

export type CountsMap = Record<string, number>;

export interface AccordionStates {
    [sectionId: string]: boolean;
}

export interface SavedPanelState {
    bodyCounts: CountsMap;
    cargoCounts: CountsMap;
    attackCounts: CountsMap;
    dynCounts: CountsMap;
    wall: number;
    monument: boolean;
    accordionStates: AccordionStates;
}

export interface RecomputedState {
    bodyCounts: CountsMap;
    cargoCounts: CountsMap;
    attackCounts: CountsMap;
    dynCounts: CountsMap;
    wall: number;
    monument: boolean;
}

export type Translate = (key: keyof FullArmyCalcStrings) => string;

export interface PanelHandles {
    wrapper: HTMLDivElement;
    container: HTMLDivElement;
    isVisible(): boolean;
    show(): void;
    hide(): void;
    zeroInputs(): void;
    setWall(level: number): void;
    setMonument(on: boolean): void;
    detachDrag(): void;
}

export interface MountPanelOpts {
    unitData: Record<string, number>;
    cargoUnits: Record<string, number>;
    attackUnits: Record<string, number>;
    wallBonuses: readonly number[];
    dynamicUnits: readonly DynamicUnitDef[];

    savedState: SavedPanelState;

    t: Translate;

    onAccordionToggle(id: string, isOpen: boolean): void;
    onInput(): void;
    onReset(): void;
    onClose(): void;
    onCopy(): void;

    isOpenInitially: boolean;
}

export interface FullArmyCalcAdapter {
    readonly WRAPPER_ID: string;
    readonly CONTAINER_ID: string;
    readonly DYNAMIC_UNITS: readonly DynamicUnitDef[];
    readonly WALL_BONUSES: readonly number[];

    mountPanel(opts: MountPanelOpts): PanelHandles | null;
    recomputeAll(opts: {
        wallBonuses: readonly number[];
        dynamicUnits: readonly DynamicUnitDef[];
    }): RecomputedState | null;
    scrapeAndFillDynCounts(): boolean;
    cleanup(): void;
}

// ── Data tables (adapter-owned: display files + defence scores) ───
const UNIT_IMAGE_FILES: Readonly<Record<string, string>> = {
    "Farmářská domobrana": "unit_farmer.png",
    "Templář": "unit_spear.png",
    "Zbrojnoš": "unit_sword.png",
    "Berserkr": "unit_axe.png",
    "Lučištník": "unit_bow.png",
    "Špión": "unit_spy.png",
    "Křižák": "unit_light.png",
    "Černý rytíř": "unit_heavy.png",
    "Beranidlo": "unit_ram.png",
    "Katapult": "unit_kata.png",
    "Hrabě": "unit_snob.png",
};

const DYNAMIC_UNITS: readonly DynamicUnitDef[] = [
    { name: "Domobrana", file: "unit_farmer.png", baseDef: 40 },
    { name: "Templář", file: "unit_spear.png", baseDef: 300 },
    { name: "Zbrojnoš", file: "unit_sword.png", baseDef: 100 },
    { name: "Berserkr", file: "unit_axe.png", baseDef: 70 },
    { name: "Lučištník", file: "unit_bow.png", baseDef: 400 },
    { name: "Špión", file: "unit_spy.png", baseDef: 10 },
    { name: "Křižák", file: "unit_light.png", baseDef: 200 },
    { name: "Černý rytíř", file: "unit_heavy.png", baseDef: 1500 },
    { name: "Beranidlo", file: "unit_ram.png", baseDef: 100 },
    { name: "Katapult", file: "unit_kata.png", baseDef: 400 },
    { name: "Hrabě", file: "unit_snob.png", baseDef: 300 },
];

const WALL_BONUSES: readonly number[] = [
    100, 105, 109, 114, 118, 123, 128, 133, 138, 143,
    149, 155, 161, 168, 174, 181, 188, 196, 204, 212, 220,
];

const UNIT_KEY_MAP: Readonly<Record<string, string>> = {
    farmer: "Domobrana",
    spear: "Templář",
    sword: "Zbrojnoš",
    axe: "Berserkr",
    bow: "Lučištník",
    spy: "Špión",
    light: "Křižák",
    heavy: "Černý rytíř",
    ram: "Beranidlo",
    kata: "Katapult",
    snob: "Hrabě",
};

// ── Helpers ───────────────────────────────────────────────────────
function getBaseUrl(): string {
    return `${window.location.origin}/img/units/`;
}

// ── Accordion ─────────────────────────────────────────────────────
function createAccordion(
    title: string,
    id: string,
    contentHTML: string,
    defaultOpen: boolean,
    state: AccordionStates,
    onToggle: (id: string, isOpen: boolean) => void,
): HTMLDivElement {
    const isOpen = state[id] !== undefined ? state[id] : defaultOpen;

    const wrapper = document.createElement("div");
    wrapper.className = "acc-section";

    const header = document.createElement("div");
    header.className = "acc-header";

    const body = document.createElement("div");
    body.className = "acc-body";
    body.innerHTML = contentHTML;

    header.innerHTML = `<span class="acc-icon">${isOpen ? "▼" : "►"}</span> <span>${title}</span>`;
    body.style.display = isOpen ? "block" : "none";

    header.addEventListener("click", () => {
        const isHidden = body.style.display === "none";
        body.style.display = isHidden ? "block" : "none";
        const icon = header.querySelector(".acc-icon");
        if (icon) icon.textContent = isHidden ? "▼" : "►";
        state[id] = isHidden;
        onToggle(id, isHidden);
    });

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    return wrapper;
}

// ── Table HTML builders ───────────────────────────────────────────
function buildBodyTableHTML(
    savedCounts: CountsMap,
    unitData: Record<string, number>,
    t: Translate,
): string {
    let html = `<table><thead><tr>
        <th class="col-icon">${t("colIcon")}</th>
        <th>${t("colPointsPerUnit")}</th>
        <th>${t("colCount")}</th>
        <th>${t("colTotal")}</th>
    </tr></thead><tbody>`;
    for (const unit of Object.keys(unitData)) {
        const val = savedCounts[unit] ?? 0;
        html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td class="cell-right">${unitData[unit].toFixed(2)}</td>
            <td><input type="number" min="0" value="${val}" class="unit-count" data-points="${unitData[unit]}"></td>
            <td class="unit-total cell-right">0.00</td>
        </tr>`;
    }
    html += `</tbody><tfoot>
        <tr class="total-row">
            <td colspan="3" class="cell-right">${t("totalBody")}</td>
            <td id="grand-total" class="cell-right">0.00</td>
        </tr>
    </tfoot></table>`;
    return html;
}

function buildCargoTableHTML(
    savedCargo: CountsMap,
    cargoUnits: Record<string, number>,
    t: Translate,
): string {
    let html = `<table><thead><tr>
        <th class="col-icon">${t("colIcon")}</th>
        <th>${t("colCapacity")}</th>
        <th>${t("colCount")}</th>
        <th>${t("colTotal")}</th>
    </tr></thead><tbody>`;
    for (const unit of Object.keys(cargoUnits)) {
        const val = savedCargo[unit] ?? 0;
        html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td class="cell-center">${cargoUnits[unit]}</td>
            <td><input type="number" min="0" value="${val}" class="cargo-count" data-capacity="${cargoUnits[unit]}"></td>
            <td class="cargo-total cell-right">0</td>
        </tr>`;
    }
    html += `</tbody><tfoot>
        <tr class="total-row">
            <td colspan="2" class="cell-right">${t("totalCargo")}</td>
            <td id="grand-cargo-count">0</td>
            <td id="grand-cargo-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
    return html;
}

function buildAttackTableHTML(
    savedAttack: CountsMap,
    attackUnits: Record<string, number>,
    t: Translate,
): string {
    let html = `<table><thead><tr>
        <th class="col-icon">${t("colIcon")}</th>
        <th>${t("colCount")}</th>
        <th>${t("colTotal")}</th>
    </tr></thead><tbody>`;
    for (const unit of Object.keys(attackUnits)) {
        const val = savedAttack[unit] ?? 0;
        html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td><input type="number" min="0" value="${val}" class="attack-count" data-attack="${attackUnits[unit]}"></td>
            <td class="attack-total cell-right">0</td>
        </tr>`;
    }
    html += `</tbody><tfoot>
        <tr class="total-row">
            <td class="cell-center">${t("totalAttack")}</td>
            <td id="grand-attack-count">0</td>
            <td id="grand-attack-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
    return html;
}

function buildDynTableHTML(
    savedDyn: CountsMap,
    savedWall: number,
    savedMon: boolean,
    t: Translate,
): string {
    let html = `
    <div class="dyn-controls-row">
        <button id="dyn-copy-btn">${t("copyLabel")}</button>
        <img src="${window.location.origin}/img/buildings/wall.png" class="dyn-wall-icon" alt="">
        <select id="dyn-wall-level">`;

    for (let i = 0; i <= 20; i++) {
        html += `<option value="${i}" ${i === savedWall ? "selected" : ""}>${t("wallLevelPrefix")} ${i}</option>`;
    }

    html += `</select>
        <label class="dyn-monument-label">
            <input type="checkbox" id="dyn-monument-toggle" ${savedMon ? "checked" : ""}> ${t("monumentBonus")}
        </label>
    </div>
    <div class="dyn-bonus-display">
        ${t("totalBonus")} <span id="dyn-total-bonus-pct">100</span> %
    </div>
    <table><thead><tr>
        <th class="col-icon">${t("colIcon")}</th>
        <th>${t("colCount")}</th>
        <th>${t("colTotal")}</th>
    </tr></thead><tbody>`;

    DYNAMIC_UNITS.forEach((u, idx) => {
        const val = savedDyn[u.name] ?? 0;
        html += `<tr data-idx="${idx}" data-unit-name="${u.name}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${u.file}" alt=""></td>
            <td><input type="number" min="0" value="${val}" class="dyn-unit-count"></td>
            <td class="dyn-unit-total cell-right">0</td>
        </tr>`;
    });

    html += `</tbody><tfoot>
        <tr class="total-row">
            <td class="cell-center">${t("totalDefense")}</td>
            <td id="dyn-grand-count">0</td>
            <td id="dyn-grand-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
    return html;
}

// ── Recompute ─────────────────────────────────────────────────────
function recomputeAll({
    wallBonuses,
    dynamicUnits,
}: {
    wallBonuses: readonly number[];
    dynamicUnits: readonly DynamicUnitDef[];
}): RecomputedState | null {
    const container = document.getElementById(CONTAINER_ID);
    if (!container) return null;

    // ── Body ─────────────────────────────────────────────────
    let tBody = 0;
    const bodyCounts: CountsMap = {};
    container.querySelectorAll<HTMLInputElement>(".unit-count").forEach((inp) => {
        const val = parseInt(inp.value, 10) || 0;
        const pts = parseFloat(inp.dataset.points ?? "0") || 0;
        const tr = inp.closest<HTMLTableRowElement>("tr");
        const unitName = tr?.dataset.unitName ?? "";
        bodyCounts[unitName] = val;
        const totalCell = tr?.querySelector<HTMLElement>(".unit-total");
        if (totalCell) totalCell.textContent = (pts * val).toFixed(2);
        tBody += pts * val;
    });
    const grandTotal = document.getElementById("grand-total");
    if (grandTotal) grandTotal.textContent = tBody.toFixed(2);

    // ── Cargo ────────────────────────────────────────────────
    let tCargoC = 0;
    let tCargo = 0;
    const cargoCounts: CountsMap = {};
    container.querySelectorAll<HTMLInputElement>(".cargo-count").forEach((inp) => {
        const val = parseInt(inp.value, 10) || 0;
        const cap = parseInt(inp.dataset.capacity ?? "0", 10) || 0;
        const tr = inp.closest<HTMLTableRowElement>("tr");
        const unitName = tr?.dataset.unitName ?? "";
        cargoCounts[unitName] = val;
        const cell = tr?.querySelector<HTMLElement>(".cargo-total");
        if (cell) cell.textContent = String(cap * val);
        tCargoC += val;
        tCargo += cap * val;
    });
    const grandCargoCount = document.getElementById("grand-cargo-count");
    const grandCargoTotal = document.getElementById("grand-cargo-total");
    if (grandCargoCount) grandCargoCount.textContent = String(tCargoC);
    if (grandCargoTotal) grandCargoTotal.textContent = String(tCargo);

    // ── Attack ───────────────────────────────────────────────
    let tAtkC = 0;
    let tAtk = 0;
    const attackCounts: CountsMap = {};
    container.querySelectorAll<HTMLInputElement>(".attack-count").forEach((inp) => {
        const val = parseInt(inp.value, 10) || 0;
        const atk = parseInt(inp.dataset.attack ?? "0", 10) || 0;
        const tr = inp.closest<HTMLTableRowElement>("tr");
        const unitName = tr?.dataset.unitName ?? "";
        attackCounts[unitName] = val;
        const cell = tr?.querySelector<HTMLElement>(".attack-total");
        if (cell) cell.textContent = (atk * val).toLocaleString("cs-CZ");
        tAtkC += val;
        tAtk += atk * val;
    });
    const grandAtkCount = document.getElementById("grand-attack-count");
    const grandAtkTotal = document.getElementById("grand-attack-total");
    if (grandAtkCount) grandAtkCount.textContent = tAtkC.toLocaleString("cs-CZ");
    if (grandAtkTotal) grandAtkTotal.textContent = tAtk.toLocaleString("cs-CZ");

    // ── Dynamic defense ──────────────────────────────────────
    const wallSelect = document.getElementById("dyn-wall-level") as HTMLSelectElement | null;
    const monToggle = document.getElementById("dyn-monument-toggle") as HTMLInputElement | null;
    const bonusEl = document.getElementById("dyn-total-bonus-pct");

    let wall = 0;
    let monument = false;
    const dynCounts: CountsMap = {};

    if (wallSelect && monToggle && bonusEl) {
        const lvl = parseInt(wallSelect.value, 10) || 0;
        const bonus = (wallBonuses[lvl] ?? 100) + (monToggle.checked ? 110 : 0);
        bonusEl.textContent = String(bonus);

        wall = lvl;
        monument = monToggle.checked;

        let tDynC = 0;
        let tDyn = 0;
        container.querySelectorAll<HTMLInputElement>(".dyn-unit-count").forEach((inp) => {
            const val = parseInt(inp.value, 10) || 0;
            const tr = inp.closest<HTMLTableRowElement>("tr");
            const idx = parseInt(tr?.dataset.idx ?? "-1", 10);
            const name = tr?.dataset.unitName ?? "";
            dynCounts[name] = val;
            const baseDef = idx >= 0 ? (dynamicUnits[idx]?.baseDef ?? 0) : 0;
            const score = Math.round(val * baseDef * (bonus / 100));
            const cell = tr?.querySelector<HTMLElement>(".dyn-unit-total");
            if (cell) cell.textContent = score.toLocaleString("cs-CZ");
            tDynC += val;
            tDyn += score;
        });
        const dynGrandCount = document.getElementById("dyn-grand-count");
        const dynGrandTotal = document.getElementById("dyn-grand-total");
        if (dynGrandCount) dynGrandCount.textContent = tDynC.toLocaleString("cs-CZ");
        if (dynGrandTotal) dynGrandTotal.textContent = tDyn.toLocaleString("cs-CZ");
    }

    return {
        bodyCounts,
        cargoCounts,
        attackCounts,
        dynCounts,
        wall,
        monument,
    };
}

// ── COPY scraper ──────────────────────────────────────────────────
// NOTE: game-DOM-coupled — matches table.noborder rows with unit links.
// If the game changes layout, this breaks; not a bug to fix here.
function scrapeAndFillDynCounts(): boolean {
    const unitLinks = document.querySelectorAll<HTMLAnchorElement>(
        'table.noborder a[href*="unit="]',
    );
    if (unitLinks.length === 0) return false;

    document.querySelectorAll<HTMLInputElement>(".dyn-unit-count").forEach((i) => {
        i.value = "0";
    });

    unitLinks.forEach((link) => {
        const m = (link.href ?? "").match(/unit=([^&]+)/);
        if (!m) return;
        const mapped = UNIT_KEY_MAP[m[1]];
        if (!mapped) return;

        const val = parseInt((link.parentElement?.textContent ?? "").replace(/\./g, "").trim(), 10) || 0;
        const inp = document.querySelector<HTMLInputElement>(
            `.acc-body tr[data-unit-name="${mapped}"] input.dyn-unit-count`,
        );
        if (inp) inp.value = String(val);
    });

    return true;
}

// ── Panel mount ───────────────────────────────────────────────────
let _activeHandles: PanelHandles | null = null;

function mountPanel(opts: MountPanelOpts): PanelHandles | null {
    document.getElementById(WRAPPER_ID)?.remove();

    const t = opts.t;
    const wrapper = document.createElement("div");
    wrapper.id = WRAPPER_ID;

    const container = document.createElement("div");
    container.id = CONTAINER_ID;
    container.style.display = opts.isOpenInitially ? "flex" : "none";

    // ── Header ───────────────────────────────────────────────
    const headerBar = document.createElement("div");
    headerBar.className = "ka-header-bar";
    headerBar.innerHTML = `
        <button id="calc-reset-btn" class="ka-btn ka-btn-reset" title="${t("resetTitle")}">C</button>
        <span class="ka-title">${t("title")}</span>
        <button id="calc-close-btn" class="ka-btn ka-btn-close" title="${t("closeTitle")}">${t("closeLabel")}</button>
    `;
    container.appendChild(headerBar);

    // ── Drag ─────────────────────────────────────────────────
    let isDragging = false;
    let currentX = 0;
    let currentY = 0;
    let initialX = 0;
    let initialY = 0;
    let xOffset = 0;
    let yOffset = 0;

    const onDown = (e: MouseEvent): void => {
        if ((e.target as HTMLElement).tagName === "BUTTON") return;
        initialX = e.clientX - xOffset;
        initialY = e.clientY - yOffset;
        isDragging = true;
    };
    const onUp = (): void => { isDragging = false; };
    const onMove = (e: MouseEvent): void => {
        if (!isDragging) return;
        e.preventDefault();
        currentX = e.clientX - initialX;
        currentY = e.clientY - initialY;
        xOffset = currentX;
        yOffset = currentY;
        wrapper.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
    };
    headerBar.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mousemove", onMove);

    // ── Close / Reset ────────────────────────────────────────
    headerBar.querySelector("#calc-close-btn")?.addEventListener("click", () => {
        container.style.display = "none";
        opts.onClose();
    });
    headerBar.querySelector("#calc-reset-btn")?.addEventListener("click", () => {
        container.querySelectorAll<HTMLInputElement>('input[type="number"]').forEach((i) => {
            i.value = "0";
        });
        opts.onReset();
    });

    // ── Accordions ───────────────────────────────────────────
    const accState = opts.savedState.accordionStates || {};

    container.appendChild(createAccordion(
        t("sectionBody"), "body",
        buildBodyTableHTML(opts.savedState.bodyCounts, opts.unitData, t),
        false, accState, opts.onAccordionToggle,
    ));

    container.appendChild(createAccordion(
        t("sectionCargo"), "nosnost",
        buildCargoTableHTML(opts.savedState.cargoCounts, opts.cargoUnits, t),
        false, accState, opts.onAccordionToggle,
    ));

    container.appendChild(createAccordion(
        t("sectionAttack"), "utok",
        buildAttackTableHTML(opts.savedState.attackCounts, opts.attackUnits, t),
        false, accState, opts.onAccordionToggle,
    ));

    container.appendChild(createAccordion(
        t("sectionDefense"), "obrana",
        buildDynTableHTML(opts.savedState.dynCounts, opts.savedState.wall, opts.savedState.monument, t),
        false, accState, opts.onAccordionToggle,
    ));

    // ── Legend ───────────────────────────────────────────────
    const legendDiv = document.createElement("div");
    legendDiv.className = "custom-legend-box";
    legendDiv.innerHTML = `
        <div class="legend-item"><span>🟣</span> <span>${t("legendVip")}</span></div>
        <div class="legend-item"><span>🟠</span> <span>${t("legendIncoming")}</span></div>
        <div class="legend-item"><span>🔴</span> <span>${t("legendEnemy")}</span></div>
        <div class="legend-item"><span>🟢</span> <span>${t("legendAlly")}</span></div>
        <div class="legend-item"><span>⚪</span> <span>${t("legendNeutral")}</span></div>
        <div class="legend-item"><span>🔵</span> <span>${t("legendOther")}</span></div>`;
    container.appendChild(legendDiv);

    wrapper.appendChild(container);
    document.body.appendChild(wrapper);

    // ── COPY button ──────────────────────────────────────────
    document.getElementById("dyn-copy-btn")?.addEventListener("click", () => opts.onCopy());

    // ── Wall + monument listeners ────────────────────────────
    const wallSel = document.getElementById("dyn-wall-level");
    const monChk = document.getElementById("dyn-monument-toggle");
    if (wallSel) wallSel.addEventListener("change", opts.onInput);
    if (monChk) monChk.addEventListener("change", opts.onInput);

    // ── Generic input listeners ──────────────────────────────
    container.querySelectorAll<HTMLInputElement>('input[type="number"]').forEach((input) => {
        input.addEventListener("input", opts.onInput);
    });

    const handles: PanelHandles = {
        wrapper,
        container,

        isVisible(): boolean { return container.style.display !== "none"; },
        show(): void { container.style.display = "flex"; },
        hide(): void { container.style.display = "none"; },

        zeroInputs(): void {
            container.querySelectorAll<HTMLInputElement>('input[type="number"]').forEach((i) => {
                i.value = "0";
            });
        },

        setWall(level: number): void {
            const sel = document.getElementById("dyn-wall-level") as HTMLSelectElement | null;
            if (sel) sel.value = String(level);
        },

        setMonument(on: boolean): void {
            const chk = document.getElementById("dyn-monument-toggle") as HTMLInputElement | null;
            if (chk) chk.checked = !!on;
        },

        detachDrag(): void {
            headerBar.removeEventListener("mousedown", onDown);
            document.removeEventListener("mouseup", onUp);
            document.removeEventListener("mousemove", onMove);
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
    document.getElementById(WRAPPER_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: FullArmyCalcAdapter = {
    WRAPPER_ID,
    CONTAINER_ID,
    DYNAMIC_UNITS,
    WALL_BONUSES,
    mountPanel,
    recomputeAll,
    scrapeAndFillDynCounts,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.fullArmyCalc = adapter;