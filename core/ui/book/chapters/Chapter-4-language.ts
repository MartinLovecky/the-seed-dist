// core/ui/book/chapters/Chapter-4-language.ts
export { };

import "../../../src/types";
import {
    getRegisteredI18nModules,
    getGlobalDefaultLang,
    setGlobalDefault,
    setModuleLangExternally,
    getModuleLangSetting,
    effectiveModuleLang,
    detectGameLang,
    type Lang,
    type LangSetting,
} from "../../../src/i18n";
import { BOB_CHAPTER, DATA_CHAPTER } from "../constants";
import type { UIInternal, UIToggleCb } from "../../ui-internal";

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

const LANG_LABELS: Record<Lang, string> = {
    cs: "Čeština",
    en: "English",
};

function labelFor(lang: Lang): string {
    return LANG_LABELS[lang] ?? lang.toUpperCase();
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const BookShell: BookShellRef | undefined = Core.BookShell;

    if (!UI || !BookShell) {
        console.error("[Chapter-4-language] missing Core deps — aborting");
        return;
    }

    Object.assign(UI, {
        _renderLanguage(
            _chapter: number,
            _updateCbs: UIToggleCb[],
            _totalEl: HTMLElement,
        ): HTMLElement {
            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";

            const book = document.createElement("div");
            book.className = "sb-book";

            const pages = document.createElement("div");
            pages.className = "sb-pages";
            pages.style.background = "#0b1220";
            pages.style.border = "0";

            const page = document.createElement("div");
            page.className = "sb-page sb-page-l";
            page.style.cssText =
                "display:flex;flex-direction:column;" +
                "background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);" +
                "padding:24px 28px 32px;border:0;color:#e5edf8;";

            const topbar = document.createElement("div");
            topbar.className = "lang-topbar";
            topbar.innerHTML = `
                <div class="lang-logo">🌐</div>
                <div class="lang-title-block">
                    <div class="lang-title">Language</div>
                    <div class="lang-subtitle">Per-module display language</div>
                </div>
            `;
            page.appendChild(topbar);

            // ── Global default ─────────────────────────────────
            const defaultSection = document.createElement("div");
            defaultSection.className = "lang-section";

            const defaultTitle = document.createElement("div");
            defaultTitle.className = "lang-section-title";
            defaultTitle.innerHTML = `<span class="lang-rune">✦</span> Default for all modules`;
            defaultSection.appendChild(defaultTitle);

            const defaultRow = document.createElement("div");
            defaultRow.className = "lang-row";

            const defaultLbl = document.createElement("div");
            defaultLbl.className = "lang-label";
            defaultLbl.textContent = "Default language";

            const defaultSel = document.createElement("select");
            defaultSel.className = "lang-sel";

            const detected = detectGameLang();
            const autoOpt = document.createElement("option");
            autoOpt.value = "auto";
            autoOpt.textContent = `Auto-detect (currently: ${labelFor(detected)})`;
            defaultSel.appendChild(autoOpt);

            for (const code of ["cs", "en"] as const) {
                const o = document.createElement("option");
                o.value = code;
                o.textContent = labelFor(code);
                defaultSel.appendChild(o);
            }

            defaultSel.value = getGlobalDefaultLang();

            defaultSel.addEventListener("change", () => {
                setGlobalDefault(defaultSel.value as LangSetting);
                renderModuleRows();
            });

            defaultRow.appendChild(defaultLbl);
            defaultRow.appendChild(defaultSel);
            defaultSection.appendChild(defaultRow);
            page.appendChild(defaultSection);

            // ── Per-module overrides ───────────────────────────
            const modSection = document.createElement("div");
            modSection.className = "lang-section";

            const modTitle = document.createElement("div");
            modTitle.className = "lang-section-title";
            modTitle.innerHTML = `<span class="lang-rune">✧</span> Module overrides`;
            modSection.appendChild(modTitle);

            const modList = document.createElement("div");
            modList.className = "lang-mod-list";
            modSection.appendChild(modList);
            page.appendChild(modSection);

            const renderModuleRows = (): void => {
                modList.innerHTML = "";
                const ids = getRegisteredI18nModules();

                if (!ids.length) {
                    const empty = document.createElement("div");
                    empty.className = "lang-empty";
                    empty.textContent =
                        "No modules have initialized i18n yet. " +
                        "Visit a page where a module runs to register it here.";
                    modList.appendChild(empty);
                    return;
                }

                for (const id of ids.sort()) {
                    const row = document.createElement("div");
                    row.className = "lang-mod-row";

                    const info = document.createElement("div");
                    info.className = "lang-mod-info";

                    const name = document.createElement("div");
                    name.className = "lang-mod-name";
                    name.textContent = id;

                    const hint = document.createElement("div");
                    hint.className = "lang-mod-hint";
                    const eff = effectiveModuleLang(id);
                    hint.textContent = `Effective: ${labelFor(eff)}`;

                    info.appendChild(name);
                    info.appendChild(hint);

                    const sel = document.createElement("select");
                    sel.className = "lang-sel";

                    const autoM = document.createElement("option");
                    autoM.value = "auto";
                    autoM.textContent = "Use default";
                    sel.appendChild(autoM);

                    for (const code of ["cs", "en"] as const) {
                        const o = document.createElement("option");
                        o.value = code;
                        o.textContent = labelFor(code);
                        sel.appendChild(o);
                    }

                    sel.value = getModuleLangSetting(id);

                    sel.addEventListener("change", () => {
                        setModuleLangExternally(id, sel.value as LangSetting);
                        renderModuleRows();
                    });

                    row.appendChild(info);
                    row.appendChild(sel);
                    modList.appendChild(row);
                }
            };

            renderModuleRows();

            const footerNote = document.createElement("div");
            footerNote.className = "lang-footer-note";
            footerNote.textContent =
                "Only modules using the shared i18n runtime are listed. " +
                "Changes take effect on the next page load or when the module re-runs.";
            page.appendChild(footerNote);

            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);

            wrap.appendChild(BookShell.nav({
                page: "Chapter IV — Language",
                prev: BOB_CHAPTER,
                next: DATA_CHAPTER,
            }));

            return wrap;
        },
    } as Partial<UIInternal>);
})();