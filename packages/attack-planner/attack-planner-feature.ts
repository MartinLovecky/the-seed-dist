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
    TroopPreset
} from "./attack-planner-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> = (window.__SEED_CORE__ ??= {});

export interface Semaphore { acquire(): Promise<void>; release(): void; }
export interface FeatureDeps { adapter: AttackPlannerAdapter; semaphoreCls: new (max: number) => Semaphore; }
export interface AttackPlannerFeature { tick(ctx?: unknown): void; destroy(): void; togglePanel(): void; }

const STORAGE_PREFIX = "attackPlanner.";
const MIN_ATTACK_DELAY_MS = 700;
const SCHED_WINDOW = 10;
const CACHE_MAX = 50;
const AUTOREF_CHECK_INTERVAL_MS = 30_000;
const EXEC_LEAD_MS = 1500;

// ── Shared presets (matches Command Center's key) ─────────────────
const SHARED_PRESET_KEY = "troopPresets";

function getSharedPresets(): TroopPreset[] {
    try {
        const raw = Core.Storage?.get<any>(SHARED_PRESET_KEY, []);
        let parsed: unknown = raw;
        if (typeof raw === "string") {
            try { parsed = JSON.parse(raw); } catch { parsed = []; }
        }
        return Array.isArray(parsed) ? parsed as TroopPreset[] : [];
    } catch {
        return [];
    }
}

function saveSharedPresets(presets: TroopPreset[]): void {
    try {
        Core.Storage?.set(SHARED_PRESET_KEY, presets);
    } catch (e) {
        console.warn("[AP] Failed to save presets:", e);
    }
}

interface PrefetchEntry { fullUrl: string; formData: URLSearchParams; uid: string; sendMode: SendMode; coords: string; rttMs: number; }
interface PersistedSchedule { uid: string; fireAt: number; }

