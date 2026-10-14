// packages/features/attack-flag-banner/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "attacksFlagBanner";
    const RAW_KEY_WORLD_SPEED = "attacks_banner_world_speed";
    const RAW_KEY_ATTACK_MEMORY = "attacks_banner_memory";
    const SS_CACHE_KEY = "attacks_banner_ss_cache";
    const SS_CACHE_TTL = 5 * 60 * 1000;

    // ── Runtime & speed tables (business facts) ────────────────────
    const unit_runtime = {
        farmer: 20, sword: 22, spear: 18, axe: 18, bow: 18,
        spy: 9, light: 10, heavy: 11, ram: 30, kata: 30, snob: 35,
    };

    const units_speed_sorted = {
        0: "spy", 1: "light", 2: "heavy", 3: "axe",
        4: "farmer", 5: "sword", 6: "ram", 7: "snob",
    };

    /**
     * Alliance Attacks Flag Banner — single-adapter feature.
     *
     * Pages: ally&m=attacks, tools&m=runtime_calculator
     */
    function createAttacksFlagBannerFeature({ adapter, storage, modules, fetchImpl, semaphoreCls }) {
        const LANG = (() => {
            const h1 = document.querySelector("h1");
            if (h1 && /\bAttacks\b/i.test(h1.textContent)) return "en";
            return "cs";
        })();

        const DEFAULT_ORDER_LABELS = (() => {
            const base = ["Attack", "Spy", "Support", "r"];
            if (LANG === "cs") base.push("Útok", "Špionáž", "Podpora", "Zpět");
            return new Set(base);
        })();

        function isDefaultOrderText(s) {
            const t = String(s || "").trim();
            if (!t) return true;
            return DEFAULT_ORDER_LABELS.has(t);
        }

        // ── State ──────────────────────────────────────────────────
        let started = false;
        let intervalId = null;
        let worldSpeed = null;
        let lastSnobAlertAt = 0;
        let allAttacksLoaded = false;
        let loadingInProgress = false;
        let allParsedAttacks = [];

        let _processedAttacks = [];
        let _filteredIndices = [];
        let _lastRenderedRange = null;

        let detachScroll = null;
        let detachTbody = null;
        let detachScrollHandler = null;

        // ── Batch mode (attack memory) ─────────────────────────────
        let _batchMode = false;
        let _batchMemory = null;
        let _batchMemoryDirty = false;
        let _batchIgnoredOrigins = null;
        let _batchIgnoredAttacks = null;

        function batchStart() {
            _batchMode = true;
            _batchMemory = getStoredAttackMemory();
            _batchMemoryDirty = false;
            _batchIgnoredOrigins = null;
            _batchIgnoredAttacks = null;
        }

        function batchFlush() {
            if (_batchMemoryDirty && _batchMemory) {
                storage.set(RAW_KEY_ATTACK_MEMORY, _batchMemory);
            }
            _batchMode = false;
            _batchMemory = null;
            _batchMemoryDirty = false;
            _batchIgnoredOrigins = null;
            _batchIgnoredAttacks = null;
        }

        // ── Session cache ──────────────────────────────────────────
        function ssCacheGet() {
            try {
                const raw = sessionStorage.getItem(SS_CACHE_KEY);
                if (!raw) return null;
                const d = JSON.parse(raw);
                if (!d || !d.ts || !Array.isArray(d.attacks)) return null;
                if (Date.now() - d.ts > SS_CACHE_TTL) {
                    sessionStorage.removeItem(SS_CACHE_KEY);
                    return null;
                }
                return d.attacks;
            } catch { return null; }
        }

        function ssCacheSave(attacks) {
            try {
                sessionStorage.setItem(
                    SS_CACHE_KEY,
                    JSON.stringify({ ts: Date.now(), attacks }),
                );
            } catch { }
        }

        function ssCacheClear() {
            try { sessionStorage.removeItem(SS_CACHE_KEY); } catch { }
        }

        // ── Server time ────────────────────────────────────────────
        let _srvBase = null;
        let _srvLocalMs = 0;
        let _srvAttrLast = null;
        let _serverUtcOffsetSeconds = null;

        function initServerUtcOffset() {
            const el = document.getElementById("servertime");
            if (!el) return;
            const attr = parseInt(el.getAttribute("time"), 10);
            const txt = (el.textContent || "").trim();
            const m = txt.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
            if (!m || !Number.isFinite(attr)) return;
            const displayedSod =
                Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
            const attrSod = ((attr % 86400) + 86400) % 86400;
            _serverUtcOffsetSeconds = displayedSod - attrSod;
        }

        function getServerNowSeconds() {
            const el = document.getElementById("servertime");
            const tAttr = el?.getAttribute("time");
            const attr = tAttr ? Number(tAttr) : NaN;
            const nowMs = Date.now();
            if (Number.isFinite(attr)) {
                if (_srvAttrLast == null || attr !== _srvAttrLast) {
                    _srvAttrLast = attr;
                    _srvBase = attr;
                    _srvLocalMs = nowMs;
                }
                const delta = (nowMs - (_srvLocalMs || nowMs)) / 1000;
                return (_srvBase || attr) + delta;
            }
            return nowMs / 1000;
        }

        function formatServerTimeOfDayFromUnix(unixTs) {
            const off = _serverUtcOffsetSeconds;
            if (off == null) return "";
            const sod = (((Math.round(unixTs) + off) % 86400) + 86400) % 86400;
            return adapter.formatHHMMSSFromSecondsOfDay(sod);
        }

        // ── World speed ────────────────────────────────────────────
        async function fetchWorldUnitSpeed() {
            try {
                const res = await fetchImpl("/help.php?m=worldinfo", {
                    method: "GET",
                    credentials: "include",
                });
                if (!res.ok) return null;
                const html = await res.text();
                const doc = new DOMParser().parseFromString(html, "text/html");
                const tables = doc.querySelectorAll("table.borderlist");

                for (const table of tables) {
                    for (const row of table.querySelectorAll("tr")) {
                        const cells = row.querySelectorAll("td");
                        if (cells.length < 2) continue;
                        const label = (cells[0].textContent || "").trim().toLowerCase();
                        if (label.includes("speed") || label.includes("rychlost")) {
                            const value = parseFloat(
                                (cells[1].textContent || "").trim().replace(",", "."),
                            );
                            if (Number.isFinite(value) && value > 0) {
                                modules.setModuleData(MOD_ID, "worldSpeed", value);
                                storage.set(RAW_KEY_WORLD_SPEED, value);
                                return value;
                            }
                        }
                    }
                }
            } catch (e) {
                Core.SEED.warn("[Banner] Failed to fetch world speed:", e);
            }
            return null;
        }

        async function ensureWorldSpeed() {
            if (worldSpeed) return true;

            worldSpeed = modules.getModuleData(MOD_ID, "worldSpeed", null);
            if (worldSpeed) return true;

            worldSpeed = storage.get(RAW_KEY_WORLD_SPEED, null);
            if (worldSpeed) {
                modules.setModuleData(MOD_ID, "worldSpeed", worldSpeed);
                return true;
            }

            worldSpeed = await fetchWorldUnitSpeed();
            if (!worldSpeed) {
                worldSpeed = 1;
                Core.SEED.warn("[Banner] Could not fetch world speed, assuming speed=1");
            }
            return true;
        }

        // ── Travel time ────────────────────────────────────────────
        function calculateTravelTimeInSeconds(source, target, unit) {
            if (!worldSpeed || !unit_runtime[unit]) return null;
            const dist = adapter.calculateDistance(source, target);
            return Math.round(dist * (unit_runtime[unit] / worldSpeed) * 60);
        }

        function getTravelingUnit(source, target, timeRemainingSeconds) {
            const max = Object.keys(units_speed_sorted).length - 1;
            for (let i = 0; i <= max; i++) {
                const u = units_speed_sorted[i];
                const t = calculateTravelTimeInSeconds(source, target, u);
                if (t != null && t >= timeRemainingSeconds) return u;
            }
            return units_speed_sorted[max] || "snob";
        }

        // ── Attack memory ──────────────────────────────────────────
        function getAttackMemoryKey(source, target, arrivalTimestamp) {
            return `${source}->${target}@${arrivalTimestamp}`;
        }

        function getStoredAttackMemory() {
            if (_batchMode && _batchMemory) return _batchMemory;
            return storage.get(RAW_KEY_ATTACK_MEMORY, {});
        }

        function saveAttackMemory(memory) {
            if (_batchMode) {
                _batchMemory = memory;
                _batchMemoryDirty = true;
                return;
            }
            storage.set(RAW_KEY_ATTACK_MEMORY, memory);
        }

        function getOrCreateAttackEntry(
            source, target, arrivalTimestamp, currentTimeRemaining, currentOrderText,
        ) {
            const memory = getStoredAttackMemory();
            const key = getAttackMemoryKey(source, target, arrivalTimestamp);
            const serverNow = Math.floor(getServerNowSeconds());
            const orderText = String(currentOrderText || "").trim();

            if (memory[key]) {
                const cached = memory[key];
                let updated = { ...cached };
                let dirty = false;

                if (cached.orderText !== orderText) {
                    updated.orderText = orderText;
                    dirty = true;
                }

                if (cached.unit === "snob") {
                    const lastWasRenamed =
                        cached.lastRenameText && !isDefaultOrderText(cached.lastRenameText);
                    const currentIsDefault = isDefaultOrderText(orderText);

                    if (lastWasRenamed && currentIsDefault) {
                        updated.swapped = true;
                        updated.lastSwappedAt = serverNow;
                        updated.previousRenameText = cached.lastRenameText;
                        updated.lastRenameText = "";
                        dirty = true;
                    } else if (!currentIsDefault) {
                        if (cached.lastRenameText !== orderText) {
                            updated.lastRenameText = orderText;
                            dirty = true;
                        }
                    }
                }

                if (dirty) {
                    memory[key] = updated;
                    saveAttackMemory(memory);
                }
                return { ...updated, key, isNew: false };
            }

            const unit = getTravelingUnit(source, target, currentTimeRemaining);
            const travel = calculateTravelTimeInSeconds(source, target, unit) || 0;
            const sentAt = arrivalTimestamp - travel;

            const entry = {
                source,
                target,
                unit,
                arrivalTimestamp,
                sentAt,
                firstSeenAt: serverNow,
                firstSeenTimeRemaining: currentTimeRemaining,
                orderText,
                lastRenameText:
                    unit === "snob" && !isDefaultOrderText(orderText) ? orderText : "",
                swapped: false,
            };
            memory[key] = entry;
            saveAttackMemory(memory);
            return { ...entry, key, isNew: true };
        }

        function cleanExpiredAttackMemory() {
            const memory = getStoredAttackMemory();
            const serverNow = Math.floor(getServerNowSeconds());
            let changed = false;
            for (const key of Object.keys(memory)) {
                if (memory[key].arrivalTimestamp < serverNow - 300) {
                    delete memory[key];
                    changed = true;
                }
            }
            if (changed) saveAttackMemory(memory);
        }

        // ── Ignored origins / attacks ──────────────────────────────
        function getIgnoredOrigins() {
            let data = modules.getModuleData(MOD_ID, "ignoredOrigins", []);
            if (typeof data === "string") {
                try { data = JSON.parse(data); } catch { data = []; }
            }
            if (!Array.isArray(data)) data = [];

            const normalized = [
                ...new Set(
                    data
                        .map((v) => {
                            const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                            if (!m) return null;
                            return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                        })
                        .filter(Boolean),
                ),
            ];

            if (JSON.stringify(normalized) !== JSON.stringify(data)) {
                modules.setModuleData(MOD_ID, "ignoredOrigins", normalized);
            }
            return normalized;
        }

        function setIgnoredOrigins(origins) {
            if (typeof origins === "string") {
                try { origins = JSON.parse(origins); } catch { origins = []; }
            }
            if (!Array.isArray(origins)) origins = [];
            const normalized = [
                ...new Set(
                    origins
                        .map((v) => {
                            const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                            if (!m) return null;
                            return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                        })
                        .filter(Boolean),
                ),
            ];
            modules.setModuleData(MOD_ID, "ignoredOrigins", normalized);
        }

        function isOriginIgnored(sourceCoords) {
            if (_batchMode) {
                if (!_batchIgnoredOrigins) _batchIgnoredOrigins = getIgnoredOrigins();
                return _batchIgnoredOrigins.includes(sourceCoords);
            }
            return getIgnoredOrigins().includes(sourceCoords);
        }

        function getIgnoredAttacks() {
            return modules.getModuleData(MOD_ID, "ignoredAttacks", {});
        }

        function setAttackIgnored(key, ignored) {
            const map = modules.getModuleData(MOD_ID, "ignoredAttacks", {});
            if (ignored) map[key] = true;
            else delete map[key];
            modules.setModuleData(MOD_ID, "ignoredAttacks", map);
        }

        function isAttackIgnored(key, sourceCoords) {
            if (isOriginIgnored(sourceCoords)) return true;
            if (_batchMode) {
                if (!_batchIgnoredAttacks) _batchIgnoredAttacks = getIgnoredAttacks();
                return !!_batchIgnoredAttacks[key];
            }
            return !!getIgnoredAttacks()[key];
        }

        // ── Audio alert ────────────────────────────────────────────
        function playSnobAlert() {
            const now = Date.now();
            if (now - lastSnobAlertAt < 15000) return;
            lastSnobAlertAt = now;
            try {
                const ctx = new (window.AudioContext || window.webkitAudioContext)();
                const gain = ctx.createGain();
                gain.gain.value = 0.15;
                gain.connect(ctx.destination);

                [900, 1100, 1400].forEach((freq, i) => {
                    const osc = ctx.createOscillator();
                    osc.type = "sine";
                    osc.frequency.setValueAtTime(freq, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(
                        freq * 0.85,
                        ctx.currentTime + 2 + i,
                    );
                    osc.connect(gain);
                    osc.start(ctx.currentTime + i * 0.4);
                    osc.stop(ctx.currentTime + 4.6);
                });

                setTimeout(() => { try { ctx.close(); } catch { } }, 5200);
            } catch { }
        }

        // ── Settings persistence ───────────────────────────────────
        function loadSettings() {
            return {
                filterText: modules.getModuleData(MOD_ID, "filterText", ""),
                filterType: modules.getModuleData(MOD_ID, "filterType", "attacker"),
                alarmEnabled: !!modules.getModuleData(MOD_ID, "alarmEnabled", false),
                countsOnly: !!modules.getModuleData(MOD_ID, "countsOnly", false),
                showNames: !!modules.getModuleData(MOD_ID, "showNames", false),
            };
        }

        // ── Row parsing helpers (delegate to adapter) ──────────────
        function parseCurrentPageAttacks(serverNow) {
            const currentTable = adapter.findAttacksTable();
            if (!currentTable) return [];
            const attacks = [];
            Array.from(currentTable.querySelectorAll("tr"))
                .slice(1)
                .forEach((tr) => {
                    const parsed = adapter.parseAttackRow(tr, serverNow);
                    if (parsed) attacks.push(parsed);
                });
            return attacks;
        }

        // ── Attack page loading ────────────────────────────────────
        async function loadAllAttackPages() {
            if (loadingInProgress) return;

            const cached = ssCacheGet();
            if (cached && cached.length > 0) {
                allParsedAttacks = cached;
                allAttacksLoaded = true;
                cleanExpiredAttackMemory();
                buildAttackDisplay();
                return;
            }

            loadingInProgress = true;
            allParsedAttacks = [];

            const pageCount = adapter.getAttackPagesCount();
            const serverNow = Math.floor(getServerNowSeconds());
            const villageId =
                new URLSearchParams(window.location.search).get("village") || "";

            adapter.showLoadingIndicator(`Loading attacks... (0/${pageCount} pages)`);

            const currentPageAttacks = parseCurrentPageAttacks(serverNow);
            const semaphore = new semaphoreCls(6);
            let pagesLoaded = 1;
            allParsedAttacks = [...currentPageAttacks];
            buildAttackDisplay();

            const fetchPage = async (pageIndex) => {
                try {
                    const res = await fetchImpl(
                        `/game.php?village=${villageId}&s=ally&m=attacks&start=${pageIndex * 50}`,
                        { credentials: "include" },
                    );
                    const html = await res.text();
                    return adapter.parseAttackRowsFromHtml(html, serverNow);
                } catch {
                    return [];
                }
            };

            const tasks = [];
            for (let i = 1; i < pageCount; i++) {
                tasks.push(
                    (async () => {
                        await semaphore.acquire();
                        try {
                            const pageAttacks = await fetchPage(i);
                            pagesLoaded++;
                            adapter.updateLoadingIndicator(
                                `Loading attacks... (${pagesLoaded}/${pageCount} pages)`,
                            );
                            return pageAttacks;
                        } finally {
                            semaphore.release();
                        }
                    })(),
                );
            }

            for (const taskPromise of tasks) {
                const pageAttacks = await taskPromise;
                if (pageAttacks.length > 0) {
                    allParsedAttacks.push(...pageAttacks);
                    buildAttackDisplay();
                }
            }

            adapter.removeLoadingIndicator();
            allAttacksLoaded = true;
            loadingInProgress = false;
            ssCacheSave(allParsedAttacks);
            cleanExpiredAttackMemory();
            buildAttackDisplay();
        }

        // ── Attack display + filter ────────────────────────────────
        function buildAttackDisplay() {
            const tbody = document.getElementById("kes_attacks_tbody");
            if (!tbody) return;

            batchStart();

            const serverNow = Math.floor(getServerNowSeconds());
            const showNames = !!modules.getModuleData(MOD_ID, "showNames", false);

            allParsedAttacks.sort((a, b) => a.arrivalTimestamp - b.arrivalTimestamp);

            _processedAttacks = [];
            for (const attack of allParsedAttacks) {
                if (attack.arrivalTimestamp < serverNow) continue;

                const entry = getOrCreateAttackEntry(
                    attack.source,
                    attack.target,
                    attack.arrivalTimestamp,
                    attack.timeRemaining,
                    attack.orderText,
                );

                if (isAttackIgnored(entry.key, attack.source)) continue;

                _processedAttacks.push({
                    attack,
                    entry,
                    key: entry.key,
                    unit: entry.unit,
                    isSnob: entry.unit === "snob",
                    isSwapped: !!entry.swapped,
                    showNames,
                });
            }

            batchFlush();

            _lastRenderedRange = null;
            applyFilterAndRender();
        }

        function applyFilterAndRender() {
            const { filterText, filterType, countsOnly, alarmEnabled } =
                adapter.getFilterValues();
            const serverNow = Math.floor(getServerNowSeconds());

            _filteredIndices = [];
            let snobCount = 0;

            for (let i = 0; i < _processedAttacks.length; i++) {
                const item = _processedAttacks[i];
                if (item.attack.arrivalTimestamp < serverNow) continue;
                if (countsOnly && !item.isSnob) continue;

                if (filterText) {
                    const coord =
                        filterType === "defender"
                            ? item.attack.target
                            : item.attack.source;

                    if (!coord.includes(filterText)) {
                        const fullText =
                            `${item.attack.defender} ${item.attack.attacker} ` +
                            `${item.attack.defenderVillage || ""} ` +
                            `${item.attack.attackerVillage || ""} ` +
                            `${item.attack.attackingAlliance || ""} ` +
                            `${item.attack.orderText || ""}`.toLowerCase();
                        if (!fullText.includes(filterText)) continue;
                    }
                }

                _filteredIndices.push(i);
                if (item.isSnob) snobCount++;
            }

            adapter.setCountDisplay(_filteredIndices.length);
            adapter.setSpacerHeight(_filteredIndices.length);

            _lastRenderedRange = null;
            renderNow();

            if (snobCount > 0 && alarmEnabled) playSnobAlert();
        }

        function renderNow() {
            const result = adapter.renderVisibleRows({
                items: _processedAttacks,
                filteredIndices: _filteredIndices,
                serverNow: Math.floor(getServerNowSeconds()),
                lastRange: _lastRenderedRange,
                formatServerTimeOfDayFromUnix,
            });
            _lastRenderedRange = result.lastRange;
        }

        // ── Update loop ────────────────────────────────────────────
        function updateDisplay() {
            const serverNow = Math.floor(getServerNowSeconds());

            let pruned = false;
            while (_filteredIndices.length > 0) {
                const firstIdx = _filteredIndices[0];
                const item = _processedAttacks[firstIdx];
                if (item && item.attack.arrivalTimestamp < serverNow) {
                    _filteredIndices.shift();
                    pruned = true;
                } else break;
            }

            if (pruned) {
                adapter.setSpacerHeight(_filteredIndices.length);
                adapter.setCountDisplay(_filteredIndices.length);
                _lastRenderedRange = null;
            }

            const result = adapter.renderVisibleRows({
                items: _processedAttacks,
                filteredIndices: _filteredIndices,
                serverNow,
                lastRange: _lastRenderedRange,
                formatServerTimeOfDayFromUnix,
            });

            if (result.skip) {
                adapter.updateRenderedCountdowns(serverNow);
            } else {
                _lastRenderedRange = result.lastRange;
            }

            const { alarmEnabled } = adapter.getFilterValues();
            if (alarmEnabled) {
                let hasSnob = false;
                for (const idx of _filteredIndices) {
                    if (_processedAttacks[idx]?.isSnob) { hasSnob = true; break; }
                }
                if (hasSnob) playSnobAlert();
            }
        }

        function startLoop() {
            if (intervalId) return;
            intervalId = setInterval(() => updateDisplay(), 1000);
        }

        function stopLoop(clearData = false) {
            adapter.hideHover();
            if (intervalId) {
                clearInterval(intervalId);
                intervalId = null;
            }
            if (clearData) {
                allAttacksLoaded = false;
                loadingInProgress = false;
                allParsedAttacks = [];
                _processedAttacks = [];
                _filteredIndices = [];
                _lastRenderedRange = null;
                started = false;
                ssCacheClear();
            }
        }

        // ── Row interaction handlers ───────────────────────────────
        let _currentHoverRow = null;

        function onRowMouseOver(e) {
            const tr = e.target.closest("tr[data-pidx]");
            if (!tr || tr === _currentHoverRow) return;
            _currentHoverRow = tr;

            const pidx = parseInt(tr.dataset.pidx, 10);
            const item = _processedAttacks[pidx];
            if (!item) return;

            const { attack } = item;
            const currentEntry = getOrCreateAttackEntry(
                attack.source,
                attack.target,
                attack.arrivalTimestamp,
                attack.timeRemaining,
                attack.orderText,
            );

            adapter.showHover(
                adapter.buildHoverHtml(currentEntry, {
                    getServerNowSeconds,
                    calculateTravelTimeInSeconds,
                    formatServerTimeOfDayFromUnix,
                }),
            );
        }

        function onRowMouseOut(e) {
            const tr = e.target.closest("tr[data-pidx]");
            if (!tr) return;
            const related = e.relatedTarget;
            if (related && tr.contains(related)) return;
            if (_currentHoverRow === tr) _currentHoverRow = null;
            adapter.hideHover();
        }

        function onRowClick(e) {
            const link = e.target.closest(".kes-attack-action");
            if (!link) return;
            e.preventDefault();
            const source = link.dataset.source;
            const target = link.dataset.target;
            if (source && target) goToRuntimeCalculator(source, target);
        }

        // ── Runtime calculator ─────────────────────────────────────
        function goToRuntimeCalculator(source, target) {
            const prefillData = { source, target, ts: Date.now() };
            modules.setModuleData(MOD_ID, "runtimePrefill", prefillData);

            const u = new URL(location.href);
            u.searchParams.set("s", "tools");
            u.searchParams.set("m", "runtime_calculator");
            location.href = u.toString();
        }

        function prefillRuntimeCalculator() {
            const data = modules.getModuleData(MOD_ID, "runtimePrefill", null);
            if (!data?.source || !data?.target) return;
            if (Date.now() - (data.ts || 0) > 120000) {
                modules.setModuleData(MOD_ID, "runtimePrefill", null);
                return;
            }

            adapter.prefillRuntimeCalculator(data);
            modules.setModuleData(MOD_ID, "runtimePrefill", null);
        }

        // ── Modals ─────────────────────────────────────────────────
        function showIgnoreOriginsModal() {
            adapter.showIgnoreOriginsModal(getIgnoredOrigins(), {
                onSave: (origins) => {
                    setIgnoredOrigins(origins);
                    buildAttackDisplay();
                },
                onClearAll: () => {
                    modules.setModuleData(MOD_ID, "ignoredAttacks", {});
                    modules.setModuleData(MOD_ID, "ignoredOrigins", []);
                    buildAttackDisplay();
                },
            });
        }

        function showExtractOriginsModal() {
            const origins = [...new Set(allParsedAttacks.map((a) => a.source))].sort();
            adapter.showExtractOriginsModal(origins);
        }

        // ── Ignore selected ────────────────────────────────────────
        function ignoreSelectedAttacks() {
            const keys = adapter.getCheckedRowKeys();
            for (const key of keys) setAttackIgnored(key, true);
            buildAttackDisplay();
        }

        // ── UI construction ────────────────────────────────────────
        function attachListeners() {
            detachScrollHandler = () => {
                if (_scrollRafHandler) {
                    cancelAnimationFrame(_scrollRafHandler);
                    _scrollRafHandler = null;
                }
            };

            detachScroll = adapter.attachScrollListener(onScroll);
            detachTbody = adapter.attachTbodyListeners({
                onMouseOver: onRowMouseOver,
                onMouseOut: onRowMouseOut,
                onClick: onRowClick,
            });
        }

        let _scrollRafHandler = null;

        function onScroll() {
            if (_scrollRafHandler) return;
            _scrollRafHandler = requestAnimationFrame(() => {
                _scrollRafHandler = null;
                renderNow();
            });
        }

        // ── Module init ────────────────────────────────────────────
        async function initModule() {
            initServerUtcOffset();
            adapter.ensureStyles();
            adapter.ensureHoverBox();

            const originalTable = adapter.findAttacksTable();
            if (!originalTable) return;

            if (!document.getElementById("kes_attacks_wrapper")) {
                adapter.mountCustomUI(originalTable, {
                    onFilterInput: (v) => {
                        modules.setModuleData(MOD_ID, "filterText", v);
                        applyFilterAndRender();
                    },
                    onFilterTypeChange: (v) => {
                        modules.setModuleData(MOD_ID, "filterType", v);
                        applyFilterAndRender();
                    },
                    onAlarmChange: (v) => {
                        modules.setModuleData(MOD_ID, "alarmEnabled", v);
                    },
                    onCountsOnlyChange: (v) => {
                        modules.setModuleData(MOD_ID, "countsOnly", v);
                        applyFilterAndRender();
                    },
                    onShowNamesChange: (v) => {
                        modules.setModuleData(MOD_ID, "showNames", v);
                        buildAttackDisplay();
                    },
                    onIgnoreSelected: ignoreSelectedAttacks,
                    onManageOrigins: showIgnoreOriginsModal,
                    onExtractOrigins: showExtractOriginsModal,
                    onRefresh: () => {
                        ssCacheClear();
                        allAttacksLoaded = false;
                        loadingInProgress = false;
                        allParsedAttacks = [];
                        _processedAttacks = [];
                        _filteredIndices = [];
                        loadAllAttackPages();
                    },
                });

                adapter.applySettings(loadSettings());
                attachListeners();
            }

            await ensureWorldSpeed();
            if (!allAttacksLoaded && !loadingInProgress) {
                await loadAllAttackPages();
            }

            startLoop();
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick(ctx) {
            const isAllyAttacks = ctx.s === "ally" && ctx.m === "attacks";
            const isRuntimeCalc = ctx.s === "tools" && ctx.m === "runtime_calculator";

            if (!isAllyAttacks && !isRuntimeCalc) return;

            if (isRuntimeCalc) {
                stopLoop(false);
                adapter.ensureStyles();
                setTimeout(prefillRuntimeCalculator, 400);
                return;
            }

            if (!started) {
                started = true;
                initModule();
            } else {
                startLoop();
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
            stopLoop(true);

            if (detachScroll) { try { detachScroll(); } catch { } detachScroll = null; }
            if (detachTbody) { try { detachTbody(); } catch { } detachTbody = null; }
            if (detachScrollHandler) { try { detachScrollHandler(); } catch { } detachScrollHandler = null; }

            adapter.cleanup();

            allAttacksLoaded = false;
            loadingInProgress = false;
            allParsedAttacks = [];
            _processedAttacks = [];
            _filteredIndices = [];
            _lastRenderedRange = null;
            _currentHoverRow = null;
            started = false;
            worldSpeed = null;
        }

        return { tick, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createAttacksFlagBannerFeature = createAttacksFlagBannerFeature;
})();