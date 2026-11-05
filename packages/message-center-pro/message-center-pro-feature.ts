// packages/message-center-pro/message-center-pro-feature.ts
export { };

import type {
    MessageCenterProAdapter,
    MessageType,
} from "./message-center-pro-adapter";
import { featuresReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: MessageCenterProAdapter;
}

export interface MessageCenterProFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
    m: string;
}

// ── Constants ─────────────────────────────────────────────────────
const WATCHDOG_DEBOUNCE_MS = 250;

// ── Factory ───────────────────────────────────────────────────────
export function createMessageCenterProFeature(
    { adapter }: FeatureDeps,
): MessageCenterProFeature {
    // Selection is a transient UI state; no persistence.
    const selected = new Set < string > ();

    let lastUrl: string | null = null;

    // Bound checkboxes tracker — WeakSet instead of expando property
    const boundCheckboxes = new WeakSet < HTMLInputElement > ();

    // Watchdog state
    let _bodyObserver: MutationObserver | null = null;
    let _watchdogTimer: ReturnType<typeof setTimeout> | null = null;
    let _watchdogRunning = false;
    let _pageshowHandler: (() => void) | null = null;

    // ── Selection ──────────────────────────────────────────────
    function syncRowFromState(row: HTMLTableRowElement): void {
        const id = adapter.getId(row);
        if (!id) return;
        adapter.setCheckbox(row, selected.has(id));
    }

    function renderAll(): void {
        adapter.getRows().forEach(syncRowFromState);
    }

    function selectByType(type: MessageType): void {
        adapter.getRows().forEach((row) => {
            const id = adapter.getId(row);
            if (!id) return;
            if (adapter.detectType(row) === type) selected.add(id);
        });
        renderAll();
    }

    function selectAll(): void {
        selected.clear();
        adapter.getRows().forEach((row) => {
            const id = adapter.getId(row);
            if (id) selected.add(id);
        });
        renderAll();
    }

    function clearSelection(): void {
        selected.clear();
        renderAll();
    }

    // ── Delete ─────────────────────────────────────────────────
    function bulkDelete(): void {
        const ids = [...selected];
        adapter.checkCheckboxForIds(ids);
        selected.clear();
        adapter.clickDeleteInForm();
    }

    function singleDelete(): void {
        adapter.clickSingleDelete();
    }

    // ── Bulk checkbox binding ──────────────────────────────────
    function bindCheckboxes(): void {
        adapter.getRows().forEach((row) => {
            const cb = adapter.getCheckbox(row);
            if (!cb || boundCheckboxes.has(cb)) return;
            boundCheckboxes.add(cb);
            const id = adapter.getId(row);
            if (!id) return;
            cb.addEventListener("change", () => {
                if (cb.checked) selected.add(id);
                else selected.delete(id);
            });
        });
    }

    // ── UI mount ───────────────────────────────────────────────
    function ensureBulkBar(): void {
        adapter.mountBulkBar({
            onSelectByType: selectByType,
            onSelectAll: selectAll,
            onClearSelection: clearSelection,
            onBulkDelete: bulkDelete,
        });
    }

    function ensureSingleBar(): void {
        adapter.mountSingleBar({
            onSingleDelete: singleDelete,
        });
    }

    // ── Watchdog ───────────────────────────────────────────────
    //
    // The game re-renders the message list in place after delete.
    // Depending on the KingAge build it either:
    //   (a) AJAX-replaces the <table> inside the form, leaving our
    //       #msg_pro_bar intact, or
    //   (b) replaces the whole content pane, blowing our bar away.
    //
    // Case (b) is the reported bug: toolbar gone, refresh serves
    // the same DOM, only a real URL change brings it back.
    //
    // The observer below catches both. It watches <body> with
    // childList+subtree and re-mounts on a debounce. It is
    // intentionally NOT gated on adapter.findMessageForm(),
    // because the form may be missing for a few frames while the
    // game rebuilds it — ensureBulkBar() is internally guarded
    // and safe to call when no form exists.

    function runWatchdog(): void {
        if (_watchdogRunning) return;
        _watchdogRunning = true;
        try {
            if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
            if (!document.getElementById("msg_single_bar")) ensureSingleBar();

            if (adapter.findMessageForm()) {
                bindCheckboxes();
                renderAll();
            }
            adapter.addNavigationButtons();
        } finally {
            _watchdogRunning = false;
        }
    }

    function scheduleWatchdog(): void {
        if (_watchdogTimer) clearTimeout(_watchdogTimer);
        _watchdogTimer = setTimeout(runWatchdog, WATCHDOG_DEBOUNCE_MS);
    }

    function attachBodyObserver(): void {
        if (_bodyObserver) {
            _bodyObserver.disconnect();
            _bodyObserver = null;
        }
        _bodyObserver = new MutationObserver(scheduleWatchdog);
        _bodyObserver.observe(document.body, {
            childList: true,
            subtree: true,
        });
    }

    function startWatchdog(): void {
        attachBodyObserver();
        scheduleWatchdog();

        if (!_pageshowHandler) {
            _pageshowHandler = () => {
                setTimeout(() => {
                    if (adapter.findMessageForm()) {
                        if (!document.getElementById("msg_pro_bar")) ensureBulkBar();
                        if (!document.getElementById("msg_single_bar")) ensureSingleBar();
                        bindCheckboxes();
                        renderAll();
                    }
                    adapter.addNavigationButtons();
                    attachBodyObserver();
                    scheduleWatchdog();
                }, 0);
            };
            window.addEventListener("pageshow", _pageshowHandler);
        }
    }

    function stopWatchdog(): void {
        if (_bodyObserver) {
            _bodyObserver.disconnect();
            _bodyObserver = null;
        }
        if (_pageshowHandler) {
            window.removeEventListener("pageshow", _pageshowHandler);
            _pageshowHandler = null;
        }
        if (_watchdogTimer) {
            clearTimeout(_watchdogTimer);
            _watchdogTimer = null;
        }
        _watchdogRunning = false;
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const _ctx = rawCtx as RouterCtx;
        const currentUrl = location.href;
        if (currentUrl !== lastUrl) {
            lastUrl = currentUrl;
        }

        ensureBulkBar();
        ensureSingleBar();

        if (adapter.findMessageForm()) {
            bindCheckboxes();
            renderAll();
        }
        adapter.addNavigationButtons();

        startWatchdog();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        stopWatchdog();
        selected.clear();
        adapter.cleanup();
        lastUrl = null;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = featuresReg(Core);
reg.createMessageCenterProFeature = createMessageCenterProFeature;