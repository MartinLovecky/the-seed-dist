// packages/auto-rename-attacks/auto-rename-attacks-feature.ts
export { };

import type {
    AutoRenameAttacksAdapter,
    LogEntry,
    PanelHandles,
    ParsedAttack,
} from "./auto-rename-attacks-adapter";
import { getFeaturesReg } from "../../core/src/registry";
import { createI18n } from "../../core/src/i18n";
import type { AutoRenameStrings } from "./auto-rename-attacks-i18n";
import { i18nTable } from "./auto-rename-attacks-i18n";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface Semaphore {
    acquire(): Promise<void>;
    release(): void;
}

export interface FeatureDeps {
    adapter: AutoRenameAttacksAdapter;
    fetchImpl: typeof fetch;
    semaphoreCls: new (max: number) => Semaphore;
}

export interface AutoRenameAttacksFeature {
    tick(ctx?: unknown): void;
    destroy(): void;
    togglePanel(): void;
}

// Shape of one entry in the shared attack memory table (written by
// attacks-flag-banner). We only need source/target/arrivalTimestamp/unit.
interface BannerMemoryEntry {
    source: string;
    target: string;
    arrivalTimestamp: number;
    unit: string;
}

type BannerMemoryMap = Record<string, BannerMemoryEntry>;

// ── Constants ─────────────────────────────────────────────────────
const STORAGE_PREFIX = "autoRenameAttacks.";
const BANNER_MEMORY_KEY = "attacksFlagBanner.memory";
const CHECK_INTERVAL_MS = 30_000;
const PAGE_FETCH_DELAY_MS = 300;
const CONCURRENCY = 6;

