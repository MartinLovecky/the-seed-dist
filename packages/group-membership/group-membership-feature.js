// packages/group-membership/group-membership-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Group Membership — single-adapter feature.
     *
     * Replaces the group-membership popup link on the Settlement view with
     * inline checkboxes that save via POST the moment they change.
     */
    function createGroupMembershipFeature({ adapter }) {
        let unmount = null;

        // Prevent duplicate parallel fetches during the same render window.
        let fetchInFlight = false;
        let lastVillageId = null;

        // ── Save ───────────────────────────────────────────────────
        async function save(villageId, checkedIds) {
            const h = adapter.getSessionToken();
            const params = new URLSearchParams();
            if (h) params.set("h", h);
            for (const id of checkedIds) params.append("vg[]", id);

            try {
                await fetch(adapter.saveUrl(villageId), {
                    method: "POST",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                    },
                    body: params.toString(),
                });
                adapter.flashSaved();
            } catch {
                /* silently ignore — user can retry by toggling again */
            }
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            const villageId = adapter.getVillageId();
            if (!villageId) return;

            // Already mounted for this village? Nothing to do.
            if (adapter.isMounted()) return;

            // Already tried this village? Don't retry on every DOM mutation.
            if (lastVillageId === villageId) return;

            // Guard against overlapping fetches.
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

                    // Re-check: the DOM may have changed while we fetched.
                    if (adapter.isMounted()) return;

                    unmount = adapter.mount(
                        anchor,
                        groups,
                        (checkedIds) => save(villageId, checkedIds),
                    );
                })
                .catch(() => {
                    // Silent failure — router may retry on next tick if we
                    // reset lastVillageId. For now we keep the guard so we
                    // don't hammer the server.
                })
                .finally(() => {
                    fetchInFlight = false;
                });
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            if (unmount) {
                try { unmount(); } catch { }
                unmount = null;
            }
            adapter.cleanup();
            fetchInFlight = false;
            lastVillageId = null;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createGroupMembershipFeature = createGroupMembershipFeature;
})();