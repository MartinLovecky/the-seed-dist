// packages/attacks-flag-banner/attacks-flag-banner-feature.ts
export { };

import type {
    AttacksFlagBannerAdapter,
    AttackMemoryEntry,
    ParsedAttack,
    RenderedItem,
    SettingsSnapshot,
    UnitKey,
    VisibleRange,
} from "./attacks-flag-banner-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface FeatureDeps {
    adapter: AttacksFlagBannerAdapter;
    fetchImpl: typeof fetch;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface AttacksFlagBannerFeature {
    tick(ctx: unknown): void;
    destroy(): void;
}

interface RouterCtx {
    s: string;
    m: string;
}

interface AttackMemoryMap {
    [key: string]: AttackMemoryEntry;
}

interface IgnoredAttacksMap {
    [key: string]: true;
}

interface RuntimePrefillData {
    source: string;
    target: string;
    ts: number;
}

interface SessionCache {
    ts: number;
    attacks: ParsedAttack[];
}

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_PREFIX = "attacksFlagBanner.";
const SS_CACHE_KEY = "attacks_banner_ss_cache";
const SS_CACHE_TTL = 5 * 60 * 1000;

// ── Runtime & speed tables (business facts) ───────────────────────
const unit_runtime: Readonly<Record<UnitKey, number>> = {
    farmer: 20, sword: 22, spear: 18, axe: 18, bow: 18,
    spy: 9, light: 10, heavy: 11, ram: 30, kata: 30, snob: 35,
};

const units_speed_sorted: Readonly<Record<number, UnitKey>> = {
    0: "spy", 1: "light", 2: "heavy", 3: "axe",
    4: "farmer", 5: "sword", 6: "ram", 7: "snob",
};

