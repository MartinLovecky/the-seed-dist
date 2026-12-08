// core/ui/book/chapters/Chapter-3-bob.ts
export { };

import type { ModulesApi } from "../../../src/types";
import { MARKET_CHAPTER, LANGUAGE_CHAPTER } from "../constants";
import type { UIInternal, UIToggleCb } from "../../ui-internal";

interface BobOpts {
    showAllBuildings: boolean;
    hideMaxLevelBuilding: boolean;
    highlightRow: boolean;
    showNumberOfDays: boolean;
    showNumberInsteadOfTomorrow: boolean;
    showMissingResourcesIncrementaly: boolean;
    shiftWindow: boolean;
    automaticallyAddMiller: boolean;
    showAllLinksInPA: boolean;
    removeAwesomePremiumButtons: boolean;
    changeNotification: boolean;
    dontRefreshOnFullQueue: boolean;
    limitPremiumQueue: number;
    delayForRefresh: number;
    forcedLanguage: string;
    selectUCS: boolean;
    [key: string]: unknown;
}

interface BobBuilderBridge {
    load(): BobOpts;
    save(opts: BobOpts): void;
    getLanguageList(): Record<string, string>;
}

interface BobQueuePanel {
    QUEUE_PANEL_ID: string;
    mountQueuePanel(opts: {
        handlers: { onClose?(): void; onSavePosition?(left: string, top: string): void };
        savedPos: { left: string; top: string } | null;
    }): HTMLElement | null;
    openQueuePanel(): void;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const Modules: ModulesApi | undefined = Core.Modules;
    const BookShell = Core.BookShell;

    if (!UI || !Modules || !BookShell) {
        console.error("[Chapter-3] missing Core deps — aborting");
        return;
    }

