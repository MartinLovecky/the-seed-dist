// core/ui/book/chapters/Chapter-1-modules.ts 
export { };

import type { UIApi, UIToggleCb } from "../../../src/ui-types";
import type { ModulesApi, ModuleDefinition } from "../../../src/modules";
import type { StorageApi } from "../../../src/types";
import { buildContext } from "../../../src/context";
import { MARKET_CHAPTER } from "../constants";

interface BookShellRef {
    nav(opts: {
        page: string;
        prev?: number | null;
        next?: number;
        nextDisabled?: boolean;
        home?: boolean;
        data?: boolean;
    }): HTMLElement;
}

interface ChapterOneState {
    _scSearch: string;
    _scChip: string;
    _scStatus: "all" | "enabled" | "disabled";
    _scKeyHandler?: ((e: KeyboardEvent) => void) | null;
    isOpen: boolean;
    close(): void;
    render(): void;
    _renderModuleList(container: HTMLElement): void;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const Modules: ModulesApi | undefined = Core.Modules;
    const Storage: StorageApi | undefined = Core.Storage;
    const BookShell: BookShellRef | undefined = Core.BookShell;

    if (!UI || !Modules || !Storage || !BookShell) {
        console.error("[Chapter-1] missing Core deps — aborting");
        return;
    }

    const S = UI as unknown as ChapterOneState;

