// packages/local-aliases/local-aliases-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

window.__SEED_CORE__ ??= {};

// ── Constants ─────────────────────────────────────────────────────
const PANEL_ID = "seed-alias-panel";
const SORT_DONE_ATTR = "data-seed-sort-done";

// ── Public types ──────────────────────────────────────────────────
export interface CoordEntry {
    coord: string;   // "xxx|yyy"
    vid: string;
}

export interface VillageEntry {
    vid: string;
    name: string;
}

export type AliasMap = Record<string, string>;
export type CoordVidMap = Record<string, string>;

export interface MountPanelOpts {
    onClose(): void;
    onSave(vid: string, name: string | null): void;
    loadAliases(): AliasMap;
    loadVillageList(): VillageEntry[];
    loadPosition(): { left: string; top: string } | null;
    savePosition(left: string, top: string): void;
}

export interface PanelHandles {
    panel: HTMLDivElement;
    detachDrag(): void;
}

export interface DragHandlers {
    onReorder(vids: string[]): void;
}

export interface LocalAliasesPublicApi {
    resolve(vid: string): string | null;
    resolveOrReal(vid: string, realName: string): string;
    getAll(): AliasMap;
    setAlias(vid: string | number, name: string | null): void;
    removeAlias(vid: string | number): void;
    resolveByCoords(coordStr: string): string | null;
    resolveByCoordsFull(coordStr: string, fallbackName: string): string;
    _invalidateCache(): void;
    _togglePanel(): void;
}

export interface LocalAliasesAdapter {
    readonly PANEL_ID: string;
    readonly SORT_DONE_ATTR: string;

    // Scraping
    getCurrentVid(): string;
    vidFromHref(href: string | null | undefined): string | null;
    scrapeCurrentVillageCoords(): CoordEntry | null;
    scrapeVisibleCoords(): CoordEntry[];
    scrapeCoordsFromHtml(html: string): CoordEntry[];
    scrapeCoordsFromOverview(): CoordEntry[];
    scrapeVillageList(): VillageEntry[];
    findSettlementTable(): HTMLTableElement | null;
    collectCurrentOrder(table: HTMLTableElement): string[];

    // Aliasing
    applyAliases(map: AliasMap, coordVidMap: CoordVidMap, currentVid: string): void;
    applyToDropdown(map: AliasMap): void;
    applyToPlayerName(map: AliasMap, currentVid: string): void;
    applyToOverviewLinks(map: AliasMap): void;
    applyToCommandText(map: AliasMap, coordVidMap: CoordVidMap): void;
    applyToMapTiles(map: AliasMap, coordVidMap: CoordVidMap): void;
    applyToInfoVillage(map: AliasMap, currentVid: string): void;
    applyToDocumentTitle(map: AliasMap, currentVid: string): void;

    // Sorting
    hasGroupParam(): boolean;
    applyOrder(table: HTMLTableElement, order: string[]): void;
    disableGameSorting(table: HTMLTableElement): void;
    injectDragHandles(table: HTMLTableElement, handlers: DragHandlers): void;
    injectSortBar(table: HTMLTableElement, onReset: () => void): void;

    // Panel
    ensureStyles(): void;
    mountPanel(opts: MountPanelOpts): PanelHandles | null;

    // Public API (also published to window.__SEED_LocalAliases by the feature)
    publicApi: LocalAliasesPublicApi | null;

