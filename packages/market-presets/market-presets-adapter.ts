// packages/market-presets/market-presets-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const LANG: "cs" | "en" =
    (document.documentElement.lang || "").startsWith("en") ? "en" : "cs";

const STORAGE_LAST_TARGET = "marketPresets.lastTarget";
const STORAGE_LAST_FAVOURITE = "marketPresets.lastFavourite";
const STORAGE_FAVOURITES = "marketPresets.favourites";

// ── Public types ──────────────────────────────────────────────────
export interface Preset {
    id: string;
    label: string;
    isAll: boolean;
    enabled: boolean;
    stone: number;
    wood: number;
    ore: number;
}

export interface MarketXY {
    x: HTMLInputElement | null;
    y: HTMLInputElement | null;
}

export interface FavouriteTarget {
    coords: string;
    label: string;
}

export interface FavouritesCache {
    ts: number;
    data: FavouriteTarget[];
}

export interface MarketPresetsAdapter {
    readonly LANG: "cs" | "en";

    findSendInputs(): HTMLInputElement[];
    applyResources(stone: number, wood: number, ore: number): void;
    getAvailableResources(): [number, number, number];
    getDonkeyCapacity(): number;
    showAllResources(stone: number, wood: number, ore: number): [number, number, number];

    mountButtonBar(presets: Preset[], onApply: (id: string) => void): () => void;
    highlightActivePreset(presetId: string): void;

    findSettlementSelect(): HTMLSelectElement | null;
    getMarketXY(): MarketXY;
    wireSettlementDropdown(): () => void;
    addSearchFilterToSettlementSelect(): () => void;
    aliasAndSortDropdown(): () => void;
    wireTargetSaveAndPrefill(): () => void;
    buildFavouritesDropdown(): () => void;
}

// ── Resource inputs ───────────────────────────────────────────────
function findSendInputs(): HTMLInputElement[] {
    const byPartial = Array.from(
        document.querySelectorAll<HTMLInputElement>('input[name*="send_res"]'),
    ).filter((el) => el && el.type !== "hidden");
    if (byPartial.length >= 3) return byPartial.slice(0, 3);

    const a = document.querySelector<HTMLInputElement>('input[name="send_res[0]"]');
    const b = document.querySelector<HTMLInputElement>('input[name="send_res[1]"]');
    const c = document.querySelector<HTMLInputElement>('input[name="send_res[2]"]');
    if (a && b && c) return [a, b, c];

    const r1 = document.querySelector<HTMLInputElement>('input[name="send_res1"]');
    const r2 = document.querySelector<HTMLInputElement>('input[name="send_res2"]');
    const r3 = document.querySelector<HTMLInputElement>('input[name="send_res3"]');
    if (r1 && r2 && r3) return [r1, r2, r3];

    return [];
}

function applyResources(stone: number, wood: number, ore: number): void {
    const inputs = findSendInputs();
    if (inputs.length !== 3) return;
    const [stoneInput, woodInput, oreInput] = inputs;
    if (!stoneInput || !woodInput || !oreInput) return;
    stoneInput.value = String(stone);
    woodInput.value = String(wood);
    oreInput.value = String(ore);
    for (const el of inputs) {
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
    }
}

// ── Available resources / capacity ────────────────────────────────
function getAvailableResources(): [number, number, number] {
    const inputs = findSendInputs();
    if (inputs.length !== 3) return [0, 0, 0];
    const firstInput = inputs[0];
    if (!firstInput) return [0, 0, 0];
    const row = firstInput.closest("tr") ?? firstInput.closest("table") ?? document;
    const t = (row.textContent ?? "").replace(/\s+/g, " ");
    const matches = Array.from(t.matchAll(/\(([\d.]+)\)/g)).map(
        (m) => Number(String(m[1]).replace(/\./g, "")) || 0,
    );
    const [a = 0, b = 0, c = 0] = matches;
    if (matches.length >= 3) return [a, b, c];
    return [0, 0, 0];
}

function getDonkeyCapacity(): number {
    const txt = document.body?.textContent ?? "";
    const m = txt.match(/Maximum transport amount:\s*([\d.]+)/i);
    if (!m) return 0;
    return Number(String(m[1]).replace(/\./g, "")) || 0;
}

function showAllResources(stone: number, wood: number, ore: number): [number, number, number] {
    const cap = getDonkeyCapacity();
    const avail = getAvailableResources();

    let s = Math.max(0, Math.min(stone, avail[0] || stone));
    let w = Math.max(0, Math.min(wood, avail[1] || wood));
    let o = Math.max(0, Math.min(ore, avail[2] || ore));

    const total = s + w + o;
    if (cap > 0 && total > cap) {
        const k = cap / total;
        s = Math.floor(s * k);
        w = Math.floor(w * k);
        o = Math.floor(o * k);
    }
    return [s, w, o];
}

