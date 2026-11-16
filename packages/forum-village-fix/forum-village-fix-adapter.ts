// packages/forum-village-fix/forum-village-fix-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const FIXED_ATTR = "villageFixed";

// ── Public types ──────────────────────────────────────────────────
export type VillageIdResolver = () => string | null;

export interface ForumVillageFixAdapter {
    detectCurrentVillageId(): string;
    fixAll(villageId: string): void;
    startObserver(getVillageId: VillageIdResolver): void;
    stopObserver(): void;
    restoreLinks(): void;
    cleanup(): void;
}

// ── Observer state ────────────────────────────────────────────────
let observer: MutationObserver | null = null;

// ── Village ID detection ──────────────────────────────────────────
function detectCurrentVillageId(): string {
    const urlParams = new URLSearchParams(location.search);
    const urlVid = urlParams.get("village");
    if (urlVid && /^\d+$/.test(urlVid)) return urlVid;

    try {
        const w = window as unknown as {
            game_data?: { village?: { id?: string | number } };
        };
        const gid = w.game_data?.village?.id;
        if (gid) return String(gid);
    } catch { /* ignore */ }

    const dropdown = document.getElementById("village_drop_down") as HTMLSelectElement | null;
    if (dropdown?.value && /^\d+$/.test(dropdown.value)) {
        return dropdown.value;
    }

    const headerLink = document.querySelector<HTMLAnchorElement>(
        '.villageName a[href*="village="], ' +
        '#village_header a[href*="village="], ' +
        'a[href*="s=overview_villages&village="]',
    );
    if (headerLink) {
        const href = headerLink.getAttribute("href") ?? "";
        const m = href.match(/village=(\d+)/);
        if (m) return m[1];
    }

    try {
        const w = window as unknown as {
            village_id?: string | number;
            currentVillage?: string | number;
        };
        if (typeof w.village_id !== "undefined" && /^\d+$/.test(String(w.village_id))) {
            return String(w.village_id);
        }
        if (typeof w.currentVillage !== "undefined" && /^\d+$/.test(String(w.currentVillage))) {
            return String(w.currentVillage);
        }
    } catch { /* ignore */ }

    try {
        for (const script of Array.from(document.querySelectorAll<HTMLScriptElement>("script:not([src])"))) {
            const match = (script.textContent ?? "").match(/\bvillage\s*=\s*['"]?(\d+)['"]?[;,]/);
            if (match) return match[1];
        }
    } catch { /* ignore */ }

    return "";
}

// ── Link fixing ───────────────────────────────────────────────────
function fixAll(villageId: string): void {
    if (!villageId) return;

    document.querySelectorAll<HTMLAnchorElement>('a[href*="village="]').forEach((link) => {
        if (link.dataset[FIXED_ATTR] === "1") return;

        const href = link.getAttribute("href");
        if (!href) return;

        if (href.includes("village=&") || href.includes("village=&amp;")) {
            link.setAttribute(
                "href",
                href.replace(/village=(&(?:amp;)?)?/, "village=" + villageId + "&"),
            );
            link.dataset[FIXED_ATTR] = "1";
        }
    });
}

// ── Observer ──────────────────────────────────────────────────────
function startObserver(getVillageId: VillageIdResolver): void {
    if (observer) return;

    observer = new MutationObserver(() => {
        const vid = getVillageId();
        if (vid) fixAll(vid);
    });
    observer.observe(document.body, { childList: true, subtree: true });
}

function stopObserver(): void {
    if (observer) {
        observer.disconnect();
        observer = null;
    }
}

// ── Cleanup ───────────────────────────────────────────────────────
function restoreLinks(): void {
    document
        .querySelectorAll<HTMLAnchorElement>(`a[data-village-fixed="1"]`)
        .forEach((link) => {
            const href = link.getAttribute("href");
            if (href) {
                link.setAttribute("href", href.replace(/village=\d+&/, "village=&"));
            }
            delete link.dataset[FIXED_ATTR];
        });
}

function cleanup(): void {
    stopObserver();
    restoreLinks();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: ForumVillageFixAdapter = {
    detectCurrentVillageId,
    fixAll,
    startObserver,
    stopObserver,
    restoreLinks,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.forumVillageFix = adapter;