    // Lifecycle
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function el(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function vidFromHref(href: string | null | undefined): string | null {
    const m = String(href ?? "").match(/[?&]village=(\d+)/);
    return m ? (m[1] ?? null) : null;
}

// ── Current village ID ────────────────────────────────────────────
function getCurrentVid(): string {
    try {
        const urlVid = new URL(location.href).searchParams.get("village");
        if (urlVid && /^\d+$/.test(urlVid)) return urlVid;

        const dropdown =
            document.getElementById("village_drop_down") ||
            document.getElementById("container_village_drop_down");

        if (dropdown) {
            if (dropdown.tagName === "SELECT") {
                const sel = dropdown as HTMLSelectElement;
                if (sel.value) return sel.value;
            } else {
                const active = dropdown.querySelector<HTMLElement>(".selected, .active, [selected]");
                if (active) {
                    const vid = vidFromHref(active.getAttribute("href"));
                    if (vid) return vid;
                }
            }
        }

        const nav = document.querySelector<HTMLAnchorElement>(".villageName a[href*='village=']");
        if (nav) {
            const v = vidFromHref(nav.getAttribute("href"));
            if (v) return v;
        }

        return "";
    } catch { return ""; }
}

// ── Coord → vid scraping ──────────────────────────────────────────
function scrapeCurrentVillageCoords(): CoordEntry | null {
    const vid = getCurrentVid();
    if (!vid) return null;

    const headerB = document.querySelector<HTMLElement>(".villageName b");
    if (!headerB) return null;

    const origText =
        headerB.getAttribute("data-seed-orig-text") ?? (headerB.textContent ?? "");
    const cm = origText.match(/\((\d+)\|(\d+)\)/);
    if (!cm) return null;

    return { coord: `${cm[1]}|${cm[2]}`, vid };
}

function scrapeVisibleCoords(): CoordEntry[] {
    const out: CoordEntry[] = [];
    document.querySelectorAll<HTMLTableCellElement>("table.borderlist td[title]").forEach((td) => {
        const cm = (td.getAttribute("title") ?? "").match(/\((\d+)\|(\d+)\)/);
        if (!cm) return;
        const link = td.querySelector<HTMLAnchorElement>("a[href*='village=']");
        if (!link) return;
        const vm = (link.getAttribute("href") ?? "").match(/village=(\d+)/);
        if (!vm) return;
        const [, cx = "", cy = ""] = cm;
        const [, vid = ""] = vm;
        if (!cx || !cy || !vid) return;
        out.push({ coord: `${cx}|${cy}`, vid });
    });
    return out;
}

function scrapeCoordsFromHtml(html: string): CoordEntry[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const out: CoordEntry[] = [];
    doc.querySelectorAll<HTMLTableCellElement>("table.borderlist td[title]").forEach((td) => {
        const cm = (td.getAttribute("title") ?? "").match(/\((\d+)\|(\d+)\)/);
        if (!cm) return;
        const link = td.querySelector<HTMLAnchorElement>("a[href*='village=']");
        if (!link) return;

        const [, cx = "", cy = ""] = cm;
        if (!cx || !cy) return;

        const vid = new URL(link.href).searchParams.get("village");
        if (!vid) return;

        out.push({ coord: `${cx}|${cy}`, vid });
    });
    return out;
}

function scrapeCoordsFromOverview(): CoordEntry[] {
    if (!location.search.includes("s=overview_villages")) return [];
    const table = document.querySelector<HTMLTableElement>("table.borderlist");
    if (!table) return [];

    const out: CoordEntry[] = [];
    table.querySelectorAll<HTMLTableRowElement>("tr").forEach((tr) => {
        const link = tr.querySelector<HTMLAnchorElement>("a[href*='village=']");
        const td = tr.querySelector<HTMLTableCellElement>("td[title]");
        if (!link || !td) return;

        const cm = (td.getAttribute("title") ?? "").match(/\((\d+)\|(\d+)\)/);
        if (!cm) return;
        const [, cx = "", cy = ""] = cm;
        if (!cx || !cy) return;

        const vid = new URL(link.href).searchParams.get("village");
        if (!vid) return;

        out.push({ coord: `${cx}|${cy}`, vid });
    });
    return out;
}

// ── Village list ──────────────────────────────────────────────────
function scrapeVillageList(): VillageEntry[] {
    const villages: VillageEntry[] = [];

    const dropdown =
        document.getElementById("village_drop_down") ||
        document.getElementById("container_village_drop_down");

    if (dropdown) {
        if (dropdown.tagName === "SELECT") {
            const sel = dropdown as HTMLSelectElement;
            for (const opt of Array.from(sel.options)) {
                if (!opt.value || !/^\d+$/.test(opt.value)) continue;
                villages.push({
                    vid: opt.value,
                    name: (opt.getAttribute("data-seed-alias-orig") ?? opt.text).trim(),
                });
            }
        } else {
            dropdown.querySelectorAll<HTMLAnchorElement>("a[href*='village=']").forEach((a) => {
                const vid = vidFromHref(a.getAttribute("href"));
                if (!vid) return;
                const name = (
                    a.getAttribute("data-seed-alias-orig") ?? a.textContent ?? ""
                ).trim();
                villages.push({ vid, name });
            });
        }
    }

    if (!villages.length) {
        const table = findSettlementTable();
        if (table) {
            table.querySelectorAll<HTMLTableRowElement>("tr").forEach((tr) => {
                const v = vidFromRow(tr);
                if (!v) return;
                const name =
                    (tr.querySelector("td:first-child")?.textContent ?? v).trim();
                villages.push({ vid: v, name });
            });
        }
    }

    return villages;
}

// ── Alias application ─────────────────────────────────────────────
function applyToDropdown(map: AliasMap): void {
    const dropdown =
        document.getElementById("village_drop_down") ||
        document.getElementById("container_village_drop_down");
    if (!dropdown) return;

    if (dropdown.tagName === "SELECT") {
        const sel = dropdown as HTMLSelectElement;
        for (const option of Array.from(sel.options)) {
            const vid = option.value;
            if (vid && map[vid]) {
                if (!option.hasAttribute("data-seed-alias-orig")) {
                    option.setAttribute("data-seed-alias-orig", option.text);
                }
                option.text = map[vid];
            } else if (option.hasAttribute("data-seed-alias-orig")) {
                option.text = option.getAttribute("data-seed-alias-orig") ?? option.text;
                option.removeAttribute("data-seed-alias-orig");
            }
        }
    } else {
        dropdown.querySelectorAll<HTMLAnchorElement>("a[href*='village=']").forEach((a) => {
            const vid = vidFromHref(a.getAttribute("href"));
            if (!vid || !map[vid]) return;
            for (const node of Array.from(a.childNodes)) {
                if (node.nodeType === Node.TEXT_NODE && (node.textContent ?? "").trim()) {
                    if ((node.textContent ?? "").trim() === map[vid]) break;
                    if (!a.hasAttribute("data-seed-alias-orig")) {
                        a.setAttribute("data-seed-alias-orig", (node.textContent ?? "").trim());
                    }
                    node.textContent = map[vid];
                    break;
                }
            }
        });
    }
}

function applyToPlayerName(map: AliasMap, currentVid: string): void {
    const pn = document.getElementById("playerName");
    if (!pn) return;

    if (currentVid && map[currentVid]) {
        if (!pn.hasAttribute("data-seed-orig-text")) {
            pn.setAttribute("data-seed-orig-text", (pn.textContent ?? "").trim());
        }
        if ((pn.textContent ?? "").trim() !== map[currentVid]) {
            pn.textContent = map[currentVid];
        }
    } else if (pn.hasAttribute("data-seed-orig-text")) {
        pn.textContent = pn.getAttribute("data-seed-orig-text") ?? "";
        pn.removeAttribute("data-seed-orig-text");
    }
}

function applyToOverviewLinks(map: AliasMap): void {
    document
        .querySelectorAll<HTMLAnchorElement>("table.borderlist td[title] a[href*='village=']")
        .forEach((a) => {
            const vid = vidFromHref(a.getAttribute("href"));
            if (!vid || !map[vid]) return;
            if (!a.hasAttribute("data-seed-alias-orig")) {
                a.setAttribute("data-seed-alias-orig", (a.textContent ?? "").trim());
            }
            a.textContent = map[vid];
        });
}

function applyToCommandText(map: AliasMap, coordVidMap: CoordVidMap): void {
    document
        .querySelectorAll<HTMLElement>("span.command-icon-text, td[class*='command']")
        .forEach((node) => {
            const text = node.textContent ?? "";
            if (!text.includes("(")) return;

            const match = text.match(/^(.+?)\s*(\(\d+\|\d+\))/);
            if (!match) return;

            const coordPart = match[2];
            const cm = coordPart?.match(/\((\d+)\|(\d+)\)/);
            if (!cm) return;

            const key = `${cm[1]}|${cm[2]}`;
            const vid = coordVidMap[key];
            if (vid && map[vid]) {
                node.textContent = map[vid] + " " + coordPart;
            }
        });
}

function applyToMapTiles(map: AliasMap, coordVidMap: CoordVidMap): void {
    document
        .querySelectorAll<HTMLElement>("#map_tooltip .village_name, td[title] span.map-village")
        .forEach((node) => {
            const parent = node.closest<HTMLTableCellElement>("td[title]");
            if (!parent) return;
            const title = parent.getAttribute("title") ?? "";
            const cm = title.match(/\((\d+)\|(\d+)\)/);
            if (!cm) return;

            const key = `${cm[1]}|${cm[2]}`;
            const vid = coordVidMap[key];
            if (vid && map[vid]) {
                if (!node.hasAttribute("data-seed-alias-orig")) {
                    node.setAttribute("data-seed-alias-orig", (node.textContent ?? "").trim());
                }
                node.textContent = map[vid];
            }
        });
}

function applyToInfoVillage(map: AliasMap, currentVid: string): void {
    document.querySelectorAll<HTMLTableRowElement>("table.vis tr").forEach((row) => {
        const th = row.querySelector("th");
        const td = row.querySelector("td");
        if (!th || !td) return;
        if ((th.textContent ?? "").trim() === "Name:" && currentVid && map[currentVid]) {
            td.textContent = map[currentVid];
        }
    });
}

function applyToDocumentTitle(map: AliasMap, currentVid: string): void {
    if (!currentVid || !map[currentVid]) return;
    if (!document.title) return;

    const m = document.title.match(/^(.+?)(\s*-\s*.+)$/);
    if (!m) return;
    const [, name = "", suffix = ""] = m;
    const newName = map[currentVid];
    if (newName === undefined) return;
    if (name.trim() !== newName) {
        document.title = newName + suffix;
    }
}

function applyAliases(map: AliasMap, coordVidMap: CoordVidMap, currentVid: string): void {
    applyToDropdown(map);
    applyToPlayerName(map, currentVid);

    const isMap = location.search.includes("s=map");
    const isInfoVillage = location.search.includes("s=info_village");

    if (!isMap) applyToOverviewLinks(map);
    applyToCommandText(map, coordVidMap);
    if (isMap) applyToMapTiles(map, coordVidMap);
    if (isInfoVillage) applyToInfoVillage(map, currentVid);

    applyToDocumentTitle(map, currentVid);
}

// ── Settlement table detection ────────────────────────────────────
function vidFromRow(tr: HTMLTableRowElement): string | null {
    const link = tr.querySelector<HTMLAnchorElement>("td:first-child a[href*='village=']");
    if (!link) return null;
    const href = link.getAttribute("href") ?? "";
    if (
        href.includes("s=premium") ||
        href.includes("s=map") ||
        href.includes("info_")
    ) return null;
    return (href.match(/village=(\d+)/) ?? [])[1] ?? null;
}

function findSettlementTable(): HTMLTableElement | null {
    for (const t of Array.from(document.querySelectorAll<HTMLTableElement>("table.borderlist"))) {
        const th = t.querySelector("tr > th:first-child");
        if (th) {
            const headerText = (th.textContent ?? "").trim().toLowerCase();
            const words = [
                "settlement", "siedlung", "aldea",
                "osada", "yerleşim", "colonie",
            ];
            if (words.includes(headerText)) return t;
        }
    }

    for (const t of Array.from(document.querySelectorAll<HTMLTableElement>("table.borderlist"))) {
        const headerRow = t.querySelector("tr");
        if (headerRow) {
            const allText = (headerRow.textContent ?? "").toLowerCase();
            if (/(wood|clay|iron|warehouse|holz|lehm|eisen|lager)/.test(allText)) continue;
            if (t.querySelector(".seed-res-1, .seed-res-2, .seed-res-3, .seed-res-4")) continue;
        }
        let count = 0;
        for (const r of Array.from(t.querySelectorAll<HTMLTableRowElement>("tr"))) {
            if (vidFromRow(r)) count++;
        }
        if (count >= 3) return t;
    }
    return null;
}

function hasGroupParam(): boolean {
    return new URLSearchParams(location.search).has("group");
}

function collectCurrentOrder(table: HTMLTableElement): string[] {
    if (hasGroupParam()) return [];
    const tbody = table.querySelector("tbody") ?? table;
    return Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr"))
        .filter((r) => vidFromRow(r))
        .map((r) => vidFromRow(r))
        .filter((v): v is string => v !== null);
}

function applyOrder(table: HTMLTableElement, order: string[]): void {
    if (hasGroupParam() || !order.length) return;
    const tbody = table.querySelector("tbody") ?? table;
    const rows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr"));
    const settlementRows = rows.filter((r) => vidFromRow(r));
    if (settlementRows.length < 2) return;

    const rowMap = new Map<string, HTMLTableRowElement>();
    for (const r of settlementRows) {
        const v = vidFromRow(r);
        if (v) rowMap.set(v, r);
    }

    const desired: HTMLTableRowElement[] = [];
    const used = new Set<string>();
    for (const v of order) {
        const row = rowMap.get(v);
        if (row) {
            desired.push(row);
            used.add(v);
        }
    }
    for (const r of settlementRows) {
        const v = vidFromRow(r);
        if (v && !used.has(v)) {
            desired.push(r);
            used.add(v);
        }
    }

    if (settlementRows.every((r, i) => r === desired[i])) return;

    const headerRows = rows.filter((r) => r.querySelector("th"));
    for (let i = 0; i < desired.length; i++) {
        const target = desired[i];
        if (!target) continue;
        const idx = settlementRows.indexOf(target);
        if (idx === i) continue;

        const before = desired[i - 1];
        if (before && before.nextSibling !== target) {
            before.insertAdjacentElement("afterend", target);
        } else if (!before) {
            const anchor = headerRows.length
                ? headerRows[headerRows.length - 1]
                : null;
            if (anchor && anchor.nextSibling !== target) {
                anchor.insertAdjacentElement("afterend", target);
            } else if (!anchor && tbody.firstChild !== target) {
                tbody.insertBefore(target, tbody.firstChild);
            }
        }
    }
}

function disableGameSorting(table: HTMLTableElement): void {
    table.querySelectorAll<HTMLElement>("th").forEach((th) => {
        th.style.cursor = "default";
        th.removeAttribute("onclick");
        const link = th.querySelector<HTMLAnchorElement>("a");
        if (link && (link.getAttribute("href") ?? "").includes("sort=")) {
            link.removeAttribute("href");
            link.style.pointerEvents = "none";
        }
    });
}

// ── Drag handles ──────────────────────────────────────────────────
function injectDragHandles(table: HTMLTableElement, handlers: DragHandlers): void {
    if (table.hasAttribute(SORT_DONE_ATTR)) return;
    table.setAttribute(SORT_DONE_ATTR, "1");

    const tbody = table.querySelector("tbody") ?? table;
    const rows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr")).filter((r) =>
        vidFromRow(r),
    );
    let dragRow: HTMLTableRowElement | null = null;

    for (const row of rows) {
        const td = row.querySelector<HTMLTableCellElement>("td:first-child");
        if (!td) continue;

        const handle = document.createElement("span");
        handle.className = "sa-drag-handle";
        handle.textContent = "☰";
        handle.title = "Drag to reorder";
        handle.draggable = true;

        handle.addEventListener("dragstart", (e) => {
            dragRow = row;
            row.classList.add("sa-dragging");
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", "");
            }
            e.stopPropagation();
        });
        handle.addEventListener("dragend", () => {
            row.classList.remove("sa-dragging");
            table
                .querySelectorAll<HTMLElement>(".sa-drag-over")
                .forEach((r) => r.classList.remove("sa-drag-over"));
            dragRow = null;
        });

        td.insertBefore(handle, td.firstChild);

        row.addEventListener("dragover", (e) => {
            if (!dragRow || dragRow === row) return;
            e.preventDefault();
            e.stopPropagation();
            if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
            row.classList.add("sa-drag-over");
        });
        row.addEventListener("dragleave", () =>
            row.classList.remove("sa-drag-over"),
        );
        row.addEventListener("drop", (e) => {
            e.preventDefault();
            e.stopPropagation();
            row.classList.remove("sa-drag-over");
            if (!dragRow || dragRow === row) return;

            const allRows = Array.from(tbody.querySelectorAll<HTMLTableRowElement>("tr"));
            const dragIndex = allRows.indexOf(dragRow);
            const dropIndex = allRows.indexOf(row);
            if (dragIndex < dropIndex) {
                row.insertAdjacentElement("afterend", dragRow);
            } else {
                row.insertAdjacentElement("beforebegin", dragRow);
            }

            setTimeout(() => {
                const vids = collectCurrentOrder(table);
                handlers.onReorder(vids);
            }, 0);
        });
    }
}