// ── Unit display names ────────────────────────────────────────────
const UNIT_DISPLAY: Readonly<Record<string, string>> = {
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
const DEFAULT_LABELS: ReadonlySet<string> = new Set([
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

const i18n = createI18n("auto-rename-attacks", i18nTable);
const t = i18n.t.bind(i18n);

// ── Factory ───────────────────────────────────────────────────────
export function createAutoRenameAttacksFeature(
    { adapter, fetchImpl, semaphoreCls }: FeatureDeps,
): AutoRenameAttacksFeature {
    const Storage = Core.Storage!;

    type StringKey = keyof AutoRenameStrings;
    const LANG = adapter.detectLang();
    const t = (key: StringKey): string => i18nTable[LANG][key];

    let timer: ReturnType<typeof setInterval> | null = null;
    let checking = false;
    let started = false;
    let panelHandles: PanelHandles | null = null;
    let lastMsg = t("ready");

    const sleep = (ms: number): Promise<void> =>
        new Promise((r) => setTimeout(r, ms));
    const hms = (): string => new Date().toLocaleTimeString();

    // ── Done-set ───────────────────────────────────────────────
    function loadDone(): Set<string> {
        const raw = Storage.get<string[]>(STORAGE_PREFIX + "done", []);
        return new Set(Array.isArray(raw) ? raw.map(String) : []);
    }

    function saveDone(s: Set<string>): void {
        let arr = [...s];
        if (arr.length > 2000) arr = arr.slice(arr.length - 2000);
        Storage.set(STORAGE_PREFIX + "done", arr);
    }

    function markDone(id: string): void {
        const s = loadDone();
        s.add(String(id));
        saveDone(s);
    }

    function isDone(id: string): boolean {
        return loadDone().has(String(id));
    }

    // ── Log ────────────────────────────────────────────────────
    function getLog(): LogEntry[] {
        const log = Storage.get<LogEntry[]>(STORAGE_PREFIX + "log", []);
        return Array.isArray(log) ? log : [];
    }

    function addLog(msg: string): void {
        let log = Storage.get<LogEntry[]>(STORAGE_PREFIX + "log", []);
        if (!Array.isArray(log)) log = [];
        log.push({ t: Date.now(), m: msg });
        while (log.length > 60) log.shift();
        Storage.set(STORAGE_PREFIX + "log", log);
        panelHandles?.renderLog();
    }

    // ── Banner memory cross-reference ──────────────────────────
    function loadBannerMemory(): BannerMemoryMap {
        const raw = Storage.get<BannerMemoryMap>(BANNER_MEMORY_KEY, {});
        return raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    }

    function getBannerUnit(
        srcCoords: string,
        tgtCoords: string,
        approxArrival: number,
    ): string | null {
        const memory = loadBannerMemory();
        const TOLERANCE = 30;
        let best: BannerMemoryEntry | null = null;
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
    async function fetchExactArrival(commandId: string): Promise<string | null> {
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

    async function renameAttack(commandId: string, newName: string): Promise<boolean> {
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

    // ── Main loop ──────────────────────────────────────────────
    async function runCheck(): Promise<void> {
        if (checking) return;
        checking = true;
        setStatus(t("checking"));

        try {
            const base = adapter.attacksListUrl();
            const html1 = await fetchImpl(base, { credentials: "same-origin" })
                .then((r) => r.text());

            const serverTime1 = adapter.extractServerTime(html1);
            let attacks: ParsedAttack[] = adapter.parseAttacksPage(html1, serverTime1);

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

            let ok = 0;
            let fail = 0;
            const semaphore = new semaphoreCls(CONCURRENCY);

            const tasks = toRename.map((atk) => (async (): Promise<{
                atk: ParsedAttack;
                ok: boolean;
                newName?: string;
                reason?: "noArrival" | "httpError" | null;
            }> => {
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
                        atk.srcCoords + " - " + atk.originName,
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
                        (res.reason === "noArrival" ? t("noArrival") : t("httpError")),
                    );
                }
            }

            setStatus(
                hms() + t("renamed") + ok +
                (fail ? t("failed") + fail : "") +
                t("total") + attacks.length + ")",
            );
        } catch (e) {
            Core.SEED?.error("[ARA] runCheck error:", e);
            setStatus(hms() + t("error") + (e as Error).message);
        } finally {
            checking = false;
        }
    }

    // ── Status + lifecycle ─────────────────────────────────────
    function setStatus(text: string): void {
        lastMsg = text;
        panelHandles?.setStatus(text);
    }

    function startLoop(): void {
        if (timer) return;
        void runCheck();
        timer = setInterval(() => { void runCheck(); }, CHECK_INTERVAL_MS);
        Storage.set(STORAGE_PREFIX + "enabled", true);
        panelHandles?.setButtonState(true);
        addLog(t("startedLog"));
    }

    function stopLoop(): void {
        if (timer) clearInterval(timer);
        timer = null;
        Storage.set(STORAGE_PREFIX + "enabled", false);
        setStatus(t("stopped"));
        panelHandles?.setButtonState(false);
        addLog(t("stoppedLog"));
    }

    function isRunning(): boolean { return !!timer; }

    function clearMemory(): void {
        Storage.set(STORAGE_PREFIX + "done", []);
        Storage.set(STORAGE_PREFIX + "log", []);
        panelHandles?.renderLog();
        setStatus(t("memoryCleared"));
        addLog(t("memoryCleared"));
    }

    // ── Panel ──────────────────────────────────────────────────
    function ensurePanel(): void {
        if (panelHandles) return;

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
            onRunNow: () => { void runCheck(); },
            onClearMemory: () => {
                if (confirm(t("clearConfirm"))) clearMemory();
            },
            onClose: () => {
                panelHandles?.hide();
            },
            loadPosition: () => ({
                left: Storage.get<string>(STORAGE_PREFIX + "panelX", ""),
                top: Storage.get<string>(STORAGE_PREFIX + "panelY", ""),
            }),
            savePosition: (left, top) => {
                Storage.set(STORAGE_PREFIX + "panelX", left);
                Storage.set(STORAGE_PREFIX + "panelY", top);
            },
            getLog,
        });
    }

    function togglePanel(): void {
        ensurePanel();
        if (!panelHandles) return;
        if (panelHandles.isVisible()) panelHandles.hide();
        else {
            panelHandles.show();
            panelHandles.renderLog();
        }
    }

    // ── Tick ───────────────────────────────────────────────────
    function tick(): void {
        if (!started) {
            started = true;
            ensurePanel();

            if (Storage.get<boolean>(STORAGE_PREFIX + "enabled", false) && !timer) {
                startLoop();
            }
        } else {
            ensurePanel();
        }
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        if (timer) clearInterval(timer);
        timer = null;
        adapter.cleanup();
        panelHandles = null;
        started = false;
        checking = false;
        lastMsg = t("ready");
    }

    return { tick, togglePanel, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createAutoRenameAttacksFeature = createAutoRenameAttacksFeature;