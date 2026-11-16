// packages/research-all/research-all-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const BTN_ID = "seed-research-all-btn";
const WRAP_MARKER = "seedBarracksWrap";

// ── Public types ──────────────────────────────────────────────────
export type LayoutStyle = "modern" | "classicBox" | "classicTable";

export type ButtonState = "idle" | "running" | "done" | "partial";

export interface ResearchAllAdapter {
    detectStyle(): LayoutStyle | null;
    getLinks(): string[];
    mountButton(onClick: (btn: HTMLButtonElement) => void): boolean;
    unmountButton(): void;
    setButtonState(
        btn: HTMLButtonElement | null,
        state: ButtonState,
        done?: number,
        total?: number,
    ): void;
}

// ── Page layout detection ─────────────────────────────────────────
function detectStyle(): LayoutStyle | null {
    if (document.querySelector("div.mainBuildModern")) return "modern";
    if (document.querySelector("div.mainBuildList")) return "classicBox";
    if (document.querySelector("table.borderlist")) return "classicTable";
    return null;
}

function getLinks(): string[] {
    const style = detectStyle();
    let links: NodeListOf<HTMLAnchorElement> | [];
    if (style === "modern") {
        links = document.querySelectorAll<HTMLAnchorElement>(
            "div.mainBuildModern a[href*='a=research'][href*='unit=']",
        );
    } else if (style === "classicBox") {
        links = document.querySelectorAll<HTMLAnchorElement>(
            "div.mainBuildList div.box a[href*='a=research'][href*='unit=']",
        );
    } else if (style === "classicTable") {
        links = document.querySelectorAll<HTMLAnchorElement>(
            "table.borderlist a[href*='a=research'][href*='unit=']",
        );
    } else {
        links = [];
    }
    return Array.from(links)
        .map((a) => a.getAttribute("href"))
        .filter((h): h is string => !!h);
}

// ── Button mount / unmount ────────────────────────────────────────
let _active: HTMLButtonElement | null = null;

function mountButton(onClick: (btn: HTMLButtonElement) => void): boolean {
    if (document.getElementById(BTN_ID)) return true;

    const style = detectStyle();
    if (!style) return false;

    const btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.dataset.layout = style;
    btn.textContent = "⚗ Research All";

    btn.addEventListener("click", () => onClick(btn));

    if (style === "modern") {
        const modern = document.querySelector("div.mainBuildModern");
        if (!modern) return false;
        modern.insertBefore(btn, modern.firstChild);
    } else if (style === "classicBox") {
        const buildList = document.querySelector("div.mainBuildList");
        if (!buildList) return false;
        buildList.insertBefore(btn, buildList.firstChild);
    } else if (style === "classicTable") {
        const contentpane = document.querySelector("div.contentpane");
        if (!contentpane) return false;
        const wrap = document.createElement("div");
        wrap.style.cssText = "text-align:center;padding:10px 0;margin-top:5px;";
        wrap.dataset[WRAP_MARKER] = "1";
        wrap.appendChild(btn);
        contentpane.appendChild(wrap);
    }
    _active = btn;
    return true;
}

function unmountButton(): void {
    const existing = document.getElementById(BTN_ID);
    if (!existing) {
        _active = null;
        return;
    }
    const wrapper = existing.parentElement;
    if (
        wrapper &&
        wrapper.tagName === "DIV" &&
        wrapper.dataset[WRAP_MARKER] === "1" &&
        wrapper.children.length === 1
    ) {
        wrapper.remove();
    } else {
        existing.remove();
    }
    _active = null;
}

// ── Button state ──────────────────────────────────────────────────
function setButtonState(
    btn: HTMLButtonElement | null,
    state: ButtonState,
    done = 0,
    total = 0,
): void {
    if (!btn) return;
    if (state === "running") {
        btn.disabled = true;
        btn.textContent = `Researching ${done} / ${total}...`;
        btn.dataset.state = "running";
    } else if (state === "done") {
        btn.disabled = true;
        btn.textContent = total > 0
            ? `✓ Queued ${total} research${total !== 1 ? "es" : ""}`
            : "✓ Nothing to research";
        btn.dataset.state = "done";
    } else if (state === "partial") {
        btn.disabled = false;
        btn.textContent = `⚠ Queued ${done} / ${total} (some failed)`;
        btn.dataset.state = "partial";
    } else {
        btn.disabled = false;
        btn.textContent = "⚗ Research All";
        delete btn.dataset.state;
    }
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: ResearchAllAdapter = {
    detectStyle,
    getLinks,
    mountButton,
    unmountButton,
    setButtonState,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.researchAll = adapter;