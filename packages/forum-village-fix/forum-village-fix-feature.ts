// packages/forum-village-fix/forum-village-fix-feature.ts
export { };

import type { ForumVillageFixAdapter } from "./forum-village-fix-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: ForumVillageFixAdapter;
}

export interface ForumVillageFixFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    search: string;
}

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_PREFIX = "forumVillageFix.";

// ── Factory ───────────────────────────────────────────────────────
export function createForumVillageFixFeature(
    { adapter }: FeatureDeps,
): ForumVillageFixFeature {
    const Storage = Core.Storage!;

    let currentVid: string | null = null;

    // ── Village ID resolution ──────────────────────────────────
    function resolveVillageId(): string | null {
        if (currentVid) return currentVid;

        const detected = adapter.detectCurrentVillageId();
        if (detected) {
            currentVid = detected;
            Storage.set(STORAGE_PREFIX + "lastVillageId", detected);
            return currentVid;
        }

        const stored = Storage.get<string>(STORAGE_PREFIX + "lastVillageId", "");
        if (stored) {
            currentVid = stored;
            return currentVid;
        }

        return null;
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(rawCtx: unknown): void {
        const ctx = rawCtx as RouterCtx;
        const onForum = /(?:s=forum_|m=forum)/.test(ctx.search || location.search);

        if (!onForum) {
            // Left the forum: tear the observer down but keep currentVid
            // cached so we don't have to redetect when we come back.
            adapter.stopObserver();
            return;
        }

        const vid = resolveVillageId();
        if (!vid) return; // no village known yet — router will re-tick

        adapter.fixAll(vid);
        adapter.startObserver(resolveVillageId);
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        adapter.cleanup();
        currentVid = null;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createForumVillageFixFeature = createForumVillageFixFeature;