function injectSortBar(table: HTMLTableElement, onReset: () => void): void {
    if (table.previousElementSibling?.classList?.contains("sa-sort-bar")) return;
    const bar = document.createElement("div");
    bar.className = "sa-sort-bar";
    bar.innerHTML = `
        <span class="sa-sort-hint">☰ Drag handles to reorder settlements</span>
        <span class="sa-sort-btn" id="sa-reset-order">Reset order</span>
    `;
    bar.querySelector("#sa-reset-order")?.addEventListener("click", onReset);
    table.insertAdjacentElement("beforebegin", bar);
}

// ── Panel ─────────────────────────────────────────────────────────
function ensureStyles(): void {
    // Styles bundled in src/ui/styles/adapters/local-aliases.css
}

function mountPanel(opts: MountPanelOpts): PanelHandles | null {
    ensureStyles();
    if (el(PANEL_ID)) return null;

    const panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.innerHTML = `
        <div class="sa-hdr" id="sa-alias-drag-handle">
            <span class="sa-title">📝 Village Aliases</span>
            <span class="sa-close" id="sa-alias-close">✕</span>
        </div>
        <div class="sa-body" id="sa-alias-body"></div>
    `;
    document.body.appendChild(panel);

    const pos = opts.loadPosition();
    if (pos && pos.left && pos.top) {
        panel.style.left = pos.left;
        panel.style.top = pos.top;
        panel.style.right = "auto";
    }

    const hdr = panel.querySelector<HTMLElement>("#sa-alias-drag-handle");
    if (!hdr) {
        panel.remove();
        return null;
    }

    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        panel.style.left = (e.clientX - offsetX) + "px";
        panel.style.top = (e.clientY - offsetY) + "px";
        panel.style.right = "auto";
    };
    const onUp = (): void => {
        if (!dragging) return;
        dragging = false;
        opts.savePosition(panel.style.left, panel.style.top);
        document.removeEventListener("mousemove", onMove);
        document.removeEventListener("mouseup", onUp);
    };
    const onDown = (e: MouseEvent): void => {
        if ((e.target as HTMLElement).classList.contains("sa-close")) return;
        dragging = true;
        offsetX = e.clientX - panel.offsetLeft;
        offsetY = e.clientY - panel.offsetTop;
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    };
    hdr.addEventListener("mousedown", onDown);

    panel
        .querySelector("#sa-alias-close")
        ?.addEventListener("click", () => opts.onClose());

    populatePanelContent(panel, opts);

    return {
        panel,
        detachDrag(): void {
            hdr.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        },
    };
}

