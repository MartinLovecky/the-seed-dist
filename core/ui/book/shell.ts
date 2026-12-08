// core/ui/book/shell.ts
export { };

import type {
    BookShellApi,
    BookShellBuildOpts,
    BookShellNavOpts,
} from "../../src/ui-types";
import type { StorageApi } from "../../src/types";
import { MODULE_CHAPTER, DATA_CHAPTER } from "./constants";
import type { UIInternal } from "../ui-internal";

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI as UIInternal | undefined;
    const Storage: StorageApi | undefined = Core.Storage;

    if (!UI) {
        console.error("[book-shell] Core.UI not loaded — aborting");
        return;
    }
    if (!Storage) {
        console.error("[book-shell] Core.Storage not loaded — aborting");
        return;
    }

    const BookShell: BookShellApi = {
        _cornerInner: null,

        cornerInner(): string {
            if (!this._cornerInner) {
                this._cornerInner = UI._cornerSVG()
                    .replace(/^<svg[^>]*>/, "")
                    .replace(/<\/svg>$/, "");
            }
            return this._cornerInner;
        },

        decoratePage(page: HTMLElement, { rune = true }: { rune?: boolean } = {}): HTMLElement {
            const inner = this.cornerInner();
            const corners: Array<[string, string]> = [
                ["tl", ""],
                ["tr", "transform:scaleX(-1)"],
                ["bl", "transform:scaleY(-1)"],
                ["br", "transform:scale(-1,-1)"],
            ];
            const cornersHTML = corners
                .map(
                    ([cls, style]) =>
                        `<svg class="sb-corner ${cls}" viewBox="0 0 68 68" fill="none"` +
                        (style ? ` style="${style}"` : "") +
                        `>${inner}</svg>`,
                )
                .join("");
            const runeHTML = rune
                ? `<div class="sb-rune" style="top:50%;left:50%;transform:translate(-50%,-50%);">${UI._runeSVG(200, 0.03)}</div>`
                : "";
            page.insertAdjacentHTML("afterbegin", cornersHTML + runeHTML);
            return page;
        },

        page(side: "l" | "r" = "l", opts?: { rune?: boolean }): HTMLElement {
            const page = document.createElement("div");
            page.className = `sb-page sb-page-${side} flipping-in`;
            return this.decoratePage(page, opts);
        },

        build(opts: BookShellBuildOpts): HTMLElement {
            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";
            const book = document.createElement("div");
            book.className = "sb-book";

            const coverL = document.createElement("div");
            coverL.className = "sb-cover sb-cover-l";

            const pages = document.createElement("div");
            pages.className = "sb-pages";

            const pageEl = this.page("l");
            const content = document.createElement("div");
            content.className = "sb-content";

            if (opts.title || opts.subtitle) {
                const hdr = document.createElement("div");
                hdr.className = "sb-page-hdr";
                hdr.innerHTML =
                    `<div class="sb-page-title">${opts.title || ""}</div>` +
                    (opts.subtitle ? `<div class="sb-page-sub">${opts.subtitle}</div>` : "");
                content.appendChild(hdr);
            }

            opts.body(content);

            const num = document.createElement("div");
            num.className = "sb-pgnum l";
            num.textContent = String(opts.pageNum);

            pageEl.appendChild(content);
            pageEl.appendChild(num);
            pages.appendChild(pageEl);

            const coverR = document.createElement("div");
            coverR.className = "sb-cover sb-cover-r";

            book.append(coverL, pages, coverR);
            wrap.appendChild(book);
            wrap.appendChild(this.nav({
                page: opts.page,
                prev: opts.prev,
                next: opts.next,
                nextDisabled: opts.nextDisabled,
                home: opts.home,
                data: opts.data,
            }));

            return wrap;
        },

        darkPage(opts: { children: HTMLElement[]; nav: BookShellNavOpts }): HTMLElement {
            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";
            const book = document.createElement("div");
            book.className = "sb-book";
            const pages = document.createElement("div");
            pages.className = "sb-pages";
            pages.style.cssText = "background:#0b1220;border:0;";
            const page = document.createElement("div");
            page.className = "sb-page sb-page-l";
            page.style.cssText =
                "display:flex;flex-direction:column;" +
                "background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);" +
                "padding:24px 28px 32px;border:0;color:#e5edf8;";
            page.append(...opts.children);
            pages.appendChild(page);
            book.appendChild(pages);
            wrap.append(book, this.nav(opts.nav));
            return wrap;
        },

        nav(opts: BookShellNavOpts): HTMLElement {
            const { page, prev, next, nextDisabled, home = true, data = true } = opts;
            const nav = document.createElement("div");
            nav.className = "sb-nav";

            if (home) {
                const b = document.createElement("button");
                b.className = "sb-nav-btn home";
                b.textContent = "⌂ Home";
                b.addEventListener("click", () => UI._flipTo(MODULE_CHAPTER));
                nav.appendChild(b);
            }

            if (prev === null) {
                const b = document.createElement("button");
                b.className = "sb-nav-btn";
                b.textContent = "◀ Previous";
                b.disabled = true;
                nav.appendChild(b);
            } else if (prev !== undefined) {
                const b = document.createElement("button");
                b.className = "sb-nav-btn";
                b.textContent = "◀ Previous";
                const target = prev;
                b.addEventListener("click", () => UI._flipTo(target));
                nav.appendChild(b);
            }

            nav.appendChild(this.sizeBtn());
            if (data) nav.appendChild(this.dataBtn());

            if (nextDisabled) {
                const b = document.createElement("button");
                b.className = "sb-nav-btn";
                b.textContent = "Next ▶";
                b.disabled = true;
                nav.appendChild(b);
            } else if (next !== undefined) {
                const b = document.createElement("button");
                b.className = "sb-nav-btn";
                b.textContent = "Next ▶";
                const target = next;
                b.addEventListener("click", () => UI._flipTo(target));
                nav.appendChild(b);
            }

            const center = document.createElement("div");
            center.className = "sb-nav-center";
            const parts = String(page).split("·").map((s) => s.trim());
            const chapterPart = parts[0] || "";
            const pagePart = parts.slice(1).join(" · ") || "";
            center.innerHTML =
                `<div class="sb-nav-title">The Seed · Control Center</div>` +
                `<div class="sb-nav-page">${chapterPart}${pagePart ? " · " + pagePart : ""}</div>`;
            nav.appendChild(center);

            return nav;
        },

        sizeBtn(): HTMLButtonElement {
            const current = Storage.get<string>("uiSize", "size-1080");
            const btn = document.createElement("button");
            btn.className = "sb-size-btn" + (current === "size-2k" ? " active-2k" : "");
            btn.textContent = current === "size-2k" ? "2K" : "1080p";
            btn.title = "Toggle panel size";
            btn.addEventListener("click", () => {
                const panel = document.getElementById("kes-panel");
                if (!panel) return;
                const next = panel.classList.contains("size-2k") ? "size-1080" : "size-2k";
                panel.classList.remove("size-1080", "size-2k");
                panel.classList.add(next);
                Storage.set("uiSize", next);
                btn.textContent = next === "size-2k" ? "2K" : "1080p";
                btn.className = "sb-size-btn" + (next === "size-2k" ? " active-2k" : "");
            });
            return btn;
        },

        dataBtn(): HTMLButtonElement {
            const b = document.createElement("button");
            b.className = "sb-nav-btn";
            b.textContent = "🗄 Data";
            b.title = "Open Data Management";
            b.addEventListener("click", () => UI._flipTo(DATA_CHAPTER));
            return b;
        },
    };

    Core.BookShell = BookShell;
})();