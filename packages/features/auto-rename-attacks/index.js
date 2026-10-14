// packages/features/auto-rename-attacks/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "autoRenameAttacks";
    const BANNER_MEMORY_KEY = "attacks_banner_memory";
    const CHECK_INTERVAL_MS = 30_000;
    const PAGE_FETCH_DELAY_MS = 300;
    const CONCURRENCY = 6;

    // ── Unit display names ─────────────────────────────────────────
    const UNIT_DISPLAY = {
        spy: "Spy",
        light: "Crusader",
        heavy: "Black Knight",
        axe: "Berserker",
        farmer: "Farmer",
        sword: "Templar",
        ram: "Ram",
        kata: "Trebuchet",
        snob: "Count",
        spear: "Squire",
        bow: "Long-bow",
    };

    // Labels that indicate "not yet custom-renamed"
    const DEFAULT_LABELS = new Set([
        "attack", "Attack", "ATTACK", "ram", "Ram", "RAM",
        "spy", "Spy", "SPY", "spear", "Spear", "support", "Support",
        "Angriff", "Ataque", "Attacco", "Saldiri", "Atak",
        "Útok", "útok", "ÚTOK",
        "Špionáž", "špionáž", "ŠPIONÁŽ",
        "Podpora", "podpora", "PODPORA",
        "Zpět", "zpět", "ZPĚT",
        "Beranidlo", "beranidlo",
        "Špeh", "špeh",
        "Oštěp", "oštěp",
    ]);

    // ── i18n table ─────────────────────────────────────────────────
    const STRINGS = {
        panelTitle: { cs: "🏷️ Auto-Rename Attacks", en: "🏷️ Auto-Rename Attacks" },
        infoText: {
            cs: 'Přejmenuje: "jednotka - HH:MM:SS - souřadnice - původ". Přesný čas příjezdu získá z detailu rozkazu. Jednotku detekuje pomocí Banneru. Kontroluje každých 30 s.',
            en: 'Renames: "unit - HH:MM:SS - coords - origin". Fetches exact arrival time from each command\'s detail page. Uses Flag Banner for unit detection. Runs every 30s.',
        },
        ready: { cs: "Připraven.", en: "Ready." },
        checking: { cs: "Kontroluji…", en: "Checking…" },
        noAttacks: { cs: " – žádné příchozí útoky.", en: " — no incoming attacks." },
        allRenamed: { cs: " útoků, všechny již přejmenovány.", en: " attacks, all already renamed." },
        renamed: { cs: " – přejmenováno ", en: " — renamed " },
        failed: { cs: ", selhalo ", en: ", failed " },
        total: { cs: " (celkem: ", en: " (total: " },
        error: { cs: " – chyba: ", en: " — error: " },
        stopped: { cs: "Zastaveno.", en: "Stopped." },
        memoryCleared: { cs: "Paměť smazána.", en: "Memory cleared." },
        startedLog: { cs: "Spuštěno", en: "Started" },
        stoppedLog: { cs: "Zastaveno", en: "Stopped" },
        start: { cs: "▶ Spustit", en: "▶ Start" },
        stop: { cs: "⏸ Zastavit", en: "⏸ Stop" },
        runNow: { cs: "🔄 Spustit nyní", en: "🔄 Run Now" },
        clearMemory: { cs: "🗑 Smazat paměť", en: "🗑 Clear Memory" },
        logLabel: { cs: "Nedávná přejmenování:", en: "Recent renames:" },
        noRenames: { cs: "Zatím žádná přejmenování.", en: "No renames yet." },
        clearConfirm: { cs: "Smazat paměť přejmenování?", en: "Clear rename memory?" },
        noArrival: { cs: " (nelze získat čas příjezdu)", en: " (couldn't fetch arrival time)" },
        httpError: { cs: " (HTTP chyba)", en: " (HTTP error)" },
    };

    /**
     * Auto-Rename Attacks — single-adapter feature.
     *
     * Watches incoming attacks, fetches each command's detail page for the
     * exact arrival time, cross-references a banner-memory table for the
     * unit type, and renames the command.
     */
    function createAutoRenameAttacksFeature({ adapter, storage, modules, fetchImpl, semaphoreCls }) {
        const LANG = adapter.detectLang();
        const t = (key) => STRINGS[key]?.[LANG] || STRINGS[key]?.en || key;

        let timer = null;
        let checking = false;
        let started = false;
        let panelHandles = null;
        let lastMsg = t("ready");

        const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
        const hms = () => new Date().toLocaleTimeString();

        // ── Done-set ───────────────────────────────────────────────
        function loadDone() {
            return new Set(modules.getModuleData(MOD_ID, "done", []));
        }
        function saveDone(s) {
            let arr = [...s];
            if (arr.length > 2000) arr = arr.slice(arr.length - 2000);
            modules.setModuleData(MOD_ID, "done", arr);
        }
        function markDone(id) {
            const s = loadDone();
            s.add(String(id));
            saveDone(s);
        }
        function isDone(id) {
            return loadDone().has(String(id));
        }

        // ── Log ────────────────────────────────────────────────────
        function getLog() {
            const log = modules.getModuleData(MOD_ID, "log", []);
            return Array.isArray(log) ? log : [];
        }
        function addLog(msg) {
            let log = modules.getModuleData(MOD_ID, "log", []);
            if (!Array.isArray(log)) log = [];
            log.push({ t: Date.now(), m: msg });
            while (log.length > 60) log.shift();
            modules.setModuleData(MOD_ID, "log", log);
            panelHandles?.renderLog();
        }

        // ── Banner memory cross-reference ──────────────────────────
        function loadBannerMemory() {
            return storage.get(BANNER_MEMORY_KEY, {});
        }

        /**
         * Look up the unit type from a shared "banner memory" table.
         * Matches on (source, target) coords, and either:
         *  - approx arrival within ±30s (if approxArrival given), or
         *  - soonest future arrival (fallback).
         */
        function getBannerUnit(srcCoords, tgtCoords, approxArrival) {
            const memory = loadBannerMemory();
            const TOLERANCE = 30;
            let best = null;
            let bestDelta = Infinity;

            for (const entry of Object.values(memory)) {
                if (entry.source !== srcCoords || entry.target !== tgtCoords) continue;

                if (approxArrival) {
                    const delta = Math.abs(entry.arrivalTimestamp - approxArrival);
                    if (delta <= TOLERANCE && delta < bestDelta) {
                        best = entry;
                        bestDelta = delta;
                    }
                } else {
                    const now = Math.floor(Date.now() / 1000);
                    if (entry.arrivalTimestamp > now) {
                        if (!best || entry.arrivalTimestamp < best.arrivalTimestamp) {
                            best = entry;
                        }
                    }
                }
            }
            return best ? best.unit : null;
        }

        // ── Fetch helpers ──────────────────────────────────────────
        async function fetchExactArrival(commandId) {
            try {
                const resp = await fetchImpl(
                    adapter.commandDetailUrl(commandId),
                    { credentials: "same-origin" },
                );
                if (!resp.ok) return null;
                const html = await resp.text();
                return adapter.parseExactArrival(html);
            } catch {
                return null;
            }
        }

        async function renameAttack(commandId, newName) {
            try {
                const resp = await fetchImpl(adapter.renameCommandUrl(commandId), {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/x-www-form-urlencoded" },
                    body: "text=" + encodeURIComponent(newName),
                });
                return resp.ok;
            } catch {
                return false;
            }
        }

        // ── The main loop ──────────────────────────────────────────
        async function runCheck() {
            if (checking) return;
            checking = true;
            setStatus(t("checking"));

            try {
                const base = adapter.attacksListUrl();
                const html1 = await fetchImpl(base, { credentials: "same-origin" })
                    .then((r) => r.text());

                const serverTime1 = adapter.extractServerTime(html1);
                let attacks = adapter.parseAttacksPage(html1, serverTime1);

                const maxStart = adapter.extractMaxStart(html1);
                if (maxStart > 0) {
                    const pages = Math.ceil((maxStart + 50) / 50);
                    for (let p = 1; p < pages; p++) {
                        await sleep(PAGE_FETCH_DELAY_MS);
                        const html = await fetchImpl(
                            base + "&start=" + p * 50,
                            { credentials: "same-origin" },
                        ).then((r) => r.text());
                        const st = adapter.extractServerTime(html);
                        attacks = attacks.concat(adapter.parseAttacksPage(html, st));
                    }
                }

                if (!attacks.length) {
                    setStatus(hms() + t("noAttacks"));
                    return;
                }

                const toRename = attacks.filter(
                    (a) => !isDone(a.commandId) && DEFAULT_LABELS.has(a.currentLabel),
                );

                if (!toRename.length) {
                    setStatus(hms() + " — " + attacks.length + t("allRenamed"));
                    return;
                }

                let ok = 0, fail = 0;
                const semaphore = new semaphoreCls(CONCURRENCY);

                const tasks = toRename.map((atk) => (async () => {
                    await semaphore.acquire();
                    try {
                        const exactArrival = await fetchExactArrival(atk.commandId);
                        if (!exactArrival) {
                            return { atk, ok: false, reason: "noArrival" };
                        }

                        const bannerUnit = getBannerUnit(
                            atk.srcCoords, atk.tgtCoords, atk.arrivalTimestamp,
                        );
                        const unitLabel = bannerUnit
                            ? (UNIT_DISPLAY[bannerUnit] || bannerUnit)
                            : atk.currentLabel;

                        const newName = adapter.sanitise(
                            unitLabel + " - " + exactArrival + " - " +
                            atk.srcCoords + " - " + atk.originName
                        );

                        const success = await renameAttack(atk.commandId, newName);
                        return {
                            atk,
                            ok: success,
                            newName,
                            reason: success ? null : "httpError",
                        };
                    } finally {
                        semaphore.release();
                    }
                })());

                const results = await Promise.all(tasks);

                for (const res of results) {
                    if (res.ok) {
                        markDone(res.atk.commandId);
                        addLog("✓ " + res.newName);
                        ok++;
                    } else {
                        fail++;
                        addLog(
                            "✗ id=" + res.atk.commandId +
                            (res.reason === "noArrival" ? t("noArrival") : t("httpError"))
                        );
                    }
                }

                setStatus(
                    hms() + t("renamed") + ok +
                    (fail ? t("failed") + fail : "") +
                    t("total") + attacks.length + ")"
                );
            } catch (e) {
                Core.SEED.error("[ARA] runCheck error:", e);
                setStatus(hms() + t("error") + e.message);
            } finally {
                checking = false;
            }
        }

        // ── Status + lifecycle ─────────────────────────────────────
        function setStatus(text) {
            lastMsg = text;
            panelHandles?.setStatus(text);
        }

        function startLoop() {
            if (timer) return;
            runCheck();
            timer = setInterval(runCheck, CHECK_INTERVAL_MS);
            modules.setModuleData(MOD_ID, "enabled", "1");
            panelHandles?.setButtonState(true);
            addLog(t("startedLog"));
        }

        function stopLoop() {
            clearInterval(timer);
            timer = null;
            modules.setModuleData(MOD_ID, "enabled", "0");
            setStatus(t("stopped"));
            panelHandles?.setButtonState(false);
            addLog(t("stoppedLog"));
        }

        function isRunning() { return !!timer; }

        function clearMemory() {
            modules.setModuleData(MOD_ID, "done", []);
            modules.setModuleData(MOD_ID, "log", []);
            panelHandles?.renderLog();
            setStatus(t("memoryCleared"));
            addLog(t("memoryCleared"));
        }

        // ── Panel ──────────────────────────────────────────────────
        function ensurePanel() {
            if (panelHandles) return;
            adapter.ensureStyles();

            panelHandles = adapter.mountPanel({
                strings: {
                    panelTitle: t("panelTitle"),
                    infoText: t("infoText"),
                    status: lastMsg,
                    start: t("start"),
                    stop: t("stop"),
                    runNow: t("runNow"),
                    clearMemory: t("clearMemory"),
                    logLabel: t("logLabel"),
                    noRenames: t("noRenames"),
                },
                isRunning,
                onStart: startLoop,
                onStop: stopLoop,
                onRunNow: () => runCheck(),
                onClearMemory: () => {
                    if (confirm(t("clearConfirm"))) clearMemory();
                },
                onClose: () => {
                    panelHandles?.hide();
                },
                loadPosition: () => ({
                    left: modules.getModuleData(MOD_ID, "panelX", ""),
                    top: modules.getModuleData(MOD_ID, "panelY", ""),
                }),
                savePosition: (left, top) => {
                    modules.setModuleData(MOD_ID, "panelX", left);
                    modules.setModuleData(MOD_ID, "panelY", top);
                },
                getLog,
            });

            adapter.setActiveHandles(panelHandles);
        }

        function togglePanel() {
            ensurePanel();
            if (!panelHandles) return;
            if (panelHandles.isVisible()) panelHandles.hide();
            else {
                panelHandles.show();
                panelHandles.renderLog();
            }
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick() {
            if (!started) {
                started = true;
                ensurePanel();

                // Restore running state from storage
                if (modules.getModuleData(MOD_ID, "enabled", "0") === "1" && !timer) {
                    startLoop();
                }
            } else {
                ensurePanel();
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            clearInterval(timer);
            timer = null;
            adapter.cleanup();
            panelHandles = null;
            started = false;
            checking = false;
            lastMsg = t("ready");
        }

        return { tick, togglePanel, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createAutoRenameAttacksFeature = createAutoRenameAttacksFeature;
})();