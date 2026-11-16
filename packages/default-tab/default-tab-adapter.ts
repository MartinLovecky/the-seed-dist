// packages/default-tab/default-tab-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const FIXED_ATTR = "defaultTabFixed";
const ORIG_ATTR = "defaultTabOrig";

// ── Public types ──────────────────────────────────────────────────
export interface DefaultTabAdapter {
    fixLinks(): void;
    restoreLinks(): void;
    startObserver(): void;
    stopObserver(): void;
}

// ── Observer state ────────────────────────────────────────────────
let observer: MutationObserver | null = null;

// ── Link fixers ───────────────────────────────────────────────────
function fixLinks(): void {
    const links = document.querySelectorAll<HTMLAnchorElement>(
        'a[href*="s=overview_villages"]',
    );
    for (const a of Array.from(links)) {
        if (
            a.closest("#kes-root") ||
            a.closest('[id^="ara_"]') ||
            a.closest('[id^="fksp_"]')
        ) continue;

        if (a.dataset[FIXED_ATTR] === "1") continue;

        const href = a.getAttribute("href");
        if (href && href.includes("s=overview_villages") && !/[?&]m=/.test(href)) {
            a.dataset[ORIG_ATTR] = href;
            const fixed = href.includes("?")
                ? href.replace("s=overview_villages", "s=overview_villages&m=2")
                : href + "&m=2";
            a.setAttribute("href", fixed);
            a.dataset[FIXED_ATTR] = "1";
        }
    }
}

function restoreLinks(): void {
    document
        .querySelectorAll<HTMLAnchorElement>('a[data-default-tab-fixed="1"]')
        .forEach((a) => {
            const orig = a.dataset[ORIG_ATTR];
            if (orig) a.setAttribute("href", orig);
            delete a.dataset[FIXED_ATTR];
            delete a.dataset[ORIG_ATTR];
        });
}

function startObserver(): void {
    if (observer) return;
    const target =
        document.querySelector("#header") ??
        document.querySelector(".header") ??
        document.body;
    if (!target) return;
    observer = new MutationObserver(() => fixLinks());
    observer.observe(target, { childList: true, subtree: true });
}

function stopObserver(): void {
    if (observer) {
        observer.disconnect();
        observer = null;
    }
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: DefaultTabAdapter = {
    fixLinks,
    restoreLinks,
    startObserver,
    stopObserver,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.defaultTab = adapter;