    Object.assign(UI, {
        _makeModItem(m: ModuleDefinition, _updateCbs: UIToggleCb[]): HTMLElement {
            const on = Modules.isEnabled(m.id);
            const item = document.createElement("div");
            item.className = "sb-mod" + (on ? " is-on" : "");
            item.dataset.modId = m.id;
            item.title = m.description || "";

            const nameEl = document.createElement("div");
            nameEl.className = "sb-mod-name";
            nameEl.textContent = m.title || m.id;

            const seal = document.createElement("div");
            seal.className = "sb-seal";
            seal.textContent = on ? "✦" : "·";

            item.appendChild(nameEl);
            item.appendChild(seal);
            return item;
        },

        _makeGroup(
            grp: { ids: string[]; label: string; rune?: string; cols?: number; note?: string },
            updateCbs: UIToggleCb[],
        ): HTMLElement | null {
            const mods = grp.ids
                .map((id) => Modules.registry.get(id))
                .filter((m): m is ModuleDefinition => Boolean(m));
            if (!mods.length) return null;

            const enabledCount = (): number => mods.filter((m) => Modules.isEnabled(m.id)).length;
            const wrap = document.createElement("div");
            wrap.className = "sb-group";
            const hdr = document.createElement("div");
            hdr.className = "sb-group-hdr";
            const nameEl = document.createElement("div");
            nameEl.className = "sb-group-name";
            nameEl.innerHTML = `<span class="sb-group-rune">${grp.rune || "✦"}</span> ${grp.label}`;
            const ct = document.createElement("div");
            ct.className = "sb-group-ct";
            ct.textContent = `${enabledCount()} / ${mods.length} awakened`;

            hdr.appendChild(nameEl);
            hdr.appendChild(ct);
            wrap.appendChild(hdr);

            updateCbs.push(() => {
                ct.textContent = `${enabledCount()} / ${mods.length} awakened`;
            });

            const grid = document.createElement("div");
            grid.className = `sb-grid sbg${grp.cols || 5}`;
            mods.forEach((m) => grid.appendChild((this as UIApi)._makeModItem(m, updateCbs)));
            wrap.appendChild(grid);

            if (grp.note) {
                const note = document.createElement("div");
                note.className = "sb-note";
                note.textContent = grp.note;
                wrap.appendChild(note);
            }
            return wrap;
        },

        _renderModulesSpread(_updateCbs: UIToggleCb[], _totalEl: HTMLElement): HTMLElement {
            const allMods = Array.from(Modules.registry.values());
            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";
            const book = document.createElement("div");
            book.className = "sb-book";
            const pages = document.createElement("div");
            pages.className = "sb-pages";
            const page = document.createElement("div");
            page.className = "sb-page sb-page-l";
            page.style.cssText = "display:flex;flex-direction:column;";

            const topbar = document.createElement("div");
            topbar.className = "sc-topbar";
            topbar.innerHTML = `
                <div class="sc-logo">⟠</div>
                <div class="sc-title-block">
                    <div class="sc-title">THE SEED</div>
                    <div class="sc-subtitle">Strategy Control Center</div>
                </div>
                <div class="sc-online">ONLINE</div>
            `;
            page.appendChild(topbar);

            const total = allMods.length;
            const enabled = allMods.filter((m) => Modules.isEnabled(m.id)).length;
            const disabled = total - enabled;

            const stats = document.createElement("div");
            stats.className = "sc-stats";
            stats.innerHTML = `
                <div class="sc-stat">
                    <div class="sc-stat-label">Total</div>
                    <div class="sc-stat-value">${total}</div>
                    <div class="sc-stat-foot">Modules</div>
                </div>
                <div class="sc-stat enabled">
                    <div class="sc-stat-label">Enabled</div>
                    <div class="sc-stat-value">${enabled}</div>
                    <div class="sc-stat-foot">Active</div>
                </div>
                <div class="sc-stat disabled">
                    <div class="sc-stat-label">Disabled</div>
                    <div class="sc-stat-value">${disabled}</div>
                    <div class="sc-stat-foot">Inactive</div>
                </div>
            `;
            page.appendChild(stats);

            const searchWrap = document.createElement("div");
            searchWrap.className = "sc-search-wrap";
            searchWrap.innerHTML = `
                <span class="sc-search-icon">🔍</span>
                <input type="text" class="sc-search" placeholder="Search modules by name or description…" value="${S._scSearch || ""}">
                <span class="sc-search-hint">Ctrl K</span>
            `;
            page.appendChild(searchWrap);

            const listContainer = document.createElement("div");
            listContainer.className = "sc-list";

            const searchInput = searchWrap.querySelector<HTMLInputElement>(".sc-search")!;
            searchInput.addEventListener("input", () => {
                S._scSearch = searchInput.value.toLowerCase();
                S._renderModuleList(listContainer);
            });

            if (!S._scKeyHandler) {
                S._scKeyHandler = (e: KeyboardEvent) => {
                    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && S.isOpen) {
                        e.preventDefault();
                        document.querySelector<HTMLInputElement>("#kes-panel .sc-search")?.focus();
                    }
                };
                document.addEventListener("keydown", S._scKeyHandler);
            }

            const chips = document.createElement("div");
            chips.className = "sc-chips";
            const chipDefs: Array<{ id: string; label: string }> = [
                { id: "all", label: "All modules" },
                { id: "combat", label: "Combat" },
                { id: "map", label: "Map" },
                { id: "premium", label: "Premium" },
                { id: "other", label: "Utilities" },
            ];
            chipDefs.forEach((c) => {
                const chip = document.createElement("button");
                chip.className = "sc-chip" + (S._scChip === c.id ? " active" : "");
                chip.textContent = c.label;
                chip.addEventListener("click", () => {
                    S._scChip = c.id;
                    chips.querySelectorAll(".sc-chip").forEach((el) => el.classList.remove("active"));
                    chip.classList.add("active");
                    S._renderModuleList(listContainer);
                });
                chips.appendChild(chip);
            });
            page.appendChild(chips);

            // ── Status filter chips (All / Enabled / Disabled) ──
            const statusChips = document.createElement("div");
            statusChips.className = "sc-chips";
            const statusDefs: Array<{ id: "all" | "enabled" | "disabled"; label: string }> = [
                { id: "all", label: "All" },
                { id: "enabled", label: "Enabled" },
                { id: "disabled", label: "Disabled" },
            ];
            statusDefs.forEach((s) => {
                const chip = document.createElement("button");
                chip.className = "sc-chip" + (S._scStatus === s.id ? " active" : "");
                chip.textContent = s.label;
                chip.addEventListener("click", () => {
                    S._scStatus = s.id;
                    statusChips.querySelectorAll(".sc-chip").forEach((el) => el.classList.remove("active"));
                    chip.classList.add("active");
                    S._renderModuleList(listContainer);
                });
                statusChips.appendChild(chip);
            });
            page.appendChild(statusChips);

            page.appendChild(listContainer);
            S._renderModuleList(listContainer);

            const actRow = document.createElement("div");
            actRow.style.cssText = "display:flex;justify-content:flex-end;gap:8px;padding-top:14px;flex-shrink:0;";
            const resetBtn = document.createElement("button");
            resetBtn.className = "sb-btn";
            resetBtn.textContent = "Restore All";
            resetBtn.addEventListener("click", () => {
                Storage.del(Modules.settingsKey);
                (Modules as unknown as { _cachedSettings: unknown })._cachedSettings = null;
                S.render();
                Modules.runAll(buildContext());
            });
            const closeBtn = document.createElement("button");
            closeBtn.className = "sb-btn is-danger";
            closeBtn.textContent = "✕ Seal";
            closeBtn.addEventListener("click", () => S.close());
            actRow.appendChild(resetBtn);
            actRow.appendChild(closeBtn);
            page.appendChild(actRow);

            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);

            wrap.appendChild(BookShell.nav({
                page: "Chapter I — The Enchantments",
                prev: null,
                next: MARKET_CHAPTER,
                home: false,
            }));

            return wrap;
        },

