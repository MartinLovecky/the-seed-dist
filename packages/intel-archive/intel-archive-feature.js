// packages/intel-archive/intel-archive-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Intel Archive — feature.
     *
     * Consumes Core.Features.createIntelStore() and
     * Core.Adapter.KingAge.intelArchive.
     *
     * No tower button — openArchive() must be called externally
     * (e.g. from the intel-archive module's `tower:` declaration, or
     * from a keyboard shortcut, or from the map hover panel).
     *
     * No sync entity — intel-system owns `intel` for EntitySync. This
     * feature just reads/writes the same storage keys through the store.
     */
    function createIntelArchiveFeature({ adapter, store }) {
        if (!adapter) throw new Error("createIntelArchiveFeature: adapter is required");
        if (!store) throw new Error("createIntelArchiveFeature: store is required");

        // ── Open / close ──────────────────────────────────────
        function openArchive() {
            if (adapter.isOpen()) return;

            // Make sure migrations ran before we hand data to the UI.
            store.migrate();

            const records = store.allRecords();
            adapter.open(records, {
                onClose: closeArchive,
                onDelete: handleDelete,
                onSaveNote: handleSaveNote,
                onJump: handleJump,
                onExport: handleExport,
                onResetExport: handleResetExport,
            });
        }

        function closeArchive() {
            if (adapter.isOpen()) adapter.close();
        }

        // ── Callbacks from the adapter ────────────────────────

        function handleDelete(vid) {
            store.removeFromMap(vid);
            adapter.refresh(store.allRecords());
        }

        function handleSaveNote(vid, text) {
            const cur = store.getIntel(vid);
            if (!cur) return;
            const next = {
                ...cur,
                notes: String(text || ""),
                updatedAt: Date.now(),
            };
            store.setIntel(vid, next);
        }

        function handleJump(vid) {
            closeArchive();
            location.href = `?s=info_village&id=${encodeURIComponent(vid)}`;
        }

        function handleExport() {
            const intelMap = store.loadIntelMap();
            const vids = Object.keys(intelMap);
            if (!vids.length) {
                alert("Žádná intel data k exportu.");
                return;
            }

            const newOnly = vids.filter(v => !intelMap[v].exportedAt);
            const allCount = vids.length;
            const newCount = newOnly.length;

            let choice = "all";
            if (newCount > 0 && newCount < allCount) {
                const answer = confirm(
                    `Nalezeno ${allCount} reportů, z toho ${newCount} dosud neexportovaných.\n\n` +
                    `OK = exportovat POUZE nové (${newCount})\n` +
                    `Cancel = exportovat VŠECHNY (${allCount})`
                );
                choice = answer ? "new" : "all";
            } else if (newCount === 0) {
                const answer = confirm(
                    `Všechny reporty (${allCount}) už byly exportovány.\n\n` +
                    `OK = exportovat znovu všechny\n` +
                    `Cancel = zrušit`
                );
                if (!answer) return;
                choice = "all";
            }

            const toExport = choice === "new" ? newOnly : vids;

            toExport.sort((a, b) => {
                const na = intelMap[a].villageName || "";
                const nb = intelMap[b].villageName || "";
                return na.localeCompare(nb);
            });

            const intelAdapter = Core.Adapter.KingAge.intelSystem;
            const reports = toExport
                .map(vid => intelAdapter.buildBBReport(intelMap[vid]))
                .filter(Boolean);

            if (!reports.length) {
                alert("Žádné reporty s jednotkami k exportu.");
                return;
            }

            const chunks = intelAdapter.chunkReports(reports, intelAdapter.BB_MAX_CHARS);
            Core.SEED?.log?.("[IntelArchive] chunk sizes:", chunks.map(c => c.length));

            const now = Date.now();
            for (const vid of toExport) {
                const rec = store.getIntel(vid);
                if (rec) store.setIntel(vid, { ...rec, exportedAt: now });
            }

            intelAdapter.openExportModal({
                reportCount: reports.length,
                chunks,
            });

            adapter.refresh(store.allRecords());
        }

        function handleResetExport() {
            if (!confirm("Opravdu resetovat export flagy u všech reportů?")) return;

            const m = store.loadIntelMap();
            for (const vid of Object.keys(m)) {
                const rec = store.getIntel(vid);
                if (rec) {
                    const next = { ...rec };
                    delete next.exportedAt;
                    store.setIntel(vid, next);
                }
            }

            adapter.refresh(store.allRecords());
        }

        // ── Tick ──────────────────────────────────────────────
        function tick(ctx) {
            // Migration is cheap once flags are set (two storage.get calls),
            // so running it on every tick is fine.
            store.migrate();
            // No tower button registration here — see module.tower or
            // call feature.openArchive() from elsewhere.
        }

        // ── Destroy ───────────────────────────────────────────
        function destroy() {
            closeArchive();
        }

        // ── Public surface ────────────────────────────────────
        return {
            tick,
            destroy,
            openArchive,
            closeArchive,
            isOpen: () => adapter.isOpen(),
        };
    }

    Core.Features = Core.Features || {};
    Core.Features.createIntelArchiveFeature = createIntelArchiveFeature;
})();