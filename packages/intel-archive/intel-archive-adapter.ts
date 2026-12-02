// packages/intel-archive/intel-archive-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";
import type { I18n } from "../../core/src/i18n";
import type { IntelArchiveStrings } from "./intel-archive-i18n";
import type {
    IntelRecord
} from "./intel-archive-store";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const MODAL_ID = "seed-intel-archive";

// ── Public types ──────────────────────────────────────────────────
export type Lang = "en" | "cs";
export type ArchiveSortKey = "savedAt" | "villageName" | "totalUnits" | "reportedAt";
export type FilterTagType = "" | "intel" | "purple" | "orange" | "enemy" | "ally" | "neutral" | "default" | "empty";

export interface ArchiveFilters {
    query: string;
    tagType: FilterTagType;
    unitType: number; // -1 = all
    sortKey: ArchiveSortKey;
    newOnly: boolean;
}

export interface ArchiveHandlers {
    onDelete(vid: string): void;
    onSaveNote(vid: string, text: string): void;
    onJump(vid: string): void;
    onViewMap(vid: string): void;
    onExport(): void;
    onResetExport(): void;
    onClose(): void;
    onDeleteAll?(): void;
}

export interface IntelArchiveAdapter {
    readonly MODAL_ID: string;
    open(records: IntelRecord[], handlers: ArchiveHandlers): void;
    close(): void;
    isOpen(): boolean;
    refresh(records: IntelRecord[]): void;
    getSelectedVid(): string | null;
    applyFilters(records: IntelRecord[], filters: ArchiveFilters): IntelRecord[];
    sortReports(records: IntelRecord[], sortKey: ArchiveSortKey): IntelRecord[];
    tagTypeOf(tag: string): string;
}

function getI18n(): I18n<IntelArchiveStrings> | null {
    return Core.Features?.intelArchiveI18n ?? null;
}

function T<K extends keyof IntelArchiveStrings>(
    key: K,
    ...args: IntelArchiveStrings[K] extends (...a: infer A) => string ? A : never[]
): string {
    const i18n = getI18n();
    if (!i18n) return String(key);
    return i18n.t(key, ...args);
}

function getLang(): "en" | "cs" {
    return getI18n()?.getLang() ?? "en";
}

function setLang(lang: string): void {
    if (lang === "en" || lang === "cs") {
        getI18n()?.setLang(lang);
    }
}

// ── Internal state ────────────────────────────────────────────────
interface AdapterState {
    filters: ArchiveFilters;
    selectedVid: string | null;
    el: {
        modal: HTMLElement | null;
        listScroll: HTMLElement | null;
        detailScroll: HTMLElement | null;
        search: HTMLInputElement | null;
        filterUnit: HTMLSelectElement | null;
        filterSort: HTMLSelectElement | null;
        filterNew: HTMLInputElement | null;
        stats: HTMLElement | null;
    };
    visible: IntelRecord[];
    handlers: Partial<ArchiveHandlers>;
}

const state: AdapterState = {
    filters: {
        query: "",
        tagType: "",
        unitType: -1,
        sortKey: "savedAt",
        newOnly: false,
    },
    selectedVid: null,
    el: {
        modal: null,
        listScroll: null,
        detailScroll: null,
        search: null,
        filterUnit: null,
        filterSort: null,
        filterNew: null,
        stats: null,
    },
    visible: [],
    handlers: {},
};

let _lastRecords: IntelRecord[] = [];