// ── Factory ───────────────────────────────────────────────────────
export function createAttacksFlagBannerFeature(
    { adapter, fetchImpl, semaphoreCls }: FeatureDeps,
): AttacksFlagBannerFeature {
    const Storage = Core.Storage!;

    const LANG: "cs" | "en" = (() => {
        const h1 = document.querySelector("h1");
        if (h1 && /\bAttacks\b/i.test(h1.textContent ?? "")) return "en";
        return "cs";
    })();

    const DEFAULT_ORDER_LABELS: ReadonlySet<string> = (() => {
        const base = ["Attack", "Spy", "Support", "r"];
        if (LANG === "cs") base.push("Útok", "Špionáž", "Podpora", "Zpět");
        return new Set(base);
    })();

    function isDefaultOrderText(s: string | null | undefined): boolean {
        const t = String(s ?? "").trim();
        if (!t) return true;
        return DEFAULT_ORDER_LABELS.has(t);
    }

    // ── State ──────────────────────────────────────────────────
    let started = false;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let worldSpeed: number | null = null;
    let lastSnobAlertAt = 0;
    let allAttacksLoaded = false;
    let loadingInProgress = false;
    let allParsedAttacks: ParsedAttack[] = [];

    let _processedAttacks: RenderedItem[] = [];
    let _filteredIndices: number[] = [];
    let _lastRenderedRange: VisibleRange | null = null;

    let detachScroll: (() => void) | null = null;
    let detachTbody: (() => void) | null = null;

    // ── Batch mode (attack memory) ─────────────────────────────
    let _batchMode = false;
    let _batchMemory: AttackMemoryMap | null = null;
    let _batchMemoryDirty = false;
    let _batchIgnoredOrigins: string[] | null = null;
    let _batchIgnoredAttacks: IgnoredAttacksMap | null = null;

    function batchStart(): void {
        _batchMode = true;
        _batchMemory = getStoredAttackMemory();
        _batchMemoryDirty = false;
        _batchIgnoredOrigins = null;
        _batchIgnoredAttacks = null;
    }

    function batchFlush(): void {
        if (_batchMemoryDirty && _batchMemory) {
            Storage.set(STORAGE_PREFIX + "memory", _batchMemory);
        }
        _batchMode = false;
        _batchMemory = null;
        _batchMemoryDirty = false;
        _batchIgnoredOrigins = null;
        _batchIgnoredAttacks = null;
    }

    // ── Session cache ──────────────────────────────────────────
    function ssCacheGet(): ParsedAttack[] | null {
        try {
            const raw = sessionStorage.getItem(SS_CACHE_KEY);
            if (!raw) return null;
            const d = JSON.parse(raw) as SessionCache;
            if (!d || !d.ts || !Array.isArray(d.attacks)) return null;
            if (Date.now() - d.ts > SS_CACHE_TTL) {
                sessionStorage.removeItem(SS_CACHE_KEY);
                return null;
            }
            return d.attacks;
        } catch { return null; }
    }

    function ssCacheSave(attacks: ParsedAttack[]): void {
        try {
            const payload: SessionCache = { ts: Date.now(), attacks };
            sessionStorage.setItem(SS_CACHE_KEY, JSON.stringify(payload));
        } catch { /* ignore */ }
    }

    function ssCacheClear(): void {
        try { sessionStorage.removeItem(SS_CACHE_KEY); } catch { /* ignore */ }
    }

    // ── Server time ────────────────────────────────────────────
    let _srvBase: number | null = null;
    let _srvLocalMs = 0;
    let _srvAttrLast: number | null = null;
    let _serverUtcOffsetSeconds: number | null = null;

    function initServerUtcOffset(): void {
        const el = document.getElementById("servertime");
        if (!el) return;
        const attr = parseInt(el.getAttribute("time") ?? "", 10);
        const txt = (el.textContent ?? "").trim();
        const m = txt.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
        if (!m || !Number.isFinite(attr)) return;
        const displayedSod =
            Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
        const attrSod = ((attr % 86400) + 86400) % 86400;
        _serverUtcOffsetSeconds = displayedSod - attrSod;
    }

    function getServerNowSeconds(): number {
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

    function formatServerTimeOfDayFromUnix(unixTs: number): string {
        const off = _serverUtcOffsetSeconds;
        if (off == null) return "";
        const sod = (((Math.round(unixTs) + off) % 86400) + 86400) % 86400;
        return adapter.formatHHMMSSFromSecondsOfDay(sod);
    }

    // ── World speed ────────────────────────────────────────────
    async function fetchWorldUnitSpeed(): Promise<number | null> {
        try {
            const res = await fetchImpl("/help.php?m=worldinfo", {
                method: "GET",
                credentials: "include",
            });
            if (!res.ok) return null;
            const html = await res.text();
            const doc = new DOMParser().parseFromString(html, "text/html");
            const tables = doc.querySelectorAll<HTMLTableElement>("table.borderlist");

            for (const table of Array.from(tables)) {
                for (const row of Array.from(table.querySelectorAll<HTMLTableRowElement>("tr"))) {
                    const cells = row.querySelectorAll<HTMLTableCellElement>("td");
                    if (cells.length < 2) continue;
                    const label = (cells[0]!.textContent ?? "").trim().toLowerCase();
                    if (label.includes("speed") || label.includes("rychlost")) {
                        const value = parseFloat(
                            (cells[1]!.textContent ?? "").trim().replace(",", "."),
                        );
                        if (Number.isFinite(value) && value > 0) {
                            Storage.set(STORAGE_PREFIX + "worldSpeed", value);
                            return value;
                        }
                    }
                }
            }
        } catch (e) {
            Core.SEED?.warn("[Banner] Failed to fetch world speed:", e);
        }
        return null;
    }

    async function ensureWorldSpeed(): Promise<boolean> {
        if (worldSpeed) return true;

        worldSpeed = Storage.get<number | null>(STORAGE_PREFIX + "worldSpeed", null);
        if (worldSpeed) return true;

        worldSpeed = await fetchWorldUnitSpeed();
        if (!worldSpeed) {
            worldSpeed = 1;
            Core.SEED?.warn("[Banner] Could not fetch world speed, assuming speed=1");
        }
        return true;
    }

    // ── Travel time ────────────────────────────────────────────
    function calculateTravelTimeInSeconds(
        source: string,
        target: string,
        unit: string,
    ): number | null {
        if (!worldSpeed) return null;
        const u = unit as UnitKey;
        const base = unit_runtime[u];
        if (!base) return null;
        const dist = adapter.calculateDistance(source, target);
        return Math.round(dist * (base / worldSpeed) * 60);
    }

    function getTravelingUnit(
        source: string,
        target: string,
        timeRemainingSeconds: number,
    ): UnitKey {
        const max = Object.keys(units_speed_sorted).length - 1;
        for (let i = 0; i <= max; i++) {
            const u = units_speed_sorted[i]!;
            const t = calculateTravelTimeInSeconds(source, target, u);
            if (t != null && t >= timeRemainingSeconds) return u;
        }
        return units_speed_sorted[max] || "snob";
    }

    // ── Attack memory ──────────────────────────────────────────
    function getAttackMemoryKey(
        source: string,
        target: string,
        arrivalTimestamp: number,
    ): string {
        return `${source}->${target}@${arrivalTimestamp}`;
    }

    function getStoredAttackMemory(): AttackMemoryMap {
        if (_batchMode && _batchMemory) return _batchMemory;
        const raw = Storage.get<AttackMemoryMap>(STORAGE_PREFIX + "memory", {});
        return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    }

    function saveAttackMemory(memory: AttackMemoryMap): void {
        if (_batchMode) {
            _batchMemory = memory;
            _batchMemoryDirty = true;
            return;
        }
        Storage.set(STORAGE_PREFIX + "memory", memory);
    }

    function getOrCreateAttackEntry(
        source: string,
        target: string,
        arrivalTimestamp: number,
        currentTimeRemaining: number,
        currentOrderText: string,
    ): AttackMemoryEntry & { key: string; isNew: boolean } {
        const memory = getStoredAttackMemory();
        const key = getAttackMemoryKey(source, target, arrivalTimestamp);
        const serverNow = Math.floor(getServerNowSeconds());
        const orderText = String(currentOrderText ?? "").trim();

        const cached = memory[key];
        if (cached) {
            let updated: AttackMemoryEntry = { ...cached };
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

        const entry: AttackMemoryEntry = {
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

    function cleanExpiredAttackMemory(): void {
        const memory = getStoredAttackMemory();
        const serverNow = Math.floor(getServerNowSeconds());
        let changed = false;
        for (const key of Object.keys(memory)) {
            if (memory[key]!.arrivalTimestamp < serverNow - 300) {
                delete memory[key];
                changed = true;
            }
        }
        if (changed) saveAttackMemory(memory);
    }

    // ── Ignored origins / attacks ──────────────────────────────
    function getIgnoredOrigins(): string[] {
        const data = Storage.get<string[]>(STORAGE_PREFIX + "ignoredOrigins", []);
        const raw = Array.isArray(data) ? data : [];

        const normalized = [
            ...new Set(
                raw
                    .map((v) => {
                        const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                        if (!m) return null;
                        return `${m[1]!.padStart(3, "0")}|${m[2]!.padStart(3, "0")}`;
                    })
                    .filter((v): v is string => v !== null),
            ),
        ];

        if (JSON.stringify(normalized) !== JSON.stringify(raw)) {
            Storage.set(STORAGE_PREFIX + "ignoredOrigins", normalized);
        }
        return normalized;
    }

    function setIgnoredOrigins(origins: string[]): void {
        const raw = Array.isArray(origins) ? origins : [];
        const normalized = [
            ...new Set(
                raw
                    .map((v) => {
                        const m = String(v || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                        if (!m) return null;
                        return `${m[1]!.padStart(3, "0")}|${m[2]!.padStart(3, "0")}`;
                    })
                    .filter((v): v is string => v !== null),
            ),
        ];
        Storage.set(STORAGE_PREFIX + "ignoredOrigins", normalized);
    }

    function isOriginIgnored(sourceCoords: string): boolean {
        if (_batchMode) {
            if (!_batchIgnoredOrigins) _batchIgnoredOrigins = getIgnoredOrigins();
            return _batchIgnoredOrigins.includes(sourceCoords);
        }
        return getIgnoredOrigins().includes(sourceCoords);
    }

    function getIgnoredAttacks(): IgnoredAttacksMap {
        const raw = Storage.get<IgnoredAttacksMap>(STORAGE_PREFIX + "ignoredAttacks", {});
        return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    }

    function setAttackIgnored(key: string, ignored: boolean): void {
        const map = getIgnoredAttacks();
        if (ignored) map[key] = true;
        else delete map[key];
        Storage.set(STORAGE_PREFIX + "ignoredAttacks", map);
    }

    function isAttackIgnored(key: string, sourceCoords: string): boolean {
        if (isOriginIgnored(sourceCoords)) return true;
        if (_batchMode) {
            if (!_batchIgnoredAttacks) _batchIgnoredAttacks = getIgnoredAttacks();
            return !!_batchIgnoredAttacks[key];
        }
        return !!getIgnoredAttacks()[key];
    }

    // ── Audio alert ────────────────────────────────────────────
    function playSnobAlert(): void {
        const now = Date.now();
        if (now - lastSnobAlertAt < 15000) return;
        lastSnobAlertAt = now;
        try {
            const w = window as unknown as {
                AudioContext?: typeof AudioContext;
                webkitAudioContext?: typeof AudioContext;
            };
            const Ctor = w.AudioContext ?? w.webkitAudioContext;
            if (!Ctor) return;
            const ctx = new Ctor();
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

            setTimeout(() => { try { void ctx.close(); } catch { /* ignore */ } }, 5200);
        } catch { /* ignore */ }
    }

    // ── Settings persistence ───────────────────────────────────
    function loadSettings(): SettingsSnapshot {
        return {
            filterText: Storage.get<string>(STORAGE_PREFIX + "filterText", ""),
            filterType: Storage.get<string>(STORAGE_PREFIX + "filterType", "attacker"),
            alarmEnabled: Storage.get<boolean>(STORAGE_PREFIX + "alarmEnabled", false),
            countsOnly: Storage.get<boolean>(STORAGE_PREFIX + "countsOnly", false),
            showNames: Storage.get<boolean>(STORAGE_PREFIX + "showNames", false),
        };
    }

    // ── Row parsing helpers ────────────────────────────────────
    function parseCurrentPageAttacks(serverNow: number): ParsedAttack[] {
        const currentTable = adapter.findAttacksTable();
        if (!currentTable) return [];
        const attacks: ParsedAttack[] = [];
        Array.from(currentTable.querySelectorAll<HTMLTableRowElement>("tr"))
            .slice(1)
            .forEach((tr) => {
                const parsed = adapter.parseAttackRow(tr, serverNow);
                if (parsed) attacks.push(parsed);
            });
        return attacks;
    }

    // ── Attack page loading ────────────────────────────────────
    async function loadAllAttackPages(): Promise<void> {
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
            new URLSearchParams(window.location.search).get("village") ?? "";

        adapter.showLoadingIndicator(`Loading attacks... (0/${pageCount} pages)`);

        const currentPageAttacks = parseCurrentPageAttacks(serverNow);
        const semaphore = new semaphoreCls(6);
        let pagesLoaded = 1;
        allParsedAttacks = [...currentPageAttacks];
        buildAttackDisplay();

        const fetchPage = async (pageIndex: number): Promise<ParsedAttack[]> => {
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

        const tasks: Array<Promise<ParsedAttack[]>> = [];
        for (let i = 1; i < pageCount; i++) {
            tasks.push(
                (async (): Promise<ParsedAttack[]> => {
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
    function buildAttackDisplay(): void {
        const tbody = document.getElementById("kes_attacks_tbody");
        if (!tbody) return;

        batchStart();

        const serverNow = Math.floor(getServerNowSeconds());
        const showNames = Storage.get<boolean>(STORAGE_PREFIX + "showNames", false);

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

    function applyFilterAndRender(): void {
        const { filterText, filterType, countsOnly, alarmEnabled } =
            adapter.getFilterValues();
        const serverNow = Math.floor(getServerNowSeconds());

        _filteredIndices = [];
        let snobCount = 0;

        for (let i = 0; i < _processedAttacks.length; i++) {
            const item = _processedAttacks[i]!;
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

    function renderNow(): void {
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
    function updateDisplay(): void {
        const serverNow = Math.floor(getServerNowSeconds());

        let pruned = false;
        while (_filteredIndices.length > 0) {
            const firstIdx = _filteredIndices[0]!;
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

    function startLoop(): void {
        if (intervalId) return;
        intervalId = setInterval(() => updateDisplay(), 1000);
    }

    function stopLoop(clearData = false): void {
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
    let _currentHoverRow: HTMLTableRowElement | null = null;

    function onRowMouseOver(e: MouseEvent): void {
        const tr = (e.target as HTMLElement).closest<HTMLTableRowElement>("tr[data-pidx]");
        if (!tr || tr === _currentHoverRow) return;
        _currentHoverRow = tr;

        const pidx = parseInt(tr.dataset.pidx ?? "", 10);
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

    function onRowMouseOut(e: MouseEvent): void {
        const tr = (e.target as HTMLElement).closest<HTMLTableRowElement>("tr[data-pidx]");
        if (!tr) return;
        const related = e.relatedTarget as Node | null;
        if (related && tr.contains(related)) return;
        if (_currentHoverRow === tr) _currentHoverRow = null;
        adapter.hideHover();
    }

    function onRowClick(e: MouseEvent): void {
        const link = (e.target as HTMLElement).closest<HTMLAnchorElement>(".kes-attack-action");
        if (!link) return;
        e.preventDefault();
        const source = link.dataset.source;
        const target = link.dataset.target;
        if (source && target) goToRuntimeCalculator(source, target);
    }

    // ── Runtime calculator ─────────────────────────────────────
    function goToRuntimeCalculator(source: string, target: string): void {
        const prefillData: RuntimePrefillData = { source, target, ts: Date.now() };
        Storage.set(STORAGE_PREFIX + "runtimePrefill", prefillData);

        const u = new URL(location.href);
        u.searchParams.set("s", "tools");
        u.searchParams.set("m", "runtime_calculator");
        location.href = u.toString();
    }

    function prefillRuntimeCalculator(): void {
        const data = Storage.get<RuntimePrefillData | null>(
            STORAGE_PREFIX + "runtimePrefill",
            null,
        );
        if (!data || !data.source || !data.target) return;
        if (Date.now() - (data.ts || 0) > 120000) {
            Storage.set(STORAGE_PREFIX + "runtimePrefill", null);
            return;
        }

        adapter.prefillRuntimeCalculator(data);
        Storage.set(STORAGE_PREFIX + "runtimePrefill", null);
    }

    // ── Modals ─────────────────────────────────────────────────
    function showIgnoreOriginsModal(): void {
        adapter.showIgnoreOriginsModal(getIgnoredOrigins(), {
            onSave: (origins) => {
                setIgnoredOrigins(origins);
                buildAttackDisplay();
            },
            onClearAll: () => {
                Storage.set(STORAGE_PREFIX + "ignoredAttacks", {});
                Storage.set(STORAGE_PREFIX + "ignoredOrigins", []);
                buildAttackDisplay();
            },
        });
    }

    function showExtractOriginsModal(): void {
        const origins = [...new Set(allParsedAttacks.map((a) => a.source))].sort();
        adapter.showExtractOriginsModal(origins);
    }

    // ── Ignore selected ────────────────────────────────────────
    function ignoreSelectedAttacks(): void {
        const keys = adapter.getCheckedRowKeys();
        for (const key of keys) setAttackIgnored(key, true);
        buildAttackDisplay();
    }

    // ── UI listeners ───────────────────────────────────────────
    let _scrollRafHandler: number | null = null;

    function onScroll(): void {
        if (_scrollRafHandler != null) return;
        _scrollRafHandler = requestAnimationFrame(() => {
            _scrollRafHandler = null;
            renderNow();
        });
    }

    function attachListeners(): void {
        detachScroll = adapter.attachScrollListener(onScroll);
        detachTbody = adapter.attachTbodyListeners({
            onMouseOver: onRowMouseOver,
            onMouseOut: onRowMouseOut,
            onClick: onRowClick,
        });
    }

    // ── Module init ────────────────────────────────────────────
    async function initModule(): Promise<void> {
        initServerUtcOffset();
        adapter.ensureHoverBox();

        const originalTable = adapter.findAttacksTable();
        if (!originalTable) return;

        if (!document.getElementById("kes_attacks_wrapper")) {
            adapter.mountCustomUI(originalTable, {
                onFilterInput: (v) => {
                    Storage.set(STORAGE_PREFIX + "filterText", v);
                    applyFilterAndRender();
                },
                onFilterTypeChange: (v) => {
                    Storage.set(STORAGE_PREFIX + "filterType", v);
                    applyFilterAndRender();
                },
                onAlarmChange: (v) => {
                    Storage.set(STORAGE_PREFIX + "alarmEnabled", v);
                },
                onCountsOnlyChange: (v) => {
                    Storage.set(STORAGE_PREFIX + "countsOnly", v);
                    applyFilterAndRender();
                },
                onShowNamesChange: (v) => {
                    Storage.set(STORAGE_PREFIX + "showNames", v);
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
                    void loadAllAttackPages();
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
    function tick(rawCtx: unknown): void {
        const ctx = rawCtx as RouterCtx;

        const isAllyAttacks = ctx.s === "ally" && ctx.m === "attacks";
        const isRuntimeCalc = ctx.s === "tools" && ctx.m === "runtime_calculator";

        if (!isAllyAttacks && !isRuntimeCalc) return;

        if (isRuntimeCalc) {
            stopLoop(false);
            setTimeout(prefillRuntimeCalculator, 400);
            return;
        }

        if (!started) {
            started = true;
            void initModule();
        } else {
            startLoop();
        }
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        stopLoop(true);

        if (detachScroll) {
            try { detachScroll(); } catch { /* ignore */ }
            detachScroll = null;
        }
        if (detachTbody) {
            try { detachTbody(); } catch { /* ignore */ }
            detachTbody = null;
        }
        if (_scrollRafHandler != null) {
            cancelAnimationFrame(_scrollRafHandler);
            _scrollRafHandler = null;
        }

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

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createAttacksFlagBannerFeature = createAttacksFlagBannerFeature;