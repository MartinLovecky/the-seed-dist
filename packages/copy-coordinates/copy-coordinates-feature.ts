// packages/copy-coordinates/copy-coordinates-feature.ts
export { };

import type {
    CoordCopyAdapter,
    CoordCopyContext,
} from "./copy-coordinates-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface ModulesGate {
    isEnabled(id: string): boolean;
}

export interface FeatureDeps {
    adapter: CoordCopyAdapter;
    modules: ModulesGate;
}

export interface CoordCopyFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
}

// ── Constants ─────────────────────────────────────────────────────
const MOD_ID = "coordCopy";
const FLUSH_DEBOUNCE_MS = 250;
const ENABLE_CHECK_MS = 2000;

// ── Factory ───────────────────────────────────────────────────────
export function createCoordCopyFeature(
    { adapter, modules }: FeatureDeps,
): CoordCopyFeature {
    let started = false;
    let observer: MutationObserver | null = null;
    let flushTimer: ReturnType<typeof setTimeout> | null = null;
    let enableCheckTimer: ReturnType<typeof setInterval> | null = null;
    let detachClick: (() => void) | null = null;

    const done = new WeakSet<Node>();
    const pending = new Set<Node>();

    const ctx: CoordCopyContext = {
        done,
        isSkipped: adapter.isSkipped,
    };

    // ── Click handler ──────────────────────────────────────────
    async function onIconClick(coord: string): Promise<boolean> {
        return adapter.copyToClipboard(coord);
    }

    // ── Pending flush ──────────────────────────────────────────
    function flush(): void {
        flushTimer = null;

        if (!modules.isEnabled(MOD_ID)) {
            stop();
            return;
        }

        for (const node of pending) {
            if (!node.isConnected) continue;
            if (node.nodeType === Node.TEXT_NODE) {
                adapter.handleTextNode(node as Text, ctx);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
                adapter.scanSubtree(node as Element, ctx);
            }
        }
        pending.clear();
    }

    function scheduleFlush(): void {
        if (flushTimer) clearTimeout(flushTimer);
        flushTimer = setTimeout(flush, FLUSH_DEBOUNCE_MS);
    }

    // ── Mutation observer ──────────────────────────────────────
    function handleMutations(mutations: MutationRecord[]): void {
        for (const m of mutations) {
            for (const n of Array.from(m.addedNodes)) {
                if (n.nodeType === Node.TEXT_NODE) {
                    if (!done.has(n)) pending.add(n);
                } else if (n.nodeType === Node.ELEMENT_NODE) {
                    const el = n as Element;
                    if (!el.classList?.contains(adapter.CLS)) {
                        pending.add(n);
                    }
                }
            }
        }
        if (pending.size) scheduleFlush();
    }

    // ── Start ──────────────────────────────────────────────────
    function start(): void {
        if (started) return;
        started = true;

        adapter.ensureStyles();
        detachClick = adapter.attachClickHandler(onIconClick);

        // Initial scan
        adapter.scanSubtree(document.body, ctx);

        // Watch for new content
        observer = new MutationObserver(handleMutations);
        observer.observe(document.body, { childList: true, subtree: true });

        // The Seed stops calling run() once the module is off, so
        // we poll the registry to know when to tear down.
        enableCheckTimer = setInterval(() => {
            if (!modules.isEnabled(MOD_ID)) stop();
        }, ENABLE_CHECK_MS);
    }

    // ── Stop ───────────────────────────────────────────────────
    function stop(): void {
        observer?.disconnect();
        observer = null;

        if (flushTimer) {
            clearTimeout(flushTimer);
            flushTimer = null;
        }
        if (enableCheckTimer) {
            clearInterval(enableCheckTimer);
            enableCheckTimer = null;
        }

        if (detachClick) {
            try { detachClick(); } catch { /* ignore */ }
            detachClick = null;
        }

        pending.clear();
        adapter.removeAllIcons();
        started = false;
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const ctxPage = rawCtx as RouterCtx;
        // The feature skips the map page entirely
        if (started || ctxPage.s === "map") return;
        start();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        stop();
        adapter.cleanup();
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createCoordCopyFeature = createCoordCopyFeature;