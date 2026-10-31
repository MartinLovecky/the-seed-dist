// packages/features/blueprint/blueprint-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Features = Core.Features || {};

    // Namespaced keys (via Core.Storage → SEED:<host>:<pid>:blueprint.*)
    const NS_KEY_MAP = "blueprint.blueprints";
    const NS_KEY_ACTIVE = "blueprint.activeId";
    const NS_KEY_CAPTURE = "blueprint.captureOn";

    // Legacy raw keys — used only for one-time migration.
    const LEGACY_KEY_MAP = "SEED:blueprint.blueprints";
    const LEGACY_KEY_BACKUP = "SEED:blueprint.blueprints.backup";
    const LEGACY_KEY_ACTIVE = "SEED:blueprint.activeId";
    const LEGACY_KEY_CAPTURE = "SEED:blueprint.captureOn";

    const MODULE_ID = "blueprint";

    function newId() {
        return "bp_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    function clone(o) { return JSON.parse(JSON.stringify(o)); }

    function sanitizeStep(step, adapter) {
        if (step == null) return null;

        let build, level, targetLevel, repeat = false;

        // Shape 1: array tuple [build, level, repeat]
        if (Array.isArray(step)) {
            build = step[0];
            level = step[1];
            repeat = !!step[2];
            targetLevel = step[3];
        }
        // Shape 2: object {build, level, repeat, targetLevel}
        else if (typeof step === "object") {
            build = step.build;
            level = step.level;
            targetLevel = step.targetLevel;
            repeat = !!step.repeat;
        }
        // Shape 3: bare string "castle" / "stone"
        else if (typeof step === "string") {
            build = step;
            level = 1;
        }
        else {
            return null;
        }

        build = String(build || "").trim();
        if (!build) return null;

        const max = adapter.getBuildingMaxLevel(build);
        if (!max || max < 1) return null; // unknown building

        let lvl = parseInt(level, 10);
        if (isNaN(lvl) || lvl < 1) lvl = 1;
        if (lvl > max) lvl = max;

        let tgt = parseInt(targetLevel, 10);
        if (isNaN(tgt)) tgt = lvl;
        if (tgt < lvl) tgt = lvl;
        if (tgt > max) tgt = max;

        return { build, level: lvl, targetLevel: tgt, repeat };
    }

    // ── Compact string codec (BP1.<base64url>) ───────────────────
    function toBase64Url(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function fromBase64Url(b64) {
        let s = b64.replace(/-/g, "+").replace(/_/g, "/");
        while (s.length % 4) s += "=";
        const bin = atob(s);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    }

    function encodeBlueprint(bp) {
        const payload = {
            n: String(bp.name || "Blueprint"),
            s: (bp.steps || []).map(st => [st.build, st.level, st.repeat ? 1 : 0]),
        };
        return "BP1." + toBase64Url(JSON.stringify(payload));
    }

    function decodeBlueprint(text, adapter) {
        const trimmed = String(text || "").trim();
        if (!trimmed) return { ok: false, error: "Empty input." };

        let raw = null;

        if (trimmed.startsWith("BP1.")) {
            try {
                raw = JSON.parse(fromBase64Url(trimmed.slice(4)));
            } catch (e) {
                return { ok: false, error: "Invalid compact string: " + e.message };
            }
        } else {
            try {
                raw = JSON.parse(trimmed);
            } catch (e) {
                return { ok: false, error: "Not a BP1 string and not valid JSON." };
            }
        }

        if (raw == null) return { ok: false, error: "Empty payload." };

        let name = "Imported";
        let stepsRaw = null;

        if (Array.isArray(raw)) {
            stepsRaw = raw;
        } else if (typeof raw === "object") {
            if (typeof raw.n === "string" && raw.n) name = raw.n;
            else if (typeof raw.name === "string" && raw.name) name = raw.name;
            stepsRaw = raw.s != null ? raw.s : raw.steps;
        } else {
            return { ok: false, error: "Unsupported payload shape." };
        }

        if (typeof stepsRaw === "string") {
            const s = stepsRaw.trim();
            if (s.startsWith("[") || s.startsWith("{")) {
                try { stepsRaw = JSON.parse(s); }
                catch (e) {
                    return { ok: false, error: "Steps string is not valid JSON: " + e.message };
                }
            } else {
                stepsRaw = s.split(",").map(x => x.trim()).filter(Boolean);
            }
        }

        if (stepsRaw == null) {
            return { ok: false, error: "No steps in payload." };
        }

        if (!Array.isArray(stepsRaw)) {
            stepsRaw = [stepsRaw];
        }

        const clean = stepsRaw.map(s => sanitizeStep(s, adapter)).filter(Boolean);

        if (!clean.length) {
            return {
                ok: false,
                error: `No valid steps found (payload had ${stepsRaw.length} raw entries).`,
            };
        }

        if (name && clean.length === 1) {
            const isBuildingKey = clean[0].build === name ||
                adapter.getBuildingMaxLevel(name) > 0 && /^[a-z]+$/i.test(name);
            if (isBuildingKey && name !== "Imported") {
                name = "Imported";
            }
        }

        return { ok: true, name, steps: clean };
    }

    // ── Preview computation ─────────────────────────────────────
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
        let _tab = "blueprint";
        let _globalExpanded = {};
        let _globalFilter = "";

        // ── one-time migration from legacy raw keys ────────────
        function migrateLegacy() {
            let rawMap = null, rawActive = "", rawCapture = "";
            try { const v = localStorage.getItem(LEGACY_KEY_MAP); if (v) rawMap = JSON.parse(v); } catch { }
            try { rawActive = localStorage.getItem(LEGACY_KEY_ACTIVE) || ""; } catch { }
            try { rawCapture = localStorage.getItem(LEGACY_KEY_CAPTURE) || ""; } catch { }

            if (!rawMap || typeof rawMap !== "object" || Array.isArray(rawMap)) return;

            const already = storage.get(NS_KEY_MAP, null);
            if (already && typeof already === "object" && Object.keys(already).length > 0) {
                return;
            }

            storage.set(NS_KEY_MAP, rawMap);
            if (rawActive) storage.set(NS_KEY_ACTIVE, rawActive);
            if (rawCapture) storage.set(NS_KEY_CAPTURE, rawCapture === "true");

            try {
                localStorage.removeItem(LEGACY_KEY_MAP);
                localStorage.removeItem(LEGACY_KEY_BACKUP);
                localStorage.removeItem(LEGACY_KEY_ACTIVE);
                localStorage.removeItem(LEGACY_KEY_CAPTURE);
            } catch { }
        }

        // ── persistence via namespaced Storage ─────────────────
        function load() {
            if (_blueprints !== null) return;

            migrateLegacy();

            let map = storage.get(NS_KEY_MAP, null);
            if (!map || typeof map !== "object" || Array.isArray(map)) {
                map = {};
            }

            _blueprints = map;

            for (const id of Object.keys(_blueprints)) {
                const bp = _blueprints[id];
                if (!bp || typeof bp !== "object") { delete _blueprints[id]; continue; }

                if (typeof bp.name !== "string" || !bp.name) bp.name = "Blueprint";
                if (typeof bp.notes !== "string") bp.notes = "";

                let steps = bp.steps;
                if (typeof steps === "string") {
                    try { steps = JSON.parse(steps); } catch { steps = []; }
                }
                if (!Array.isArray(steps)) steps = [];

                bp.steps = steps
                    .map(s => sanitizeStep(s, adapter))
                    .filter(Boolean);

                bp.id = id;
            }

            _activeId = storage.get(NS_KEY_ACTIVE, "") || "";
            if (_activeId && !_blueprints[_activeId]) _activeId = "";
            if (!_activeId) _activeId = Object.keys(_blueprints)[0] || "";

            _captureOn = !!storage.get(NS_KEY_CAPTURE, false);
        }

        function flush() {
            if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
            if (_blueprints === null) return false;

            try {
                storage.set(NS_KEY_MAP, _blueprints);
                storage.set(NS_KEY_ACTIVE, _activeId || "");
                storage.set(NS_KEY_CAPTURE, !!_captureOn);

                const check = storage.get(NS_KEY_MAP, null);
                if (JSON.stringify(check) !== JSON.stringify(_blueprints)) {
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

        function getActive() {
            load();
            return _activeId ? _blueprints[_activeId] || null : null;
        }

        function ensureActive() {
            let bp = getActive();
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
            if (!Array.isArray(bp.steps)) bp.steps = [];
            if (typeof bp.name !== "string") bp.name = "Blueprint";
            if (typeof bp.notes !== "string") bp.notes = "";
            return bp;
        }

        function touch(bp) {
            if (!bp) return;
            bp.updatedAt = Date.now();
            scheduleSave(true);
        }

        // ── panel render ───────────────────────────────────────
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
                tab: _tab,
                globalPaused: window.__SEED_BobGlobal ? window.__SEED_BobGlobal.isPaused() : false,
                currentVillage: (() => {
                    try { return parseInt(new URL(location.href).searchParams.get("village"), 10) || 0; }
                    catch { return 0; }
                })(),
                globalExpanded: _globalExpanded,
                globalFilter: _globalFilter,
            };
        }

        function render() {
            if (!_panelMounted) return;
            adapter.renderBody(state(), handlers);
        }

        // ── capture wiring ─────────────────────────────────────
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
            if (!Array.isArray(bp.steps)) bp.steps = [];

            const existing = bp.steps[bp.steps.length - 1];
            const max = adapter.getBuildingMaxLevel(buildKey);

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

            bp.steps.push({ build: buildKey, level: startLevel, targetLevel: startLevel, repeat: false });
            touch(bp);
            render();
            toast(`Added ${adapter.getBuildingName(buildKey)} → ${startLevel}`);
        }

        // ── toast ──────────────────────────────────────────────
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

        // ── handlers ───────────────────────────────────────────
        const handlers = {
            onSetTab(tab) {
                _tab = tab === "global" ? "global" : "blueprint";
                render();
            },

            async onBulkApply(bp, villageIds, updateStatus) {
                if (!bp || !Array.isArray(bp.steps) || !bp.steps.length) {
                    throw new Error("Empty blueprint.");
                }
                const S = Core.Features.BobBuilderStructure;
                const bobAdapter = Core.Adapter.KingAge.bobTheBuilder;
                if (!S || !bobAdapter) throw new Error("Bob adapter not loaded.");

                // Prioritize core buildings first so requirements are met.
                const priority = ["main", "storage", "farm", "hide", "barracks",
                    "wall", "market", "stable", "garage", "snob", "smith", "statue"];
                const steps = [...bp.steps].sort((a, b) => {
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

                for (let i = 0; i < total; i++) {
                    const vid = villageIds[i];
                    const isCurrent = (vid === currentVid);
                    updateStatus(`(${i + 1}/${total}) village ${vid}${isCurrent ? " ⭐ (current)" : ""}…`);

                    try {
                        let curLevels = {};
                        if (isCurrent) {
                            // Use live DOM — cheaper and more accurate on current page
                            curLevels = adapter.getCurLevels() || {};
                        } else {
                            // Fetch the village's build_main and parse levels
                            const url = `/game.php?village=${vid}&s=build_main`;
                            const res = await fetch(url, { credentials: "same-origin" });
                            if (!res.ok) { failVillages++; continue; }
                            const html = await res.text();
                            if (typeof bobAdapter.parseLevelsFromHtml === "function") {
                                curLevels = bobAdapter.parseLevelsFromHtml(html) || {};
                            } else if (bobAdapter.parseLevelsFromDoc) {
                                const doc = new DOMParser().parseFromString(html, "text/html");
                                curLevels = bobAdapter.parseLevelsFromDoc(doc) || {};
                            }
                        }

                        let queued = 0;
                        for (const step of steps) {
                            const cur = curLevels[step.build] ?? 0;
                            const target = step.repeat ? S[step.build].maxLevel
                                : (step.targetLevel ?? step.level);
                            if (cur >= target) continue; // Already built

                            // Fire-and-forget the build URL. KingsAge accepts a GET
                            // on build_main?build=X which consumes resources and
                            // queues the build; the server silently no-ops if
                            // requirements aren't met.
                            const buildUrl = `/game.php?village=${vid}&s=build_main&build=${encodeURIComponent(step.build)}`;
                            try {
                                await fetch(buildUrl, { credentials: "same-origin" });
                                queued++;
                            } catch { /* skip failed build */ }
                            // Polite delay: avoid triggering anti-bot heuristics
                            await new Promise(r => setTimeout(r, 300));
                        }

                        totalQueued += queued;
                        okVillages++;
                        updateStatus(`(${i + 1}/${total}) village ${vid}: queued ${queued} build(s).`);
                        // Small pause between villages
                        await new Promise(r => setTimeout(r, 500));
                    } catch (e) {
                        console.warn(`[Blueprint] Bulk apply failed on village ${vid}:`, e);
                        failVillages++;
                    }
                }

                updateStatus(`✅ Done — ${okVillages}/${total} villages OK, ${totalQueued} total builds queued, ${failVillages} failed.`);
                toast(`Bulk apply: ${okVillages}/${total} villages, ${totalQueued} builds queued.`);
            },
            onToggleAutoImport() {
                const g = window.__SEED_BobGlobal;
                if (!g) return;
                g.setAutoImportOn(!g.isAutoImportOn());
                toast(`Auto-Import: ${g.isAutoImportOn() ? 'ON' : 'OFF'}`);
                render();
            },
            onAddAllBuildings() {
                const bridge = window.__SEED_BobBuilderBridge;
                if (!bridge || !bridge.addAllBuildings) {
                    toast("Bob the Builder is not running on this page.", true);
                    return;
                }
                if (!bridge.state || !bridge.state.curLevels) {
                    toast("Could not read current building levels.", true);
                    return;
                }
                const n = bridge.addAllBuildings(false);
                if (n === 0) {
                    toast("Nothing to queue — all buildings are maxed or already queued.");
                } else {
                    toast(`Added ${n} building${n === 1 ? "" : "s"} to the local queue.`);
                }
                render();
            },

            onToggleGlobalRun() {
                const g = window.__SEED_BobGlobal;
                if (!g) return;
                g.setPaused(!g.isPaused());
                render();
                setTimeout(() => location.reload(), 250);
            },
            onClearGlobal() {
                const g = window.__SEED_BobGlobal;
                if (!g) return;
                if (!confirm("Clear the global Bob queue?")) return;
                g.clearAll();
                toast("Global queue cleared.");
                render();
            },
            onGlobalMove(i, dir) {
                window.__SEED_BobGlobal?.moveItem(i, dir);
                render();
            },
            onGlobalRemove(i) {
                window.__SEED_BobGlobal?.removeAt(i);
                render();
            },
            onToggleVillageExpand(vid) {
                _globalExpanded = _globalExpanded || {};
                _globalExpanded[vid] = !_globalExpanded[vid];
                render();
            },
            onGlobalFilter(text) {
                _globalFilter = text;
                render();
                requestAnimationFrame(() => {
                    const inp = document.getElementById("bp-global-filter");
                    if (inp) {
                        inp.focus();
                        inp.setSelectionRange(inp.value.length, inp.value.length);
                    }
                });
            },
            onClose() { },

            onRefresh() {
                render();
            },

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
                    ...clone(cur),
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
                const bp = getActive();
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
                const cur = getActive();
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
                const s = sanitizeStep(step, adapter);
                if (!s) return;
                bp.steps.push(s);
                touch(bp);
                render();
            },

            onRemoveStep(i) {
                const bp = getActive();
                if (!bp || i < 0 || i >= bp.steps.length) return;
                bp.steps.splice(i, 1);
                touch(bp);
                render();
            },

            onMoveStep(i, dir) {
                const bp = getActive();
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
                const bp = getActive();
                if (!bp || !bp.steps[i]) return;
                const merged = { ...bp.steps[i], ...patch };
                if (patch.repeat === true) merged.repeat = true;
                else if (patch.repeat === false) merged.repeat = false;

                const s = sanitizeStep(merged, adapter);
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
                const result = decodeBlueprint(text, adapter);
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
                if (!bp || !Array.isArray(bp.steps) || !bp.steps.length) return;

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

        // ── public ─────────────────────────────────────────────
        function ensurePanel() {
            if (_panelMounted) return;
            const saved = modules ? modules.getModuleData(MODULE_ID, "panelPos", null) : null;
            adapter.mountPanel({
                handlers,
                savedPos: saved && typeof saved === "object" ? saved : null,
            });
            _panelMounted = true;
        }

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

            loadAll() { load(); return clone(_blueprints); },
            getActive() { const bp = getActive(); return bp ? clone(bp) : null; },

            _replaceAll(map) {
                if (!map || typeof map !== "object" || Array.isArray(map)) return;
                load();
                _blueprints = {};
                for (const id of Object.keys(map)) {
                    const bp = map[id];
                    if (!bp || typeof bp !== "object") continue;
                    _blueprints[id] = {
                        id,
                        name: typeof bp.name === "string" && bp.name ? bp.name : "Blueprint",
                        notes: typeof bp.notes === "string" ? bp.notes : "",
                        steps: Array.isArray(bp.steps) ? bp.steps : [],
                        createdAt: bp.createdAt || Date.now(),
                        updatedAt: bp.updatedAt || Date.now(),
                    };
                }
                if (!_activeId || !_blueprints[_activeId]) {
                    _activeId = Object.keys(_blueprints)[0] || "";
                }
                scheduleSave(true);
                render();
            },

            encodeActive: function () {
                const bp = getActive();
                return bp ? encodeBlueprint(bp) : "";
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
        };
    };
})();