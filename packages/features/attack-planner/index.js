// packages/features/attack-planner/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "attackPlanner";
    const MIN_ATTACK_DELAY_MS = 700;
    const SCHED_WINDOW = 10;

    /**
     * Attack Planner — single-adapter feature.
     *
     * Owns: server time offset, Web Worker timers, prefetch cache, burst
     * groups, scheduled/fired sets, send-mode map, panel open/close,
     * planner-run + cleaner-run loops.
     */
    function createAttackPlannerFeature({ adapter, storage, modules }) {
        // ── Storage helpers ────────────────────────────────────────
        const storageSetTimers = {};

        function debouncedStorageSet(key, value, delay = 200) {
            if (storageSetTimers[key]) clearTimeout(storageSetTimers[key]);
            storageSetTimers[key] = setTimeout(() => storageSet(key, value), delay);
        }

        function storageGet(key, fb = "") {
            return modules.getModuleData(MOD_ID, key, fb);
        }
        function storageSet(key, value) {
            modules.setModuleData(MOD_ID, key, value);
        }
        function getJson(key, fb) {
            const raw = modules.getModuleData(MOD_ID, key, null);
            if (raw === null) return fb;
            try {
                return typeof raw === "string" ? JSON.parse(raw) : raw;
            } catch {
                return fb;
            }
        }
        function setJson(key, value) {
            modules.setModuleData(MOD_ID, key, JSON.stringify(value));
        }

        function isDebug() {
            return storageGet("debug", "0") === "1";
        }

        // ── Server time ────────────────────────────────────────────
        let _serverOff = 0;
        let lastOffsetCheck = 0;

        function recalcServerOffset() {
            try {
                const t = document.getElementById("servertime")?.textContent?.trim();
                const m = t?.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (!m) return false;
                const now = Date.now();
                const sv = new Date(now);
                sv.setHours(+m[1], +m[2], +m[3], 0);
                let d = sv - now;
                if (d > 43200000) d -= 86400000;
                if (d < -43200000) d += 86400000;
                _serverOff = d;
                debugLog("TIME", `Server offset updated: ${d}ms`);
                return true;
            } catch (e) {
                addLog("Server time parse error", true, e);
                return false;
            }
        }

        function recalcServerOffsetIfNeeded() {
            if (Date.now() - lastOffsetCheck > 1000) {
                recalcServerOffset();
                lastOffsetCheck = Date.now();
            }
        }

        function serverNow() {
            return Date.now() + _serverOff;
        }

        // ── Final send delay (rate limiting) ───────────────────────
        let lastFinalSendTime = 0;
        async function enforceFinalSendDelay() {
            const now = Date.now();
            const elapsed = now - lastFinalSendTime;
            if (elapsed < MIN_ATTACK_DELAY_MS) {
                await new Promise((resolve) =>
                    setTimeout(resolve, MIN_ATTACK_DELAY_MS - elapsed),
                );
            }
            lastFinalSendTime = Date.now();
        }

        // ── Fired set ──────────────────────────────────────────────
        let firedSetCache = null;
        function getFiredIds() {
            if (!firedSetCache) {
                const raw = modules.getModuleData(MOD_ID, "fired", []);
                firedSetCache = new Set(Array.isArray(raw) ? raw : []);
            }
            return firedSetCache;
        }
        function markFired(uid) {
            firedSetCache.add(String(uid));
            modules.setModuleData(MOD_ID, "fired", [...firedSetCache].slice(-100));
        }
        function hasFired(uid) {
            return getFiredIds().has(String(uid));
        }

        // ── Web Worker precise timers ──────────────────────────────
        let timerWorker = null;
        const workerCallbacks = new Map();
        let workerIdCounter = 0;
        const activeTimers = new Set();

        function initWorker() {
            if (timerWorker) return;
            const blob = new Blob(
                [`const timers={};
                self.onmessage=function(e){
                    if(e.data.cmd==='start'){
                        timers[e.data.id]=setTimeout(()=>{self.postMessage(e.data.id);delete timers[e.data.id];},e.data.ms);
                    }else if(e.data.cmd==='clear'){
                        clearTimeout(timers[e.data.id]);delete timers[e.data.id];
                    }
                };`],
                { type: "application/javascript" },
            );
            timerWorker = new Worker(URL.createObjectURL(blob));
            timerWorker.onmessage = (e) => {
                const id = e.data;
                if (workerCallbacks.has(id)) {
                    workerCallbacks.get(id)();
                    workerCallbacks.delete(id);
                    activeTimers.delete(id);
                }
            };
        }

        function preciseTimeout(cb, ms) {
            if (destroyed) return 0;
            initWorker();
            if (!timerWorker) return 0;
            const id = ++workerIdCounter;
            workerCallbacks.set(id, cb);
            activeTimers.add(id);
            timerWorker.postMessage({ cmd: "start", id, ms });
            return id;
        }

        function clearPreciseTimeout(id) {
            if (!timerWorker) return;
            timerWorker.postMessage({ cmd: "clear", id });
            workerCallbacks.delete(id);
            activeTimers.delete(id);
        }

        // ── Send-mode map ──────────────────────────────────────────
        function loadSendModeMap() {
            const map = modules.getModuleData(MOD_ID, "sendModeMap", {});
            return map && typeof map === "object" && !Array.isArray(map) ? map : {};
        }
        function saveSendModeMap(map) {
            const keys = Object.keys(map);
            if (keys.length > 500) {
                for (const k of keys.slice(0, keys.length - 500)) delete map[k];
            }
            modules.setModuleData(MOD_ID, "sendModeMap", map);
        }

        function serializeTroops(troopsObj) {
            return adapter.TROOP_KEYS
                .filter((k) => troopsObj[k] && String(troopsObj[k]) !== "0")
                .map((k) => k + "=" + troopsObj[k])
                .join("&");
        }
        function serializeTroopsFromUrl(urlParams) {
            return adapter.TROOP_KEYS
                .filter((k) => urlParams.get(k) && urlParams.get(k) !== "0")
                .map((k) => k + "=" + urlParams.get(k))
                .join("&");
        }

        function addToSendModeMap(sx, sy, tx, ty, h, m, s, mode, kata, troopsObj) {
            const ts = serializeTroops(troopsObj);
            const key = `${sx}|${sy}|${tx}|${ty}|${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}|${ts}`;
            const map = loadSendModeMap();
            map[key] = mode + "|" + (kata || "main");
            saveSendModeMap(map);
        }

        function lookupSendMode(sx, sy, tx, ty, arrivalText, urlParams) {
            const map = loadSendModeMap();
            const am = (arrivalText || "").match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (am) {
                const ts = serializeTroopsFromUrl(urlParams);
                const k = `${sx}|${sy}|${tx}|${ty}|${am[1].padStart(2, "0")}:${am[2]}:${am[3]}|${ts}`;
                if (map[k]) {
                    const parts = map[k].split("|");
                    return { mode: parts[0], kata: parts[1] || "main" };
                }
            }
            return { mode: "attack", kata: "main" };
        }

        // ── Executor thresholds ────────────────────────────────────
        function getEarlyMs() {
            return Math.max(0, Math.min(2000, parseInt(storageGet("earlyMs", "300"), 10) || 300));
        }
        function getArThreshMs() {
            return Math.max(5000, Math.min(300000, parseInt(storageGet("arThresh", "20000"), 10) || 20000));
        }
        function getPrefetchMs() {
            return Math.max(1000, Math.min(10000, parseInt(storageGet("prefetchMs", "3000"), 10) || 3000));
        }
        function getStaggerMs() {
            return Math.max(0, Math.min(200, parseInt(storageGet("staggerMs", "30"), 10) || 30));
        }

        // ── Runtime collections ────────────────────────────────────
        let started = false;
        let plannerRunning = false;
        let plannerStop = false;
        let autoRefreshOn = false;
        let autoRefTimer = null;

        const scheduledIds = new Set();
        const prefetchCache = (() => {
            const map = new Map();
            const MAX = 50;
            const origSet = map.set.bind(map);
            map.set = (key, value) => {
                if (map.size >= MAX && !map.has(key)) {
                    const firstKey = map.keys().next().value;
                    map.delete(firstKey);
                }
                return origSet(key, value);
            };
            return map;
        })();
        const prefetchInFlight = new Set();
        const burstGroups = new Map();
        const pendingBursts = new Set();

        let lastParsedRows = [];
        let lastParsedTime = 0;

        function getCachedPlannerRows() {
            if (Date.now() - lastParsedTime > 100) {
                lastParsedRows = adapter.parsePlannerRows(serverNow, lookupSendMode);
                lastParsedTime = Date.now();
            }
            return lastParsedRows;
        }

        // ── Panel state ────────────────────────────────────────────
        let panelHandles = null;
        let panelOpen = false;
        let destroyPending = false;

        function loadSavedState() {
            return {
                panelPos: getJson("panelPos", {}),
                fontSize: storageGet("fontSize", "12"),
                activeTab: storageGet("activeTab", "planner"),
                targets: storageGet("targets", ""),
                delay: storageGet("delay", "80"),
                sendMode: storageGet("sendMode", "attack"),
                kataTarget: storageGet("kataTarget", "main"),
                useKata: storageGet("useKata", "0"),
                startMode: storageGet("startMode", "dropdown"),
                multi: storageGet("multi", "0"),
                multiSel: storageGet("multiSel", ""),
                autoref: storageGet("autoref", "0"),
                earlyMs: storageGet("earlyMs", "300"),
                prefetchMs: storageGet("prefetchMs", "3000"),
                staggerMs: storageGet("staggerMs", "30"),
                arThresh: storageGet("arThresh", "20000"),
                hlMode: storageGet("hlMode", "target"),
                hlRules: getJson("hlRules", []),
            };
        }

        function ensurePanel() {
            if (panelHandles) return;
            const defaults = adapter.readFormDefaults();
            if (!defaults) return;

            const savedState = loadSavedState();

            panelHandles = adapter.mountPanel({
                defaults,
                savedState,

                onClose: () => { panelOpen = false; },
                onSavePanelPos: (left, top, w, h) => {
                    setJson("panelPos", { left, top, w, h });
                },
                onSaveSetting: (k, v) => debouncedStorageSet(k, v),
                onSaveHlRules: (rules) => setJson("hlRules", rules),

                onPlan1: () => runPlan(true),
                onPlanAll: () => runPlan(false),
                onStop: () => { plannerStop = true; },
                onCopyPage: () => copyPageToPanel(),

                onStartSelChanged: (x, y) => {
                    const sx = adapter.el("ap2_sx");
                    const sy = adapter.el("ap2_sy");
                    if (sx) sx.value = String(x);
                    if (sy) sy.value = String(y);
                },

                onAutoRefToggle: () => setAutoRefresh(!autoRefreshOn),

                onCleanerStart: () => startCleaner(),

                onAddHlRule: () => addHlRule(),
                onClearHlRules: () => {
                    setJson("hlRules", []);
                    adapter.renderHlRows([]);
                    adapter.clearHighlights();
                },
                onHighlightChanged: () => scheduleHighlight(),

                getAlias: (coordStr) => {
                    const api = window.__SEED_LocalAliases;
                    return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
                },

                getOwnlistOptions: () => {
                    const opts = [...defaults.ownlist.querySelectorAll("option")];
                    const api = window.__SEED_LocalAliases;
                    return opts.map((o) => {
                        const coordMatch = (o.value || "").match(/^(\d+)\|(\d+)$/);
                        let label = o.textContent;
                        if (coordMatch && api?.resolveByCoords) {
                            const coordKey = `${coordMatch[1]}|${coordMatch[2]}`;
                            const alias = api.resolveByCoords(coordKey);
                            if (alias) label = alias + " (" + coordKey + ")";
                        }
                        return { value: o.value, label };
                    });
                },
            });

            // Set panel open state from storage
            panelOpen = true;

            // Restore log lines from storage
            const restoredLogs = getJson("logLines", []);
            if (restoredLogs.length) {
                adapter.appendLog(restoredLogs.map((l) => ({
                    msg: l.msg,
                    isErr: l.isErr,
                    ts: new Date(l.ts),
                })));
            }

            // Restore autoref state if saved on
            if (savedState.autoref === "1") setAutoRefresh(true);
        }

        function togglePanel() {
            if (!panelHandles) {
                ensurePanel();
                return;
            }
            panelHandles.toggleVisibility();
            panelOpen = panelHandles._panel.classList.contains("seed-ap-visible");
        }

        // ── Copy page → panel ──────────────────────────────────────
        function copyPageToPanel() {
            const f = adapter.getPlannerForm();
            if (!f) return;
            const sx = adapter.el("ap2_sx");
            const sy = adapter.el("ap2_sy");
            if (sx) sx.value = f.querySelector('input[name="start_x"]')?.value || "";
            if (sy) sy.value = f.querySelector('input[name="start_y"]')?.value || "";

            for (const [field, name] of [
                ["ap2_day", "day"], ["ap2_month", "month"], ["ap2_year", "year"],
                ["ap2_hour", "hour"], ["ap2_min", "minute"], ["ap2_sec", "second"],
            ]) {
                const e = adapter.el(field);
                if (e) e.value = f.querySelector(`input[name="${name}"]`)?.value || "";
            }

            for (const k of adapter.TROOP_KEYS) {
                const e = adapter.el("ap2_t_" + k);
                if (e) e.value = f.querySelector(`input[name="${k}"]`)?.value || "0";
            }
        }

        // ── Planner run loop ───────────────────────────────────────
        async function runPlan(onlyOne) {
            if (plannerRunning) return;

            const defaults = adapter.readFormDefaults();
            if (!defaults?.action) {
                panelHandles?.setPlannerStatus("Form not found.", true);
                return;
            }

            const arrival = {
                day: adapter.el("ap2_day")?.value,
                month: adapter.el("ap2_month")?.value,
                year: adapter.el("ap2_year")?.value,
                hour: adapter.el("ap2_hour")?.value,
                minute: adapter.el("ap2_min")?.value,
                second: adapter.el("ap2_sec")?.value,
            };
            if (!arrival.day || !arrival.month || !arrival.year ||
                !arrival.hour || !arrival.minute || !arrival.second) {
                panelHandles?.setPlannerStatus("Arrival incomplete.", true);
                return;
            }

            const troops = {};
            for (const k of adapter.TROOP_KEYS) {
                troops[k] = parseInt(adapter.el("ap2_t_" + k)?.value || "0", 10) || 0;
            }

            const { targets, bad } = parseTargets(adapter.el("ap2_targets")?.value);
            if (!targets.length) {
                panelHandles?.setPlannerStatus("No targets.", true);
                return;
            }

            const starts = getStarts();
            if (!starts.length) {
                panelHandles?.setPlannerStatus("No start.", true);
                return;
            }

            const sendMode = adapter.el("ap2_sendmode")?.value || "attack";
            const kataTarget = adapter.el("ap2_use_kata")?.checked
                ? adapter.el("ap2_katatarget")?.value || "main"
                : "main";

            const tgts = onlyOne ? targets.slice(0, 1) : targets;
            const delayMs = Math.max(
                MIN_ATTACK_DELAY_MS,
                parseInt(adapter.el("ap2_delay")?.value || "0", 10) || 0,
            );
            const total = starts.length * tgts.length;

            plannerRunning = true;
            plannerStop = false;
            panelHandles?.setPlannerButtons({
                planAllDisabled: true,
                test1Disabled: true,
                stopDisabled: false,
            });
            panelHandles?.setPlannerProgress(0, total);
            panelHandles?.setPlannerStatus(
                `Working… ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`,
            );

            let done = 0;
            let ok = 0;

            try {
                for (const s of starts) {
                    for (const t of tgts) {
                        if (plannerStop) throw new Error("Stopped");

                        const fd = new FormData();
                        fd.set("start_x", String(s.x));
                        fd.set("start_y", String(s.y));
                        fd.set("target_x", String(t.x));
                        fd.set("target_y", String(t.y));
                        fd.set("day", arrival.day);
                        fd.set("month", arrival.month);
                        fd.set("year", arrival.year);
                        fd.set("hour", arrival.hour);
                        fd.set("minute", arrival.minute);
                        fd.set("second", arrival.second);
                        for (const k of adapter.TROOP_KEYS) fd.set(k, String(troops[k] ?? 0));
                        if (sendMode === "silentspy") fd.set("ram", "1");

                        const r = await fetch(defaults.action, {
                            method: "POST",
                            body: fd,
                            credentials: "include",
                        });
                        done++;
                        if (r.ok) {
                            ok++;
                            const mapTroops =
                                sendMode === "silentspy" ? { ...troops, ram: 1 } : troops;
                            addToSendModeMap(
                                s.x, s.y, t.x, t.y,
                                arrival.hour, arrival.minute, arrival.second,
                                sendMode, kataTarget, mapTroops,
                            );
                        }
                        panelHandles?.setPlannerProgress(done, total);
                        panelHandles?.setPlannerStatus(
                            `${done}/${total} ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`,
                        );
                        if (delayMs && done < total) {
                            await new Promise((r) => setTimeout(r, delayMs));
                        }
                    }
                }
                saveSendModeMap(loadSendModeMap());
                panelHandles?.setPlannerStatus(
                    `Done: ${ok}/${total} as ${sendMode === "silentspy" ? "👁 Silent Spy" : sendMode === "support" ? "🛡 Support" : "⚔ Attack"}`,
                );
                if (!onlyOne) setTimeout(() => location.reload(), 600);
            } catch (e) {
                panelHandles?.setPlannerStatus(
                    e.message === "Stopped" ? "Stopped." : `Error: ${e.message}`,
                    e.message !== "Stopped",
                );
            } finally {
                plannerRunning = false;
                plannerStop = false;
                panelHandles?.setPlannerButtons({
                    planAllDisabled: false,
                    test1Disabled: false,
                    stopDisabled: true,
                });
            }
        }

        function getStarts() {
            if (adapter.el("ap2_multi")?.checked) {
                return [
                    ...(adapter.el("ap2_multibox")?.querySelectorAll(
                        'input[data-coords="1"]:checked',
                    ) || []),
                ]
                    .map((c) => {
                        const m = (c.value || "").match(/^(\d+)\|(\d+)$/);
                        return m ? { x: +m[1], y: +m[2] } : null;
                    })
                    .filter(Boolean);
            }
            const sx = +adapter.el("ap2_sx")?.value;
            const sy = +adapter.el("ap2_sy")?.value;
            return Number.isFinite(sx) && Number.isFinite(sy) ? [{ x: sx, y: sy }] : [];
        }

        function parseTargets(raw) {
            const out = [];
            const bad = [];
            for (const line of String(raw || "")
                .split("\n")
                .map((s) => s.trim())
                .filter(Boolean)) {
                const m = line.match(/^(\d+)\s*[|,\s]\s*(\d+)$/);
                if (m) out.push({ x: +m[1], y: +m[2] });
                else bad.push(line);
            }
            return { targets: out, bad };
        }

        // ── Auto-refresh ───────────────────────────────────────────
        function setAutoRefresh(on) {
            autoRefreshOn = on;
            debouncedStorageSet("autoref", on ? "1" : "0");
            panelHandles?.setAutoRefLabel(on);
            debugLog("AUTOREF", on ? "Enabled" : "Disabled");

            if (on && !autoRefTimer) {
                autoRefTimer = setInterval(() => {
                    if (!autoRefreshOn) return;
                    const next = getNextAttackMs();
                    const th = getArThreshMs();
                    if (next > th) {
                        addLog(`🔄 Auto-refresh (next in ${Math.round(next / 1000)}s)`);
                        setTimeout(() => location.reload(), 300);
                    }
                }, 5000);
            }
            if (!on && autoRefTimer) {
                clearInterval(autoRefTimer);
                autoRefTimer = null;
            }
        }

        function getNextAttackMs() {
            let soonest = Infinity;
            for (const tr of document.querySelectorAll("table.borderlist tr")) {
                const cells = tr.querySelectorAll("td");
                if (cells.length < 5) continue;
                if (!tr.querySelector('a[href*="build_barracks"][href*="send_x"]')) continue;
                if ((cells[5]?.textContent || "").toLowerCase().includes("overdue")) continue;
                const m = (cells[3]?.textContent || "").match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (!m) continue;
                const t = new Date(serverNow());
                t.setHours(+m[1], +m[2], +m[3], 0);
                const d = t - serverNow();
                if (d < -5000) continue;
                if (d < soonest) soonest = d;
            }
            return soonest === Infinity ? Infinity : Math.max(0, soonest);
        }

        // ── Log ────────────────────────────────────────────────────
        const logBuffer = [];
        let logFlushScheduled = false;

        function addLog(msg, isErr = false, extra = null) {
            logBuffer.push({ msg: String(msg), isErr, ts: new Date() });
            if (!logFlushScheduled) {
                logFlushScheduled = true;
                requestAnimationFrame(flushLog);
            }
            if (isDebug()) {
                const prefix = isErr ? "❌" : "ℹ️";
                console.groupCollapsed(`${prefix} ${msg}`);
                if (extra) console.log("Extra:", extra);
                if (isErr && extra instanceof Error) console.error(extra);
                console.groupEnd();
            }
        }

        function flushLog() {
            panelHandles?._panel && adapter.appendLog(logBuffer.slice());
            // Persist a rolling window of last 40 lines
            try {
                const existing = getJson("logLines", []);
                const merged = [...logBuffer, ...existing].slice(0, 40);
                setJson("logLines", merged.map((l) => ({
                    msg: l.msg,
                    isErr: l.isErr,
                    ts: l.ts.getTime?.() ?? l.ts,
                })));
            } catch { }
            logBuffer.length = 0;
            logFlushScheduled = false;
        }

        function debugLog(tag, msg, data = null) {
            if (!isDebug()) return;
            addLog(`[DEBUG-${tag}] ${msg}`, false, data);
        }

        // ── Prefetch ───────────────────────────────────────────────
        function buildSubSendUrl(hrefUrl) {
            const v = hrefUrl.searchParams.get("village") || "";
            const av = hrefUrl.searchParams.get("av") || "";
            return (
                `${location.origin}/?village=${v}&s=build_barracks&m=command&sub=send` +
                (av ? `&av=${av}` : "")
            );
        }

        async function prefetchToken(row) {
            if (prefetchCache.has(row.uid) || prefetchInFlight.has(row.uid)) {
                debugLog("PREFETCH", `Skip uid=${row.uid} (already cached/in flight)`);
                return;
            }
            prefetchInFlight.add(row.uid);

            const u = new URL(row.href.startsWith("http") ? row.href : location.origin + row.href);
            const sx = u.searchParams.get("send_x") || "0";
            const sy = u.searchParams.get("send_y") || "0";

            const fd1 = new URLSearchParams();
            for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) || "0");
            fd1.set("send_x", sx);
            fd1.set("send_y", sy);

            if (row.sendMode === "silentspy") {
                fd1.set("espy", "Spy");
                fd1.set("ram", "0");
            } else if (row.sendMode === "support") {
                fd1.set("support", "Support");
                fd1.set("espy", "");
            } else {
                fd1.set("attack", "Attack");
                fd1.set("espy", "");
            }
            fd1.set("transport", "none");

            addLog(`🔍 Prefetching uid=${row.uid} [${row.sendMode}]`);
            debugLog("PREFETCH", `Start uid=${row.uid}`, { coords: `(${sx}|${sy})`, sendMode: row.sendMode });

            try {
                const pStart = performance.now();
                const r = await fetch(buildSubSendUrl(u), {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: fd1.toString(),
                });
                const pEnd = performance.now();
                const ping = Math.round((pEnd - pStart) / 2);
                if (!r.ok) throw new Error(`HTTP ${r.status}`);

                const html = await r.text();
                const am = html.match(/action="([^"]*a=sendTroop[^"]*)"/);
                if (!am) {
                    addLog(`❌ No sendTroop uid=${row.uid}`, true);
                    prefetchInFlight.delete(row.uid);
                    debugLog("PREFETCH", `Fail – no form action`, { htmlSnippet: html.substring(0, 200) });
                    return;
                }

                const fullUrl = ((x) => (x.startsWith("http") ? x : location.origin + x))(
                    am[1].replace(/&amp;/g, "&"),
                );
                const doc = new DOMParser().parseFromString(html, "text/html");
                const cf = doc.querySelector('form[action*="a=sendTroop"]');
                const fd2 = new URLSearchParams();

                if (cf) {
                    for (const i of cf.querySelectorAll("input")) {
                        const n = i.getAttribute("name");
                        const vl = i.getAttribute("value") || "";
                        if (n) fd2.set(n, vl);
                    }
                    fd2.set("kata_target", row.kataTarget || "main");
                    for (const k of adapter.TROOP_KEYS) {
                        const vv = u.searchParams.get(k);
                        if (vv && vv !== "0") fd2.set(k, vv);
                    }
                    fd2.set("send_x", sx);
                    fd2.set("send_y", sy);
                    if (row.sendMode === "silentspy") {
                        fd2.set("espy", "Spy");
                        fd2.delete("attack");
                        fd2.delete("support");
                        fd2.set("ram", "0");
                    }
                } else {
                    for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) || "0");
                    fd2.set("send_x", sx);
                    fd2.set("send_y", sy);
                    fd2.set("kata_target", row.kataTarget || "main");
                    if (row.sendMode === "silentspy") {
                        fd2.set("espy", "Spy");
                        fd2.delete("attack");
                        fd2.delete("support");
                        fd2.set("ram", "0");
                    } else if (row.sendMode === "support") {
                        fd2.delete("attack");
                        fd2.set("support", "1");
                        fd2.set("espy", "");
                    } else {
                        fd2.delete("support");
                        fd2.set("attack", "1");
                        fd2.set("espy", "");
                    }
                    fd2.set("transport", "none");
                }

                prefetchCache.set(row.uid, {
                    fullUrl,
                    formData: fd2,
                    uid: row.uid,
                    sendMode: row.sendMode,
                    coords: `(${sx}|${sy})`,
                    ping,
                });
                addLog(`✅ Cached uid=${row.uid} [${row.sendMode} | 🎯 ${adapter.KATA_TARGETS[row.kataTarget] || row.kataTarget}] (Ping: ${ping}ms)`);
                debugLog("PREFETCH", `Success uid=${row.uid}`, { ping, coords: `(${sx}|${sy})` });
            } catch (e) {
                addLog(`❌ Pre-fetch fail uid=${row.uid}: ${e.message}`, true);
                debugLog("PREFETCH", `Error uid=${row.uid}`, e);
            }
            prefetchInFlight.delete(row.uid);
        }

        // ── Fire from cache ────────────────────────────────────────
        async function fireFromCache(uid) {
            const c = prefetchCache.get(uid);
            if (!c) {
                addLog(`⚠️ fireFromCache: no cache for uid=${uid}`, true);
                debugLog("FIRE-CACHE", `Miss uid=${uid}`);
                return false;
            }
            debugLog("FIRE-CACHE", `Attempt uid=${uid}`, { fullUrl: c.fullUrl, coords: c.coords });
            try {
                await enforceFinalSendDelay();
                const r = await fetch(c.fullUrl, {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: c.formData.toString(),
                });
                const icon = c.sendMode === "silentspy" ? "👁" : c.sendMode === "support" ? "🛡" : "⚔";
                addLog(
                    r.ok || r.redirected
                        ? `✅ Sent! uid=${uid} → ${c.coords} [${icon} ${c.sendMode}]`
                        : `⚠️ HTTP ${r.status} uid=${uid}`,
                );
                prefetchCache.delete(uid);
                scheduledIds.delete(uid);
                debugLog("FIRE-CACHE", `Done uid=${uid} status=${r.status}`, { redirected: r.redirected });
                return r.ok || r.redirected;
            } catch (e) {
                addLog(`❌ Fire cache fail uid=${uid}: ${e.message}`, true);
                debugLog("FIRE-CACHE", `Exception uid=${uid}`, e);
                prefetchCache.delete(uid);
                scheduledIds.delete(uid);
                return false;
            }
        }

        // ── Fallback fire (full two-step) ──────────────────────────
        async function fallbackFire(href, uid, mode = "attack", kataTarget = "main") {
            const u = new URL(href.startsWith("http") ? href : location.origin + href);
            const sx = u.searchParams.get("send_x") || "0";
            const sy = u.searchParams.get("send_y") || "0";
            const modeIcon = mode === "silentspy" ? "👁" : mode === "support" ? "🛡" : "⚔";
            addLog(`⏳ Fallback uid=${uid} [${modeIcon} ${mode}${mode !== "silentspy" ? " | 🎯 " + (adapter.KATA_TARGETS[kataTarget] || kataTarget) : ""}]`);
            debugLog("FALLBACK", `Start uid=${uid}`, { coords: `(${sx}|${sy})`, mode, kataTarget });

            const fd1 = new URLSearchParams();
            for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) || "0");
            fd1.set("send_x", sx);
            fd1.set("send_y", sy);
            if (mode === "silentspy") {
                fd1.set("espy", "Spy");
                fd1.delete("attack");
                fd1.delete("support");
                fd1.set("ram", "0");
            } else if (mode === "support") {
                fd1.delete("attack");
                fd1.set("support", "1");
            } else {
                fd1.delete("support");
                fd1.set("attack", "1");
            }
            fd1.set("transport", "none");

            try {
                await enforceFinalSendDelay();
                const r1 = await fetch(buildSubSendUrl(u), {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: fd1.toString(),
                });
                if (!r1.ok) {
                    addLog(`❌ Fallback step1 HTTP ${r1.status} uid=${uid}`, true);
                    debugLog("FALLBACK", `Step1 error uid=${uid}`, { status: r1.status });
                    return;
                }
                const html = await r1.text();
                const am = html.match(/action="([^"]*a=sendTroop[^"]*)"/);
                if (!am) {
                    addLog(`❌ No sendTroop form in fallback uid=${uid}`, true);
                    debugLog("FALLBACK", `No form action`, { htmlSnippet: html.substring(0, 200) });
                    return;
                }

                const fullUrl = ((x) => (x.startsWith("http") ? x : location.origin + x))(
                    am[1].replace(/&amp;/g, "&"),
                );
                const doc = new DOMParser().parseFromString(html, "text/html");
                const cf = doc.querySelector('form[action*="a=sendTroop"]');
                const fd2 = new URLSearchParams();

                if (cf) {
                    for (const i of cf.querySelectorAll("input")) {
                        const n = i.getAttribute("name");
                        const vl = i.getAttribute("value") || "";
                        if (n) fd2.set(n, vl);
                    }
                    fd2.set("kata_target", kataTarget || "main");
                    for (const k of adapter.TROOP_KEYS) {
                        const vv = u.searchParams.get(k);
                        if (vv && vv !== "0") fd2.set(k, vv);
                    }
                    fd2.set("send_x", sx);
                    fd2.set("send_y", sy);
                    if (mode === "silentspy") {
                        fd2.set("espy", "Spy");
                        fd2.delete("attack");
                        fd2.delete("support");
                        fd2.set("ram", "0");
                    }
                } else {
                    for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) || "0");
                    fd2.set("send_x", sx);
                    fd2.set("send_y", sy);
                    fd2.set("kata_target", kataTarget || "main");
                    if (mode === "silentspy") {
                        fd2.set("espy", "Spy");
                        fd2.set("ram", "0");
                    } else if (mode === "support") {
                        fd2.set("support", "Support");
                        fd2.set("espy", "");
                    } else {
                        fd2.set("attack", "Attack");
                        fd2.set("espy", "");
                    }
                    fd2.set("transport", "none");
                }

                addLog(`🚀 Sending final request uid=${uid}`);
                await enforceFinalSendDelay();
                const r2 = await fetch(fullUrl, {
                    method: "POST",
                    credentials: "include",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: fd2.toString(),
                });
                scheduledIds.delete(uid);
                prefetchCache.delete(uid);
                const success = r2.ok || r2.redirected;
                addLog(
                    success
                        ? `✅ Sent! uid=${uid} → (${sx}|${sy})`
                        : `⚠️ HTTP ${r2.status} uid=${uid}`,
                );
                debugLog("FALLBACK", `Finished uid=${uid} status=${r2.status}`, { redirected: r2.redirected });
            } catch (e) {
                addLog(`❌ Fallback exception uid=${uid}: ${e.message}`, true);
                debugLog("FALLBACK", `Exception uid=${uid}`, e);
            }
            scheduledIds.delete(uid);
            prefetchCache.delete(uid);
        }

        // ── Schedule an attack ─────────────────────────────────────
        function scheduleAttack(row) {
            if (scheduledIds.has(row.uid) || hasFired(row.uid)) return;
            scheduledIds.add(row.uid);

            const msUntilTarget = row.targetDate - serverNow();
            if (msUntilTarget < -5000) {
                addLog(`⏰ uid=${row.uid} expired (${Math.round(msUntilTarget / 1000)}s ago)`, true);
                debugLog("SCHED", `Expired uid=${row.uid}`, { msUntilTarget });
                return;
            }

            const icon = row.sendMode === "silentspy" ? "👁" : row.sendMode === "support" ? "🛡" : "⚔";
            addLog(`📅 Queued uid=${row.uid} ${icon} in ${Math.max(0, Math.round(msUntilTarget / 1000))}s`);
            debugLog("SCHED", `Queue uid=${row.uid}`, {
                msUntilTarget,
                sendMode: row.sendMode,
                targetDate: row.targetDate.toISOString(),
            });

            const PF = getPrefetchMs();

            if (msUntilTarget <= PF + 500) {
                const baseLead = getEarlyMs();
                const msUntilFire = Math.max(0, msUntilTarget - baseLead);
                debugLog("SCHED", `Urgent uid=${row.uid} – direct fire in ${msUntilFire}ms`);
                preciseTimeout(async () => {
                    if (hasFired(row.uid)) return;
                    markFired(row.uid);
                    await fallbackFire(row.href, row.uid, row.sendMode, row.kataTarget);
                }, msUntilFire);
                return;
            }

            preciseTimeout(async () => {
                if (hasFired(row.uid)) {
                    debugLog("SCHED", `Prefetch timeout but already fired uid=${row.uid}`);
                    return;
                }
                await prefetchToken(row);
                const bucket = row.targetDate.getTime();
                if (!burstGroups.has(bucket)) burstGroups.set(bucket, []);
                burstGroups.get(bucket).push(row);
                pendingBursts.add(bucket);
                debugLog("BURST", `Added uid=${row.uid} to bucket ${new Date(bucket).toLocaleTimeString()} (size=${burstGroups.get(bucket).length})`);
            }, Math.max(0, msUntilTarget - PF));
        }

        // ── Burst arm ──────────────────────────────────────────────
        function armBurstTimers() {
            if (destroyed) return;
            for (const bucket of pendingBursts) {
                pendingBursts.delete(bucket);
                const attacks = burstGroups.get(bucket);
                if (!attacks || attacks.length === 0) continue;

                const ST = Math.max(getStaggerMs(), MIN_ATTACK_DELAY_MS);
                const firstCache = prefetchCache.get(attacks[0]?.uid);
                const baseLead = firstCache && firstCache.ping ? firstCache.ping : getEarlyMs();
                const totalStagger = (attacks.length - 1) * ST;
                const safetyBuffer = 200;
                const totalLead = baseLead + totalStagger + safetyBuffer;
                const msUntilFirstTarget = attacks[0].targetDate - serverNow();
                const msUntilBurstArm = Math.max(0, msUntilFirstTarget - totalLead);

                debugLog("BURST", `Arming ${attacks.length} attacks for ${new Date(bucket).toLocaleTimeString()} (lead=${totalLead}ms, arm in ${msUntilBurstArm}ms)`);

                preciseTimeout(() => {
                    if (destroyed) return;
                    const currentAttacks = burstGroups.get(bucket) || [];
                    burstGroups.delete(bucket);
                    if (currentAttacks.length === 0) return;

                    if (currentAttacks.length > 1) {
                        addLog(`💥 BURST: ${currentAttacks.length} attacks queued for ${new Date(bucket).toLocaleTimeString()}`);
                    }

                    currentAttacks.forEach((atk, index) => {
                        const cache = prefetchCache.get(atk.uid);
                        const indLead = cache && cache.ping ? cache.ping : getEarlyMs();
                        const msUntilFire = atk.targetDate - serverNow() - (indLead + ST * index);
                        debugLog("BURST-FIRE", `Scheduling uid=${atk.uid} in ${Math.max(0, msUntilFire)}ms (index ${index})`);
                        preciseTimeout(async () => {
                            if (hasFired(atk.uid)) return;
                            markFired(atk.uid);
                            if (prefetchCache.has(atk.uid)) await fireFromCache(atk.uid);
                            else await fallbackFire(atk.href, atk.uid, atk.sendMode, atk.kataTarget);
                        }, Math.max(0, msUntilFire));
                    });
                }, msUntilBurstArm);
            }
        }

        // ── Highlighter ────────────────────────────────────────────
        function loadHlRules() {
            try {
                let v = JSON.parse(storageGet("hlRules", "[]"));
                if (typeof v === "string") v = JSON.parse(v);
                return Array.isArray(v) ? v : [];
            } catch {
                return [];
            }
        }
        function saveHlRules(r) {
            storageSet("hlRules", JSON.stringify(r));
        }

        function addHlRule() {
            const inp = adapter.el("ap2_hlnew");
            const m = (inp.value || "").trim().match(/(\d{2,3})\s*[|]\s*(\d{2,3})/);
            if (!m) {
                inp.style.borderColor = "#c04040";
                return;
            }
            inp.style.borderColor = "#3a2a15";
            const coord = m[1] + "|" + m[2];
            const colour = adapter.getSelectedHlColour();
            const rules = loadHlRules();
            const idx = rules.findIndex((r) => r.coord === coord);
            if (idx >= 0) rules[idx].colour = colour;
            else rules.push({ coord, colour });
            saveHlRules(rules);
            inp.value = "";
            adapter.renderHlRows(rules);
            scheduleHighlight();
        }

        let highlightPending = false;
        function scheduleHighlight() {
            if (highlightPending) return;
            highlightPending = true;
            requestAnimationFrame(() => {
                applyHighlights();
                highlightPending = false;
            });
        }

        function applyHighlights() {
            const rules = loadHlRules();
            const mode = storageGet("hlMode", "target");
            adapter.applyHighlights(rules, mode);
        }

        // ── Cleaner ────────────────────────────────────────────────
        let cleanerRunning = false;

        function updateCleanerCount() {
            const links = adapter.collectDeleteLinks();
            const c = links.length;
            panelHandles?.setCleanerCount(
                c > 0
                    ? `${c} planned attack${c !== 1 ? "s" : ""}`
                    : "No attacks in planner",
            );
        }

        async function startCleaner() {
            if (cleanerRunning) return;

            const links = adapter.collectDeleteLinks();
            if (!links.length) {
                panelHandles?.setCleanerStatus("No attacks to delete.");
                return;
            }
            if (!confirm(
                `Delete all ${links.length} attack(s) from the planner?\n\n(Will also check additional pages.)`,
            )) return;

            cleanerRunning = true;
            panelHandles?.setCleanerButton("🗑 Clear All Attacks", true);

            let totalDeleted = 0;
            let pageNum = 0;

            try {
                while (pageNum < 50) {
                    let deleteLinks;

                    if (pageNum === 0) {
                        deleteLinks = links;
                    } else {
                        const html = await fetch(adapter.getAttackPlanerUrl(), {
                            credentials: "include",
                        }).then((r) => r.text());
                        deleteLinks = adapter.parseDeleteLinksFromHtml(html);
                    }

                    if (!deleteLinks.length) break;

                    for (const link of deleteLinks) {
                        totalDeleted++;
                        panelHandles?.setCleanerStatus(`Deleting… (${totalDeleted})`);
                        try {
                            await fetch(link, { credentials: "include" });
                        } catch (e) {
                            Core.SEED.warn("[AP] Delete failed:", e);
                        }
                        await new Promise((r) => setTimeout(r, 100));
                    }
                    pageNum++;
                }

                panelHandles?.setCleanerStatus(
                    `✅ Cleared ${totalDeleted} attack${totalDeleted !== 1 ? "s" : ""}!`,
                    false,
                );
                panelHandles?.setCleanerButton("✅ Done!", true);
                setTimeout(() => {
                    location.href = adapter.getAttackPlanerUrl();
                }, 1200);
            } catch (e) {
                panelHandles?.setCleanerStatus(`❌ Error: ${e.message}`, true);
                panelHandles?.setCleanerButton("🗑 Clear All Attacks", false);
                cleanerRunning = false;
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        let destroyed = false;

        function destroy() {
            destroyed = true;
            destroyPending = true;

            adapter.clearHighlights();
            if (autoRefTimer) {
                clearInterval(autoRefTimer);
                autoRefTimer = null;
            }

            pendingBursts.clear();
            burstGroups.clear();
            prefetchCache.clear();
            prefetchInFlight.clear();
            scheduledIds.clear();

            for (const id of activeTimers) clearPreciseTimeout(id);
            activeTimers.clear();

            if (timerWorker) {
                timerWorker.terminate();
                timerWorker = null;
                workerCallbacks.clear();
            }

            for (const k of Object.keys(storageSetTimers)) {
                clearTimeout(storageSetTimers[k]);
                delete storageSetTimers[k];
            }

            if (panelHandles?._detach) {
                try { panelHandles._detach(); } catch { }
            }

            adapter.cleanup();

            panelHandles = null;
            panelOpen = false;
            started = false;
            plannerRunning = false;
            plannerStop = false;
            autoRefreshOn = false;
            firedSetCache = null;
            lastParsedRows = [];
            lastParsedTime = 0;
            logBuffer.length = 0;
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick() {
            if (destroyed) return;

            recalcServerOffsetIfNeeded();

            if (!started) {
                started = true;
                adapter.ensureStyles();
                ensurePanel();
                addLog("🚀 Attack Planner started");
                debugLog("INIT", "Module started");
            }

            // Dropdown refresh
            adapter.refreshDropdowns(
                (coordStr) => {
                    const api = window.__SEED_LocalAliases;
                    return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
                },
                () => {
                    let order = storage.get("settlementOrder", []);
                    if (typeof order === "string") {
                        try { order = JSON.parse(order); } catch { order = []; }
                    }
                    return Array.isArray(order) ? order : [];
                },
                () => storage.get("coordToVid", {}) || {},
            );

            // Scheduler
            const rows = getCachedPlannerRows().sort((a, b) => a.targetDate - b.targetDate);

            const pending = rows.filter(
                (r) => !scheduledIds.has(r.uid) && !hasFired(r.uid),
            ).length;
            const atk = rows.filter((r) => r.sendMode === "attack").length;
            const sup = rows.filter((r) => r.sendMode === "support").length;
            const spy = rows.filter((r) => r.sendMode === "silentspy").length;
            panelHandles?.setCount(
                `${rows.length} total · ⚔${atk} 🛡${sup} 👁${spy} · ${pending} queued`,
            );

            const active = rows.filter(
                (r) => scheduledIds.has(r.uid) && !hasFired(r.uid),
            ).length;
            let slots = Math.max(0, SCHED_WINDOW - active);
            let filled = 0;
            for (const row of rows) {
                if (filled >= slots) break;
                if (scheduledIds.has(row.uid) || hasFired(row.uid)) continue;
                scheduleAttack(row);
                filled++;
            }
            if (slots > 0 && filled === 0 && rows.length > 0) {
                debugLog("TICK", `No new attacks scheduled. Active: ${active}, rows: ${rows.length}`);
            }

            armBurstTimers();
            scheduleHighlight();
            updateCleanerCount();
        }

        return { tick, destroy, togglePanel };
    }

    Core.Features = Core.Features || {};
    Core.Features.createAttackPlannerFeature = createAttackPlannerFeature;
})();