// ── DOM helpers ───────────────────────────────────────────────────
function h<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    attrs?: Record<string, unknown> | null,
    ...children: Array<Node | string | null | false>
): HTMLElementTagNameMap[K] {
    const el = document.createElement(tag);
    if (attrs) {
        for (const [k, v] of Object.entries(attrs)) {
            if (v == null || v === false) continue;
            if (k === "class") el.className = String(v);
            else if (k === "text") el.textContent = String(v);
            else if (k === "html") el.innerHTML = String(v);
            else if (k.startsWith("on") && typeof v === "function") {
                el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
            } else {
                el.setAttribute(k, String(v));
            }
        }
    }
    for (const c of children) {
        if (c == null || c === false) continue;
        el.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return el;
}

// ── Formatting ────────────────────────────────────────────────────
function fmtNum(n: number): string {
    const locale = getLang() === "cs" ? "cs-CZ" : "en-US";
    return (Number(n) || 0).toLocaleString(locale).replace(/\u00A0/g, " ");
}

function fmtDate(ts: number): string {
    if (!ts) return "—";
    const d = new Date(ts);
    if (getLang() === "cs") {
        return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
    }
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function fmtDateTime(ts: number): string {
    if (!ts) return "—";
    const d = new Date(ts);
    if (getLang() === "cs") {
        return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
    }
    const ampm = d.getHours() >= 12 ? "PM" : "AM";
    const hh12 = d.getHours() % 12 || 12;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")} ${String(hh12).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")} ${ampm}`;
}

function ageStr(ts: number): string {
    if (!ts) return "—";
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}d`;
}

// ── Filters + sort ────────────────────────────────────────────────
function tagTypeOf(tag: string): string {
    const adapter = Core.Adapter?.KingAge?.intelSystem;
    if (adapter && typeof adapter.getTagType === "function") {
        return adapter.getTagType(tag);
    }
    return tag ? "default" : "empty";
}

function applyFilters(records: IntelRecord[], filters: ArchiveFilters): IntelRecord[] {
    const q = (filters.query || "").toLowerCase().trim();
    return records.filter((r) => {
        if (filters.newOnly && r.exportedAt) return false;
        if (filters.tagType) {
            const t = tagTypeOf(r.tag);
            if (t !== filters.tagType) return false;
        }
        if (filters.unitType !== -1) {
            const units = Array.isArray(r.units) ? r.units : [];
            if (!((units[filters.unitType] ?? 0) > 0)) return false;
        }
        if (!q) return true;

        const hay = [
            r.villageName,
            r.coord ? `${r.coord[0]}|${r.coord[1]}` : "",
            r.notes || "",
            r.tag || "",
        ].join(" ").toLowerCase();
        return hay.includes(q);
    });
}

function sortReports(records: IntelRecord[], sortKey: ArchiveSortKey): IntelRecord[] {
    const out = records.slice();
    switch (sortKey) {
        case "villageName":
            out.sort((a, b) => (a.villageName || "").localeCompare(b.villageName || ""));
            break;
        case "reportedAt":
        case "savedAt":
        default:
            out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
            break;
        case "totalUnits":
            out.sort((a, b) => (b.totalUnits || 0) - (a.totalUnits || 0));
            break;
    }
    return out;
}