export function createAttackPlannerFeature({ adapter }: FeatureDeps): AttackPlannerFeature {
    const Storage = Core.Storage!;
    for (const k of ["logLines", "hlRules", "fired", "pendingSchedule", "presets"]) {
        const v = Storage.get<unknown>(STORAGE_PREFIX + k, null);
        if (v !== null && !Array.isArray(v)) Storage.set(STORAGE_PREFIX + k, []);
    }

    const storageSetTimers = new Map<string, ReturnType<typeof setTimeout>>();
    function debouncedStorageSet(key: string, value: unknown, delay = 200): void {
        const t = storageSetTimers.get(key);
        if (t) clearTimeout(t);
        storageSetTimers.set(key, setTimeout(() => { storageSetTimers.delete(key); Storage.set(STORAGE_PREFIX + key, value); }, delay));
    }
    function storageGet<T>(key: string, fallback: T): T { return Storage.get<T>(STORAGE_PREFIX + key, fallback); }
    function storageSet(key: string, value: unknown): void { Storage.set(STORAGE_PREFIX + key, value); }
    function isDebug(): boolean { return storageGet<boolean>("debug", false); }

    let _serverOff = 0;
    let lastOffsetCheck = 0;
    function recalcServerOffset(): boolean {
        try {
            const t = document.getElementById("servertime")?.textContent?.trim();
            const m = t?.match(/(\d{1,2}):(\d{2}):(\d{2})/); if (!m) return false;
            const [, hs = "0", ms = "0", ss = "0"] = m;
            const now = Date.now(); const sv = new Date(now);
            sv.setHours(Number(hs), Number(ms), Number(ss), 0);
            let d = sv.getTime() - now;
            if (d > 43200000) d -= 86400000;
            if (d < -43200000) d += 86400000;
            _serverOff = d;
            return true;
        } catch (e) { addLog("Server time parse error", true, e); return false; }
    }
    function recalcServerOffsetIfNeeded(): void {
        if (Date.now() - lastOffsetCheck > 1000) { recalcServerOffset(); lastOffsetCheck = Date.now(); }
    }
    function serverNow(): number { return Date.now() + _serverOff; }

    let nextSendSlot = 0;
    async function enforceFinalSendDelay(): Promise<void> {
        const now = Date.now();
        const slot = Math.max(now, nextSendSlot);
        nextSendSlot = slot + MIN_ATTACK_DELAY_MS;   // reserved immediately, so callers queue up
        const wait = slot - now;
        if (wait > 0) await new Promise<void>((resolve) => preciseTimeout(resolve, wait));
    }

    let firedSetCache: Set<string> | null = null;
    function getFiredIds(): Set<string> {
        if (!firedSetCache) {
            const raw = Storage.get<string[]>(STORAGE_PREFIX + "fired", []);
            firedSetCache = new Set(Array.isArray(raw) ? raw : []);
        }
        return firedSetCache;
    }
    let unloading = false;
    window.addEventListener("beforeunload", () => { unloading = true; });

    function markFired(uid: string): void {
        const set = getFiredIds(); set.add(String(uid));
        const arr = [...set].slice(-100);
        Storage.set(STORAGE_PREFIX + "fired", arr);
    }
    function hasFired(uid: string): boolean { return getFiredIds().has(String(uid)); }
    function unmarkFired(uid: string): void {
        const set = getFiredIds();
        if (set.delete(String(uid))) Storage.set(STORAGE_PREFIX + "fired", [...set].slice(-100));
    }

    // ── Persisted schedule ────────────────────────────────────────
    function loadPersistedSchedule(): PersistedSchedule[] {
        const raw = storageGet<unknown>("pendingSchedule", []);
        return Array.isArray(raw) ? raw as PersistedSchedule[] : [];
    }
    function savePersistedSchedule(items: PersistedSchedule[]): void {
        storageSet("pendingSchedule", items.filter((i) => i.fireAt > Date.now() - 60000));
    }
    function persistScheduleEntry(uid: string, fireAt: number): void {
        const cur = loadPersistedSchedule().filter((i) => i.uid !== uid);
        cur.push({ uid, fireAt }); savePersistedSchedule(cur);
    }
    function removePersistedScheduleEntry(uid: string): void {
        savePersistedSchedule(loadPersistedSchedule().filter((i) => i.uid !== uid));
    }
    function hasImminentPersisted(): boolean {
        const now = Date.now();
        return loadPersistedSchedule().some((p) => p.fireAt > now + 5000);
    }

    // ── Worker ────────────────────────────────────────────────────
    let timerWorker: Worker | null = null;
    const workerCallbacks = new Map<number, () => void>();
    const workerClearFns = new Map<number, () => void>();
    let workerIdCounter = 0;
    const activeTimers = new Set<number>();

    function initWorker(): void {
        if (timerWorker) return;
        try {
            const blob = new Blob([`const timers={}; self.onmessage=function(e){ if(e.data.cmd==='start'){ timers[e.data.id]=setTimeout(()=>{self.postMessage(e.data.id);delete timers[e.data.id];},e.data.ms); }else if(e.data.cmd==='clear'){ clearTimeout(timers[e.data.id]);delete timers[e.data.id]; } };`], { type: "application/javascript" });
            timerWorker = new Worker(URL.createObjectURL(blob));
            timerWorker.onmessage = (e: MessageEvent<number>) => {
                const id = e.data;
                const cb = workerCallbacks.get(id);
                if (cb) { workerCallbacks.delete(id); workerClearFns.delete(id); activeTimers.delete(id); cb(); }
            };
        } catch (e) { console.warn("[AP] Worker init failed, using setTimeout.", e); timerWorker = null; }
    }

    function preciseTimeout(cb: () => void, ms: number): number {
        if (destroyed) return 0;
        initWorker();
        const id = ++workerIdCounter;
        activeTimers.add(id);
        if (!timerWorker) {
            let timeoutId: ReturnType<typeof setTimeout> | null = null;
            const wrapper = (): void => {
                if (destroyed) return;
                activeTimers.delete(id); workerCallbacks.delete(id); workerClearFns.delete(id); cb();
            };
            timeoutId = setTimeout(wrapper, ms);
            workerCallbacks.set(id, cb);
            workerClearFns.set(id, () => { if (timeoutId !== null) clearTimeout(timeoutId); });
            return id;
        }
        workerCallbacks.set(id, cb);
        workerClearFns.set(id, () => { timerWorker?.postMessage({ cmd: "clear", id }); });
        timerWorker.postMessage({ cmd: "start", id, ms });
        return id;
    }
    function clearPreciseTimeout(id: number): void {
        const clearFn = workerClearFns.get(id);
        if (clearFn) clearFn();
        workerCallbacks.delete(id); workerClearFns.delete(id); activeTimers.delete(id);
    }

    // ── Send Mode map ─────────────────────────────────────────────
    type SendModeMap = Record<string, string>;
    function loadSendModeMap(): SendModeMap {
        const map = Storage.get<SendModeMap>(STORAGE_PREFIX + "sendModeMap", {});
        return map && typeof map === "object" && !Array.isArray(map) ? map : {};
    }
    function saveSendModeMap(map: SendModeMap): void {
        const keys = Object.keys(map);
        if (keys.length > 500) for (const k of keys.slice(0, keys.length - 500)) delete map[k];
        Storage.set(STORAGE_PREFIX + "sendModeMap", map);
    }
    function serializeTroops(troopsObj: Record<string, string | number>): string {
        return adapter.TROOP_KEYS.filter((k) => troopsObj[k] && String(troopsObj[k]) !== "0").map((k) => k + "=" + troopsObj[k]).join("&");
    }
    function serializeTroopsFromUrl(urlParams: URLSearchParams): string {
        return adapter.TROOP_KEYS.filter((k) => urlParams.get(k) && urlParams.get(k) !== "0").map((k) => k + "=" + urlParams.get(k)).join("&");
    }
    function addToSendModeMap(sx: number, sy: number, tx: number, ty: number, h: string, m: string, s: string, mode: SendMode, kata: KataTarget, troopsObj: Record<string, string | number>): void {
        const ts = serializeTroops(troopsObj);
        const key = `${sx}|${sy}|${tx}|${ty}|${h.padStart(2, "0")}:${m.padStart(2, "0")}:${s.padStart(2, "0")}|${ts}`;
        const map = loadSendModeMap();
        map[key] = mode + "|" + (kata || "main");
        saveSendModeMap(map);
    }
    function lookupSendMode(sx: string, sy: string, tx: string, ty: string, arrivalText: string, urlParams: URLSearchParams): { mode: SendMode; kata: KataTarget } {
        const map = loadSendModeMap();
        const am = arrivalText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
        if (am) {
            const [, ah = "0", amnt = "00", asec = "00"] = am;
            const ts = serializeTroopsFromUrl(urlParams);
            const k = `${sx}|${sy}|${tx}|${ty}|${ah.padStart(2, "0")}:${amnt}:${asec}|${ts}`;
            const hit = map[k];
            if (hit) { const [modePart, kataPart] = hit.split("|"); return { mode: (modePart as SendMode) || "attack", kata: (kataPart as KataTarget) || "main" }; }
        }
        return { mode: "attack", kata: "main" };
    }

    // ── Sliders ──────────────────────────────────────────────────
    function getEarlyMs(): number { return Math.max(0, Math.min(2000, storageGet<number>("earlyMs", 300))); }
    function getArThreshMs(): number { return Math.max(5000, Math.min(300000, storageGet<number>("arThresh", 20000))); }
    function getPrefetchMs(): number { return Math.max(1000, Math.min(10000, storageGet<number>("prefetchMs", 3000))); }
    function getStaggerMs(): number { return Math.max(0, Math.min(200, storageGet<number>("staggerMs", 30))); }

    let started = false;
    let plannerRunning = false;
    let plannerStop = false;
    let autoRefreshOn = false;
    let autoRefTimer: ReturnType<typeof setInterval> | null = null;

    const scheduledIds = new Set<string>();
    const scheduledFireAt = new Map<string, number>();
    const prefetchCache = new Map<string, PrefetchEntry>();
    const prefetchInFlight = new Set<string>();
    const burstGroups = new Map<number, PlannerRow[]>();

    let lastParsedRows: PlannerRow[] = [];
    let lastParsedTime = 0;
    function getCachedPlannerRows(): PlannerRow[] {
        if (Date.now() - lastParsedTime > 100) { lastParsedRows = adapter.parsePlannerRows(serverNow, lookupSendMode); lastParsedTime = Date.now(); }
        return lastParsedRows;
    }

    let panelHandles: PanelStatusHandles | null = null;

    function loadSavedState(): SavedPanelState {
        return {
            panelPos: storageGet<SavedPanelState["panelPos"]>("panelPos", {}),
            fontSize: storageGet<number>("fontSize", 12),
            activeTab: storageGet<string>("activeTab", "planner"),
            targets: storageGet<string>("targets", ""),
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
            hlRules: (() => { const raw = storageGet<unknown>("hlRules", []); return Array.isArray(raw) ? raw as HlRule[] : []; })(),
            debug: storageGet<boolean>("debug", false),
            presets: getSharedPresets(),
            lastPresetId: storageGet<string>("lastPresetId", "")
        };
    }

    function ensurePanel(): void {
        if (panelHandles) return;
        const defaults = adapter.readFormDefaults(); if (!defaults) return;
        const savedState = loadSavedState();
        panelHandles = adapter.mountPanel({
            defaults, savedState,
            onClose: () => { },
            onSavePanelPos: (left, top, w, h) => storageSet("panelPos", { left, top, w, h }),
            onSaveSetting: (k, v) => { if (k === "debug") storageSet("debug", v); else debouncedStorageSet(k, v); },
            onSaveHlRules: (rules) => storageSet("hlRules", rules),
            onPlan1: () => { void runPlan(true); },
            onPlanAll: () => { void runPlan(false); },
            onStop: () => { plannerStop = true; },
            onCopyPage: () => copyPageToPanel(),
            onStartSelChanged: (x, y) => adapter.form.setStart(x, y),
            onAutoRefToggle: () => setAutoRefresh(!autoRefreshOn),
            onCleanerStart: () => { void startCleaner(); },
            onAddHlRule: () => addHlRule(),
            onClearHlRules: () => { storageSet("hlRules", []); adapter.renderHlRows([]); adapter.clearHighlights(); },
            onHighlightChanged: () => scheduleHighlight(),
            getAlias: (coordStr) => { const api = window.__SEED_LocalAliases; return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null; },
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
                        if (api?.resolveByCoords) { const alias = api.resolveByCoords(coordKey); if (alias) label = alias + " (" + coordKey + ")"; }
                    }
                    return { value: o.value, label };
                });
            },
            onSavePreset: () => {
                const name = adapter.form.getPresetNameInput()?.value.trim();
                if (!name) return;
                const troops = adapter.form.getTroops();
                const newPreset: TroopPreset = { id: Date.now().toString(), name, troops };
                const cur = getSharedPresets();
                cur.push(newPreset);
                saveSharedPresets(cur);
                storageSet("lastPresetId", newPreset.id);
                panelHandles?.updatePresets(cur, newPreset.id);
                adapter.form.setPresetNameInput("");
            },
            onDeletePreset: (id: string) => {
                const cur = getSharedPresets().filter(p => p.id !== id);
                saveSharedPresets(cur);
                storageSet("lastPresetId", "");
                panelHandles?.updatePresets(cur, "");
            },
            onApplyPreset: (id: string) => {
                const cur = getSharedPresets();
                const p = cur.find(x => x.id === id);
                if (p) {
                    adapter.form.setTroops(p.troops);
                    storageSet("lastPresetId", p.id);
                }
            }
        });

        // Hydrate Presets UI
        panelHandles?.updatePresets(savedState.presets, savedState.lastPresetId);

        const restoredRaw = storageGet<unknown>("logLines", []);
        const restoredLogs = Array.isArray(restoredRaw) ? restoredRaw as any[] : [];
        if (restoredLogs.length) adapter.appendLog(restoredLogs.map((l) => ({ msg: String(l?.msg ?? ""), isErr: !!l?.isErr, ts: new Date(Number(l?.ts) || Date.now()) })));
        if (savedState.autoref) setAutoRefresh(true);
    }

    function togglePanel(): void {
        if (!panelHandles) { ensurePanel(); return; }
        panelHandles.toggleVisibility();
    }

    function copyPageToPanel(): void {
        const f = adapter.getPlannerForm(); if (!f) return;
        const g = (n: string): string => f.querySelector<HTMLInputElement>(`input[name="${n}"]`)?.value ?? "";
        const sx = Number(g("start_x")); const sy = Number(g("start_y"));
        if (Number.isFinite(sx) && Number.isFinite(sy)) adapter.form.setStart(sx, sy);
        const arrivalPairs: Array<[string, string]> = [["ap2_day", "day"], ["ap2_month", "month"], ["ap2_year", "year"], ["ap2_hour", "hour"], ["ap2_min", "minute"], ["ap2_sec", "second"]];
        for (const [panelId, name] of arrivalPairs) { const e = adapter.el(panelId) as HTMLInputElement | null; if (e) e.value = g(name); }
        for (const k of adapter.TROOP_KEYS) { const e = adapter.el("ap2_t_" + k) as HTMLInputElement | null; if (e) e.value = g(k) || "0"; }
    }

    function buildCommonFields(fd: URLSearchParams, mode: SendMode, kata: KataTarget): void {
        fd.set("transport", "none");
        fd.set("kata_target", kata || "main");
        if (mode === "silentspy") { fd.set("espy", "Spy"); fd.set("ram", "0"); }
        else if (mode === "support") { fd.set("support", "1"); fd.set("espy", ""); }
        else { fd.set("attack", "1"); fd.set("espy", ""); }
    }

    async function runPlan(onlyOne: boolean): Promise<void> {
        if (plannerRunning) return;
        const defaults = adapter.readFormDefaults();
        if (!defaults?.action) { adapter.form.setPlannerStatus("Form not found.", true); return; }

        const arrival = adapter.form.getArrivalFields();
        if (!arrival.day || !arrival.month || !arrival.year || !arrival.hour || !arrival.minute || !arrival.second) { adapter.form.setPlannerStatus("Arrival incomplete.", true); return; }

        const troops = adapter.form.getTroops();
        const { targets } = parseTargets(adapter.form.getTargetsRaw());
        if (!targets.length) { adapter.form.setPlannerStatus("No targets.", true); return; }

        const starts = getStarts();
        if (!starts.length) { adapter.form.setPlannerStatus("No start.", true); return; }

        const sendMode = adapter.form.getSendMode();
        const kataTarget: KataTarget = adapter.form.getKataEnabled() ? adapter.form.getKataTarget() : "main";
        const tgts = onlyOne ? targets.slice(0, 1) : targets;
        const total = starts.length * tgts.length;

        plannerRunning = true; plannerStop = false;
        adapter.form.setPlannerButtons({ planAllDisabled: true, test1Disabled: true, stopDisabled: false });
        adapter.form.setPlannerProgress(0, total);
        adapter.form.setPlannerStatus(`Working… ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`);

        let done = 0; let ok = 0;
        try {
            for (const s of starts) {
                for (const t of tgts) {
                    if (plannerStop) throw new Error("Stopped");
                    const fd = new FormData();
                    fd.set("start_x", String(s.x)); fd.set("start_y", String(s.y));
                    fd.set("target_x", String(t.x)); fd.set("target_y", String(t.y));
                    fd.set("day", arrival.day); fd.set("month", arrival.month); fd.set("year", arrival.year);
                    fd.set("hour", arrival.hour); fd.set("minute", arrival.minute); fd.set("second", arrival.second);
                    for (const k of adapter.TROOP_KEYS) fd.set(k, String(troops[k] ?? 0));

                    const r = await fetch(defaults.action, { method: "POST", body: fd, credentials: "include" });
                    done++;
                    if (r.ok) {
                        ok++;
                        addToSendModeMap(s.x, s.y, t.x, t.y, arrival.hour, arrival.minute, arrival.second, sendMode, kataTarget, troops);
                    }
                    adapter.form.setPlannerProgress(done, total);
                    adapter.form.setPlannerStatus(`${done}/${total} ${sendMode === "silentspy" ? "👁" : sendMode === "support" ? "🛡" : "⚔"}`);
                    // Removed delay between requests, just blast them
                }
            }
            saveSendModeMap(loadSendModeMap());
            adapter.form.setPlannerStatus(`Done: ${ok}/${total} as ${sendMode === "silentspy" ? "👁 Silent Spy" : sendMode === "support" ? "🛡 Support" : "⚔ Attack"}`);
            if (!onlyOne) setTimeout(() => location.reload(), 600);
        } catch (e) {
            const msg = (e as Error).message;
            adapter.form.setPlannerStatus(msg === "Stopped" ? "Stopped." : `Error: ${msg}`, msg !== "Stopped");
        } finally {
            plannerRunning = false; plannerStop = false;
            adapter.form.setPlannerButtons({ planAllDisabled: false, test1Disabled: false, stopDisabled: true });
        }
    }

    function getStarts(): Array<{ x: number; y: number }> {
        if (adapter.form.getMultiChecked()) return adapter.form.getMultiSelection();
        const x = adapter.form.getStartX(); const y = adapter.form.getStartY();
        return x !== null && y !== null ? [{ x, y }] : [];
    }
    function parseTargets(raw: string): { targets: Array<{ x: number; y: number }>; bad: string[] } {
        const out: Array<{ x: number; y: number }> = []; const bad: string[] = [];
        for (const line of String(raw || "").split("\n").map((s) => s.trim()).filter(Boolean)) {
            const m = line.match(/^(\d+)\s*[|,\s]\s*(\d+)$/);
            if (m) { const [, xs = "0", ys = "0"] = m; out.push({ x: Number(xs), y: Number(ys) }); } else bad.push(line);
        }
        return { targets: out, bad };
    }

    function setAutoRefresh(on: boolean): void {
        autoRefreshOn = on;
        debouncedStorageSet("autoref", on);
        panelHandles?.setAutoRefLabel(on);
        if (on && !autoRefTimer) {
            autoRefTimer = setInterval(() => {
                if (!autoRefreshOn) return;
                if (scheduledIds.size > 0) return;
                if (prefetchInFlight.size > 0) return;
                if (burstGroups.size > 0) return;
                if (hasImminentPersisted()) return;
                const next = getNextAttackMs(); const th = getArThreshMs();
                if (next > th) {
                    addLog(`🔄 Auto-refresh (next in ${Math.round(next / 1000)}s)`);
                    setTimeout(() => location.reload(), 300);
                }
            }, AUTOREF_CHECK_INTERVAL_MS);
        }
        if (!on && autoRefTimer) { clearInterval(autoRefTimer); autoRefTimer = null; }
    }

    function getNextAttackMs(): number {
        let soonest = Infinity;
        for (const tr of Array.from(document.querySelectorAll<HTMLTableRowElement>("table.borderlist tr"))) {
            const cells = tr.querySelectorAll<HTMLTableCellElement>("td"); if (cells.length < 6) continue;
            if (!tr.querySelector('a[href*="build_barracks"][href*="send_x"]')) continue;
            const countdownText = (cells[5]?.textContent ?? "").trim();
            if (countdownText.startsWith("-") || /overdue/i.test(countdownText)) continue;
            const startText = (cells[3]?.textContent ?? "").trim();
            const arrivalText = (cells[4]?.textContent ?? "").trim();
            const m = startText.match(/(\d{1,2}):(\d{2}):(\d{2})/) ?? arrivalText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!m) continue;
            const [, hs = "0", ms = "0", ss = "0"] = m;
            const now = serverNow(); const t = new Date(now);
            t.setHours(Number(hs), Number(ms), Number(ss), 0);
            if (t.getTime() - now < -120000) t.setDate(t.getDate() + 1);
            const d = t.getTime() - now;
            if (d < -5000) continue;
            if (d < soonest) soonest = d;
        }
        return Math.max(0, soonest);
    }

    const logBuffer: Array<{ msg: string; isErr: boolean; ts: Date }> = [];
    let logFlushTimer: ReturnType<typeof setTimeout> | null = null;
    function addLog(msg: string, isErr = false, extra: unknown = null): void {
        logBuffer.push({ msg: String(msg), isErr, ts: new Date() });
        if (!logFlushTimer) logFlushTimer = setTimeout(() => { logFlushTimer = null; flushLog(); }, 0);
        if (isDebug()) {
            const prefix = isErr ? "❌" : "ℹ️";
            try { console.groupCollapsed(`${prefix} ${msg}`); if (extra) console.log("Extra:", extra); if (isErr && extra instanceof Error) console.error(extra); console.groupEnd(); } catch { /* ignore */ }
        }
    }
    function flushLog(): void {
        if (logBuffer.length === 0) return;
        const batch = logBuffer.slice(); logBuffer.length = 0;
        if (panelHandles) { try { adapter.appendLog(batch); } catch { /* ignore */ } }
        try {
            const existingRaw = storageGet<unknown>("logLines", []);
            const existing = Array.isArray(existingRaw) ? existingRaw as any[] : [];
            const merged = [...batch.map((l) => ({ msg: l.msg, isErr: l.isErr, ts: l.ts.getTime() })), ...existing].slice(0, 40);
            Storage.set(STORAGE_PREFIX + "logLines", merged);
        } catch { /* ignore */ }
    }

    function extractGameError(html: string): string {
        try {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const el = doc.querySelector(".error, .errormessage, .warning, #content .red, .message, .info");
            const txt = (el?.textContent ?? "").trim().replace(/\s+/g, " ");
            if (txt) return txt.slice(0, 200);
            // Fallback: show the start of the main content
            const body = (doc.querySelector("#content, #main, body")?.textContent ?? "").trim().replace(/\s+/g, " ");
            return body.slice(0, 200);
        } catch { return "unparseable response"; }
    }

    function extractSendTroopAction(html: string): string | null {
        try {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const form = doc.querySelector<HTMLFormElement>('form[action*="sendTroop"]');
            let action = form?.getAttribute("action") ?? null;
            if (!action) {
                const m = html.match(/action=["']([^"']*a=sendTroop[^"']*)["']/i);
                if (m && m[1]) action = m[1];
            }
            if (!action) return null;
            action = action.replace(/&amp;/g, "&");
            return action.startsWith("http") ? action : location.origin + (action.startsWith("/") ? "" : "/") + action;
        } catch { return null; }
    }
    function extractSendTroopForm(html: string): URLSearchParams | null {
        try {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const cf = doc.querySelector<HTMLFormElement>('form[action*="sendTroop"]');
            if (!cf) return null;
            const fd = new URLSearchParams();
            for (const i of Array.from(cf.querySelectorAll<HTMLInputElement>("input"))) {
                const n = i.getAttribute("name"); const vl = i.getAttribute("value") ?? "";
                if (n) fd.set(n, vl);
            }
            return fd;
        } catch { return null; }
    }

    async function prefetchToken(row: PlannerRow): Promise<void> {
        if (prefetchCache.has(row.uid) || prefetchInFlight.has(row.uid)) return;
        prefetchInFlight.add(row.uid);
        const u = new URL(row.href.startsWith("http") ? row.href : location.origin + row.href);
        const v = u.searchParams.get("village") ?? "";
        const av = u.searchParams.get("av") ?? "";
        const fd1 = new URLSearchParams();
        fd1.set("send_x", String(row.tx)); fd1.set("send_y", String(row.ty));
        for (const k of adapter.TROOP_KEYS) fd1.set(k, String(row.troops[k] ?? 0));
        buildCommonFields(fd1, row.sendMode, row.kataTarget || "main");
        fd1.set("village", v); if (av) fd1.set("av", av);
        const postUrl = `${location.origin}/?village=${v}&s=build_barracks&m=command&sub=send`;
        addLog(`🔍 Prefetching uid=${row.uid} [${row.sendMode}]`);
        try {
            const pStart = performance.now();
            const r = await fetch(postUrl, { method: "POST", credentials: "include", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: fd1.toString() });
            const pEnd = performance.now(); const rttMs = Math.round(pEnd - pStart);
            if (!r.ok) throw new Error(`HTTP ${r.status}`);
            const html = await r.text();
            const fullUrl = extractSendTroopAction(html);
            if (!fullUrl) {
                addLog(`❌ No sendTroop form uid=${row.uid}: ${extractGameError(html)}`, true);
                prefetchInFlight.delete(row.uid);
                return;
            }
            const fd2 = extractSendTroopForm(html);
            if (!fd2) { addLog(`❌ No sendTroop inputs uid=${row.uid}`, true); prefetchInFlight.delete(row.uid); return; }
            fd2.set("kata_target", row.kataTarget || "main");
            for (const k of adapter.TROOP_KEYS) fd2.set(k, String(row.troops[k] ?? 0));
            fd2.set("send_x", String(row.tx)); fd2.set("send_y", String(row.ty));
            if (row.sendMode === "silentspy") { fd2.set("espy", "Spy"); fd2.delete("attack"); fd2.delete("support"); fd2.set("ram", "0"); }
            else if (row.sendMode === "support") { fd2.delete("attack"); fd2.set("support", "1"); fd2.set("espy", ""); }
            else { fd2.delete("support"); fd2.set("attack", "1"); fd2.set("espy", ""); }
            fd2.set("transport", "none");
            if (prefetchCache.size >= CACHE_MAX) { const first = prefetchCache.keys().next().value; if (first !== undefined) prefetchCache.delete(first); }
            prefetchCache.set(row.uid, { fullUrl, formData: fd2, uid: row.uid, sendMode: row.sendMode, coords: `(${row.sx}|${row.sy})`, rttMs });
            addLog(`✅ Cached uid=${row.uid} [${row.sendMode} | 🎯 ${adapter.KATA_TARGETS[row.kataTarget] ?? row.kataTarget}] (RTT: ${rttMs}ms)`);
        } catch (e) {
            addLog(`❌ Pre-fetch fail uid=${row.uid}: ${(e as Error).message}`, true);
        }
        prefetchInFlight.delete(row.uid);
    }

    async function fireFromCache(uid: string): Promise<boolean> {
        const c = prefetchCache.get(uid);
        if (!c) { addLog(`⚠️ fireFromCache: no cache for uid=${uid}`, true); return false; }
        try {
            await enforceFinalSendDelay();
            if (hasFired(uid)) return true;
            markFired(uid);
            const r = await fetch(c.fullUrl, { method: "POST", credentials: "include", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: c.formData.toString() });
            const ok = r.ok || r.redirected;
            const icon = c.sendMode === "silentspy" ? "👁" : c.sendMode === "support" ? "🛡" : "⚔";
            if (ok) { addLog(`✅ Sent! uid=${uid} → ${c.coords} [${icon} ${c.sendMode}]`); removePersistedScheduleEntry(uid); }
            else { addLog(`⚠️ HTTP ${r.status} uid=${uid}`, true); unmarkFired(uid); }
            prefetchCache.delete(uid); scheduledIds.delete(uid); scheduledFireAt.delete(uid);
            return ok;
        } catch (e) {
            addLog(`❌ Fire fail uid=${uid}: ${(e as Error).message}`, true);
            if (!unloading) unmarkFired(uid);
            prefetchCache.delete(uid); scheduledIds.delete(uid); scheduledFireAt.delete(uid); unmarkFired(uid);
            return false;
        }
    }

    async function fallbackFire(row: PlannerRow): Promise<boolean> {
        const u = new URL(row.href.startsWith("http") ? row.href : location.origin + row.href);
        const v = u.searchParams.get("village") ?? ""; const av = u.searchParams.get("av") ?? "";
        const modeIcon = row.sendMode === "silentspy" ? "👁" : row.sendMode === "support" ? "🛡" : "⚔";
        addLog(`⏳ Fallback uid=${row.uid} [${modeIcon} ${row.sendMode}]`);
        const fd1 = new URLSearchParams();
        fd1.set("send_x", String(row.tx)); fd1.set("send_y", String(row.ty));
        for (const k of adapter.TROOP_KEYS) fd1.set(k, String(row.troops[k] ?? 0));
        buildCommonFields(fd1, row.sendMode, row.kataTarget || "main");
        fd1.set("village", v); if (av) fd1.set("av", av);
        const postUrl = `${location.origin}/?village=${v}&s=build_barracks&m=command&sub=send`;
        try {
            const r1 = await fetch(postUrl, { method: "POST", credentials: "include", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: fd1.toString() });
            if (!r1.ok) { addLog(`❌ Fallback step1 HTTP ${r1.status} uid=${row.uid}`, true); return false; }
            const html = await r1.text();
            const fullUrl = extractSendTroopAction(html);
            if (!fullUrl) {
                addLog(`❌ No sendTroop form uid=${row.uid}: ${extractGameError(html)}`, true);
                prefetchInFlight.delete(row.uid);
                return false;
            }
            const fd2 = extractSendTroopForm(html) ?? new URLSearchParams();
            if (!fd2.has("kata_target")) fd2.set("kata_target", row.kataTarget || "main");
            for (const k of adapter.TROOP_KEYS) fd2.set(k, String(row.troops[k] ?? 0));
            fd2.set("send_x", String(row.tx)); fd2.set("send_y", String(row.ty));
            if (row.sendMode === "silentspy") { fd2.set("espy", "Spy"); fd2.delete("attack"); fd2.delete("support"); fd2.set("ram", "0"); }
            else if (row.sendMode === "support") { fd2.delete("attack"); fd2.set("support", "1"); fd2.set("espy", ""); }
            else { fd2.delete("support"); fd2.set("attack", "1"); fd2.set("espy", ""); }
            fd2.set("transport", "none");
            addLog(`🚀 Sending final uid=${row.uid}`);
            await enforceFinalSendDelay();
            if (hasFired(row.uid)) return true;
            markFired(row.uid);
            const r2 = await fetch(fullUrl, { method: "POST", credentials: "include", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: fd2.toString() });
            const success = r2.ok || r2.redirected;
            if (success) { removePersistedScheduleEntry(row.uid); addLog(`✅ Sent! uid=${row.uid} → (${row.tx}|${row.ty})`); }
            else { addLog(`⚠️ HTTP ${r2.status} uid=${row.uid}`, true); unmarkFired(row.uid); }
            scheduledIds.delete(row.uid); scheduledFireAt.delete(row.uid); prefetchCache.delete(row.uid);
            return success;
        } catch (e) {
            addLog(`❌ Fallback exception uid=${row.uid}: ${(e as Error).message}`, true);
            if (!unloading) unmarkFired(row.uid);
            scheduledIds.delete(row.uid); scheduledFireAt.delete(row.uid); prefetchCache.delete(row.uid); unmarkFired(row.uid);
            return false;
        }
    }

    function scheduleAttack(row: PlannerRow): void {
        if (hasFired(row.uid)) return;
        const fireAt = row.targetDate.getTime() - getEarlyMs();
        const already = scheduledFireAt.get(row.uid);
        if (already !== undefined && Math.abs(already - fireAt) < 1000 && scheduledIds.has(row.uid)) return;

        scheduledIds.add(row.uid);
        scheduledFireAt.set(row.uid, fireAt);
        persistScheduleEntry(row.uid, fireAt);

        const msUntilTarget = row.targetDate.getTime() - serverNow();
        if (msUntilTarget < -5000) { addLog(`⏰ uid=${row.uid} expired`, true); return; }
        const icon = row.sendMode === "silentspy" ? "👁" : row.sendMode === "support" ? "🛡" : "⚔";
        addLog(`📅 Queued uid=${row.uid} ${icon} in ${Math.max(0, Math.round(msUntilTarget / 1000))}s`);

        const PF = getPrefetchMs();

        if (msUntilTarget <= PF + 500) {
            const msUntilFire = Math.max(0, msUntilTarget - getEarlyMs());
            preciseTimeout(() => {
                void (async () => {
                    if (hasFired(row.uid)) return;
                    let ok = false;
                    if (prefetchCache.has(row.uid)) ok = await fireFromCache(row.uid);
                    else ok = await fallbackFire(row);
                    if (!ok) setTimeout(() => { scheduledIds.delete(row.uid); scheduledFireAt.delete(row.uid); }, 5000);
                })();
            }, msUntilFire);
            return;
        }

        preciseTimeout(() => {
            if (hasFired(row.uid)) return;
            void (async () => {
                await prefetchToken(row);
                const bucket = row.targetDate.getTime();
                if (!burstGroups.has(bucket)) {
                    burstGroups.set(bucket, []);
                    const msUntilExec = Math.max(0, (bucket - serverNow()) - EXEC_LEAD_MS);
                    preciseTimeout(() => {
                        if (destroyed) return;
                        const attacks = burstGroups.get(bucket) ?? [];
                        burstGroups.delete(bucket);
                        if (attacks.length === 0) return;
                        const ST = getStaggerMs();
                        if (attacks.length > 1) addLog(`💥 BURST: ${attacks.length} attacks queued`);
                        attacks.forEach((atk, index) => {
                            const cache = prefetchCache.get(atk.uid);
                            const oneWay = cache ? Math.round(cache.rttMs / 2) : getEarlyMs();
                            const msUntilFire = Math.max(0, atk.targetDate.getTime() - serverNow() - (oneWay + ST * index));
                            preciseTimeout(() => {
                                void (async () => {
                                    if (hasFired(atk.uid)) return;
                                    let ok = false;
                                    if (prefetchCache.has(atk.uid)) ok = await fireFromCache(atk.uid);
                                    else ok = await fallbackFire(atk);
                                    if (!ok) {
                                        addLog(`🔁 Retrying uid=${atk.uid} in 2s`, true);
                                        setTimeout(() => {
                                            void (async () => {
                                                if (hasFired(atk.uid)) return;
                                                if (prefetchCache.has(atk.uid)) await fireFromCache(atk.uid);
                                                else await fallbackFire(atk);
                                            })();
                                        }, 2000);
                                    }
                                })();
                            }, msUntilFire);
                        });
                    }, msUntilExec);
                }
                burstGroups.get(bucket)!.push(row);
            })();
        }, Math.max(0, msUntilTarget - PF));
    }

    function loadHlRules(): HlRule[] { const v = storageGet<HlRule[]>("hlRules", []); return Array.isArray(v) ? v : []; }
    function saveHlRules(r: HlRule[]): void { storageSet("hlRules", r); }
    function addHlRule(): void {
        const inp = adapter.form.getNewHlInput(); if (!inp) return;
        const m = (inp.value || "").trim().match(/(\d{2,3})\s*[|]\s*(\d{2,3})/);
        if (!m) { inp.style.borderColor = "#c04040"; return; }
        inp.style.borderColor = "#3a2a15";
        const [, cx = "", cy = ""] = m; const coord = cx + "|" + cy;
        const colour = adapter.form.getHlPaletteColour();
        const rules = loadHlRules(); const existing = rules.find((r) => r.coord === coord);
        if (existing) existing.colour = colour; else rules.push({ coord, colour });
        saveHlRules(rules); inp.value = ""; adapter.renderHlRows(rules); scheduleHighlight();
    }
    let highlightPending = false;
    function scheduleHighlight(): void {
        if (highlightPending) return; highlightPending = true;
        setTimeout(() => { applyHighlights(); highlightPending = false; }, 0);
    }
    function applyHighlights(): void { adapter.applyHighlights(loadHlRules(), storageGet<HighlightMode>("hlMode", "target")); }

    let cleanerRunning = false;
    function updateCleanerCount(): void {
        const c = adapter.collectDeleteLinks().length;
        panelHandles?.setCleanerCount(c > 0 ? `${c} planned attack${c !== 1 ? "s" : ""}` : "No attacks in planner");
    }
    async function startCleaner(): Promise<void> {
        if (cleanerRunning) return;
        const links = adapter.collectDeleteLinks();
        if (!links.length) { panelHandles?.setCleanerStatus("No attacks to delete."); return; }
        if (!confirm(`Delete all ${links.length} attack(s)?`)) return;
        cleanerRunning = true;
        panelHandles?.setCleanerButton("🗑 Clear All Attacks", true);
        let totalDeleted = 0; let pageNum = 0;
        try {
            while (pageNum < 50) {
                let deleteLinks: string[];
                if (pageNum === 0) deleteLinks = links;
                else deleteLinks = adapter.parseDeleteLinksFromHtml(await fetch(adapter.getAttackPlanerUrl(), { credentials: "include" }).then((r) => r.text()));
                if (!deleteLinks.length) break;
                for (const link of deleteLinks) {
                    totalDeleted++;
                    panelHandles?.setCleanerStatus(`Deleting… (${totalDeleted})`);
                    try { await fetch(link, { credentials: "include" }); } catch (e) { Core.SEED?.warn("[AP] Delete failed:", e); }
                    await new Promise<void>((r) => setTimeout(r, 100));
                }
                pageNum++;
            }
            panelHandles?.setCleanerStatus(`✅ Cleared ${totalDeleted} attack${totalDeleted !== 1 ? "s" : ""}!`, false);
            panelHandles?.setCleanerButton("✅ Done!", true);
            setTimeout(() => { location.href = adapter.getAttackPlanerUrl(); }, 1200);
        } catch (e) {
            panelHandles?.setCleanerStatus(`❌ Error: ${(e as Error).message}`, true);
            panelHandles?.setCleanerButton("🗑 Clear All Attacks", false);
            cleanerRunning = false;
        }
    }

    let destroyed = false;
    function destroy(): void {
        destroyed = true;
        adapter.clearHighlights();
        if (autoRefTimer) { clearInterval(autoRefTimer); autoRefTimer = null; }
        burstGroups.clear(); prefetchCache.clear(); prefetchInFlight.clear();
        scheduledIds.clear(); scheduledFireAt.clear();
        for (const id of Array.from(activeTimers)) clearPreciseTimeout(id);
        activeTimers.clear();
        if (timerWorker) { timerWorker.terminate(); timerWorker = null; workerCallbacks.clear(); workerClearFns.clear(); }
        for (const t of storageSetTimers.values()) clearTimeout(t);
        storageSetTimers.clear();
        if (logFlushTimer) { clearTimeout(logFlushTimer); logFlushTimer = null; flushLog(); }
        if (panelHandles) { try { panelHandles.detach(); } catch { /* ignore */ } }
        adapter.cleanup();
        panelHandles = null; started = false; plannerRunning = false; plannerStop = false;
        autoRefreshOn = false; firedSetCache = null; lastParsedRows = []; lastParsedTime = 0; logBuffer.length = 0;
    }

    function tick(): void {
        addLog(`🔑 fired-key=${Storage.key(STORAGE_PREFIX + "fired")} ids=[${[...getFiredIds()].join(",")}]`);
        if (destroyed) return;
        recalcServerOffsetIfNeeded();

        if (!started) {
            started = true;
            ensurePanel();
            addLog("🚀 Attack Planner started");
        }

        adapter.refreshDropdowns(
            (coordStr) => { const api = window.__SEED_LocalAliases; return api?.resolveByCoords ? api.resolveByCoords(coordStr) : null; },
            () => { const order = Storage.get<unknown>("settlementOrder", []); if (Array.isArray(order)) return order.map(String); return []; },
            () => Storage.get<Record<string, string>>("coordToVid", {}) ?? {},
        );

        const rows = getCachedPlannerRows().sort((a, b) => a.targetDate.getTime() - b.targetDate.getTime());
        const active = rows.filter((r) => scheduledIds.has(r.uid) && !hasFired(r.uid)).length;
        const slots = Math.max(0, SCHED_WINDOW - active);
        let filled = 0;

        for (const row of rows) {
            if (filled >= slots) break;
            if (hasFired(row.uid)) continue;
            if (scheduledIds.has(row.uid)) continue;
            scheduleAttack(row);
            filled++;
        }

        scheduleHighlight();
        updateCleanerCount();
    }

    return { tick, destroy, togglePanel };
}

const reg = getFeaturesReg();
reg.createAttackPlannerFeature = createAttackPlannerFeature;