// ── Button bar ────────────────────────────────────────────────────
function mountButtonBar(
    presets: Preset[],
    onApply: (id: string) => void,
): () => void {
    const inputs = findSendInputs();
    if (inputs.length !== 3) return () => { /* noop */ };

    const firstInput = inputs[0];
    if (!firstInput) return () => { /* noop */ };

    const table = firstInput.closest<HTMLTableElement>("table.borderlist") ?? firstInput.closest("table");
    if (!table) return () => { /* noop */ };

    const existing = document.getElementById("kes-market-presets");
    if (existing) existing.closest("tr")?.remove();

    const tr = document.createElement("tr");
    tr.className = "kes_mark_row";
    const td = document.createElement("td");
    td.colSpan = 10;
    const wrap = document.createElement("div");
    wrap.className = "kes_mark_wrap";
    wrap.id = "kes-market-presets";

    for (const p of presets) {
        const btn = document.createElement("span");
        btn.className = "kes_mark_btn";
        btn.textContent = p.label;
        btn.dataset.presetId = p.id;
        btn.addEventListener("click", () => onApply(p.id));
        wrap.appendChild(btn);
    }

    td.appendChild(wrap);
    tr.appendChild(td);
    const tbody = table.querySelector("tbody") ?? table;
    tbody.appendChild(tr);

    return function unmount(): void {
        tr.remove();
    };
}

function highlightActivePreset(presetId: string): void {
    const wrap = document.getElementById("kes-market-presets");
    if (!wrap) return;
    for (const b of Array.from(wrap.querySelectorAll<HTMLElement>(".kes_mark_btn"))) {
        b.classList.toggle("kes_active", b.dataset.presetId === presetId);
    }
}

// ── Settlement dropdown ───────────────────────────────────────────
function findSettlementSelect(): HTMLSelectElement | null {
    const selects = document.querySelectorAll<HTMLSelectElement>("select");
    for (const sel of Array.from(selects)) {
        const first = sel.querySelector("option");
        if (!first) continue;
        const text = (first.textContent ?? "").toLowerCase();
        if (/select settlement|vybrat osadu|vyberte osadu|zvolte osadu|zvolit osadu/i.test(text)) return sel;
    }
    for (const sel of Array.from(selects)) {
        const first = sel.querySelector("option");
        if (first && /osad|settlement/i.test(first.textContent ?? "")) return sel;
    }
    return null;
}

function getMarketXY(): MarketXY {
    let x = document.querySelector<HTMLInputElement>('input#send_x, input[name="send_x"]');
    let y = document.querySelector<HTMLInputElement>('input#send_y, input[name="send_y"]');
    if (x && y) return { x, y };

    for (const form of Array.from(document.querySelectorAll<HTMLFormElement>("form"))) {
        let ix: HTMLInputElement | null = null;
        let iy: HTMLInputElement | null = null;
        for (const inp of Array.from(form.querySelectorAll<HTMLInputElement>("input"))) {
            const name = (inp.getAttribute("name") ?? "").toLowerCase();
            const id = (inp.getAttribute("id") ?? "").toLowerCase();
            if (!ix && (name === "x" || name.endsWith("_x") || id === "x" || id.endsWith("_x"))) ix = inp;
            if (!iy && (name === "y" || name.endsWith("_y") || id === "y" || id.endsWith("_y"))) iy = inp;
            if (ix && iy) break;
        }
        if (ix && iy) return { x: ix, y: iy };
    }

    const candidates = Array.from(
        document.querySelectorAll<HTMLInputElement>("input[type='text'], input:not([type])"),
    ).filter((inp) => {
        const a = ((inp.name || "") + (inp.id || "")).toLowerCase();
        return a.includes("x") || a.includes("y");
    });

    if (candidates.length >= 2) {
        const cx = candidates.find((el) => {
            const a = ((el.name || "") + (el.id || "")).toLowerCase();
            return a.includes("x") && !a.includes("y");
        });
        const cy = candidates.find((el) => {
            const a = ((el.name || "") + (el.id || "")).toLowerCase();
            return a.includes("y") && !a.includes("x");
        });
        if (cx && cy) return { x: cx, y: cy };
    }
    return { x: null, y: null };
}

