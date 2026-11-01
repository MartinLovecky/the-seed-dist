// packages/battle-mode/battle-mode-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "battleMode";
    const AUTO_CHECK_INTERVAL_MS = 30_000;
    const RENAME_DELAY_MS = 150;

    /**
     * Battle Mode — single-adapter feature.
     *
     * Renames all player villages to a decoy name server-side, keeps the
     * real names visible locally via the Local Aliases module.
     *
     * Depends on `window.__SEED_LocalAliases` being loaded.
     */
    function createBattleModeFeature({ adapter, storage, modules, fetchImpl }) {
        let autoCheckTimer = null;

        // ── Module data helpers ────────────────────────────────────
        function isBattleActive() {
            return modules.getModuleData(MOD_ID, "active", "0") === "1";
        }
        function setActive(flag) {
            modules.setModuleData(MOD_ID, "active", flag ? "1" : "0");
        }
        function getDecoy() {
            return modules.getModuleData(MOD_ID, "decoy", "");
        }
        function setDecoy(v) {
            modules.setModuleData(MOD_ID, "decoy", v);
        }
        function loadRealNames() {
            const r = modules.getModuleData(MOD_ID, "realNames", {});
            return r && typeof r === "object" && !Array.isArray(r) ? r : {};
        }
        function saveRealNames(map) {
            modules.setModuleData(MOD_ID, "realNames", map);
        }

        // ── Alias engine access ────────────────────────────────────
        function getAliasAPI() {
            const api = window.__SEED_LocalAliases;
            if (!api) {
                Core.SEED.warn(
                    "[BattleMode] Local Aliases module is not loaded. " +
                    "Battle Mode cannot function."
                );
                return null;
            }
            return api;
        }

        // ── Server rename ──────────────────────────────────────────
        async function renameVillage(vid, newName) {
            const url = `/zjax.php?func=renamevillage&fclass=game&id=${vid}`;
            const body = new URLSearchParams({ name: newName }).toString();

            let response = await fetchImpl(url, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body,
            });

            if (!response.ok) {
                return renameVillageFallback(vid, newName);
            }

            const text = await response.text();
            try {
                const xml = new DOMParser().parseFromString(text, "text/xml");

                const errorNode = xml.querySelector("error");
                if (errorNode) {
                    const errorMsg = errorNode.textContent;
                    if (errorMsg && /premium/i.test(errorMsg)) {
                        return renameVillageFallback(vid, newName);
                    }
                    throw new Error(errorMsg);
                }

                const resultNode = xml.querySelector("result");
                if (resultNode) {
                    const result = resultNode.textContent;
                    if (result && /only_pa|premium/i.test(result)) {
                        return renameVillageFallback(vid, newName);
                    }
                }

                return;
            } catch {
                return renameVillageFallback(vid, newName);
            }
        }

        async function renameVillageFallback(vid, newName) {
            let body = new URLSearchParams({
                name: newName,
                _method: "PATCH",
            }).toString();
            let r = await fetchImpl(`/game/village/${vid}/changeName`, {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body,
            });
            if (!r.ok) {
                body = new URLSearchParams({ name: newName }).toString();
                r = await fetchImpl(`/game/village/${vid}/changeName`, {
                    method: "PATCH",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body,
                });
                if (!r.ok) {
                    let msg = `HTTP ${r.status}`;
                    try {
                        const j = await r.json();
                        msg = j.error || msg;
                    } catch { }
                    throw new Error(msg);
                }
            }
        }

        async function activate(decoyName) {
            const handles = adapter.getActiveHandles();
            if (!decoyName.trim()) return;

            const api = getAliasAPI();
            if (!api) {
                handles?.setStatus("Local Aliases module not active.", true);
                return;
            }

            handles?.setStatus("Fetching all villages from server...");

            // 1. Fetch the complete village list from the server (info_player)
            // Get the current village ID to construct the URL
            const currentVid = new URLSearchParams(location.search).get("village");
            if (!currentVid) {
                handles?.setStatus("Cannot determine current village ID.", true);
                return;
            }

            let villages = [];
            try {
                const res = await fetchImpl(`/?village=${currentVid}&s=info_player`, {
                    credentials: "same-origin"
                });
                const html = await res.text();
                // We can reuse the SettlementNavigator adapter to parse this HTML!
                if (Core.Adapter.KingAge.settlementNavigator) {
                    villages = Core.Adapter.KingAge.settlementNavigator.parsePlayerVillagesFromHtml(html);
                } else {
                    // Fallback if SettlementNavigator isn't loaded
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    doc.querySelectorAll('a[href*="s=info_village"][href*="id="]').forEach(a => {
                        const vid = (a.getAttribute("href") || "").match(/[?&]id=(\d+)/)?.[1];
                        if (vid) villages.push({ vid: vid, name: a.textContent.trim() });
                    });
                }
            } catch (e) {
                handles?.setStatus("Failed to fetch village list.", true);
                return;
            }

            if (!villages.length) {
                handles?.setStatus("No villages found on server.", true);
                return;
            }

            setDecoy(decoyName.trim());

            // Store real names via alias engine
            const realNames = {};
            for (const v of villages) {
                realNames[v.vid] = v.name;
                api.setAlias(v.vid, v.name);
            }
            saveRealNames(realNames);

            // Rename all villages
            let done = 0, errors = 0;
            const total = villages.length;

            for (const v of villages) {
                try {
                    handles?.setStatus(`Renaming ${done + 1}/${total}…`);
                    handles?.setProgress(done, total);
                    await renameVillage(v.vid, decoyName.trim());
                    done++;
                } catch (e) {
                    errors++;
                    done++;
                    handles?.appendLog(`❌ ${v.name}: ${e.message}`);
                }

                // INCREASE DELAY to prevent rate limiting
                if (done < total) {
                    await new Promise((r) => setTimeout(r, 350));
                }
            }

            setActive(true);
            handles?.setProgress(total, total);
            handles?.setStatus(
                `Battle Mode ON — ${total - errors} renamed${errors ? `, ${errors} failed` : ""}!`
            );
            handles?.updateToggle(true);
            handles?.appendLog(
                `✅ Activated — ${total - errors}/${total} renamed to "${decoyName.trim()}"`
            );
            setTimeout(() => location.reload(), 1200);
        }

        async function deactivate() {
            const handles = adapter.getActiveHandles();
            const api = getAliasAPI();
            if (!api) return;

            const realNames = loadRealNames();
            const vids = Object.keys(realNames);

            if (!vids.length) {
                setActive(false);
                handles?.setStatus("No saved names.");
                handles?.updateToggle(false);
                return;
            }

            let done = 0, errors = 0;
            const total = vids.length;

            for (const vid of vids) {
                try {
                    handles?.setStatus(`Restoring ${done + 1}/${total}…`);
                    handles?.setProgress(done, total);
                    await renameVillage(vid, realNames[vid]);
                    done++;
                } catch (e) {
                    errors++;
                    done++;
                    handles?.appendLog(`❌ vid ${vid}: ${e.message}`);
                }
                if (done < total) {
                    await new Promise((r) => setTimeout(r, RENAME_DELAY_MS));
                }
            }

            // Remove the aliases we installed
            for (const vid of vids) {
                api.removeAlias(vid);
            }

            setActive(false);
            saveRealNames({});
            handles?.setProgress(total, total);
            handles?.setStatus(
                `Battle Mode OFF — ${total - errors} restored${errors ? `, ${errors} failed` : ""}!`
            );
            handles?.updateToggle(false);
            handles?.appendLog(`✅ Deactivated — ${total - errors}/${total} restored`);
            setTimeout(() => location.reload(), 1200);
        }

        // ── Auto-rename newly-founded settlements ──────────────────
        function checkForNewVillages() {
            if (!modules.isEnabled("battleMode")) return;
            if (!isBattleActive()) return;

            const decoy = getDecoy();
            if (!decoy) return;

            const api = getAliasAPI();
            if (!api) return;

            const handles = adapter.getActiveHandles();
            const realNames = loadRealNames();
            const knownVids = new Set(Object.keys(realNames));

            for (const v of adapter.discoverVillages()) {
                if (knownVids.has(v.vid) || v.name === decoy) continue;

                realNames[v.vid] = v.name;
                saveRealNames(realNames);
                api.setAlias(v.vid, v.name);
                handles?.appendLog(`🆕 New "${v.name}" → "${decoy}"…`);
                renameVillage(v.vid, decoy)
                    .then(() => handles?.appendLog(`✅ Renamed`))
                    .catch((e) => handles?.appendLog(`❌ ${e.message}`));
            }
        }

        // ── Panel lifecycle ────────────────────────────────────────
        let panelHandles = null;

        function ensurePanel() {
            if (panelHandles) return;

            panelHandles = adapter.mountPanel({
                isActive: isBattleActive,
                decoy: getDecoy(),

                onActivate: (decoyName) => activate(decoyName),
                onDeactivate: () => deactivate(),
                onClose: () => { /* UI hides itself */ },

                // ── Position persistence ───────────────────────────────
                loadPosition: () => {
                    const pos = modules.getModuleData(MOD_ID, "panelPos", null);
                    return pos && typeof pos === "object" ? pos : null;
                },
                savePosition: (left, top) => {
                    modules.setModuleData(MOD_ID, "panelPos", { left, top });
                },
            });

            adapter.setActiveHandles(panelHandles);
        }

        function togglePanel() {
            ensurePanel();
            if (!panelHandles) return;
            if (panelHandles.isVisible()) panelHandles.hide();
            else panelHandles.show();
        }

        // ── Tick ───────────────────────────────────────────────────
        let started = false;

        function tick(ctx) {
            if (!started) {
                started = true;
                ensurePanel();

                autoCheckTimer = setInterval(
                    checkForNewVillages,
                    AUTO_CHECK_INTERVAL_MS,
                );
            }

            panelHandles?.updateToggle(isBattleActive());
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            if (autoCheckTimer) {
                clearInterval(autoCheckTimer);
                autoCheckTimer = null;
            }
            adapter.cleanup();
            panelHandles = null;
            started = false;
        }

        return { tick, destroy, togglePanel };
    }

    Core.Features = Core.Features || {};
    Core.Features.createBattleModeFeature = createBattleModeFeature;
})();