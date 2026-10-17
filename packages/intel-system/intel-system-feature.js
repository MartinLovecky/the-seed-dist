// packages/intel-system/intel-system-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Intel System — map overlay feature.
     *
     * Pages:
     *   s=messages       — capture spy report → "Save to Map" button
     *   s=info_village   — "Remove from Map" link if data exists
     *   s=map            — chips + hover panel
     *
     * Storage and migration are handled by Core.Features.createIntelStore
     * (packages/intel-archive/intel-archive-store.js), shared with the
     * Intel Archive module.
     *
     * Sync: exposes an entity adapter for EntitySync under entity 'intel'.
     * It has no outward-facing state beyond the shared store.
     */
    function createIntelSystemFeature({ adapter, storage }) {
        // ── Shared store (owns schema + migrations) ───────────────
        const store = Core.Features.createIntelStore({ storage });

        const {
            getIntel, setIntel, deleteIntel,
            getTag, setTag, removeFromMap,
            loadIntelMap, loadTagMap,
            migrate,
        } = store;

        // ── BBCode export ──────────────────────────────────────────
        // Kept here because it's still used by the sync hooks and by
        // intel-archive's export handler — the archive calls
        // adapter.openExportModal directly, but if we ever want to
        // re-expose a "export all" button on the map page, this is
        // the function it should call.
        function exportAllBBCode() {
            const intelMap = loadIntelMap();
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

            const reports = toExport
                .map(vid => adapter.buildBBReport(intelMap[vid]))
                .filter(Boolean);

            if (!reports.length) {
                alert("Žádné reporty s jednotkami k exportu.");
                return;
            }

            const chunks = adapter.chunkReports(reports, adapter.BB_MAX_CHARS);
            Core.SEED.log("[Intel] chunk sizes:", chunks.map(c => c.length));

            // Mark as exported
            const now = Date.now();
            for (const vid of toExport) {
                const rec = getIntel(vid);
                if (rec) setIntel(vid, { ...rec, exportedAt: now });
            }

            adapter.openExportModal({
                reportCount: reports.length,
                chunks,
            });
        }

        function resetExportFlags() {
            if (!confirm("Opravdu resetovat export flagy u všech reportů?")) return;

            const m = loadIntelMap();
            for (const vid of Object.keys(m)) {
                const rec = getIntel(vid);
                if (rec) {
                    const next = { ...rec };
                    delete next.exportedAt;
                    setIntel(vid, next);
                }
            }
            alert("Export flagy resetovány.");

            document.querySelectorAll(`[${adapter.TAG_ATTR}]`).forEach(el =>
                el.removeAttribute(adapter.TAG_ATTR)
            );
            document.querySelectorAll(`.${adapter.CHIP_CLASS}`).forEach(el => el.remove());
        }

        // ── Map overlay ────────────────────────────────────────────
        function processTd(td) {
            if (td.getAttribute(adapter.TAG_ATTR)) return;

            const vid = adapter.getVillageIdFromTd(td);
            if (!vid) return;

            td.setAttribute(adapter.TAG_ATTR, "1");
            td.style.position = "relative";

            const savedTag = getTag(vid);
            const intel = getIntel(vid);

            const chip = adapter.buildChip(savedTag, intel, {
                onChipClick: (c) => {
                    adapter.openTagEditor(c, savedTag, (val) => {
                        setTag(vid, val);
                        const hasValue = val.length > 0;
                        c.textContent = hasValue ? val : "✎";
                        c.className = adapter.buildChipClass(val, !!intel);
                        if (intel && !intel.exportedAt) {
                            c.classList.add("not-exported");
                        }
                    });
                },
                onChipHover: (i, c) => adapter.showPanel(i, c),
                onChipLeave: () => adapter.hidePanel(),
            });

            td.appendChild(chip);
        }

        function sweepMapTiles() {
            document.querySelectorAll("td.occupied").forEach((td) => {
                if (adapter.isOwnTd(td)) return;
                processTd(td);
            });
        }

        // ── Spy report page ────────────────────────────────────────
        function runMessagesPage() {
            if (document.getElementById("seed-spy-save-btn")) return;

            const parsed = adapter.parseSpyReport();
            if (!parsed) return;

            adapter.injectSaveButton(parsed.anchorTable, (span) => {
                const intel = {
                    villageId: parsed.villageId,
                    villageName: parsed.villageName,
                    reportedAt: parsed.timestamp,       // aligned with v2 field name
                    savedAt: Date.now(),
                    units: JSON.parse(JSON.stringify(parsed.units)),
                    resources: { ...parsed.resources },
                    buildings: parsed.buildings.slice(),
                    wallLevel: parsed.wallLevel,
                    hasMemorial: parsed.hasMemorial,
                    sourcePage: "messages",
                };
                setIntel(parsed.villageId, intel);
                if (!getTag(parsed.villageId)) setTag(parsed.villageId, "SPY");

                span.textContent = "✓ Saved!";
                setTimeout(() => { span.textContent = "Save to Map"; }, 2000);
            });
        }

        // ── Info village page ──────────────────────────────────────
        function runInfoVillagePage() {
            const villageId = new URL(location.href).searchParams.get("id");
            if (!villageId) return;

            adapter.injectRemoveLink(villageId, {
                getIntel,
                getTag,
                onRemove: removeFromMap,
            });
        }

        // ── Map page ───────────────────────────────────────────────
        function runMapPage() {
            // Export/Reset tower buttons removed — intel-archive owns them now.
            sweepMapTiles();
            adapter.startMapObserver(sweepMapTiles);
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            migrate();   // was: migrateLegacyKeys()

            if (ctx.s === "messages" && ctx.id) return runMessagesPage();
            if (ctx.s === "info_village") return runInfoVillagePage();
            if (ctx.s === "map") return runMapPage();
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            adapter.cleanup();
        }

        // ── Sync hooks (registered on the module) ──────────────────
        function syncKeyOf(row) { return String(row.villageId); }

        function syncCollect() {
            const intel = loadIntelMap();
            const tags = loadTagMap();
            const vids = new Set([...Object.keys(intel), ...Object.keys(tags)]);
            const out = [];
            for (const vid of vids) {
                out.push({
                    villageId: vid,
                    intel: intel[vid] || null,
                    tag: tags[vid] || "",
                });
            }
            return out;
        }

        function syncApply(rows) {
            for (const row of rows) {
                const vid = String(row.villageId);
                if (row.intel) {
                    setIntel(vid, row.intel);
                } else {
                    deleteIntel(vid);
                }
                if (row.tag) setTag(vid, row.tag);
                else setTag(vid, "");
            }
        }

        return {
            tick,
            destroy,
            sync: {
                keyOf: syncKeyOf,
                collect: syncCollect,
                apply: syncApply,
            },
        };
    }

    Core.Features = Core.Features || {};
    Core.Features.createIntelSystemFeature = createIntelSystemFeature;
})();