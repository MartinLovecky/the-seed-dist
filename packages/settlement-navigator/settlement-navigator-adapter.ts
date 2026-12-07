// packages/settlement-navigator/settlement-navigator-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";
import { readVillages, type VillageWithXY } from "./settlement-navigator-store";

// ── Constants ─────────────────────────────────────────────────────
const NAV_BAR_ID = "seed-nav-corridor";

// ── Public types ──────────────────────────────────────────────────
export interface VillageEntry {
    vid: string;
    name: string;
    coords: string;
}

export interface NavBarInfo {
    prevHref: string;
    prevName: string;
    nextHref: string;
    nextName: string;
    position: number;
    total: number;
}

export interface SettlementNavigatorAdapter {
    readonly NAV_BAR_ID: string;

    getCurrentVid(): string;
    getPageParamsSuffix(): string;
    getVillages(): VillageWithXY[];
    // game arrow patching
    patchGameArrows(prevHref: string, nextHref: string): void;

    // custom nav bar
    mountNavBar(info: NavBarInfo): void;
    removeNavBar(): void;

    // remote doc parsing
    playerInfoUrl(villageId: string): string;
    parsePlayerVillagesFromHtml(html: string): VillageEntry[];

    // lifecycle
    cleanup(): void;
}

// ── URL helpers ───────────────────────────────────────────────────
function getCurrentVid(): string {
    try {
        return new URLSearchParams(location.search).get("village") ?? "";
    } catch {
        return "";
    }
}

function getPageParamsSuffix(): string {
    const params = new URLSearchParams(location.search);
    const out: string[] = [];
    for (const [k, v] of params) {
        if (k === "village") continue;
        out.push(`${k}=${encodeURIComponent(v)}`);
    }
    return out.length ? "&" + out.join("&") : "";
}

// ── Game arrow patching ───────────────────────────────────────────
function patchGameArrows(prevHref: string, nextHref: string): void {
    const container = document.querySelector(".villageName");
    if (!container) return;

    // Right arrow(s)
    for (const a of Array.from(container.querySelectorAll<HTMLAnchorElement>("a"))) {
        const img = a.querySelector<HTMLImageElement>("img");
        if (img && (img.getAttribute("src") ?? "").includes("arrow_right")) {
            a.setAttribute("href", nextHref);
        }
    }

    // Left arrow — may or may not be wrapped in an <a>
    for (const img of Array.from(container.querySelectorAll<HTMLImageElement>("img"))) {
        const src = img.getAttribute("src") ?? "";
        if (!src.includes("arrow_left")) continue;

        if (img.parentElement?.tagName === "A") {
            img.parentElement.setAttribute("href", prevHref);
        } else {
            const a = document.createElement("a");
            a.setAttribute("href", prevHref);
            img.parentNode?.insertBefore(a, img);
            a.appendChild(img);
        }
        break;
    }
}

// ── Custom nav bar ────────────────────────────────────────────────
function removeNavBar(): void {
    document.getElementById(NAV_BAR_ID)?.remove();
}

function mountNavBar(info: NavBarInfo): void {
    let bar = document.getElementById(NAV_BAR_ID);
    if (!bar) {
        bar = document.createElement("div");
        bar.id = NAV_BAR_ID;
        const infobar = document.querySelector(".villageInfobar");
        if (infobar) {
            infobar.parentNode?.insertBefore(bar, infobar.nextSibling);
        } else {
            document.body.insertBefore(bar, document.body.firstChild);
        }
    }

    bar.innerHTML = `
        <a href="${info.prevHref}" class="snc-door snc-prev" title="${info.prevName}">
            <span class="snc-arrow">\u25C2</span>
            <span class="snc-label">${info.prevName}</span>
        </a>
        <span class="snc-current">
            <span class="snc-pos">${info.position} / ${info.total}</span>
        </span>
        <a href="${info.nextHref}" class="snc-door snc-next" title="${info.nextName}">
            <span class="snc-label">${info.nextName}</span>
            <span class="snc-arrow">\u25B8</span>
        </a>`;
}

// ── Village discovery (remote doc parsing) ────────────────────────
function parsePlayerVillagesFromHtml(html: string): VillageEntry[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const villages: VillageEntry[] = [];
    const links = doc.querySelectorAll<HTMLAnchorElement>(
        'a[href*="s=info_village"][href*="id="]',
    );

    for (const a of Array.from(links)) {
        const id = (a.getAttribute("href") ?? "").match(/[?&]id=(\d+)/)?.[1];
        if (!id) continue;
        const name = (a.textContent ?? "").trim() || id;

        const row = a.closest<HTMLTableRowElement>("tr");
        let coords = "";
        if (row) {
            const cells = row.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length >= 2) {
                const m = (cells[1]?.textContent ?? "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                if (m) coords = m[0];
            }
        }
        villages.push({ vid: id, name, coords });
    }
    return villages;
}

function playerInfoUrl(villageId: string): string {
    return `/?village=${villageId}&s=info_player`;
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    removeNavBar();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: SettlementNavigatorAdapter = {
    NAV_BAR_ID,
    getCurrentVid,
    getPageParamsSuffix,
    patchGameArrows,
    mountNavBar,
    removeNavBar,
    playerInfoUrl,
    parsePlayerVillagesFromHtml,
    cleanup,
    getVillages: readVillages,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.settlementNavigator = adapter;