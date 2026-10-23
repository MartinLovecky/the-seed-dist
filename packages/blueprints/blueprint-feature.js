// packages/features/blueprint/blueprint-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Features = Core.Features || {};

    const KEY_MAP = "blueprint.blueprints";
    const KEY_ACTIVE = "blueprint.activeId";
    const KEY_CAPTURE = "blueprint.captureOn";
    const MODULE_ID = "blueprint";

    function newId() {
        return "bp_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }

    function clone(o) { return JSON.parse(JSON.stringify(o)); }

    function sanitizeStep(step, adapter) {
        if (!step || typeof step !== "object") return null;
        const build = String(step.build || "").trim();
        if (!build) return null;
        const max = adapter.getBuildingMaxLevel(build);
        const repeat = !!step.repeat;
        let level = parseInt(step.level, 10) || 1;
        if (level < 1) level = 1;
        if (level > max) level = max;
        return { build, level, repeat };
    }

    // ── Compact string codec (BP1.<base64url>) ───────────────────
    function toBase64Url(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin)
            .replace(/\+/g, "-")
            .replace(/\//g, "_")
            .replace(/=+$/, "");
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
        let raw = null;
        let name = "Imported";
        let steps = [];

        if (trimmed.startsWith("BP1.")) {
            try {
                raw = JSON.parse(fromBase64Url(trimmed.slice(4)));
            } catch (e) {
                return { ok: false, error: "Invalid compact string: " + e.message };
            }
            if (!raw || typeof raw !== "object") {
                return { ok: false, error: "Empty payload." };
            }
            name = String(raw.n || "Imported");
            steps = Array.isArray(raw.s) ? raw.s.map(t => ({
                build: Array.isArray(t) ? t[0] : (t && t.build),
                level: Array.isArray(t) ? t[1] : (t && t.level),
                repeat: Array.isArray(t) ? !!t[2] : !!(t && t.repeat),
            })) : [];
        } else {
            // Legacy: pretty JSON with full object or steps array
            try {
                raw = JSON.parse(trimmed);
            } catch (e) {
                return { ok: false, error: "Not a BP1 string and not valid JSON." };
            }
            if (Array.isArray(raw)) {
                steps = raw;
            } else if (raw && typeof raw === "object") {
                name = String(raw.name || "Imported");
                steps = Array.isArray(raw.steps) ? raw.steps : [];
            }
        }

        const clean = steps.map(s => sanitizeStep(s, adapter)).filter(Boolean);
        if (!clean.length) return { ok: false, error: "No valid steps found." };
        return { ok: true, name, steps: clean };
    }

    // ── Preview computation ─────────────────────────────────────
    function computePreview(bp, adapter) {
        const STRUCTURE = Core.Features.BobBuilderStructure;
        if (!STRUCTURE) {
            return { ok: false, reason: "STRUCTURE not loaded (Bob disabled?)" };
        }

        // Fetch the real world speed from Bob's cache
        let worldSpeed = 1;
        try {
            const speedCache = Storage.get("bobTheBuilder.worldSpeed", {});
            const host = window.location.hostname;
            if (typeof speedCache[host] === "number" && speedCache[host] > 0) {
                worldSpeed = speedCache[host];
            }
        } catch { }

        const curLevels = adapter.getCurLevels() || {};
        const res = { stone: 0, wood: 0, iron: 0, workers: 0 };
        let totalMs = 0;
        let timeOk = true;

        // Track "future" levels within this blueprint so repeated steps stack correctly
        const futureLevels = { ...curLevels };
        const rows = [];

        for (const step of bp.steps || []) {
            const def = STRUCTURE[step.build];
            if (!def) continue;
            const startLevel = (futureLevels[step.build] || 0) + 1;
            const endLevel = step.repeat ? def.maxLevel : step.level;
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

                // Time: use Bob's helper if available
                if (timeOk && Core.Adapter.KingAge.bobTheBuilder) {
                    try {
                        const castleLvl = futureLevels.main || curLevels.main || 1;
                        const ms = Core.Adapter.KingAge.bobTheBuilder.getMilliseconds(def.buildTime[idx]);
                        const castleDef = STRUCTURE.main;
                        const castleMax = castleDef.maxLevel - 1;
                        const cIdx = Math.max(0, Math.min(castleMax, (castleLvl || 1) - 1));
                        const factor = castleDef.special.value[cIdx] / castleDef.special.value[castleMax];

                        // Apply world speed multiplier here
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

        // ── persistence ─────────────────────────────────────────
        function load() {
            if (_blueprints) return;
            const raw = storage.get(KEY_MAP, {});
            _blueprints = (raw && typeof raw === "object" && !Array.isArray(raw)) ? raw : {};
            // Sanitize every blueprint to guarantee correct shape
            for (const id of Object.keys(_blueprints)) {
                const bp = _blueprints[id];
                if (!bp || typeof bp !== "object") {
                    delete _blueprints[id];
                    continue;
                }
                if (!Array.isArray(bp.steps)) bp.steps = [];
                if (typeof bp.name !== "string" || !bp.name) bp.name = "Blueprint";
                if (typeof bp.notes !== "string") bp.notes = "";
                bp.id = id;
                // Filter out invalid steps
                bp.steps = bp.steps.filter(s => s && typeof s === "object" && s.build);
            }
            _activeId = storage.get(KEY_ACTIVE, "") || "";
            if (_activeId && !_blueprints[_activeId]) _activeId = "";
            if (!_activeId) {
                const first = Object.keys(_blueprints)[0];
                if (first) _activeId = first;
            }
            _captureOn = storage.get(KEY_CAPTURE, false) === true;
        }

        function flush() {
            if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
            storage.set(KEY_MAP, _blueprints);
            storage.set(KEY_ACTIVE, _activeId || "");
            storage.set(KEY_CAPTURE, _captureOn);
        }

        function scheduleSave(immediate = false) {
            if (_saveTimer) clearTimeout(_saveTimer);
            if (immediate) {
                flush();
            } else {
                _saveTimer = setTimeout(() => { _saveTimer = 0; flush(); }, 150);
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
            // Self-heal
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

        // ── panel render ────────────────────────────────────────
        function state() {
            load();
            const bobEnabled = (() => {
                try { return Modules.isEnabled("bob-the-builder"); } catch { return false; }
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

        // ── capture wiring ──────────────────────────────────────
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

            // Calculate the next level based on the blueprint itself, not just the page
            let targetLevel = 1;
            let isRepeat = false;

            // Find the highest level already queued for this building
            const existing = bp.steps.filter(s => s.build === buildKey);
            if (existing.length > 0) {
                const last = existing[existing.length - 1];
                if (last.repeat) {
                    // Already repeating to max, don't add more
                    toast(`${adapter.getBuildingName(buildKey)} is already set to max.`, true);
                    return;
                }
                targetLevel = last.level + 1;
            } else {
                const cur = (adapter.getCurLevels() || {})[buildKey];
                targetLevel = (typeof cur === "number" && cur >= 0) ? cur + 1 : 1;
            }

            bp.steps.push({ build: buildKey, level: targetLevel, repeat: false });
            touch(bp);
            scheduleSave(true); // Instant save
            render();
            toast(`Added ${adapter.getBuildingName(buildKey)} → ${targetLevel}`);
        }

        // ── toast (mini, uses panel footer area) ────────────────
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

        // ── handlers (passed to adapter.renderBody) ─────────────
        const handlers = {
            onClose() { /* panel hidden; nothing to persist here */ },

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
                const cur = bp.steps[i];
                const merged = { ...cur, ...patch };
                if (patch.repeat === true) {
                    merged.repeat = true;
                } else if (patch.repeat === false) {
                    merged.repeat = false;
                    const max = adapter.getBuildingMaxLevel(merged.build);
                    if (!merged.level || merged.level < 1) merged.level = 1;
                    if (merged.level > max) merged.level = max;
                }
                const s = sanitizeStep(merged, adapter);
                if (!s) return;
                bp.steps[i] = s;
                touch(bp);
                render();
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
                if (!bp) return;
                if (!Array.isArray(bp.steps)) bp.steps = [];
                if (!bp.steps.length) return;

                const bridge = window.__SEED_BobBuilderBridge;
                if (!bridge) {
                    return toast("Bob the Builder is not actively running on this page.", true);
                }

                if (clearQueue) {
                    bridge.clearQueue();
                }

                let queued = 0;
                const curLevels = adapter.getCurLevels();

                bp.steps.forEach(step => {
                    const cur = curLevels[step.build] || 0;

                    // Skip if the target level is already reached (unless it's a repeat step)
                    if (!step.repeat && step.level <= cur) return;

                    // Inject directly into Bob's queue!
                    const success = bridge.addBuilding(step.build, step.repeat);
                    if (success) queued++;
                });

                if (queued > 0) {
                    toast(`✅ Queued ${queued} building(s). Reloading Bob's table...`);

                    // Bob's table only renders on page load or his internal tick.
                    // Forcing a quick reload guarantees the table updates correctly
                    // and Bob's auto-build loop catches the new items immediately.
                    setTimeout(() => {
                        window.location.reload();
                    }, 400);
                } else {
                    toast("Nothing to queue (levels already reached).", true);
                }
            }
        };

        // ── public ──────────────────────────────────────────────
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
                if (adapter.isPanelOpen()) adapter.closePanel();
                else { adapter.openPanel(); render(); }
            },

            loadAll() { load(); return clone(_blueprints); },
            getActive() { const bp = getActive(); return bp ? clone(bp) : null; },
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
                flush();
                adapter.removeCaptureHandler();
                const p = document.getElementById(adapter.PANEL_ID);
                if (p && p._bpDetachDrag) { try { p._bpDetachDrag(); } catch { } }
                adapter.destroyPanel();
                _panelMounted = false;
            },
        };
    };
})();