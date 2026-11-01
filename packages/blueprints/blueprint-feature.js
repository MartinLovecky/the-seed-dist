// packages/blueprints/blueprint-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Features = Core.Features || {};

    const S = Core.Features.BlueprintSchema;

    const NS_KEY_MAP = "blueprint.blueprints";
    const NS_KEY_ACTIVE = "blueprint.activeId";
    const NS_KEY_CAPTURE = "blueprint.captureOn";
    const NS_KEY_VERSION = "blueprint.schemaVersion";

    const LEGACY_KEY_MAP = "SEED:blueprint.blueprints";
    const LEGACY_KEY_BACKUP = "SEED:blueprint.blueprints.backup";
    const LEGACY_KEY_ACTIVE = "SEED:blueprint.activeId";
    const LEGACY_KEY_CAPTURE = "SEED:blueprint.captureOn";

    const MODULE_ID = "blueprint";

    function newId() {
        return "bp_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    // ── Preview (beze změny, jen napojení na S) ────────────────
    function computePreview(bp, adapter) {
        const STRUCTURE = Core.Features.BobBuilderStructure;
        if (!STRUCTURE) {
            return { ok: false, reason: "STRUCTURE not loaded (Bob disabled?)" };
        }

        let worldSpeed = 1;
        try {
            const raw = localStorage.getItem("SEED:bobTheBuilder.worldSpeed");
            const speedCache = raw ? JSON.parse(raw) : {};
            const host = window.location.hostname;
            if (typeof speedCache[host] === "number" && speedCache[host] > 0) {
                worldSpeed = speedCache[host];
            }
        } catch { }

        const curLevels = adapter.getCurLevels() || {};
        const res = { stone: 0, wood: 0, iron: 0, workers: 0 };
        let totalMs = 0;
        let timeOk = true;

        const futureLevels = { ...curLevels };
        const rows = [];

        for (const step of bp.steps || []) {
            const def = STRUCTURE[step.build];
            if (!def) continue;
            const startLevel = step.level;
            const endLevel = step.repeat ? def.maxLevel : (step.targetLevel || step.level);
            if (endLevel < startLevel) {
                rows.push({ step, from: startLevel, to: endLevel, skip: true });
                continue;
            }
            let stepRes = { stone: 0, wood: 0, iron: 0, workers: 0 };
            let stepMs = 0;

            for (let lvl = startLevel; lvl <= endLevel; lvl++) {
                const idx = lvl - 1;
                const lim = def.limit || {};
                stepRes.stone += (lim.stone && lim.stone[idx]) || 0;
                stepRes.wood += (lim.wood && lim.wood[idx]) || 0;
                stepRes.iron += (lim.iron && lim.iron[idx]) || 0;
                stepRes.workers += (lim.workers && lim.workers[idx]) || 0;

                if (timeOk && Core.Adapter.KingAge.bobTheBuilder) {
                    try {
                        const castleLvl = futureLevels.main || curLevels.main || 1;
                        const ms = Core.Adapter.KingAge.bobTheBuilder.getMilliseconds(def.buildTime[idx]);
                        const castleDef = STRUCTURE.main;
                        const castleMax = castleDef.maxLevel - 1;
                        const cIdx = Math.max(0, Math.min(castleMax, (castleLvl || 1) - 1));
                        const factor = castleDef.special.value[cIdx] / castleDef.special.value[castleMax];
                        stepMs += (ms * factor) / worldSpeed;
                    } catch {
                        timeOk = false;
                    }
                }
            }

            res.stone += stepRes.stone;
            res.wood += stepRes.wood;
            res.iron += stepRes.iron;
            res.workers += stepRes.workers;
            totalMs += stepMs;
            futureLevels[step.build] = endLevel;

            rows.push({ step, from: startLevel, to: endLevel, res: stepRes, ms: stepMs });
        }

        return { ok: true, rows, total: res, totalMs, timeOk };
    }

    Core.Features.createBlueprintFeature = function ({ adapter, storage, modules }) {
        let _blueprints = null;
        let _activeId = null;
        let _captureOn = false;
        let _saveTimer = 0;
        let _destroyed = false;
        let _panelMounted = false;

        // ── Migrace legacy klíčů ───────────────────────────────
        function migrateLegacyKeys() {
            const already = storage.get(NS_KEY_MAP, null);
            if (already != null) return;

            let rawMap = null, rawActive = "", rawCapture = "";
            try { const v = localStorage.getItem(LEGACY_KEY_MAP); if (v) rawMap = JSON.parse(v); } catch { }
            try { rawActive = localStorage.getItem(LEGACY_KEY_ACTIVE) || ""; } catch { }
            try { rawCapture = localStorage.getItem(LEGACY_KEY_CAPTURE) || ""; } catch { }

            if (!rawMap) return;

            // Uložíme ve formátu v2 (normalizované)
            const migrated = S.normalizeBlueprintMap(rawMap, adapter);
            if (Object.keys(migrated).length === 0) return;

            storage.set(NS_KEY_MAP, migrated);
            storage.set(NS_KEY_VERSION, S.SCHEMA_VERSION);
            if (rawActive) storage.set(NS_KEY_ACTIVE, rawActive);
            if (rawCapture) storage.set(NS_KEY_CAPTURE, rawCapture === "true");

            try {
                localStorage.removeItem(LEGACY_KEY_MAP);
                localStorage.removeItem(LEGACY_KEY_BACKUP);
                localStorage.removeItem(LEGACY_KEY_ACTIVE);
                localStorage.removeItem(LEGACY_KEY_CAPTURE);
            } catch { }
        }

        // ── Load ───────────────────────────────────────────────
        function load() {
            if (_blueprints !== null) return;

            migrateLegacyKeys();

            const rawMap = storage.get(NS_KEY_MAP, {});
            const storedVersion = storage.get(NS_KEY_VERSION, 1);

            const migrated = S.migrate(rawMap, adapter, storedVersion);

            _blueprints = migrated.blueprints;
            if (migrated.version !== storedVersion) {
                storage.set(NS_KEY_VERSION, migrated.version);
            }

            _activeId = storage.get(NS_KEY_ACTIVE, "") || "";
            if (_activeId && !_blueprints[_activeId]) _activeId = "";
            if (!_activeId) _activeId = Object.keys(_blueprints)[0] || "";

            _captureOn = !!storage.get(NS_KEY_CAPTURE, false);
        }

        // ── Flush: validuje, neopravuje ────────────────────────
        function flush() {
            if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
            if (_blueprints === null) return false;

            const toWrite = {};
            for (const id of Object.keys(_blueprints)) {
                const bp = _blueprints[id];
                if (!S.isBlueprint(bp)) {
                    console.error(
                        `[Blueprint] refusing to save malformed blueprint "${id}"`,
                        bp
                    );
                    return false;
                }
                toWrite[id] = S.serializeBlueprint(bp);
            }

            try {
                storage.set(NS_KEY_MAP, toWrite);
                storage.set(NS_KEY_VERSION, S.SCHEMA_VERSION);
                storage.set(NS_KEY_ACTIVE, _activeId || "");
                storage.set(NS_KEY_CAPTURE, !!_captureOn);

                const check = storage.get(NS_KEY_MAP, null);
                if (JSON.stringify(check) !== JSON.stringify(toWrite)) {
                    throw new Error("Blueprint save did not verify after writing.");
                }
                return true;
            } catch (e) {
                console.warn("[Blueprint] flush failed:", e);
                return false;
            }
        }

        function scheduleSave(immediate = false) {
            if (_saveTimer) clearTimeout(_saveTimer);
            if (immediate) {
                flush();
            } else {
                _saveTimer = setTimeout(() => {
                    _saveTimer = 0;
                    flush();
                }, 150);
            }
        }

        // ── Veřejný getter: VŽDY vrací kopii ───────────────────
        function getActiveInternal() {
            load();
            return _activeId ? _blueprints[_activeId] || null : null;
        }

        function getActive() {
            const bp = getActiveInternal();
            return bp ? structuredClone(bp) : null;
        }

        function ensureActive() {
            load();
            let bp = getActiveInternal();
            if (!bp) {
                const id = newId();
                _blueprints[id] = {
                    id, name: "Blueprint 1", notes: "", steps: [],
                    createdAt: Date.now(), updatedAt: Date.now(),
                };
                _activeId = id;
                scheduleSave();
                bp = _blueprints[id];
            }
            return bp;
        }

        function touch(bp) {
            if (!bp) return;
            bp.updatedAt = Date.now();
            scheduleSave(true);
        }

        // ── State pro render ───────────────────────────────────
        function state() {
            load();
            const bobEnabled = (() => {
                try { return modules.isEnabled("bob-the-builder"); } catch { return false; }
            })();
            return {
                blueprints: _blueprints,
                activeId: _activeId,
                captureOn: _captureOn,
                bobAvailable: bobEnabled,
                curLevels: adapter.getCurLevels() || {},
                buildPageOk: adapter.isBuildPage(),
            };
        }

        function render() {
            if (!_panelMounted) return;
            adapter.renderBody(state(), handlers);
        }

        // ── Capture ────────────────────────────────────────────
        function syncCapture() {
            if (_captureOn && adapter.isBuildPage()) {
                adapter.installCaptureHandler(onCapture);
            } else {
                adapter.removeCaptureHandler();
            }
        }

        function onCapture({ buildKey }) {
            if (_destroyed || !_captureOn) return;
            const bp = ensureActive();
            const max = adapter.getBuildingMaxLevel(buildKey);

            const existing = bp.steps[bp.steps.length - 1];
            if (existing && existing.build === buildKey && !existing.repeat) {
                const currentTarget = existing.targetLevel ?? existing.level;
                if (currentTarget < max) {
                    existing.targetLevel = currentTarget + 1;
                    touch(bp);
                    render();
                    toast(`Expanded ${adapter.getBuildingName(buildKey)} to Lv ${existing.targetLevel}`);
                } else {
                    toast(`${adapter.getBuildingName(buildKey)} is already at max level.`, true);
                }
                return;
            }

            let startLevel;
            const cur = (adapter.getCurLevels() || {})[buildKey];
            const allExisting = bp.steps.filter(s => s.build === buildKey);
            if (allExisting.length > 0) {
                const last = allExisting[allExisting.length - 1];
                if (last.repeat) {
                    toast(`${adapter.getBuildingName(buildKey)} is already set to max.`, true);
                    return;
                }
                startLevel = (last.targetLevel ?? last.level) + 1;
            } else {
                startLevel = (typeof cur === "number" && cur >= 0) ? cur + 1 : 1;
            }
            if (startLevel > max) startLevel = max;

            bp.steps.push({
                build: buildKey,
                level: startLevel,
                targetLevel: startLevel,
                repeat: false,
            });
            touch(bp);
            render();
            toast(`Added ${adapter.getBuildingName(buildKey)} → ${startLevel}`);
        }

        // ── Toast ──────────────────────────────────────────────
        let _toastT = 0;
        function toast(msg, isErr) {
            const body = document.getElementById("bp-body");
            if (!body) return;
            let t = body.querySelector(".bp-toast");
            if (!t) {
                t = document.createElement("div");
                t.className = "bp-toast";
                body.appendChild(t);
            }
            t.textContent = msg;
            t.classList.toggle("is-err", !!isErr);
            t.classList.add("is-visible");
            if (_toastT) clearTimeout(_toastT);
            _toastT = setTimeout(() => t.classList.remove("is-visible"), 1600);
        }

        // ── Handlers ───────────────────────────────────────────
        const handlers = {
            async onBulkApply(bp, villageIds, updateStatus) {
                const freshBp = getActive();
                if (!freshBp || !freshBp.steps.length) {
                    throw new Error("Empty blueprint.");
                }

                const priority = [
                    "main", "storage", "farm", "hide", "barracks",
                    "wall", "market", "stable", "garage", "snob", "smith", "statue",
                ];
                const steps = [...freshBp.steps].sort((a, b) => {
                    const ai = priority.indexOf(a.build);
                    const bi = priority.indexOf(b.build);
                    return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
                });

                const currentVid = (() => {
                    try { return parseInt(new URL(location.href).searchParams.get("village"), 10) || 0; }
                    catch { return 0; }
                })();

                let okVillages = 0;
                let failVillages = 0;
                let totalQueued = 0;
                const total = villageIds.length;
                const errors = [];

                for (let i = 0; i < total; i++) {
                    const vid = villageIds[i];
                    const isCurrent = (vid === currentVid);
                    updateStatus(`(${i + 1}/${total}) village ${vid}${isCurrent ? " ⭐ (current)" : ""}…`);

                    try {
                        let queued = 0;
                        const hostUpper = window.location.hostname.toUpperCase();
                        const label = `${hostUpper} ${vid}`;

                        const allQueues = storage.get("bobTheBuilder.queues", {}) || {};
                        let rawQueue = allQueues[label] || "";
                        let parts = rawQueue.split("&");
                        let levelTxt = parts[0] || "";
                        let existingItems = parts.length > 1 ? parts.slice(1) : [];

                        for (const step of steps) {
                            const rec = `${step.build}=O=${step.repeat ? "B" : "N"}`;
                            existingItems.push(rec);
                            queued++;
                        }

                        allQueues[label] = [levelTxt, ...existingItems].join("&");
                        storage.set("bobTheBuilder.queues", allQueues);

                        const ucsLabel = `${hostUpper} UCS`;
                        const allUcs = storage.get("bobTheBuilder.ucs", {}) || {};
                        let rawUcs = allUcs[ucsLabel] || "";
                        const ucsParts = rawUcs.split("&").filter(Boolean);
                        const vidStr = String(vid);
                        if (!ucsParts.some(p => p.split("=")[0] === vidStr)) {
                            const known = adapter.getKnownVillagesForBulk().find(v => String(v.vid) === vidStr);
                            const name = known?.name || "";
                            const x = String(known?.x || 0);
                            const y = String(known?.y || 0);
                            ucsParts.push([vidStr, name, x, y, "", "0"].join("="));
                            allUcs[ucsLabel] = ucsParts.join("&");
                            storage.set("bobTheBuilder.ucs", allUcs);
                        }

                        totalQueued += queued;
                        okVillages++;
                        updateStatus(`(${i + 1}/${total}) village ${vid}: queued ${queued} step(s).`);
                        await new Promise(r => setTimeout(r, 50));
                    } catch (e) {
                        console.warn(`[Blueprint] Bulk apply failed on village ${vid}:`, e);
                        errors.push(`#${vid}: ${e.message}`);
                        failVillages++;
                    }
                }

                if (okVillages > 0) {
                    try {
                        const ad = Core.Adapter?.KingAge?.bobTheBuilder;
                        if (ad) {
                            if (!document.getElementById(ad.QUEUE_PANEL_ID)) {
                                const saved = modules.getModuleData(MODULE_ID, "queuePanelPos", null);
                                ad.mountQueuePanel({
                                    handlers: {
                                        onClose() { },
                                        onSavePosition(left, top) {
                                            modules.setModuleData(MODULE_ID, "queuePanelPos", { left, top });
                                        },
                                    },
                                    savedPos: saved && typeof saved === "object" ? saved : null,
                                });
                            }
                            ad.openQueuePanel();
                        }
                    } catch { }
                }

                if (failVillages > 0) {
                    updateStatus(`⚠️ ${okVillages}/${total} OK, ${failVillages} failed.`);
                    toast(`Bulk: ${totalQueued} steps queued, ${failVillages} failed. (${errors[0]})`, true);
                } else {
                    updateStatus(`✅ Done — Queued into Bob for ${okVillages}/${total} villages.`);
                    toast(`Bulk apply: Queued ${totalQueued} steps across ${okVillages} villages.`);
                }

                if (villageIds.includes(currentVid)) {
                    setTimeout(() => location.reload(), 800);
                }
            },

            onClose() { },
            onSavePosition(left, top) {
                if (!modules) return;
                modules.setModuleData(MODULE_ID, "panelPos", { left, top });
            },

            onSelect(id) {
                load();
                if (!id || !_blueprints[id]) return;
                _activeId = id;
                scheduleSave();
                render();
            },

            onNew() {
                load();
                const id = newId();
                const n = Object.keys(_blueprints).length + 1;
                _blueprints[id] = {
                    id, name: "Blueprint " + n, notes: "", steps: [],
                    createdAt: Date.now(), updatedAt: Date.now(),
                };
                _activeId = id;
                scheduleSave();
                render();
            },

            onDuplicate() {
                const cur = getActive();
                if (!cur) return;
                const id = newId();
                _blueprints[id] = {
                    ...cur,
                    id,
                    name: cur.name + " (copy)",
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                };
                _activeId = id;
                scheduleSave();
                render();
            },

            onRename() {
                const bp = getActiveInternal();
                if (!bp) return;
                const newName = prompt("Enter new name for this blueprint:", bp.name);
                if (newName !== null) {
                    const trimmed = newName.trim();
                    if (trimmed) {
                        bp.name = trimmed;
                        touch(bp);
                        render();
                    }
                }
            },

            onDelete() {
                const cur = getActiveInternal();
                if (!cur) return;
                if (!confirm(`Delete blueprint "${cur.name}"?`)) return;
                delete _blueprints[cur.id];
                _activeId = Object.keys(_blueprints)[0] || "";
                scheduleSave();
                render();
            },

            onToggleCapture() {
                load();
                _captureOn = !_captureOn;
                scheduleSave();
                syncCapture();
                render();
            },

            onAddStep(step) {
                const bp = ensureActive();
                const s = S.normalizeStep(step, adapter);
                if (!s) return;
                bp.steps.push(s);
                touch(bp);
                render();
            },

            onRemoveStep(i) {
                const bp = getActiveInternal();
                if (!bp || i < 0 || i >= bp.steps.length) return;
                bp.steps.splice(i, 1);
                touch(bp);
                render();
            },

            onMoveStep(i, dir) {
                const bp = getActiveInternal();
                if (!bp) return;
                const j = i + dir;
                if (j < 0 || j >= bp.steps.length) return;
                const t = bp.steps[i];
                bp.steps[i] = bp.steps[j];
                bp.steps[j] = t;
                touch(bp);
                render();
            },

            onSetStep(i, patch) {
                const bp = getActiveInternal();
                if (!bp || !bp.steps[i]) return;
                const merged = { ...bp.steps[i], ...patch };
                const s = S.normalizeStep(merged, adapter);
                if (!s) return;
                bp.steps[i] = s;
                touch(bp);
                render();

                if (patch.targetLevel !== undefined) {
                    requestAnimationFrame(() => {
                        const body = document.getElementById("bp-body");
                        const row = body?.querySelector(`.bp-step[data-idx="${i}"]`);
                        row?.querySelector(".bp-lvl-to")?.focus();
                    });
                }
            },

            onToast(msg, isErr) { toast(msg, isErr); },

            onImport(text) {
                const result = S.decodeBlueprint(text, adapter);
                if (!result.ok) return result;

                load();
                const id = newId();
                _blueprints[id] = {
                    id,
                    name: result.name,
                    notes: "",
                    steps: result.steps,
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                };
                _activeId = id;
                scheduleSave();
                render();
                toast(`Imported "${result.name}" (${result.steps.length} step${result.steps.length === 1 ? "" : "s"})`);
                return { ok: true, blueprint: _blueprints[id] };
            },

            onApplyToBob(clearQueue) {
                const bp = getActive();
                if (!bp || !bp.steps.length) return;

                const bridge = window.__SEED_BobBuilderBridge;
                if (!bridge) {
                    toast("Bob the Builder is not actively running.", true);
                    return;
                }

                if (clearQueue) bridge.clearQueue();

                let queued = 0;
                const curLevels = adapter.getCurLevels();

                bp.steps.forEach(step => {
                    if (step.repeat) {
                        bridge.addBuilding(step.build, true);
                        queued++;
                        return;
                    }
                    const cur = curLevels[step.build] || 0;
                    const from = Math.max(step.level, cur + 1);
                    const to = step.targetLevel ?? step.level;
                    for (let lvl = from; lvl <= to; lvl++) {
                        bridge.addBuilding(step.build, false);
                        queued++;
                    }
                });

                if (queued === 0) {
                    toast("Nothing to queue (levels already reached).", true);
                    return;
                }

                if (!flush()) {
                    toast(
                        "Queue added, but blueprint save failed. " +
                        "Check browser storage/privacy settings before reloading.",
                        true
                    );
                    return;
                }

                toast(`✅ Queued ${queued} building step(s). Reloading...`);
                setTimeout(() => window.location.reload(), 500);
            }
        };

        function ensurePanel() {
            if (_panelMounted) return;
            const saved = modules ? modules.getModuleData(MODULE_ID, "panelPos", null) : null;
            adapter.mountPanel({
                handlers,
                savedPos: saved && typeof saved === "object" ? saved : null,
            });
            _panelMounted = true;
        }

        // ── Public API ─────────────────────────────────────────
        return {
            tick(ctx) {
                if (_destroyed) return;
                load();
                if (!adapter.isBuildPage()) {
                    adapter.removeCaptureHandler();
                    return;
                }
                ensurePanel();
                syncCapture();
                render();
            },

            togglePanel() {
                ensurePanel();
                if (!adapter.isPanelOpen()) {
                    adapter.openPanel();
                    render();
                } else {
                    adapter.closePanel();
                }
            },

            loadAll() {
                load();
                // Vrací deep copy – sync.collect() nesmí mutovat interní stav
                return structuredClone(_blueprints);
            },

            getActive() {
                return getActive();
            },

            _replaceAll(map) {
                if (!map || typeof map !== "object" || Array.isArray(map)) return;
                load();
                _blueprints = S.normalizeBlueprintMap(map, adapter);
                if (!_activeId || !_blueprints[_activeId]) {
                    _activeId = Object.keys(_blueprints)[0] || "";
                }
                scheduleSave(true);
                render();
            },

            encodeActive: function () {
                const bp = getActive();
                return bp ? S.encodeBlueprint(bp) : "";
            },

            computePreview: function () {
                const bp = getActive();
                return bp ? computePreview(bp, adapter) : { ok: false, reason: "No active blueprint" };
            },

            isCaptureOn() { load(); return _captureOn; },
            _adapter: adapter,

            destroy() {
                _destroyed = true;
                if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
                if (_blueprints !== null) flush();
                adapter.removeCaptureHandler();
                const p = document.getElementById(adapter.PANEL_ID);
                if (p && p._bpDetachDrag) { try { p._bpDetachDrag(); } catch { } }
                adapter.destroyPanel();
                _panelMounted = false;
            },

            // ── Dev helper ─────────────────────────────────────
            _selfCheck() {
                return S.runSelfCheck(adapter);
            },
        };
    };
})();