function wireSettlementDropdown(): () => void {
    const sel = findSettlementSelect();
    if (!sel || sel.dataset.seedSettlementWired) return () => { /* noop */ };
    sel.dataset.seedSettlementWired = "1";

    const handler = (): void => {
        const opt = sel.options[sel.selectedIndex];
        if (!opt) return;
        const m = (opt.textContent ?? "").match(/\((\d+)\|(\d+)\)/);
        if (!m) return;
        const [, mx = "", my = ""] = m;
        const { x, y } = getMarketXY();
        if (x) {
            x.value = mx;
            x.dispatchEvent(new Event("input", { bubbles: true }));
            x.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (y) {
            y.value = my;
            y.dispatchEvent(new Event("input", { bubbles: true }));
            y.dispatchEvent(new Event("change", { bubbles: true }));
        }
    };
    sel.addEventListener("change", handler);

    return function unmount(): void {
        sel.removeEventListener("change", handler);
    };
}

// ── Search filter above settlement select ─────────────────────────
function addSearchFilterToSettlementSelect(): () => void {
    const sel = findSettlementSelect();
    if (!sel || sel.dataset.seedSearchWired) return () => { /* noop */ };
    sel.dataset.seedSearchWired = "1";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = LANG === "cs" ? "Filtrovat osady…" : "Filter settlements…";
    input.style.marginBottom = "4px";
    input.style.width = "200px";
    sel.parentNode?.insertBefore(input, sel);

    const allOptions = Array.from(sel.options);

    const handler = (): void => {
        const rawTerm = input.value.trim();
        if (!rawTerm) {
            allOptions.forEach((opt) => (opt.hidden = false));
            return;
        }
        const tokens = rawTerm.toLowerCase().split(/\s+/).filter(Boolean);
        let firstMatch: HTMLOptionElement | null = null;
        allOptions.forEach((opt) => {
            if (opt.value === "" || opt.value === "0" || opt.index === 0) {
                opt.hidden = false;
                return;
            }
            const text = (opt.textContent ?? "").toLowerCase();
            const match = tokens.every((token) => text.includes(token));
            opt.hidden = !match;
            if (match && !firstMatch) firstMatch = opt;
        });
        if (firstMatch) {
            sel.value = (firstMatch as HTMLOptionElement).value;
            sel.dispatchEvent(new Event("change", { bubbles: true }));
        }
    };
    input.addEventListener("input", handler);

    return function unmount(): void {
        input.removeEventListener("input", handler);
        input.remove();
        delete sel.dataset.seedSearchWired;
    };
}

// ── Alias settlements + custom sort ───────────────────────────────
let dropdownSorted = false;

function aliasAndSortDropdown(): () => void {
    if (dropdownSorted) return () => { /* noop */ };
    const api = window.__SEED_LocalAliases;
    if (!api || !api.resolveByCoords) return () => { /* noop */ };
    const sel = findSettlementSelect();
    if (!sel || sel.dataset.seedAliased) return () => { /* noop */ };
    sel.dataset.seedAliased = "1";
    dropdownSorted = true;

    for (const opt of Array.from(sel.options)) {
        const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
        if (!cm) continue;
        const coordKey = cm[1] + "|" + cm[2];
        const alias = api.resolveByCoords(coordKey);
        if (alias) {
            const kMatch = (opt.textContent ?? "").match(/(K\d+)\s*$/);
            const kSuffix = kMatch ? " " + kMatch[1] : "";
            opt.textContent = alias + " (" + coordKey + ")" + kSuffix;
        }
    }

    try {
        const rawOrder = localStorage.getItem("SEED:settlementOrder");
        const rawCoordVid = localStorage.getItem("SEED:coordToVid");
        if (!rawOrder || !rawCoordVid) return () => { delete sel.dataset.seedAliased; dropdownSorted = false; };
        let order = JSON.parse(rawOrder);
        if (typeof order === "string") order = JSON.parse(order);
        const coordVidMap = JSON.parse(rawCoordVid) as Record<string, string>;
        if (!Array.isArray(order) || order.length === 0) return () => { delete sel.dataset.seedAliased; dropdownSorted = false; };

        const vidToPos = new Map<string, number>();
        order.forEach((vid: string | number, i: number) => vidToPos.set(String(vid), i));
        const coordToPos = new Map<string, number>();
        for (const [coord, vid] of Object.entries(coordVidMap)) {
            const pos = vidToPos.get(String(vid));
            if (pos !== undefined) coordToPos.set(coord, pos);
        }

        const opts: HTMLOptionElement[] = [];
        for (let i = 1; i < sel.options.length; i++) {
            const opt = sel.options[i];
            if (opt) opts.push(opt);
        }
        opts.sort((a, b) => {
            const ca = a.value || "";
            const cb = b.value || "";
            const pa = coordToPos.get(ca) ?? 99999;
            const pb = coordToPos.get(cb) ?? 99999;
            if (pa !== pb) return pa - pb;
            return (a.textContent ?? "").localeCompare(b.textContent ?? "");
        });
        for (const opt of opts) sel.appendChild(opt);
    } catch { /* ignore */ }

    return () => { delete sel.dataset.seedAliased; dropdownSorted = false; };
}

// ── Save & prefill last target coordinates ────────────────────────
function wireTargetSaveAndPrefill(): () => void {
    const Storage = Core.Storage!;
    const { x, y } = getMarketXY();
    if (!x || !y) return () => { /* noop */ };

    const lastTarget = Storage.get<string>(STORAGE_LAST_TARGET, "");
    if (lastTarget && String(x.value || "") === "" && String(y.value || "") === "") {
        const [px, py] = lastTarget.split("|");
        if (px !== undefined && py !== undefined) {
            x.value = px;
            y.value = py;
        }
    }

    if (x.dataset.seedMarketTargetWired) return () => { /* noop */ };
    x.dataset.seedMarketTargetWired = "1";
    y.dataset.seedMarketTargetWired = "1";

    const saveNow = (): void => {
        const xx = String(x.value || "").trim();
        const yy = String(y.value || "").trim();
        if (!/^\d+$/.test(xx) || !/^\d+$/.test(yy)) return;
        if (parseInt(xx, 10) <= 0 || parseInt(yy, 10) <= 0) return;
        Storage.set(STORAGE_LAST_TARGET, `${xx}|${yy}`);
    };

    const clickHandler = (): void => {
        saveNow();
        setTimeout(saveNow, 50);
        setTimeout(saveNow, 150);
    };

    const attached: Array<() => void> = [];

    document.querySelectorAll<HTMLElement>('input[type="submit"], button[type="submit"]').forEach((btn) => {
        btn.addEventListener("click", clickHandler, true);
        attached.push(() => btn.removeEventListener("click", clickHandler, true));
    });
    document.querySelectorAll<HTMLElement>("input,button").forEach((el) => {
        const label = String((el as HTMLInputElement).value || el.textContent || "").trim().toLowerCase();
        if (label === "ok") {
            el.addEventListener("click", clickHandler, true);
            attached.push(() => el.removeEventListener("click", clickHandler, true));
        }
    });
    document.querySelectorAll<HTMLFormElement>("form").forEach((f) => {
        f.addEventListener("submit", clickHandler, true);
        attached.push(() => f.removeEventListener("submit", clickHandler, true));
    });

    return function unmount(): void {
        for (const fn of attached) {
            try { fn(); } catch { /* ignore */ }
        }
    };
}

// ── Favourites dropdown from popup.php ────────────────────────────
let favouritesFetched = false;
let favouritesCache: FavouriteTarget[] | null = null;
let _favInFlight: Promise<FavouriteTarget[]> | null = null;

async function fetchFavourites(): Promise<FavouriteTarget[]> {
    if (favouritesFetched) return favouritesCache ?? [];
    if (_favInFlight) return _favInFlight;

    const Storage = Core.Storage!;
    _favInFlight = (async (): Promise<FavouriteTarget[]> => {
        try {
            const url = "popup.php?s=targets&m=favorites&build=market";
            const resp = await Core.SEED!.fetchWithTimeout(url, { credentials: "include" }, 10000);
            if (!resp.ok) throw new Error("HTTP " + resp.status);
            const html = await resp.text();
            const doc = new DOMParser().parseFromString(html, "text/html");

            let targetTable: HTMLTableElement | null = null;
            for (const t of Array.from(doc.querySelectorAll<HTMLTableElement>("table.borderlist"))) {
                if (t.querySelector('[onclick*="propagateTarget"]')) { targetTable = t; break; }
            }
            if (!targetTable) {
                const allSpans = doc.querySelectorAll<HTMLElement>('span[onclick*="propagateTarget"]');
                const firstSpan = allSpans[0];
                if (firstSpan) targetTable = firstSpan.closest<HTMLTableElement>("table");
            }

            const list: FavouriteTarget[] = [];
            if (targetTable) {
                for (const row of Array.from(targetTable.querySelectorAll<HTMLTableRowElement>("tr"))) {
                    const span = row.querySelector<HTMLElement>('span[onclick*="propagateTarget"]');
                    if (!span) continue;
                    const onclick = span.getAttribute("onclick") ?? "";
                    const m = onclick.match(/propagateTarget\('(\d+)',\s*'(\d+)'\)/);
                    if (!m) continue;
                    const coords = m[1] + "|" + m[2];
                    const labelTd = row.querySelector("td:last-child");
                    const label = (labelTd?.textContent ?? "").trim() || coords;
                    list.push({ coords, label });
                }
            }

            favouritesCache = list;
            favouritesFetched = true;
            try {
                const payload: FavouritesCache = { ts: Date.now(), data: list };
                Storage.set(STORAGE_FAVOURITES, payload);
            } catch { /* ignore */ }
            return list;
        } catch (e) {
            Core.SEED?.warn("[MarketPresets] fetchFavourites failed:", e);
            try {
                const cached = Storage.get<FavouritesCache | null>(STORAGE_FAVOURITES, null);
                if (cached?.data?.length) {
                    favouritesCache = cached.data;
                    favouritesFetched = true;
                    return cached.data;
                }
            } catch { /* ignore */ }
            return [];
        } finally {
            _favInFlight = null;
        }
    })();
    return _favInFlight;
}

function buildFavouritesDropdown(): () => void {
    if (document.getElementById("kes-fav-target-select")) return () => { /* noop */ };

    let targetTable: HTMLTableElement | null = null;
    const targetKeywords = ["cíl", "target", "ziel", "destination"];
    for (const th of Array.from(document.querySelectorAll<HTMLTableCellElement>("th"))) {
        const text = (th.textContent ?? "").trim().toLowerCase();
        if (targetKeywords.includes(text)) {
            targetTable = th.closest<HTMLTableElement>("table.borderlist");
            break;
        }
    }
    if (!targetTable) {
        Core.SEED?.warn("[MarketPresets] Could not find the target table");
        return () => { /* noop */ };
    }

    const Storage = Core.Storage!;

    const select = document.createElement("select");
    select.id = "kes-fav-target-select";
    select.style.minWidth = "140px";
    select.style.marginLeft = "6px";

    const optDefault = document.createElement("option");
    optDefault.value = "";
    optDefault.textContent = LANG === "cs" ? "Oblíbené cíle…" : "Favourite targets…";
    select.appendChild(optDefault);

    void fetchFavourites().then((list) => {
        while (select.options.length > 1) select.remove(1);
        for (const fav of list) {
            const opt = document.createElement("option");
            opt.value = fav.coords;
            opt.textContent = fav.label + " (" + fav.coords + ")";
            select.appendChild(opt);
        }
        const lastFav = Storage.get<string>(STORAGE_LAST_FAVOURITE, "");
        if (lastFav && select.querySelector(`option[value="${lastFav}"]`)) {
            select.value = lastFav;
        }
    });

    const changeHandler = (): void => {
        if (!select.value) return;
        const [x = "", y = ""] = select.value.split("|");
        const { x: xInput, y: yInput } = getMarketXY();
        if (xInput) {
            xInput.value = x;
            xInput.dispatchEvent(new Event("input", { bubbles: true }));
            xInput.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (yInput) {
            yInput.value = y;
            yInput.dispatchEvent(new Event("input", { bubbles: true }));
            yInput.dispatchEvent(new Event("change", { bubbles: true }));
        }
        try { Storage.set(STORAGE_LAST_FAVOURITE, select.value); } catch { /* ignore */ }
    };
    select.addEventListener("change", changeHandler);

    const tbody = targetTable.querySelector("tbody") ?? targetTable;
    const headerRow = Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr")).find(
        (r) => r.querySelector("th"),
    );

    const newRow = document.createElement("tr");
    const newCell = document.createElement("td");
    newCell.colSpan = 3;
    newCell.style.textAlign = "center";
    newCell.style.padding = "4px";

    const labelSpan = document.createElement("span");
    labelSpan.textContent = LANG === "cs" ? "Oblíbené:" : "Favourites:";
    labelSpan.style.marginRight = "4px";
    labelSpan.style.fontWeight = "bold";

    newCell.appendChild(labelSpan);
    newCell.appendChild(select);
    newRow.appendChild(newCell);

    if (headerRow) headerRow.insertAdjacentElement("afterend", newRow);
    else tbody.insertBefore(newRow, tbody.firstChild);

    return function unmount(): void {
        select.removeEventListener("change", changeHandler);
        select.remove();
        newRow.remove();
    };
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: MarketPresetsAdapter = {
    LANG,
    findSendInputs,
    applyResources,
    getAvailableResources,
    getDonkeyCapacity,
    mountButtonBar,
    highlightActivePreset,
    findSettlementSelect,
    getMarketXY,
    wireSettlementDropdown,
    addSearchFilterToSettlementSelect,
    aliasAndSortDropdown,
    wireTargetSaveAndPrefill,
    buildFavouritesDropdown,
    showAllResources,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.market = adapter;