// packages/features/intel-system/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const INTEL_KEY = "intelSystem.intel";
    const TAG_KEY = "intelSystem.tags";
    const MIGRATED_KEY = "intelSystem.migrated";

    /**
     * Intel System — single-adapter feature.
     *
     * Pages:
     *   s=messages       — capture spy report → "Save to Map" button
     *   s=info_village   — "Remove from Map" link if data exists
     *   s=map            — chips + hover panel + export buttons
     *
     * Sync: exposes an entity adapter for EntitySync under entity 'intel'.
     * It has no other outward-facing state — the sync hooks read/write the
     * same Storage keys this feature uses.
     */
    function createIntelSystemFeature({ adapter, storage }) {
        // ── Storage helpers ────────────────────────────────────────
        function loadIntelMap() { return storage.get(INTEL_KEY, {}); }
        function saveIntelMap(m) { storage.set(INTEL_KEY, m); }
        function loadTagMap() { return storage.get(TAG_KEY, {}); }
        function saveTagMap(m) { storage.set(TAG_KEY, m); }

        function getIntel(vid) { return loadIntelMap()[vid] || null; }
        function setIntel(vid, data) {
            const m = loadIntelMap();
            m[vid] = data;
            saveIntelMap(m);
        }
        function deleteIntel(vid) {
            const m = loadIntelMap();
            delete m[vid];
            saveIntelMap(m);
        }
        function getTag(vid) { return loadTagMap()[vid] || ""; }
        function setTag(vid, tag) {
            const m = loadTagMap();
            if (tag) m[vid] = tag;
            else delete m[vid];
            saveTagMap(m);
        }
        function removeFromMap(vid) {
            deleteIntel(vid);
            setTag(vid, "");
        }

        // ── Legacy migration (one-shot) ───────────────────────────
        function migrateLegacyKeys() {
            if (storage.get(MIGRATED_KEY, false)) return;

            try {
                const intel = loadIntelMap();
                const tags = loadTagMap();
                let moved = 0;

                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const k = localStorage.key(i);
                    if (!k) continue;

                    const m = k.match(/^(intel|tag)_(\d+)$/);
                    if (!m) continue;
                    const [, kind, vid] = m;
                    const v = localStorage.getItem(k);

                    if (kind === "intel" && v) {
                        try {
                            intel[vid] = JSON.parse(v);
                            moved++;
                        } catch { /* corrupt, skip */ }
                        localStorage.removeItem(k);
                    } else if (kind === "tag" && v) {
                        tags[vid] = v;
                        moved++;
                        localStorage.removeItem(k);
                    }
                }

                if (moved) {
                    saveIntelMap(intel);
                    saveTagMap(tags);
                    Core.SEED.log(`[Intel] migrated ${moved} legacy keys`);
                }

                storage.set(MIGRATED_KEY, true);
            } catch (e) {
                Core.SEED.warn("[Intel] migration failed:", e);
            }
        }

        // ── BBCode export ──────────────────────────────────────────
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
            const m = loadIntelMap();
            for (const vid of toExport) {
                if (m[vid]) m[vid].exportedAt = now;
            }
            saveIntelMap(m);

            adapter.openExportModal({
                reportCount: reports.length,
                chunks,
            });
        }

        function resetExportFlags() {
            if (!confirm("Opravdu resetovat export flagy u všech reportů?")) return;
            const m = loadIntelMap();
            for (const vid of Object.keys(m)) delete m[vid].exportedAt;
            saveIntelMap(m);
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
                    timestamp: parsed.timestamp,
                    savedAt: Date.now(),
                    units: JSON.parse(JSON.stringify(parsed.units)),
                    resources: { ...parsed.resources },
                    buildings: parsed.buildings.slice(),
                    wallLevel: parsed.wallLevel,
                    hasMemorial: parsed.hasMemorial,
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
            adapter.ensureStyles();
            adapter.ensureExportButtons({
                onExport: exportAllBBCode,
                onReset: resetExportFlags,
            });

            sweepMapTiles();
            adapter.startMapObserver(sweepMapTiles);
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            migrateLegacyKeys();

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
            const intel = loadIntelMap();
            const tags = loadTagMap();
            for (const row of rows) {
                const vid = String(row.villageId);
                if (row.intel) intel[vid] = row.intel;
                else delete intel[vid];
                if (row.tag) tags[vid] = row.tag;
                else delete tags[vid];
            }
            saveIntelMap(intel);
            saveTagMap(tags);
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