// ── Shell ─────────────────────────────────────────────────────────
function buildShell(): HTMLElement {
    const modal = h("div", { id: MODAL_ID });
    const box = h("div", { class: "ia-box" });

    const title = h("div", { class: "ia-title" },
        h("span", { class: "ia-title-icon", text: "📚" }),
        T("title"),
    );

    const stats = h("span", { class: "ia-stats", text: "…" });

    const langSelect = h("select", {
        class: "ia-lang-select",
        title: "Language / Jazyk",
        onchange: (e: Event) => {
            const val = (e.target as HTMLSelectElement).value;
            setLang(val);
            const recs = _lastRecords;
            const selVid = state.selectedVid;
            const f = { ...state.filters };
            const hs = { ...state.handlers };

            close();
            open(recs, hs as ArchiveHandlers);

            state.filters = f;
            state.selectedVid = selVid;
            if (state.el.search) state.el.search.value = f.query || "";
            if (state.el.filterUnit) state.el.filterUnit.value = String(f.unitType);
            if (state.el.filterSort) state.el.filterSort.value = f.sortKey || "savedAt";
            if (state.el.filterNew) state.el.filterNew.checked = !!f.newOnly;
            refreshList();
        },
    },
        h("option", { value: "en", text: "EN", selected: getLang() === "en" ? "selected" : null }),
        h("option", { value: "cs", text: "CS", selected: getLang() === "cs" ? "selected" : null }),
    );

    const headerActions = h("div", { class: "ia-header-actions" },
        langSelect,
        h("button", {
            class: "ia-action-btn is-subtle",
            title: T("resetTitle"),
            text: "↺ " + T("reset"),
            onclick: () => state.handlers.onResetExport?.(),
        }),
        h("button", {
            class: "ia-action-btn",
            title: T("exportTitle"),
            text: "⤴ " + T("export"),
            onclick: () => state.handlers.onExport?.(),
        }),
        h("button", {
            class: "ia-close",
            title: T("close"),
            text: "✕",
            onclick: () => state.handlers.onClose?.(),
        }),
    );

    const header = h("div", { class: "ia-header" }, title, stats, headerActions);

    const searchInput = h("input", {
        type: "text",
        placeholder: T("searchPlaceholder"),
        oninput: (e: Event) => {
            state.filters.query = (e.target as HTMLInputElement).value;
            refreshList();
        },
    });

    const search = h("div", { class: "ia-search" },
        h("span", { class: "ia-search-icon", text: "🔍" }),
        searchInput,
    );

    const deleteAllBtn = h("button", {
        class: "ia-action-btn is-danger",
        text: "🗑 " + T("deleteAll"),
        title: T("deleteAllTitle"),
        onclick: () => state.handlers.onDeleteAll?.(),
    });

    const adapter = Core.Adapter?.KingAge?.intelSystem;
    const titles = adapter?.UNIT_TITLES || [];
    const unitOptions: Array<[string, string]> = [["-1", T("allUnits")]];
    for (let i = 0; i < titles.length; i++) {
        unitOptions.push([String(i), titles[i] ?? ""]);
    }

    const filterUnit = h("select", {
        class: "ia-filter",
        onchange: (e: Event) => {
            state.filters.unitType = parseInt((e.target as HTMLSelectElement).value, 10);
            refreshList();
        },
    }, ...unitOptions.map(([v, l]) => h("option", { value: v, text: l })));

    const filterSort = h("select", {
        class: "ia-filter",
        onchange: (e: Event) => {
            state.filters.sortKey = (e.target as HTMLSelectElement).value as ArchiveSortKey;
            refreshList();
        },
    }, ...[
        ["savedAt", T("sortSaved")],
        ["villageName", T("sortName")],
        ["totalUnits", T("sortUnits")],
        ["reportedAt", T("sortReported")],
    ].map(([v, l]) => h("option", { value: v as string, text: l as string })));

    const newCb = h("input", {
        type: "checkbox",
        onchange: (e: Event) => {
            state.filters.newOnly = (e.target as HTMLInputElement).checked;
            refreshList();
        },
    });
    const filterNew = h("label", { class: "ia-check" }, newCb, T("newOnly"));

    const toolbar = h("div", { class: "ia-toolbar" },
        search, deleteAllBtn, filterUnit, filterSort, filterNew,
    );

    const listScroll = h("div", { class: "ia-list-scroll" });
    const list = h("div", { class: "ia-list" }, listScroll);

    const detailScroll = h("div", { class: "ia-detail-scroll" });
    const detail = h("div", { class: "ia-detail" }, detailScroll);

    const body = h("div", { class: "ia-body" }, list, detail);

    box.append(header, toolbar, body);
    modal.appendChild(box);

    modal.addEventListener("click", (e) => {
        if (e.target === modal) state.handlers.onClose?.();
    });

    modal.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            e.preventDefault();
            state.handlers.onClose?.();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            if (document.activeElement === searchInput) return;
            e.preventDefault();
            navigateRow(e.key === "ArrowDown" ? 1 : -1);
        } else if (e.key === "Enter") {
            if (state.selectedVid) {
                e.preventDefault();
                state.handlers.onJump?.(state.selectedVid);
            }
        }
    });

    state.el.modal = modal;
    state.el.listScroll = listScroll;
    state.el.detailScroll = detailScroll;
    state.el.search = searchInput;
    state.el.filterUnit = filterUnit;
    state.el.filterSort = filterSort;
    state.el.filterNew = newCb;
    state.el.stats = stats;

    return modal;
}

// ── Stats ─────────────────────────────────────────────────────────
function refreshStats(records: IntelRecord[]): void {
    if (!state.el.stats) return;
    const total = records.length;
    const newCount = records.filter((r) => !r.exportedAt).length;
    if (newCount > 0) {
        state.el.stats.innerHTML =
            `${total} ${T("reports")}` +
            `<span class="ia-stat-new">· ${newCount} ${T("newReports")}</span>`;
    } else {
        state.el.stats.textContent = `${total} ${T("reports")}`;
    }
}