    Object.assign(UI, {
        _renderBobBuilder(
            _chapter: number,
            _updateCbs: UIToggleCb[],
            _totalEl: HTMLElement,
        ): HTMLElement {
            const Bob = (window as unknown as { __SEED_BobBuilder_Opts?: BobBuilderBridge })
                .__SEED_BobBuilder_Opts;
            const opts = Bob ? Bob.load() : null;
            const langList = Bob && opts ? Bob.getLanguageList() : { "-": "Auto-detect" };

            const topbar = document.createElement("div");
            topbar.className = "bob-topbar";
            topbar.innerHTML = `
                <div class="bob-logo">⚒</div>
                <div class="bob-title-block">
                    <div class="bob-title">Bob the Builder</div>
                    <div class="bob-subtitle">Auto-build queue · Settings</div>
                </div>
                <button id="bob-open-queue-btn" class="sb-btn is-sm" style="margin-left:auto;align-self:flex-start;">
                    📋 View queue
                </button>
            `;

            topbar.querySelector("#bob-open-queue-btn")?.addEventListener("click", () => {
                const a = Core.Adapter?.KingAge?.bobTheBuilder as unknown as BobQueuePanel | undefined;
                if (!a) return;

                if (!document.getElementById(a.QUEUE_PANEL_ID)) {
                    const saved = Modules.getModuleData<{ left: string; top: string } | null>(
                        "bob-the-builder",
                        "queuePanelPos",
                        null,
                    );
                    a.mountQueuePanel({
                        handlers: {
                            onClose() { /* no-op */ },
                            onSavePosition(left: string, top: string) {
                                Modules.setModuleData("bob-the-builder", "queuePanelPos", { left, top });
                            },
                        },
                        savedPos: saved && typeof saved === "object" ? saved : null,
                    });
                }
                a.openQueuePanel();
                UI.close();
            });

            if (!Bob || !opts) {
                const empty = document.createElement("div");
                empty.className = "bob-empty";
                empty.style.flex = "1";
                empty.innerHTML = `
                    <div class="bob-empty-icon">⚒</div>
                    <div class="bob-empty-title">Bob the Builder is sleeping.</div>
                    <div class="bob-empty-hint">
                        Enable him in <strong style="color:#7dd3fc;">Chapter I → Other</strong>,
                        then return to wake the mason's settings.
                    </div>
                `;
                return BookShell.darkPage({
                    children: [topbar, empty],
                    nav: {
                        page: "Chapter III — Bob the Builder · Page 3",
                        prev: MARKET_CHAPTER,
                        next: LANGUAGE_CHAPTER
                    },
                });
            }

            const scroll = document.createElement("div");
            scroll.className = "bob-scroll";
            const persist = (): void => Bob.save(opts);

            const makeSection = (title: string, rune?: string): HTMLElement => {
                const section = document.createElement("div");
                section.className = "bob-section";
                const h = document.createElement("div");
                h.className = "bob-section-title";
                h.innerHTML = `<span class="bob-section-rune">${rune || "✦"}</span> ${title}`;
                section.appendChild(h);
                return section;
            };

            const addToggleRow = (section: HTMLElement, key: keyof BobOpts, label: string): void => {
                const row = document.createElement("div");
                row.className = "bob-row";

                const seal = document.createElement("div");
                seal.className = "bob-seal" + (opts[key] ? " on" : "");
                seal.textContent = opts[key] ? "✓" : "";
                seal.title = opts[key] ? "Disable" : "Enable";

                const lbl = document.createElement("div");
                lbl.className = "bob-label";
                lbl.textContent = label;

                const flip = (): void => {
                    opts[key] = !opts[key] as never;
                    persist();
                    seal.className = "bob-seal" + (opts[key] ? " on" : "");
                    seal.textContent = opts[key] ? "✓" : "";
                    seal.title = opts[key] ? "Disable" : "Enable";
                };
                seal.addEventListener("click", flip);
                lbl.addEventListener("click", flip);

                row.appendChild(seal);
                row.appendChild(lbl);
                section.appendChild(row);
            };

            const addNumberRow = (
                section: HTMLElement,
                key: keyof BobOpts,
                label: string,
                suffix?: string,
                min?: number,
                max?: number,
            ): void => {
                const row = document.createElement("div");
                row.className = "bob-row";

                const lbl = document.createElement("div");
                lbl.className = "bob-label";
                lbl.textContent = label;

                const inp = document.createElement("input");
                inp.type = "number";
                inp.className = "bob-num";
                inp.value = String(opts[key] ?? 0);
                if (typeof min === "number") inp.min = String(min);
                if (typeof max === "number") inp.max = String(max);
                inp.addEventListener("input", () => {
                    let v = parseInt(inp.value, 10);
                    if (isNaN(v)) return;
                    if (typeof min === "number") v = Math.max(min, v);
                    if (typeof max === "number") v = Math.min(max, v);
                    opts[key] = v as never;
                    persist();
                });
                inp.addEventListener("blur", () => { inp.value = String(opts[key] ?? 0); });

                row.appendChild(lbl);
                row.appendChild(inp);
                if (suffix) {
                    const sfx = document.createElement("span");
                    sfx.className = "bob-suffix";
                    sfx.textContent = suffix;
                    row.appendChild(sfx);
                }
                section.appendChild(row);
            };

            const addSelectRow = (
                section: HTMLElement,
                key: keyof BobOpts,
                label: string,
                optionsMap: Record<string, string>,
            ): void => {
                const row = document.createElement("div");
                row.className = "bob-row";

                const lbl = document.createElement("div");
                lbl.className = "bob-label";
                lbl.textContent = label;

                const sel = document.createElement("select");
                sel.className = "bob-sel";
                for (const v in optionsMap) {
                    const o = document.createElement("option");
                    o.value = v;
                    o.textContent = optionsMap[v]!;
                    if (String(opts[key]) === v) o.selected = true;
                    sel.appendChild(o);
                }
                sel.addEventListener("change", () => {
                    opts[key] = sel.value as never;
                    persist();
                });

                row.appendChild(lbl);
                row.appendChild(sel);
                section.appendChild(row);
            };

            const sDisplay = makeSection("Display & Layout", "✧");
            addToggleRow(sDisplay, "showAllBuildings", "Show all buildings in list");
            addToggleRow(sDisplay, "hideMaxLevelBuilding", "Hide buildings of maximum level");
            addToggleRow(sDisplay, "highlightRow", "Highlight queue row under cursor");
            addToggleRow(sDisplay, "showNumberOfDays", 'Display number of days in "Completion" column instead of exact date');
            addToggleRow(sDisplay, "showNumberInsteadOfTomorrow", "Display '+1' instead of 'tomorrow'");
            addToggleRow(sDisplay, "showMissingResourcesIncrementaly", "Summarize missing resources cumulatively");
            addToggleRow(sDisplay, "shiftWindow", "Shift browser window up to hide page header");
            scroll.appendChild(sDisplay);

            const sQueue = makeSection("Queue Behaviour", "⚒");
            addToggleRow(sQueue, "automaticallyAddMiller", "Auto-add Miller when settlers are needed");
            addToggleRow(sQueue, "showAllLinksInPA", "Allow adding to queue while Premium Account is active");
            addToggleRow(sQueue, "removeAwesomePremiumButtons", 'Remove "awesome" Premium buttons');
            addToggleRow(sQueue, "changeNotification", "Notify of queue changes (! mark in page title)");
            addToggleRow(sQueue, "dontRefreshOnFullQueue", "Don't refresh page when queue is full");
            addNumberRow(sQueue, "limitPremiumQueue", "Limit Premium queue depth", "(0 = no limit)", 0, 99);
            scroll.appendChild(sQueue);

            const sTime = makeSection("Time & Refresh", "⏳");
            addNumberRow(sTime, "delayForRefresh", "Auto-refresh interval", "minutes", 1, 60);
            scroll.appendChild(sTime);

            const sLang = makeSection("Language", "✦");
            const langOptions: Record<string, string> = { "-": "Auto-detect from server domain" };
            for (const code in langList) {
                if (code === "-") continue;
                langOptions[code] = langList[code]!;
            }
            addSelectRow(sLang, "forcedLanguage", "Display language", langOptions);
            scroll.appendChild(sLang);
            const footerNote = document.createElement("div");
            footerNote.className = "bob-footer-note";
            footerNote.textContent = "Settings apply to the next page load. Open a building page to see them in effect.";

            return BookShell.darkPage({
                children: [topbar, scroll, footerNote],
                nav: {
                    page: "Chapter III — Bob the Builder · Page 3",
                    prev: MARKET_CHAPTER,
                    next: LANGUAGE_CHAPTER
                },
            });
        },
    } as Partial<UIInternal>);
})();