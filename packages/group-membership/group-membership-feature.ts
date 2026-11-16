// packages/group-membership/group-membership-feature.ts
export { };

import type {
    GroupMembershipAdapter,
    GroupToggleHandler,
} from "./group-membership-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: GroupMembershipAdapter;
}

export interface GroupMembershipFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
    m: string;
}

// ── Factory ───────────────────────────────────────────────────────
export function createGroupMembershipFeature(
    { adapter }: FeatureDeps,
): GroupMembershipFeature {
    let unmount: (() => void) | null = null;

    // Prevent duplicate parallel fetches during the same render window.
    let fetchInFlight = false;
    let lastVillageId: string | null = null;

    // ── Save ───────────────────────────────────────────────────
    async function save(villageId: string, checkedIds: string[]): Promise<void> {
        const h = adapter.getSessionToken();
        const params = new URLSearchParams();
        if (h) params.set("h", h);
        for (const id of checkedIds) params.append("vg[]", id);

        try {
            await fetch(adapter.saveUrl(villageId), {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: params.toString(),
            });
            adapter.flashSaved();
        } catch {
            /* silently ignore — user can retry by toggling again */
        }
    }

    const onToggle: GroupToggleHandler = (checkedIds) => save(currentVillageId, checkedIds);
    let currentVillageId = "";

    function tick(rawCtx: unknown): void {
        const _ctx = rawCtx as RouterCtx;
        const villageId = adapter.getVillageId();
        if (!villageId) return;

        // Village changed while a previous widget was mounted — tear it down
        // so a fresh fetch can repopulate with this village's groups.
        if (unmount && lastVillageId !== villageId) {
            try { unmount(); } catch { /* ignore */ }
            unmount = null;
            lastVillageId = null;
        }

        if (adapter.isMounted()) return;
        if (lastVillageId === villageId) return;
        if (fetchInFlight) return;

        const anchor = adapter.findAnchor();
        if (!anchor) return;

        fetchInFlight = true;
        lastVillageId = villageId;

        const url = adapter.popupUrl(villageId);

        fetch(url, { credentials: "same-origin" })
            .then((r) => r.text())
            .then((html) => {
                const groups = adapter.parseGroups(html);
                if (!groups.length) return;
                if (adapter.isMounted()) return;
                unmount = adapter.mount(anchor, groups, (checkedIds) => save(villageId, checkedIds));
            })
            .catch(() => { /* silent */ })
            .finally(() => {
                fetchInFlight = false;
            });
    }
    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        if (unmount) {
            try { unmount(); } catch { /* ignore */ }
            unmount = null;
        }
        adapter.cleanup();
        fetchInFlight = false;
        lastVillageId = null;
        currentVillageId = "";
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createGroupMembershipFeature = createGroupMembershipFeature;