// ── Row ───────────────────────────────────────────────────────────
function buildRow(rec: IntelRecord): HTMLElement {
    const type = tagTypeOf(rec.tag);
    const isSelected = rec.villageId === state.selectedVid;

    const row = h("div", {
        class: "ia-row" + (isSelected ? " is-selected" : ""),
        "data-vid": rec.villageId,
        onclick: () => selectRow(rec.villageId),
    });

    const dot = h("span", { class: `ia-row-dot ${type}` });

    const name = h("span", {
        class: "ia-row-name",
        text: rec.villageName || T("unknown"),
        title: rec.villageName || "",
    });

    const units = h("span", {
        class: "ia-row-units",
        text: rec.totalUnits > 0 ? `⚔ ${fmtNum(rec.totalUnits)}` : "—",
    });

    const main = h("div", { class: "ia-row-main" }, dot, name, units);

    const date = h("span", { class: "ia-row-date", text: fmtDate(rec.savedAt) });

    const metaChildren: HTMLElement[] = [date];

    if (rec.tag) {
        metaChildren.push(h("span", { class: "ia-row-tag", text: rec.tag }));
    }

    if (rec.exportedAt) {
        metaChildren.push(h("span", {
            class: "ia-row-exp is-done",
            text: "✓",
            title: `${T("metaSaved")} ${fmtDateTime(rec.exportedAt)}`,
        }));
    } else {
        metaChildren.push(h("span", {
            class: "ia-row-exp is-new",
            text: "●",
            title: T("newOnly"),
        }));
    }

    const meta = h("div", { class: "ia-row-meta" }, ...metaChildren);

    row.append(main, meta);
    return row;
}

// ── List render ───────────────────────────────────────────────────
function renderList(records: IntelRecord[]): void {
    if (!state.el.listScroll) return;

    state.visible = sortReports(applyFilters(records, state.filters), state.filters.sortKey);
    state.el.listScroll.innerHTML = "";

    if (!state.visible.length) {
        const msg = records.length === 0 ? T("emptyNoReports") : T("emptyNoMatch");
        state.el.listScroll.appendChild(h("div", { class: "ia-list-empty", text: msg }));
        return;
    }

    const frag = document.createDocumentFragment();
    for (const rec of state.visible) {
        frag.appendChild(buildRow(rec));
    }
    state.el.listScroll.appendChild(frag);
}

// ── Detail render ─────────────────────────────────────────────────
function renderDetail(rec: IntelRecord | null): void {
    if (!state.el.detailScroll) return;
    state.el.detailScroll.innerHTML = "";

    if (!rec) {
        state.el.detailScroll.appendChild(h("div", {
            class: "ia-detail-empty",
            text: T("selectPrompt"),
        }));
        return;
    }

    const type = tagTypeOf(rec.tag);
    const nameEl = h("div", { class: "ia-detail-name" },
        rec.villageName || T("unknown"),
        rec.coord && (rec.coord[0] || rec.coord[1])
            ? h("span", {
                class: "ia-detail-coord",
                text: `${rec.coord[0]} | ${rec.coord[1]}`,
            })
            : null,
    );

    const tagEl = rec.tag
        ? h("div", { class: `ia-detail-tag ${type}`, text: rec.tag })
        : null;

    const detailHeader = h("div", { class: "ia-detail-header" }, nameEl, tagEl);
    const outsideGrid = buildUnitGrid(rec.unitsOutside || []);
    const metaLine = h("div", { class: "ia-meta-line" },
        h("span", { title: T("metaReported") }, "📡", rec.reportedAt || "—"),
        h("span", { title: T("metaSaved") }, "💾", fmtDateTime(rec.savedAt)),
        h("span", { title: T("metaAge") }, "⏱", ageStr(rec.savedAt) + T("ageSuffix")),
        h("span", { title: T("metaWall") }, "🧱", T("metaWall") + " ", h("strong", { text: String(rec.wallLevel || 0) })),
        h("span", { title: T("metaMemorial") }, "🏛", T("metaMemorial") + ": ", h("strong", { text: rec.hasMemorial ? T("yes") : T("no") })),
    );

    const parts: Array<HTMLElement | null> = [
        detailHeader,
        metaLine,
        buildUnitsSection(rec),
        outsideGrid
        ? h("div", { class: "ia-section" },
              h("div", { class: "ia-section-title", text: T("sectionUnitsOutside") }),
              outsideGrid)
        : null,
        buildResourcesSection(rec),
        buildBuildingsSection(rec),
        buildNotesSection(rec),
        buildActions(rec),
    ];

    state.el.detailScroll.append(...parts.filter((p): p is HTMLElement => p !== null));
}