function populatePanelContent(panel: HTMLDivElement, opts: MountPanelOpts): void {
    const body = panel.querySelector("#sa-alias-body");
    if (!body) return;
    body.innerHTML = "";

    const filter = document.createElement("input");
    filter.type = "text";
    filter.className = "sa-filter";
    filter.placeholder = "🔍 Filter villages…";
    body.appendChild(filter);

    const villages = opts.loadVillageList();
    if (!villages.length) {
        const empty = document.createElement("div");
        empty.className = "sa-empty";
        empty.textContent = "No villages detected on this page.";
        body.appendChild(empty);
        return;
    }

    const aliases = opts.loadAliases();
    const rowRefs: Array<{ row: HTMLDivElement; text: string }> = [];

    for (const v of villages) {
        const row = document.createElement("div");
        row.className = "sa-row";

        const realSpan = document.createElement("span");
        realSpan.className = "sa-real";
        realSpan.textContent = v.name;
        realSpan.title = v.name;

        const inp = document.createElement("input");
        inp.type = "text";
        inp.className = "sa-input";
        inp.value = aliases[v.vid] ?? "";
        inp.placeholder = "alias…";

        const saveBtn = document.createElement("span");
        saveBtn.className = "sa-save-btn";
        saveBtn.textContent = "Save";

        const doSave = (): void => {
            const val = inp.value.trim();
            opts.onSave(v.vid, val || null);
            saveBtn.textContent = "✓";
            saveBtn.classList.add("is-saved");
            const ref = rowRefs.find((r) => r.row === row);
            if (ref) ref.text = (v.name + " " + (val || "")).toLowerCase();
            setTimeout(() => {
                saveBtn.textContent = "Save";
                saveBtn.classList.remove("is-saved");
            }, 1000);
        };

        saveBtn.addEventListener("click", doSave);
        inp.addEventListener("keydown", (e) => {
            if (e.key === "Enter") doSave();
        });

        row.appendChild(realSpan);
        row.appendChild(inp);
        row.appendChild(saveBtn);
        body.appendChild(row);

        rowRefs.push({
            row,
            text: (v.name + " " + (aliases[v.vid] ?? "")).toLowerCase(),
        });
    }

    filter.addEventListener("input", () => {
        const t = filter.value.toLowerCase();
        rowRefs.forEach(({ row, text }) => {
            row.style.display = text.includes(t) ? "" : "none";
        });
    });
    filter.focus();
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    el(PANEL_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: LocalAliasesAdapter = {
    PANEL_ID,
    SORT_DONE_ATTR,
    getCurrentVid,
    vidFromHref,
    scrapeCurrentVillageCoords,
    scrapeVisibleCoords,
    scrapeCoordsFromHtml,
    scrapeCoordsFromOverview,
    scrapeVillageList,
    findSettlementTable,
    collectCurrentOrder,
    applyAliases,
    applyToDropdown,
    applyToPlayerName,
    applyToOverviewLinks,
    applyToCommandText,
    applyToMapTiles,
    applyToInfoVillage,
    applyToDocumentTitle,
    hasGroupParam,
    applyOrder,
    disableGameSorting,
    injectDragHandles,
    injectSortBar,
    ensureStyles,
    mountPanel,
    publicApi: null,   // set by the feature once it constructs its API
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.localAliases = adapter;