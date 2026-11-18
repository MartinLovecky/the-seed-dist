// packages/attack-planner/attack-planner-feature.ts
export { };

import type {
    AttackPlannerAdapter,
    HlRule,
    HighlightMode,
    KataTarget,
    PlannerRow,
    SavedPanelState,
    SendMode,
    PanelStatusHandles,
} from "./attack-planner-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface FeatureDeps {
    adapter: AttackPlannerAdapter;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface AttackPlannerFeature {
    tick(ctx?: unknown): void;
    destroy(): void;
    togglePanel(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_PREFIX = "attackPlanner.";
const MIN_ATTACK_DELAY_MS = 700;
const SCHED_WINDOW = 10;
const CACHE_MAX = 50;

interface PrefetchEntry {
    fullUrl: string;
    formData: URLSearchParams;
    uid: string;
    sendMode: SendMode;
    coords: string;
    rttMs: number;
}

// ── Factory ───────────────────────────────────────────────────────
export function createAttackPlannerFeature(
    { adapter }: FeatureDeps,
): AttackPlannerFeature {
    const Storage = Core.Storage!;

    // ── Storage helpers ────────────────────────────────────────
    const storageSetTimers = new Map<string, ReturnType<typeof setTimeout>>();

    function debouncedStorageSet(key: string, value: unknown, delay = 200): void {
        const t = storageSetTimers.get(key);
        if (t) clearTimeout(t);
        storageSetTimers.set(
            key,
            setTimeout(() => {
                storageSetTimers.delete(key);
                Storage.set(STORAGE_PREFIX + key, value);
            }, delay),
        );
    }

    function storageGet<T>(key: string, fallback: T): T {
        return Storage.get<T>(STORAGE_PREFIX + key, fallback);
    }

    function storageSet(key: string, value: unknown): void {
        Storage.set(STORAGE_PREFIX + key, value);
    }

    function isDebug(): boolean {
        return storageGet<boolean>("debug", false);
    }

    // ── Server time ────────────────────────────────────────────
    let _serverOff = 0;
    let lastOffsetCheck = 0;

    function recalcServerOffset(): boolean {
        try {
            const t = document.getElementById("servertime")?.textContent?.trim();
            const m = t?.match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!m) return false;
            const [, hs = "0", ms = "0", ss = "0"] = m;
            const now = Date.now();
            const sv = new Date(now);
            sv.setHours(Number(hs), Number(ms), Number(ss), 0);
            let d = sv.getTime() - now;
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

    function recalcServerOffsetIfNeeded(): void {
        if (Date.now() - lastOffsetCheck > 1000) {
            recalcServerOffset();
            lastOffsetCheck = Date.now();
        }
    }

    function serverNow(): number {
        return Date.now() + _serverOff;
    }

    // ── Final send delay ───────────────────────────────────────
    let lastFinalSendTime = 0;
    async function enforceFinalSendDelay(): Promise<void> {
        const now = Date.now();
        const elapsed = now - lastFinalSendTime;
        if (elapsed < MIN_ATTACK_DELAY_MS) {
            await new Promise<void>((resolve) =>
                setTimeout(resolve, MIN_ATTACK_DELAY_MS - elapsed),
            );
        }
        lastFinalSendTime = Date.now();
    }

    // ── Fired set ──────────────────────────────────────────────
    let firedSetCache: Set<string> | null = null;
    function getFiredIds(): Set<string> {
        if (!firedSetCache) {
            const raw = Storage.get<string[]>(STORAGE_PREFIX + "fired", []);
            firedSetCache = new Set(Array.isArray(raw) ? raw : []);
        }
        return firedSetCache;
    }
    function markFired(uid: string): void {
        const set = getFiredIds();
        set.add(String(uid));
        Storage.set(STORAGE_PREFIX + "fired", [...set].slice(-100));
    }
    function hasFired(uid: string): boolean {
        return getFiredIds().has(String(uid));
    }

    // ── Web Worker precise timers ──────────────────────────────
    let timerWorker: Worker | null = null;
    const workerCallbacks = new Map<number, () => void>();
    let workerIdCounter = 0;
    const activeTimers = new Set<number>();

    function initWorker(): void {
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
        timerWorker.onmessage = (e: MessageEvent<number>) => {
            const id = e.data;
            const cb = workerCallbacks.get(id);
            if (cb) {
                cb();
                workerCallbacks.delete(id);
                activeTimers.delete(id);
            }
        };
    }

    function preciseTimeout(cb: () => void, ms: number): number {
        if (destroyed) return 0;
        initWorker();
        if (!timerWorker) return 0;
        const id = ++workerIdCounter;
        workerCallbacks.set(id, cb);
        activeTimers.add(id);
        timerWorker.postMessage({ cmd: "start", id, ms });
        return id;
    }

    function clearPreciseTimeout(id: number): void {
        if (!timerWorker) return;
        timerWorker.postMessage({ cmd: "clear", id });
        workerCallbacks.delete(id);
        activeTimers.delete(id);
    }

    // ── Send-mode map ──────────────────────────────────────────
    type SendModeMap = Record<string, string>;

    function loadSendModeMap(): SendModeMap {
        const map = Storage.get<SendModeMap>(STORAGE_PREFIX + "sendModeMap", {});
        return map && typeof map === "object" && !Array.isArray(map) ? map : {};
    }
    function saveSendModeMap(map: SendModeMap): void {
        const keys = Object.keys(map);
        if (keys.length > 500) {
            for (const k of keys.slice(0, keys.length - 500)) delete map[k];
        }
        Storage.set(STORAGE_PREFIX + "sendModeMap", map);
    }

    function serializeTroops(troopsObj: Record<string, string | number>): string {
        return adapter.TROOP_KEYS
            .filter((k) => troopsObj[k] && String(troopsObj[k]) !== "0")
            .map((k) => k + "=" + troopsObj[k])
            .join("&");
    }
    function serializeTroopsFromUrl(urlParams: URLSearchParams): string {
        return adapter.TROOP_KEYS
            .filter((k) => urlParams.get(k) && urlParams.get(k) !== "0")
            .map((k) => k + "=" + urlParams.get(k))
            .join("&");
    }

    function addToSendModeMap(
        sx: number, sy: number, tx: number, ty: number,
        h: string, m: string, s: string,
        mode: SendMode, kata: KataTarget,
        troopsObj: Record<string, string | number>,
    ): void {
        const ts = serializeTroops(troopsObj);
        const key = `${sx}|${sy}|${tx}|${ty}|${h.padStart(2, "0")}:${m.padStart(2, "0")}:${s.padStart(2, "0")}|${ts}`;
        const map = loadSendModeMap();
        map[key] = mode + "|" + (kata || "main");
        saveSendModeMap(map);
    }

    function lookupSendMode(
        sx: string, sy: string, tx: string, ty: string,
        arrivalText: string, urlParams: URLSearchParams,
    ): { mode: SendMode; kata: KataTarget } {
        const map = loadSendModeMap();
        const am = arrivalText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
        if (am) {
            const [, ah = "0", amnt = "00", asec = "00"] = am;
            const ts = serializeTroopsFromUrl(urlParams);
            const k = `${sx}|${sy}|${tx}|${ty}|${ah.padStart(2, "0")}:${amnt}:${asec}|${ts}`;
            const hit = map[k];
            if (hit) {
                const [modePart, kataPart] = hit.split("|");
                return {
                    mode: (modePart as SendMode) || "attack",
                    kata: (kataPart as KataTarget) || "main",
                };
            }
        }
        return { mode: "attack", kata: "main" };
    }

    // ── Executor thresholds ────────────────────────────────────
    function getEarlyMs(): number {
        return Math.max(0, Math.min(2000, storageGet<number>("earlyMs", 300)));
    }
    function getArThreshMs(): number {
        return Math.max(5000, Math.min(300000, storageGet<number>("arThresh", 20000)));
    }
    function getPrefetchMs(): number {
        return Math.max(1000, Math.min(10000, storageGet<number>("prefetchMs", 3000)));
    }
    function getStaggerMs(): number {
        return Math.max(0, Math.min(200, storageGet<number>("staggerMs", 30)));
    }

    // ── Runtime collections ────────────────────────────────────
    let started = false;
    let plannerRunning = false;
    let plannerStop = false;
    let autoRefreshOn = false;
    let autoRefTimer: ReturnType<typeof setInterval> | null = null;

    const scheduledIds = new Set<string>();
    const prefetchCache = new Map<string, PrefetchEntry>();
    const prefetchInFlight = new Set<string>();
    const burstGroups = new Map<number, PlannerRow[]>();
    const pendingBursts = new Set<number>();

    let lastParsedRows: PlannerRow[] = [];
    let lastParsedTime = 0;

    function getCachedPlannerRows(): PlannerRow[] {
        if (Date.now() - lastParsedTime > 100) {
            lastParsedRows = adapter.parsePlannerRows(serverNow, lookupSendMode);
            lastParsedTime = Date.now();
        }
        return lastParsedRows;
    }

    // ── Panel state ────────────────────────────────────────────
    let panelHandles: PanelStatusHandles | null = null;

    function loadSavedState(): SavedPanelState {
        return {
            panelPos: storageGet<SavedPanelState["panelPos"]>("panelPos", {}),
            fontSize: storageGet<number>("fontSize", 12),
            activeTab: storageGet<string>("activeTab", "planner"),
            targets: storageGet<string>("targets", ""),
            delay: storageGet<number>("delay", 80),
            sendMode: storageGet<SendMode>("sendMode", "attack"),
            kataTarget: storageGet<KataTarget>("kataTarget", "main"),
            useKata: storageGet<boolean>("useKata", false),
            startMode: storageGet<"dropdown" | "coords">("startMode", "dropdown"),
            multi: storageGet<boolean>("multi", false),
            multiSel: storageGet<string>("multiSel", ""),
            autoref: storageGet<boolean>("autoref", false),
            earlyMs: storageGet<number>("earlyMs", 300),
            prefetchMs: storageGet<number>("prefetchMs", 3000),
            staggerMs: storageGet<number>("staggerMs", 30),
            arThresh: storageGet<number>("arThresh", 20000),
            hlMode: storageGet<HighlightMode>("hlMode", "target"),
            hlRules: storageGet<HlRule[]>("hlRules", []),
        };
    }

    function ensurePanel(): void {
        if (panelHandles) return;
        const defaults = adapter.readFormDefaults();
        if (!defaults) return;

        const savedState = loadSavedState();

        panelHandles = adapter.mountPanel({
            defaults,
            savedState,

            onClose: () => { },
            onSavePanelPos: (left, top, w, h) => {
                storageSet("panelPos", { left, top, w, h });
            },
            onSaveSetting: (k, v) => debouncedStorageSet(k, v),
            onSaveHlRules: (rules) => storageSet("hlRules", rules),

            onPlan1: () => { void runPlan(true); },
            onPlanAll: () => { void runPlan(false); },
            onStop: () => { plannerStop = true; },
            onCopyPage: () => copyPageToPanel(),

            onStartSelChanged: (x, y) => {
                adapter.form.setStart(x, y);
            },

            onAutoRefToggle: () => setAutoRefresh(!autoRefreshOn),
            onCleanerStart: () => { void startCleaner(); },

            onAddHlRule: () => addHlRule(),
            onClearHlRules: () => {
                storageSet("hlRules", []);
                adapter.renderHlRows([]);
                adapter.clearHighlights();
            },
            onHighlightChanged: () => scheduleHighlight(),

            getAlias: (coordStr) => {
                const api = window.__SEED_LocalAliases;
                return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
            },

            getOwnlistOptions: () => {
                if (!defaults.ownlist) return [];
                const opts = [...defaults.ownlist.querySelectorAll<HTMLOptionElement>("option")];
                const api = window.__SEED_LocalAliases;
                return opts.map((o) => {
                    const coordMatch = (o.value || "").match(/^(\d+)\|(\d+)$/);
                    let label = o.textContent ?? "";
                    if (coordMatch) {
                        const [, cx = "", cy = ""] = coordMatch;
                        const coordKey = `${cx}|${cy}`;
                        if (api?.resolveByCoords) {
                            const alias = api.resolveByCoords(coordKey);
                            if (alias) label = alias + " (" + coordKey + ")";
                        }
                    }
                    return { value: o.value, label };
                });
            },
        });

        const restoredLogs = storageGet<Array<{ msg: string; isErr: boolean; ts: number }>>("logLines", []);
        if (restoredLogs.length) {
            adapter.appendLog(restoredLogs.map((l) => ({
                msg: l.msg,
                isErr: l.isErr,
                ts: new Date(l.ts),
            })));
        }

        if (savedState.autoref) setAutoRefresh(true);
    }

    function togglePanel(): void {
        if (!panelHandles) {
            ensurePanel();
            return;
        }
        panelHandles.toggleVisibility();
    }

    // ── Copy page → panel ──────────────────────────────────────
    function copyPageToPanel(): void {
        const f = adapter.getPlannerForm();
        if (!f) return;

        const g = (n: string): string =>
            f.querySelector<HTMLInputElement>(`input[name="${n}"]`)?.value ?? "";

        const sx = Number(g("start_x"));
        const sy = Number(g("start_y"));
        if (Number.isFinite(sx) && Number.isFinite(sy)) {
            adapter.form.setStart(sx, sy);
        }

        const arrivalPairs: Array<[string, string]> = [
            ["ap2_day", "day"], ["ap2_month", "month"], ["ap2_year", "year"],
            ["ap2_hour", "hour"], ["ap2_min", "minute"], ["ap2_sec", "second"],
        ];
        for (const [panelId, name] of arrivalPairs) {
            const e = adapter.el(panelId) as HTMLInputElement | null;
            if (e) e.value = g(name);
        }

        for (const k of adapter.TROOP_KEYS) {
            const e = adapter.el("ap2_t_" + k) as HTMLInputElement | null;
            if (e) e.value = g(k) || "0";
        }
    }

    // ── Planner run loop ───────────────────────────────────────
    async function runPlan(onlyOne: boolean): Promise<void> {
        if (plannerRunning) return;

        const defaults = adapter.readFormDefaults();
        if (!defaults?.action) {
            adapter.form.setPlannerStatus("Form not found.", true);
            return;
        }

        const arrival = adapter.form.getArrivalFields();
        if (!arrival.day || !arrival.month || !arrival.year ||
            !arrival.hour || !arrival.minute || !arrival.second) {
            adapter.form.setPlannerStatus("Arrival incomplete.", true);
            return;
        }

        const troops = adapter.form.getTroops();

        const { targets } = parseTargets(adapter.form.getTargetsRaw());
        if (!targets.length) {
            adapter.form.setPlannerStatus("No targets.", true);
            return;
        }

        const starts = getStarts();
        if (!starts.length) {
            adapter.form.setPlannerStatus("No start.", true);
            return;
        }

        const sendMode = adapter.form.getSendMode();
        const kataTarget: KataTarget = adapter.form.getKataEnabled()
            ? adapter.form.getKataTarget()
            : "main";

        const tgts = onlyOne ? targets.slice(0, 1) : targets;
        const delayMs = Math.max(MIN_ATTACK_DELAY_MS, adapter.form.getDelay());
        const total = starts.length * tgts.length;

        plannerRunning = true;
        plannerStop = false;
        adapter.form.setPlannerButtons({
            planAllDisabled: true,
            test1Disabled: true,
            stopDisabled: false,
        });
        adapter.form.setPlannerProgress(0, total);
        adapter.form.setPlannerStatus(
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
                        const mapTroops = sendMode === "silentspy"
                            ? { ...troops, ram: 1 }
                            : troops;
                        addToSendModeMap(
                            s.x, s.y, t.x, t.y,
                            arrival.hour, arrival.minute, arrival.second,
                            sendMode, kataTarget, mapTroops,
                        );
                    }
                    adapter.form.setPlannerProgress(done, total);
                    adapter.form.setPlannerStatus(
                        `${done}/${total} ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`,
                    );
                    if (delayMs && done < total) {
                        await new Promise<void>((res) => setTimeout(res, delayMs));
                    }
                }
            }
            saveSendModeMap(loadSendModeMap());
            adapter.form.setPlannerStatus(
                `Done: ${ok}/${total} as ${sendMode === "silentspy" ? "👁 Silent Spy" : sendMode === "support" ? "🛡 Support" : "⚔ Attack"}`,
            );
            if (!onlyOne) setTimeout(() => location.reload(), 600);
        } catch (e) {
            const msg = (e as Error).message;
            adapter.form.setPlannerStatus(
                msg === "Stopped" ? "Stopped." : `Error: ${msg}`,
                msg !== "Stopped",
            );
        } finally {
            plannerRunning = false;
            plannerStop = false;
            adapter.form.setPlannerButtons({
                planAllDisabled: false,
                test1Disabled: false,
                stopDisabled: true,
            });
        }
    }

    function getStarts(): Array<{ x: number; y: number }> {
        if (adapter.form.getMultiChecked()) {
            return adapter.form.getMultiSelection();
        }
        const x = adapter.form.getStartX();
        const y = adapter.form.getStartY();
        return x !== null && y !== null ? [{ x, y }] : [];
    }

    function parseTargets(raw: string): { targets: Array<{ x: number; y: number }>; bad: string[] } {
        const out: Array<{ x: number; y: number }> = [];
        const bad: string[] = [];
        for (const line of String(raw || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean)) {
            const m = line.match(/^(\d+)\s*[|,\s]\s*(\d+)$/);
            if (m) {
                const [, xs = "0", ys = "0"] = m;
                out.push({ x: Number(xs), y: Number(ys) });
            } else {
                bad.push(line);
            }
        }
        return { targets: out, bad };
    }

    // ── Auto-refresh ───────────────────────────────────────────
    function setAutoRefresh(on: boolean): void {
        autoRefreshOn = on;
        debouncedStorageSet("autoref", on);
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

    function getNextAttackMs(): number {
        let soonest = Infinity;
        for (const tr of Array.from(document.querySelectorAll<HTMLTableRowElement>("table.borderlist tr"))) {
            const cells = tr.querySelectorAll<HTMLTableCellElement>("td");
            if (cells.length < 6) continue;
            if (!tr.querySelector('a[href*="build_barracks"][href*="send_x"]')) continue;
            if ((cells[5]?.textContent ?? "").toLowerCase().includes("overdue")) continue;
            const m = (cells[3]?.textContent ?? "").match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!m) continue;
            const [, hs = "0", ms = "0", ss = "0"] = m;
            const now = serverNow();
            const t = new Date(now);
            t.setHours(Number(hs), Number(ms), Number(ss), 0);
            const d = t.getTime() - now;
            if (d < -5000) continue;
            if (d < soonest) soonest = d;
        }
        return Math.max(0, soonest);
    }

    // ── Log ────────────────────────────────────────────────────
    const logBuffer: Array<{ msg: string; isErr: boolean; ts: Date }> = [];
    let logFlushScheduled = false;

    function addLog(msg: string, isErr = false, extra: unknown = null): void {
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

    function flushLog(): void {
        if (panelHandles) adapter.appendLog(logBuffer.slice());
        try {
            const existing = storageGet<Array<{ msg: string; isErr: boolean; ts: number }>>("logLines", []);
            const merged = [
                ...logBuffer.map((l) => ({ msg: l.msg, isErr: l.isErr, ts: l.ts.getTime() })),
                ...existing,
            ].slice(0, 40);
            Storage.set(STORAGE_PREFIX + "logLines", merged);
        } catch { /* ignore */ }
        logBuffer.length = 0;
        logFlushScheduled = false;
    }

    function debugLog(tag: string, msg: string, data: unknown = null): void {
        if (!isDebug()) return;
        addLog(`[DEBUG-${tag}] ${msg}`, false, data);
    }

    // ── Prefetch ───────────────────────────────────────────────
    function buildSubSendUrl(hrefUrl: URL): string {
        const v = hrefUrl.searchParams.get("village") ?? "";
        const av = hrefUrl.searchParams.get("av") ?? "";
        return (
            `${location.origin}/?village=${v}&s=build_barracks&m=command&sub=send` +
            (av ? `&av=${av}` : "")
        );
    }

    async function prefetchToken(row: PlannerRow): Promise<void> {
        if (prefetchCache.has(row.uid) || prefetchInFlight.has(row.uid)) {
            debugLog("PREFETCH", `Skip uid=${row.uid} (already cached/in flight)`);
            return;
        }
        prefetchInFlight.add(row.uid);

        const u = new URL(row.href.startsWith("http") ? row.href : location.origin + row.href);
        const sx = u.searchParams.get("send_x") ?? "0";
        const sy = u.searchParams.get("send_y") ?? "0";

        const fd1 = new URLSearchParams();
        for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) ?? "0");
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
            const rttMs = Math.round(pEnd - pStart);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);

            const html = await r.text();
            const am = html.match(/action="([^"]*a=sendTroop[^"]*)"/);
            if (!am) {
                addLog(`❌ No sendTroop uid=${row.uid}`, true);
                prefetchInFlight.delete(row.uid);
                debugLog("PREFETCH", `Fail – no form action`, { htmlSnippet: html.substring(0, 200) });
                return;
            }

            const [, actionRaw = ""] = am;
            if (!actionRaw) {
                prefetchInFlight.delete(row.uid);
                debugLog("PREFETCH", `Fail – empty form action`, { htmlSnippet: html.substring(0, 200) });
                return;
            }

            const fullUrl = ((x: string) => (x.startsWith("http") ? x : location.origin + x))(
                actionRaw.replace(/&amp;/g, "&"),
            );
            const doc = new DOMParser().parseFromString(html, "text/html");
            const cf = doc.querySelector<HTMLFormElement>('form[action*="a=sendTroop"]');
            const fd2 = new URLSearchParams();

            if (cf) {
                for (const i of Array.from(cf.querySelectorAll<HTMLInputElement>("input"))) {
                    const n = i.getAttribute("name");
                    const vl = i.getAttribute("value") ?? "";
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
                for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) ?? "0");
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

            if (prefetchCache.size >= CACHE_MAX) {
                const first = prefetchCache.keys().next().value;
                if (first !== undefined) prefetchCache.delete(first);
            }
            prefetchCache.set(row.uid, {
                fullUrl,
                formData: fd2,
                uid: row.uid,
                sendMode: row.sendMode,
                coords: `(${sx}|${sy})`,
                rttMs,
            });
            addLog(`✅ Cached uid=${row.uid} [${row.sendMode} | 🎯 ${adapter.KATA_TARGETS[row.kataTarget] ?? row.kataTarget}] (RTT: ${rttMs}ms)`);
            debugLog("PREFETCH", `Success uid=${row.uid}`, { rttMs, coords: `(${sx}|${sy})` });
        } catch (e) {
            addLog(`❌ Pre-fetch fail uid=${row.uid}: ${(e as Error).message}`, true);
            debugLog("PREFETCH", `Error uid=${row.uid}`, e);
        }
        prefetchInFlight.delete(row.uid);
    }

    // ── Fire from cache ────────────────────────────────────────
    async function fireFromCache(uid: string): Promise<boolean> {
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
            addLog(`❌ Fire cache fail uid=${uid}: ${(e as Error).message}`, true);
            debugLog("FIRE-CACHE", `Exception uid=${uid}`, e);
            prefetchCache.delete(uid);
            scheduledIds.delete(uid);
            return false;
        }
    }

    // ── Fallback fire ──────────────────────────────────────────
    async function fallbackFire(href: string, uid: string, mode: SendMode, kataTarget: KataTarget): Promise<void> {
        const u = new URL(href.startsWith("http") ? href : location.origin + href);
        const sx = u.searchParams.get("send_x") ?? "0";
        const sy = u.searchParams.get("send_y") ?? "0";
        const modeIcon = mode === "silentspy" ? "👁" : mode === "support" ? "🛡" : "⚔";
        addLog(`⏳ Fallback uid=${uid} [${modeIcon} ${mode}${mode !== "silentspy" ? " | 🎯 " + (adapter.KATA_TARGETS[kataTarget] ?? kataTarget) : ""}]`);
        debugLog("FALLBACK", `Start uid=${uid}`, { coords: `(${sx}|${sy})`, mode, kataTarget });

        const fd1 = new URLSearchParams();
        for (const k of adapter.TROOP_KEYS) fd1.set(k, u.searchParams.get(k) ?? "0");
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

            const [, actionRaw = ""] = am;
            if (!actionRaw) {
                debugLog("FALLBACK", `Empty form action`, { htmlSnippet: html.substring(0, 200) });
                return;
            }

            const fullUrl = ((x: string) => (x.startsWith("http") ? x : location.origin + x))(
                actionRaw.replace(/&amp;/g, "&"),
            );
            const doc = new DOMParser().parseFromString(html, "text/html");
            const cf = doc.querySelector<HTMLFormElement>('form[action*="a=sendTroop"]');
            const fd2 = new URLSearchParams();

            if (cf) {
                for (const i of Array.from(cf.querySelectorAll<HTMLInputElement>("input"))) {
                    const n = i.getAttribute("name");
                    const vl = i.getAttribute("value") ?? "";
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
                for (const k of adapter.TROOP_KEYS) fd2.set(k, u.searchParams.get(k) ?? "0");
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
            addLog(`❌ Fallback exception uid=${uid}: ${(e as Error).message}`, true);
            debugLog("FALLBACK", `Exception uid=${uid}`, e);
        }
        scheduledIds.delete(uid);
        prefetchCache.delete(uid);
    }

    // ── Schedule an attack ─────────────────────────────────────
    function scheduleAttack(row: PlannerRow): void {
        if (scheduledIds.has(row.uid) || hasFired(row.uid)) return;
        scheduledIds.add(row.uid);

        const msUntilTarget = row.targetDate.getTime() - serverNow();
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
            preciseTimeout(() => {
                if (hasFired(row.uid)) return;
                markFired(row.uid);
                void fallbackFire(row.href, row.uid, row.sendMode, row.kataTarget);
            }, msUntilFire);
            return;
        }

        preciseTimeout(() => {
            if (hasFired(row.uid)) {
                debugLog("SCHED", `Prefetch timeout but already fired uid=${row.uid}`);
                return;
            }
            void (async () => {
                await prefetchToken(row);
                const bucket = row.targetDate.getTime();
                const group = burstGroups.get(bucket) ?? [];
                group.push(row);
                burstGroups.set(bucket, group);
                pendingBursts.add(bucket);
                debugLog("BURST", `Added uid=${row.uid} to bucket ${new Date(bucket).toLocaleTimeString()} (size=${group.length})`);
            })();
        }, Math.max(0, msUntilTarget - PF));
    }

    // ── Burst arm ──────────────────────────────────────────────
    function armBurstTimers(): void {
        if (destroyed) return;
        for (const bucket of pendingBursts) {
            pendingBursts.delete(bucket);
            const attacks = burstGroups.get(bucket);
            if (!attacks || attacks.length === 0) continue;
            const first = attacks[0];
            if (!first) continue;

            const ST = Math.max(getStaggerMs(), MIN_ATTACK_DELAY_MS);
            const firstCache = prefetchCache.get(first.uid);

            // One-way latency estimate. RTT/2 is the closest thing we have without
            // an NTP sync; errs late rather than early when the server is slow.
            const oneWayLead = firstCache ? Math.round(firstCache.rttMs / 2) : getEarlyMs();

            const totalStagger = (attacks.length - 1) * ST;
            const safetyBuffer = 200;
            const totalLead = oneWayLead + totalStagger + safetyBuffer;
            const msUntilFirstTarget = first.targetDate.getTime() - serverNow();
            const msUntilBurstArm = Math.max(0, msUntilFirstTarget - totalLead);

            debugLog("BURST", `Arming ${attacks.length} attacks for ${new Date(bucket).toLocaleTimeString()} (lead=${totalLead}ms, arm in ${msUntilBurstArm}ms)`);

            preciseTimeout(() => {
                if (destroyed) return;
                const currentAttacks = burstGroups.get(bucket) ?? [];
                burstGroups.delete(bucket);
                if (currentAttacks.length === 0) return;

                if (currentAttacks.length > 1) {
                    addLog(`💥 BURST: ${currentAttacks.length} attacks queued for ${new Date(bucket).toLocaleTimeString()}`);
                }

                currentAttacks.forEach((atk, index) => {
                    const cache = prefetchCache.get(atk.uid);
                    const indOneWay = cache ? Math.round(cache.rttMs / 2) : getEarlyMs();
                    const msUntilFire = atk.targetDate.getTime() - serverNow() - (indOneWay + ST * index);
                    debugLog("BURST-FIRE", `Scheduling uid=${atk.uid} in ${Math.max(0, msUntilFire)}ms (index ${index})`);
                    preciseTimeout(() => {
                        if (hasFired(atk.uid)) return;
                        markFired(atk.uid);
                        void (async () => {
                            if (prefetchCache.has(atk.uid)) await fireFromCache(atk.uid);
                            else await fallbackFire(atk.href, atk.uid, atk.sendMode, atk.kataTarget);
                        })();
                    }, Math.max(0, msUntilFire));
                });
            }, msUntilBurstArm);
        }
    }

    // ── Highlighter ────────────────────────────────────────────
    function loadHlRules(): HlRule[] {
        const v = storageGet<HlRule[]>("hlRules", []);
        return Array.isArray(v) ? v : [];
    }
    function saveHlRules(r: HlRule[]): void {
        storageSet("hlRules", r);
    }

    function addHlRule(): void {
        const inp = adapter.form.getNewHlInput();
        if (!inp) return;
        const m = (inp.value || "").trim().match(/(\d{2,3})\s*[|]\s*(\d{2,3})/);
        if (!m) {
            inp.style.borderColor = "#c04040";
            return;
        }
        inp.style.borderColor = "#3a2a15";
        const [, cx = "", cy = ""] = m;
        const coord = cx + "|" + cy;
        const colour = adapter.form.getHlPaletteColour();
        const rules = loadHlRules();
        const existing = rules.find((r) => r.coord === coord);
        if (existing) {
            existing.colour = colour;
        } else {
            rules.push({ coord, colour });
        }
        saveHlRules(rules);
        inp.value = "";
        adapter.renderHlRows(rules);
        scheduleHighlight();
    }

    let highlightPending = false;
    function scheduleHighlight(): void {
        if (highlightPending) return;
        highlightPending = true;
        requestAnimationFrame(() => {
            applyHighlights();
            highlightPending = false;
        });
    }

    function applyHighlights(): void {
        const rules = loadHlRules();
        const mode = storageGet<HighlightMode>("hlMode", "target");
        adapter.applyHighlights(rules, mode);
    }

    // ── Cleaner ────────────────────────────────────────────────
    let cleanerRunning = false;

    function updateCleanerCount(): void {
        const links = adapter.collectDeleteLinks();
        const c = links.length;
        panelHandles?.setCleanerCount(
            c > 0
                ? `${c} planned attack${c !== 1 ? "s" : ""}`
                : "No attacks in planner",
        );
    }

    async function startCleaner(): Promise<void> {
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
                let deleteLinks: string[];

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
                        Core.SEED?.warn("[AP] Delete failed:", e);
                    }
                    await new Promise<void>((r) => setTimeout(r, 100));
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
            panelHandles?.setCleanerStatus(`❌ Error: ${(e as Error).message}`, true);
            panelHandles?.setCleanerButton("🗑 Clear All Attacks", false);
            cleanerRunning = false;
        }
    }

    // ── Destroy ────────────────────────────────────────────────
    let destroyed = false;

    function destroy(): void {
        destroyed = true;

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

        for (const t of storageSetTimers.values()) clearTimeout(t);
        storageSetTimers.clear();

        if (panelHandles) {
            try { panelHandles.detach(); } catch { /* ignore */ }
        }

        adapter.cleanup();

        panelHandles = null;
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
    function tick(): void {
        if (destroyed) return;

        recalcServerOffsetIfNeeded();

        if (!started) {
            started = true;
            ensurePanel();
            addLog("🚀 Attack Planner started");
            debugLog("INIT", "Module started");
        }

        adapter.refreshDropdowns(
            (coordStr) => {
                const api = window.__SEED_LocalAliases;
                return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null;
            },
            () => {
                const order = Storage.get<unknown>("settlementOrder", []);
                if (Array.isArray(order)) return order.map(String);
                return [];
            },
            () => Storage.get<Record<string, string>>("coordToVid", {}) ?? {},
        );

        const rows = getCachedPlannerRows().sort((a, b) => a.targetDate.getTime() - b.targetDate.getTime());

        const pending = rows.filter((r) => !scheduledIds.has(r.uid) && !hasFired(r.uid)).length;
        const atk = rows.filter((r) => r.sendMode === "attack").length;
        const sup = rows.filter((r) => r.sendMode === "support").length;
        const spy = rows.filter((r) => r.sendMode === "silentspy").length;
        panelHandles?.setCount(
            `${rows.length} total · ⚔${atk} 🛡${sup} 👁${spy} · ${pending} queued`,
        );

        const active = rows.filter((r) => scheduledIds.has(r.uid) && !hasFired(r.uid)).length;
        const slots = Math.max(0, SCHED_WINDOW - active);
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

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createAttackPlannerFeature = createAttackPlannerFeature;