// ── Sections ──────────────────────────────────────────────────────
function buildUnitsSection(rec: IntelRecord): HTMLElement {
    const adapter = Core.Adapter?.KingAge?.intelSystem;
    const imgs = adapter?.UNIT_IMGS || [];
    const titles = adapter?.UNIT_TITLES || [];
    const units = Array.isArray(rec.units) ? rec.units : [];

    const grid = h("div", { class: "ia-units-grid" });

    for (let i = 0; i < units.length; i++) {
        const val = units[i] || 0;
        if (val === 0) continue;

        const img = imgs[i];
        const label = titles[i] || `u${i}`;

        const cell = h("div", { class: "ia-unit-cell", title: label });
        if (img) cell.appendChild(h("img", { src: img, alt: label }));
        cell.appendChild(h("span", { class: "ia-unit-val", text: fmtNum(val) }));
        grid.appendChild(cell);
    }

    if (!grid.children.length) {
        return h("div", { class: "ia-section" },
            h("div", { class: "ia-section-title", text: T("sectionUnits") }),
            h("div", { class: "ia-detail-empty", text: T("noUnits") }),
        );
    }

    return h("div", { class: "ia-section" },
        h("div", { class: "ia-section-title", text: T("sectionUnits") }),
        grid,
    );
}

function buildUnitGrid(units: number[]): HTMLElement | null {
    const adapter = Core.Adapter?.KingAge?.intelSystem;
    const imgs = adapter?.UNIT_IMGS || [];
    const titles = adapter?.UNIT_TITLES || [];

    const grid = h("div", { class: "ia-units-grid" });
    for (let i = 0; i < units.length; i++) {
        const val = units[i] || 0;
        if (val === 0) continue;
        const img = imgs[i];
        const label = titles[i] || `u${i}`;
        const cell = h("div", { class: "ia-unit-cell", title: label });
        if (img) cell.appendChild(h("img", { src: img, alt: label }));
        cell.appendChild(h("span", { class: "ia-unit-val", text: fmtNum(val) }));
        grid.appendChild(cell);
    }
    return grid.children.length ? grid : null;
}

function buildResourcesSection(rec: IntelRecord): HTMLElement {
    const adapter = Core.Adapter?.KingAge?.intelSystem;
    const resImgs = adapter?.RES_IMGS || [];
    const r = rec.resources || { stone: 0, wood: 0, ore: 0, warehouse: 0 };
    const vals = [r.stone || 0, r.wood || 0, r.ore || 0];
    const labels = [T("resStone"), T("resWood"), T("resOre")];

    const hasAny = vals.some((v) => v > 0) || (r.warehouse || 0) > 0;
    if (!hasAny) {
        return h("div", { class: "ia-section" },
            h("div", { class: "ia-section-title", text: T("sectionResources") }),
            h("div", { class: "ia-detail-empty", text: T("noResources") }),
        );
    }

    const grid = h("div", { class: "ia-res-grid" });
    vals.forEach((v, i) => {
        const cell = h("div", { class: "ia-res-cell", title: labels[i] });
        if (resImgs[i]) cell.appendChild(h("img", { src: resImgs[i], alt: labels[i] }));
        cell.appendChild(h("span", { text: fmtNum(v) }));
        grid.appendChild(cell);
    });

    if ((r.warehouse || 0) > 0) {
        grid.appendChild(h("div", {
            class: "ia-res-warehouse",
            text: `${T("warehouse")} ${fmtNum(r.warehouse)}`,
            title: T("warehouse"),
        }));
    }

    return h("div", { class: "ia-section" },
        h("div", { class: "ia-section-title", text: T("sectionResources") }),
        grid,
    );
}

