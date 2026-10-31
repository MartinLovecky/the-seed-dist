// packages/features/bob-the-builder/bob-the-builder-global-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Features = Core.Features || {};

    const MANUAL_NAV_GRACE_MS = 5000;
    const MANUAL_NAV_KEY = "bobTheBuilder.lastManualNav";
    const BOB_NAV_PENDING_KEY = "bobTheBuilder.bobNavPending";
    const GLOBAL_KEY = "bobTheBuilder.globalQueue";
    const PENDING_KEY = "bobTheBuilder.pendingGlobal";
    const PAUSED_KEY = "bobTheBuilder.globalPaused";
    const ATTEMPT_TTL = 90 * 1000; // if pending is older than this, rotate

    function createBobGlobalFeature({ adapter, storage, modules, buildFeature }) {
        let _pageLoadClassified = false;

        function classifyPageLoad() {
            if (_pageLoadClassified) return;
            _pageLoadClassified = true;
            let bobCaused = false;
            try {
                if (sessionStorage.getItem(BOB_NAV_PENDING_KEY) === "1") {
                    bobCaused = true;
                    sessionStorage.removeItem(BOB_NAV_PENDING_KEY);
                }
            } catch { }
            if (!bobCaused) {
                try { sessionStorage.setItem(MANUAL_NAV_KEY, String(Date.now())); } catch { }
            }
        }
        function isAutoImportOn() { return !!storage.get(AUTO_IMPORT_KEY, true); }
        function setAutoImportOn(v) { storage.set(AUTO_IMPORT_KEY, !!v); }
        function markBobNavigation() {
            try { sessionStorage.setItem(BOB_NAV_PENDING_KEY, "1"); } catch { }
        }

        function userJustNavigatedManually() {
            try {
                const ts = parseInt(sessionStorage.getItem(MANUAL_NAV_KEY), 10);
                return Number.isFinite(ts) && Date.now() - ts < MANUAL_NAV_GRACE_MS;
            } catch { return false; }
        }

        // ── Helpers ────────────────────────────────────────────────
        function asVid(v) {
            const n = typeof v === "string" ? parseInt(v, 10) : Number(v);
            return Number.isFinite(n) && n > 0 ? n : null;
        }

        function loadQueue() {
            const raw = storage.get(GLOBAL_KEY, []) || [];
            let dirty = false;
            const clean = [];
            for (const it of raw) {
                const vid = asVid(it && it.vid);
                const build = it && String(it.build || "");
                if (vid === null || !build) { dirty = true; continue; }
                clean.push({
                    vid,
                    build,
                    repeat: !!it.repeat,
                    addedAt: Number(it.addedAt) || Date.now(),
                });
            }
            if (dirty) storage.set(GLOBAL_KEY, clean);
            return clean;
        }
        function saveQueue(q) { storage.set(GLOBAL_KEY, q || []); }

        function loadPending() {
            const p = storage.get(PENDING_KEY, null);
            if (!p) return null;
            const vid = asVid(p.vid);
            if (vid === null || !p.build) { storage.del(PENDING_KEY); return null; }
            return { vid, build: String(p.build), at: Number(p.at) || 0 };
        }
        function savePending(p) { storage.set(PENDING_KEY, p); }
        function clearPending() { storage.del(PENDING_KEY); }

        function isPaused() { return !!storage.get(PAUSED_KEY, false); }
        function setPaused(p) { storage.set(PAUSED_KEY, !!p); }

        function enqueue(item) {
            const vid = asVid(item.vid);
            if (vid === null) return;
            const build = String(item.build || "");
            if (!build) return;

            const q = loadQueue().filter(x => !(x.vid === vid && x.build === build && !!x.repeat === !!item.repeat));
            q.push({ vid, build, repeat: !!item.repeat, addedAt: Date.now() });
            saveQueue(q);
        }

        function removeAt(i) {
            const q = loadQueue();
            if (i < 0 || i >= q.length) return;
            q.splice(i, 1);
            saveQueue(q);
        }

        function moveItem(i, dir) {
            const q = loadQueue();
            const j = i + dir;
            if (i < 0 || j < 0 || i >= q.length || j >= q.length) return;
            [q[i], q[j]] = [q[j], q[i]];
            saveQueue(q);
        }

        function clearAll() {
            saveQueue([]);
            clearPending();
        }

        function autoImportCurrentVillage(villageID, liveState) {
            if (!isAutoImportOn) return;
            const bridge = window.__SEED_BobBuilderBridge;
            if (!bridge || !bridge.wq) return;

            // Only import if the global queue doesn't already have it
            const q = loadQueue();
            let imported = false;
            for (const wb of bridge.wq.Queue) {
                const exists = q.some(x => x.vid === villageID && x.build === wb.build && x.repeat === wb.buildAutomatically());
                if (!exists) {
                    enqueue({ vid: villageID, build: wb.build, repeat: wb.buildAutomatically() });
                    imported = true;
                }
            }
            if (imported) {
                Core.SEED.log(`[BobGlobal] Auto-imported queue from village ${villageID}`);
            }
        }

        function step(villageID, liveState, ctx) {
            classifyPageLoad();
            autoImportCurrentVillage(villageID, liveState);
            if (isPaused()) return false;
            if (typeof document !== "undefined" && document.visibilityState === "hidden") return false;

            const vid = asVid(villageID);
            if (vid === null) return false;

            const q = loadQueue();
            if (!q.length) {
                if (loadPending()) clearPending();
                return false;
            }

            const pending = loadPending();

            if (pending && pending.vid === vid) {
                const age = Date.now() - (pending.at || 0);
                if (age > ATTEMPT_TTL) {
                    clearPending();
                    q.push(q.shift());
                    saveQueue(q);
                    return false;
                }

                try { sessionStorage.removeItem(MANUAL_NAV_KEY); } catch { }

                const head = q[0];
                if (!head || head.vid !== vid || head.build !== pending.build) {
                    clearPending();
                    return false;
                }
                injectIntoWaitingQueue(head, liveState);
                return false;
            }

            const head = q[0];
            if (!head) return false;
            const headVid = asVid(head.vid);

            if (headVid === null) {
                q.shift();
                saveQueue(q);
                return false;
            }

            if (headVid === vid) {
                injectIntoWaitingQueue(head, liveState);
                savePending({ vid, build: head.build, at: Date.now() });
                return false;
            }

            if (userJustNavigatedManually()) {
                return false;
            }

            if (typeof document !== "undefined" && document.visibilityState !== "visible") {
                return false;
            }

            savePending({ vid: headVid, build: head.build, at: Date.now() });
            markBobNavigation();
            try {
                window.location.href = adapter.getBuildMainLink(headVid);
            } catch (e) {
                Core.SEED.warn("[BobGlobal] navigation failed:", e);
                clearPending();
                try { sessionStorage.removeItem(BOB_NAV_PENDING_KEY); } catch { }
            }
            return true;
        }

        function injectIntoWaitingQueue(head, liveState) {
            const bridge = window.__SEED_BobBuilderBridge;
            if (!bridge || !bridge.wq) return;
            const STRUCTURE = adapter.getStructure();
            if (!STRUCTURE[head.build]) return;

            const wq = bridge.wq;
            for (const wb of wq.Queue) {
                if (wb.build === head.build) return;
            }
            wq.putBuilding(head.build, false, !!head.repeat, adapter.AT_END, liveState);
            wq.saveQueue();
        }

        function reapSuccess(villageID, wq) {
            const vid = asVid(villageID);
            const pending = loadPending();
            if (!pending || pending.vid !== vid) return;

            const q = loadQueue();
            const head = q[0];
            if (!head || head.vid !== pending.vid) {
                clearPending();
                return;
            }
            const stillQueued = wq && wq.Queue.some(wb => wb.build === head.build);
            if (!stillQueued) {
                clearPending();
                q.shift();
                saveQueue(q);
            }
        }

        function getHiddenVillages() {
            try {
                const raw = storage.get("bobTheBuilder.hiddenVillages", []);
                return Array.isArray(raw) ? raw : [];
            } catch { return []; }
        }

        function hideVillage(vid) {
            const list = getHiddenVillages();
            const v = asVid(vid);
            if (v && !list.includes(v)) {
                list.push(v);
                storage.set("bobTheBuilder.hiddenVillages", list);
            }
        }

        function unhideAllVillages() {
            storage.del("bobTheBuilder.hiddenVillages");
        }

        function getKnownVillages() {
            const host = window.location.hostname;
            const map = new Map();
            const modulesRef = Core.Modules;
            const hidden = new Set(getHiddenVillages());   // ← declare BEFORE put()

            function put(vid, name, x, y, wLevel, source) {
                const v = asVid(vid);
                if (v === null || hidden.has(v)) return;
                const rec = map.get(v) || { vid: v, name: "", x: 0, y: 0, wLevel: 0, source: "" };
                if (name) rec.name = name;
                if (x) rec.x = parseInt(x, 10) || 0;
                if (y) rec.y = parseInt(y, 10) || 0;
                if (wLevel) rec.wLevel = parseInt(wLevel, 10) || 0;
                rec.source = rec.source || source;
                map.set(v, rec);
            }

            try {
                const ucs = storage.get("bobTheBuilder.ucs", {}) || {};
                const raw = (ucs[host.toUpperCase() + " UCS"] || "").trim();
                if (raw) {
                    for (const rec of raw.split("&")) {
                        if (!rec) continue;
                        const p = rec.split("=");
                        put(p[0], (p[1] || "").trim(), p[2], p[3], p[5], "ucs");
                    }
                }
            } catch { }

            if (modulesRef) {
                try {
                    let sn = modulesRef.getModuleData("settlementNavigator", "villages", null);
                    if (sn == null) sn = modulesRef.getModuleData("settlement-navigator", "villages", null);
                    if (typeof sn === "string") {
                        try { sn = JSON.parse(sn); } catch { sn = null; }
                    }
                    if (Array.isArray(sn)) {
                        for (const v of sn) {
                            let x = 0, y = 0;
                            if (v.coords) {
                                const m = String(v.coords).match(/(\d{1,3})\s*\|\s*(\d{1,3})/);
                                if (m) { x = +m[1]; y = +m[2]; }
                            }
                            put(v.vid, v.name || "", x, y, 0, "nav");
                        }
                    }
                } catch { }

                try {
                    const bm = modulesRef.getModuleData("battleMode", "realNames", null);
                    if (bm && typeof bm === "object" && !Array.isArray(bm)) {
                        for (const [vid, name] of Object.entries(bm)) {
                            put(vid, name, 0, 0, 0, "battle");
                        }
                    }
                } catch { }
            }

            try {
                const aliases = (storage.get("localAliases.aliases", {}) || {});
                for (const [vid, alias] of Object.entries(aliases)) {
                    if (!alias) continue;
                    const v = asVid(vid);
                    if (v === null) continue;
                    const rec = map.get(v);
                    if (rec) {
                        rec.name = alias;
                        rec.source = "alias";
                    } else {
                        map.set(v, { vid: v, name: alias, x: 0, y: 0, wLevel: 0, source: "alias" });
                    }
                }
            } catch { }

            return [...map.values()];
        }

        function getQueueByVillage() {
            const q = loadQueue();
            const byVid = {};
            for (const item of q) {
                const key = String(asVid(item.vid) ?? "");
                if (!key) continue;
                if (!byVid[key]) byVid[key] = [];
                byVid[key].push(item);
            }
            return byVid;
        }

        return {
            step,
            reapSuccess,
            enqueue,
            removeAt,
            moveItem,
            clearAll,
            isPaused,
            setPaused,
            getQueue: () => loadQueue(),
            getPending: () => loadPending(),
            getKnownVillages,
            getQueueByVillage,
            hideVillage,
            unhideAllVillages,
            importFromCurrentVillage(villageID) {
                const vid = asVid(villageID);
                if (vid === null) return 0;
                const bridge = window.__SEED_BobBuilderBridge;
                if (!bridge || !bridge.wq) return 0;
                let n = 0;
                for (const wb of bridge.wq.Queue) {
                    enqueue({ vid, build: wb.build, repeat: wb.buildAutomatically() });
                    n++;
                }
                return n;
            },
        };
    }

    Core.Features.createBobGlobalFeature = createBobGlobalFeature;
})();