        _renderModuleList(container: HTMLElement): void {
            const allMods = Array.from(Modules.registry.values());
            const q = (S._scSearch || "").trim();
            const chip = S._scChip || "all";
            const status = S._scStatus || "all";

            const iconFor = (mod: ModuleDefinition): string => {
                const g = mod.group || "other";
                const map: Record<string, string> = {
                    standard: "✦", combat: "⚔", map: "✧", premium: "✪", other: "⚒",
                };
                return map[g] || "·";
            };

            const filtered = allMods.filter((m) => {
                if (chip !== "all" && (m.group || "other") !== chip) return false;
                if (status === "enabled" && !Modules.isEnabled(m.id)) return false;
                if (status === "disabled" && Modules.isEnabled(m.id)) return false;
                if (!q) return true;
                const hay = `${m.title || ""} ${m.description || ""}`.toLowerCase();
                return hay.includes(q);
            });

            container.innerHTML = "";

            if (!filtered.length) {
                const empty = document.createElement("div");
                empty.className = "sc-empty";
                empty.textContent = "No modules match your search.";
                container.appendChild(empty);
                return;
            }

            filtered.forEach((m) => {
                const on = Modules.isEnabled(m.id);
                const row = document.createElement("div");
                row.className = "sc-mod" + (on ? " is-on" : "");
                row.dataset.modId = m.id;

                const icon = document.createElement("div");
                icon.className = "sc-mod-icon";
                icon.textContent = iconFor(m);

                const info = document.createElement("div");
                info.className = "sc-mod-info";
                const nameEl = document.createElement("div");
                nameEl.className = "sc-mod-name";
                nameEl.textContent = m.title || m.id;
                const descEl = document.createElement("div");
                descEl.className = "sc-mod-desc";
                descEl.textContent = m.description || "";
                info.appendChild(nameEl);
                info.appendChild(descEl);

                const badge = document.createElement("div");
                badge.className = "sc-mod-badge";
                badge.textContent = on ? "Enabled" : "Disabled";

                row.appendChild(icon);
                row.appendChild(info);
                row.appendChild(badge);

                row.addEventListener("click", () => {
                    Modules.toggle(m.id);
                    const nowOn = Modules.isEnabled(m.id);
                    row.classList.toggle("is-on", nowOn);
                    badge.textContent = nowOn ? "Enabled" : "Disabled";

                    const e = allMods.filter((x) => Modules.isEnabled(x.id)).length;
                    const t = allMods.length;
                    const statsEl = document.querySelector("#kes-panel .sc-stats");
                    if (statsEl) {
                        const en = statsEl.querySelector(".sc-stat.enabled .sc-stat-value");
                        const dis = statsEl.querySelector(".sc-stat.disabled .sc-stat-value");
                        if (en) en.textContent = String(e);
                        if (dis) dis.textContent = String(t - e);
                    }

                    Modules.runAll(buildContext());
                });

                container.appendChild(row);
            });
        },
    } as Partial<UIApi>);
})();