function buildBuildingsSection(rec: IntelRecord): HTMLElement | null {
    const buildings = Array.isArray(rec.buildings) ? rec.buildings : [];
    if (!buildings.length) return null;

    return h("div", { class: "ia-section" },
        h("div", { class: "ia-section-title", text: `${T("sectionBuildings")} (${buildings.length})` }),
        h("div", { class: "ia-defense-line" },
            ...buildings.map((lvl, i) =>
                h("span", { class: "ia-defense-item", title: `Slot ${i + 1}` },
                    h("strong", { text: String(lvl) }),
                ),
            ),
        ),
    );
}

function buildNotesSection(rec: IntelRecord): HTMLElement {
    const status = h("div", { class: "ia-notes-status", text: T("notesSaved") });

    const ta = h("textarea", {
        class: "ia-notes",
        placeholder: T("notesPlaceholder"),
        rows: "2",
    });
    ta.value = rec.notes || "";

    let blurTimer: ReturnType<typeof setTimeout> | null = null;
    let typingTimer: ReturnType<typeof setTimeout> | null = null;

    const commit = (): void => {
        const text = ta.value;
        if (text === (rec.notes || "")) return;
        state.handlers.onSaveNote?.(rec.villageId, text);
        status.classList.add("is-visible");
        if (blurTimer) clearTimeout(blurTimer);
        blurTimer = setTimeout(() => status.classList.remove("is-visible"), 1200);
    };

    ta.addEventListener("input", () => {
        if (typingTimer) clearTimeout(typingTimer);
        typingTimer = setTimeout(commit, 800);
        ta.style.height = "auto";
        ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
    });

    ta.addEventListener("blur", () => {
        if (typingTimer) {
            clearTimeout(typingTimer);
            typingTimer = null;
        }
        commit();
    });

    requestAnimationFrame(() => {
        ta.style.height = "auto";
        ta.style.height = Math.min(ta.scrollHeight, 140) + "px";
    });

    return h("div", { class: "ia-section" },
        h("div", { class: "ia-section-title", text: T("sectionNotes") }),
        h("div", { class: "ia-notes-wrap" }, status, ta),
    );
}

function buildActions(rec: IntelRecord): HTMLElement {
    const copyBtn = h("button", {
        class: "ia-detail-btn is-primary",
        text: "📋 " + T("copyBB"),
        onclick: async (e: Event) => {
            const adapter = Core.Adapter?.KingAge?.intelSystem;
            if (!adapter?.buildBBReport) return;
            const bb = adapter.buildBBReport(rec);
            const btn = e.target as HTMLButtonElement;
            if (!bb) {
                toast(T("noData"), "err");
                return;
            }
            try {
                await navigator.clipboard.writeText(bb);
                btn.textContent = T("copied");
                setTimeout(() => {
                    btn.textContent = "📋 " + T("copyBB");
                }, 1200);
            } catch {
                toast(T("copyFailed"), "err");
            }
        },
    });

    const jumpBtn = h("button", {
        class: "ia-detail-btn",
        text: "🗺 " + T("jump"),
        onclick: () => state.handlers.onJump?.(rec.villageId),
    });

    const mapBtn = h("button", {
        class: "ia-detail-btn",
        text: "🎯 " + T("viewMap"),
        onclick: () => state.handlers.onViewMap?.(rec.villageId),
    });

    const deleteBtn = h("button", {
        class: "ia-detail-btn is-danger",
        text: "🗑 " + T("delete"),
        onclick: () => {
            if (!confirm(T("deleteConfirm", rec.villageName))) return;
            state.handlers.onDelete?.(rec.villageId);
        },
    });

    return h("div", { class: "ia-detail-actions" },
        copyBtn, jumpBtn, mapBtn,
        h("span", { class: "ia-spacer" }),
        deleteBtn,
    );
}

// ── Selection + navigation ────────────────────────────────────────
function selectRow(vid: string): void {
    state.selectedVid = vid;
    if (state.el.listScroll) {
        for (const row of Array.from(state.el.listScroll.querySelectorAll<HTMLElement>(".ia-row"))) {
            row.classList.toggle("is-selected", row.getAttribute("data-vid") === vid);
        }
    }
    const rec = state.visible.find((r) => r.villageId === vid) || null;
    renderDetail(rec);
}

