// packages/copy-coordinates/copy-coordinates-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const CLS = "seed-cc";

// Matches "(488|517)" or "488|517" — with or without parens
const RE = /\(?(\d{1,3})\|(\d{1,3})\)?/g;
const ONE = /(\d{1,3})\|(\d{1,3})/;

// Never inject inside these
const SKIP = [
    "script", "style", "textarea", "input", "select", "option",
    "button", "[contenteditable]",
    "#kes_attacks_wrapper", "#kes-root",
    '[id^="kes"]', '[id^="seed"]', '[id^="WzTt"]',
    "." + CLS,
].join(",");

const LINK_SVG =
    '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" ' +
    'stroke-width="1.8" stroke-linecap="round">' +
    '<path d="M6.5 9.5l3-3"/>' +
    '<path d="M7 4.5l1.2-1.2a2.8 2.8 0 0 1 4 4L11 8.5"/>' +
    '<path d="M9 11.5l-1.2 1.2a2.8 2.8 0 0 1-4-4L5 7.5"/>' +
    '</svg>';

const CHECK_SVG =
    '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" ' +
    'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M3 8.5l3 3 7-7"/>' +
    '</svg>';

// ── Public types ──────────────────────────────────────────────────
export interface CoordCopyContext {
    done: WeakSet<Node>;
    isSkipped: (el: Element, ctx: CoordCopyContext) => boolean;
}

export type CopyHandler = (coord: string) => Promise<boolean>;

export interface CoordCopyAdapter {
    readonly CLS: string;

    // UI
    ensureStyles(): void;
    makeIcon(coord: string): HTMLSpanElement;
    setSuccess(icon: HTMLElement): void;
    setReset(icon: HTMLElement): void;

    // Scanning
    isSkipped(el: Element, ctx: CoordCopyContext): boolean;
    handleTextNode(node: Text, ctx: CoordCopyContext): void;
    scanSubtree(root: Element, ctx: CoordCopyContext): void;

    // Interaction
    copyToClipboard(text: string): Promise<boolean>;
    attachClickHandler(onCopy: CopyHandler): () => void;

    // Cleanup
    removeAllIcons(): void;
    cleanup(): void;
}

// ── Styles ────────────────────────────────────────────────────────
function ensureStyles(): void {
    // Styles bundled in core/ui/styles/adapters/copy-coordinates.css
}

// ── Icon factory ──────────────────────────────────────────────────
function makeIcon(coord: string): HTMLSpanElement {
    const s = document.createElement("span");
    s.className = CLS;
    s.title = "Copy " + coord;
    s.dataset.coord = coord;
    s.innerHTML = LINK_SVG;
    return s;
}

function setSuccess(icon: HTMLElement): void {
    icon.classList.add("ok");
    icon.innerHTML = CHECK_SVG;
}

function setReset(icon: HTMLElement): void {
    icon.classList.remove("ok");
    icon.innerHTML = LINK_SVG;
}

// ── Skip predicate ────────────────────────────────────────────────
// The Seed's floating panels are fixed-position children of <body>;
// the game's own page content is not. Cache the result per top-level
// element to avoid repeated getComputedStyle calls.
const fixedTopCache = new WeakMap<Element, boolean>();

function isSkipped(el: Element, _ctx: CoordCopyContext): boolean {
    if (el.closest(SKIP)) return true;

    let top: Element = el;
    while (top.parentElement && top.parentElement !== document.body) {
        top = top.parentElement;
    }
    if (top.parentElement !== document.body) return false;

    if (!fixedTopCache.has(top)) {
        fixedTopCache.set(
            top,
            getComputedStyle(top).position === "fixed",
        );
    }
    return fixedTopCache.get(top) ?? false;
}

// ── Node handlers ─────────────────────────────────────────────────
function handleTextNode(node: Text, ctx: CoordCopyContext): void {
    if (ctx.done.has(node)) return;
    ctx.done.add(node);

    const parent = node.parentElement;
    if (!parent || !node.nodeValue?.includes("|")) return;
    if (isSkipped(parent, ctx)) return;

    // Inside a link — one icon after the whole link
    const link = parent.closest("a");
    if (link) {
        if (ctx.done.has(link)) return;
        const m = (link.textContent ?? "").match(ONE);
        if (!m) return;
        ctx.done.add(link);
        link.after(makeIcon(m[1] + "|" + m[2]));
        return;
    }

    // Plain text node — split and inject after each match
    const text = node.nodeValue ?? "";
    const hits = [...text.matchAll(RE)];
    if (!hits.length) return;

    const frag = document.createDocumentFragment();
    let last = 0;

    for (const m of hits) {
        const idx = m.index ?? 0;
        const end = idx + m[0].length;
        const before = document.createTextNode(text.slice(last, end));
        ctx.done.add(before);
        frag.append(before, makeIcon(m[1] + "|" + m[2]));
        last = end;
    }

    const rest = document.createTextNode(text.slice(last));
    ctx.done.add(rest);
    frag.append(rest);

    node.replaceWith(frag);
}

function scanSubtree(root: Element, ctx: CoordCopyContext): void {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const toHandle: Text[] = [];
    for (let n = w.nextNode(); n; n = w.nextNode()) {
        const t = n as Text;
        if (!ctx.done.has(t) && t.nodeValue?.includes("|")) toHandle.push(t);
    }
    toHandle.forEach((n) => handleTextNode(n, ctx));
}

// ── Clipboard ─────────────────────────────────────────────────────
async function copyToClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch { /* fall through */ }

    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;left:-9999px;top:0;";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* ignore */ }
    ta.remove();
    return ok;
}

// ── Click delegation ──────────────────────────────────────────────
function attachClickHandler(onCopy: CopyHandler): () => void {
    const handler = (e: MouseEvent): void => {
        const target = e.target as HTMLElement | null;
        const icon = target?.closest<HTMLElement>("." + CLS);
        if (!icon) return;
        e.preventDefault();
        e.stopPropagation();
        const coord = icon.dataset.coord ?? "";
        void onCopy(coord).then((ok) => {
            if (!ok) return;
            setSuccess(icon);
            setTimeout(() => setReset(icon), 900);
        });
    };
    document.addEventListener("click", handler, true);
    return () => document.removeEventListener("click", handler, true);
}

// ── Removal ───────────────────────────────────────────────────────
function removeAllIcons(): void {
    document.querySelectorAll<HTMLElement>("." + CLS).forEach((icon) => {
        const p = icon.parentNode;
        icon.remove();
        p?.normalize();
    });
}

function cleanup(): void {
    removeAllIcons();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: CoordCopyAdapter = {
    CLS,
    ensureStyles,
    makeIcon,
    setSuccess,
    setReset,
    isSkipped,
    handleTextNode,
    scanSubtree,
    copyToClipboard,
    attachClickHandler,
    removeAllIcons,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.coordCopy = adapter;