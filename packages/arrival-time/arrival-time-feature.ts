// packages/arrival-time/arrival-time-feature.ts
export { };

import type {
    ArrivalTimeAdapter,
    PendingEntry,
} from "./arrival-time-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Types exposed to the module ───────────────────────────────────
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface ModulesGate {
    isEnabled(id: string): boolean;
}

export interface FeatureDeps {
    adapter: ArrivalTimeAdapter;
    modules: ModulesGate;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface ArrivalTimeFeature {
    tick(ctx?: unknown): void;
    destroy(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const MOD_ID = "arrival-time";
const RATE_LIMIT_MS = 200;
const CONCURRENCY = 6;

// ── Factory ───────────────────────────────────────────────────────
export function createArrivalTimeFeature(
    { adapter, modules, semaphoreCls }: FeatureDeps,
): ArrivalTimeFeature {
    const semaphore = new semaphoreCls(CONCURRENCY);
    const queued = new Set<string>();
    let destroyed = false;

    const sleep = (ms: number): Promise<void> =>
        new Promise((r) => setTimeout(r, ms));

    // ── Single command processing ──────────────────────────────
    async function processCommand(entry: PendingEntry): Promise<void> {
        await semaphore.acquire();
        try {
            if (destroyed || !modules.isEnabled(MOD_ID)) {
                queued.delete(entry.cmdId);
                return;
            }

            const html = await adapter.fetchCommandHtml(entry.url);
            if (destroyed) return;

            const display = adapter.parseArrivalFromHtml(html);
            if (display) {
                adapter.setCellSuccess(entry.cell, entry.row, display);
            } else {
                adapter.setCellFailure(entry.cell, entry.row);
            }
        } catch (e) {
            adapter.setCellFailure(entry.cell, entry.row);
            Core.SEED?.warn(
                "[ArrivalTime] cmd " + entry.cmdId + ":",
                (e as Error).message,
            );
        } finally {
            if (!destroyed) await sleep(RATE_LIMIT_MS);
            semaphore.release();
        }
    }

    // ── Row sweep ──────────────────────────────────────────────
    function enrichRows(): void {
        if (destroyed) return;

        const pending = adapter.collectPendingRows(queued);
        for (const entry of pending) {
            queued.add(entry.cmdId);
            void processCommand(entry);
        }
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(): void {
        if (destroyed) return;
        enrichRows();
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        destroyed = true;
        adapter.cleanup();
        queued.clear();
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createArrivalTimeFeature = createArrivalTimeFeature;