function navigateRow(delta: number): void {
    if (!state.visible.length) return;
    const idx = state.visible.findIndex((r) => r.villageId === state.selectedVid);
    const nextIdx = idx === -1
        ? (delta > 0 ? 0 : state.visible.length - 1)
        : Math.max(0, Math.min(state.visible.length - 1, idx + delta));
    const nextVid = state.visible[nextIdx]!.villageId;
    selectRow(nextVid);

    const row = state.el.listScroll?.querySelector<HTMLElement>(`.ia-row[data-vid="${nextVid}"]`);
    if (row && typeof row.scrollIntoView === "function") {
        row.scrollIntoView({ block: "nearest" });
    }
}

// ── Refresh list ──────────────────────────────────────────────────
function refreshList(): void {
    renderList(_lastRecords);
    if (state.selectedVid && !state.visible.some((r) => r.villageId === state.selectedVid)) {
        state.selectedVid = state.visible[0]?.villageId || null;
    }
    if (!state.selectedVid && state.visible.length) {
        state.selectedVid = state.visible[0]!.villageId;
    }
    const rec = state.visible.find((r) => r.villageId === state.selectedVid) || null;
    if (state.el.listScroll) {
        for (const row of Array.from(state.el.listScroll.querySelectorAll<HTMLElement>(".ia-row"))) {
            row.classList.toggle("is-selected", row.getAttribute("data-vid") === state.selectedVid);
        }
    }
    renderDetail(rec);
    refreshStats(_lastRecords);
}

// ── Toast ─────────────────────────────────────────────────────────
let _toastTimer: ReturnType<typeof setTimeout> | null = null;

function toast(text: string, kind: "ok" | "err" = "ok"): void {
    if (!state.el.modal) return;
    let t = state.el.modal.querySelector<HTMLElement>(".ia-toast");
    if (!t) {
        t = h("div", { class: "ia-toast" });
        state.el.modal.querySelector(".ia-box")?.appendChild(t);
    }
    t.textContent = text;
    t.className = "ia-toast is-visible " + (kind === "err" ? "is-err" : "is-ok");
    if (_toastTimer) clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => {
        t?.classList.remove("is-visible");
    }, 1800);
}

// ── Public API ────────────────────────────────────────────────────
function open(records: IntelRecord[], handlers: ArchiveHandlers): void {
    if (state.el.modal) return;

    Object.assign(state.handlers, handlers || {});
    state.filters = { query: "", tagType: "", unitType: -1, sortKey: "savedAt", newOnly: false };
    state.selectedVid = null;
    _lastRecords = records || [];

    const modal = buildShell();
    document.body.appendChild(modal);

    if (state.el.search) state.el.search.value = "";
    if (state.el.filterUnit) state.el.filterUnit.value = "-1";
    if (state.el.filterSort) state.el.filterSort.value = "savedAt";
    if (state.el.filterNew) state.el.filterNew.checked = false;

    refreshList();
    setTimeout(() => state.el.search?.focus(), 0);
}

function close(): void {
    if (state.el.modal?.parentNode) {
        state.el.modal.parentNode.removeChild(state.el.modal);
    }
    state.el.modal = null;
    state.el.listScroll = null;
    state.el.detailScroll = null;
    state.el.search = null;
    state.el.filterUnit = null;
    state.el.filterSort = null;
    state.el.filterNew = null;
    state.el.stats = null;
    state.selectedVid = null;
    state.visible = [];
    _lastRecords = [];
    state.handlers = {};
}

function isOpen(): boolean {
    return !!state.el.modal && state.el.modal.isConnected;
}

function refresh(records: IntelRecord[]): void {
    if (!isOpen()) return;
    _lastRecords = records || [];
    refreshList();
}

function getSelectedVid(): string | null {
    return state.selectedVid;
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: IntelArchiveAdapter = {
    MODAL_ID,
    open,
    close,
    isOpen,
    refresh,
    getSelectedVid,
    applyFilters,
    sortReports,
    tagTypeOf,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.intelArchive = adapter;