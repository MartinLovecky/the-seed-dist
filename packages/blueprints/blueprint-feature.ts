// packages/blueprints/blueprint-feature.ts
import { getFeaturesReg } from "../../core/src/registry";
import type { I18n } from "../../core/src/i18n";
import type { BlueprintStrings } from "./blueprint-i18n";
import type {
    BlueprintAdapter, BlueprintFeature, BlueprintFeatureDeps, BlueprintMap,
    BlueprintSchemaApi, BlueprintStep, Blueprint, Preview, PreviewOK, PreviewRes,
} from "./blueprint-types";

// ── i18n bridge ───────────────────────────────────────────────────
function getI18n(): I18n<BlueprintStrings> | null {
    const Core = window.__SEED_CORE__;
    return (Core?.Features as any)?.blueprintI18n ?? null;
}

function T<K extends keyof BlueprintStrings>(
    key: K,
    ...args: BlueprintStrings[K] extends (...a: infer A) => string ? A : never[]
): string {
    const i18n = getI18n();
    if (!i18n) return String(key);
    return i18n.t(key, ...args);
}

export const createBlueprintFeature: (deps: BlueprintFeatureDeps) => BlueprintFeature =
    (function () {
        "use strict";
        const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

        const NS_KEY_MAP = "blueprint.blueprints";
        const NS_KEY_ACTIVE = "blueprint.activeId";
        const NS_KEY_CAPTURE = "blueprint.captureOn";
        const NS_KEY_VERSION = "blueprint.schemaVersion";

        const LEGACY_KEY_MAP = "SEED:blueprint.blueprints";
        const LEGACY_KEY_BACKUP = "SEED:blueprint.blueprints.backup";
        const LEGACY_KEY_ACTIVE = "SEED:blueprint.activeId";
        const LEGACY_KEY_CAPTURE = "SEED:blueprint.captureOn";

        const MODULE_ID = "blueprint";

        function newId(): string {
            return "bp_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        }

        function computePreview(bp: Blueprint, adapter: BlueprintAdapter): Preview {
            const STRUCTURE = Core.Features?.BobBuilderStructure as any;
            if (!STRUCTURE) return { ok: false, reason: "STRUCTURE not loaded (Bob disabled?)" };

            let worldSpeed = 1;
            try {
                const speedCache = (Core.Storage?.get<Record<string, number>>("bobTheBuilder.worldSpeed", {})) ?? {};
                const host = window.location.hostname;
                if (typeof speedCache[host] === "number" && speedCache[host] > 0) {
                    worldSpeed = speedCache[host];
                }
            } catch { /* ignore */ }

            const curLevels = adapter.getCurLevels() || {};
            const res: PreviewRes = { stone: 0, wood: 0, iron: 0, workers: 0 };
            let totalMs = 0;
            let timeOk = true;

            const futureLevels: Record<string, number> = { ...curLevels };
            const rows: PreviewOK["rows"] = [];

            for (const step of bp.steps || []) {
                const def = STRUCTURE[step.build];
                if (!def) continue;
                const startLevel = step.level;
                const endLevel = step.repeat ? def.maxLevel : (step.targetLevel || step.level);
                if (endLevel < startLevel) {
                    rows.push({ step, from: startLevel, to: endLevel, skip: true });
                    continue;
                }
                const stepRes: PreviewRes = { stone: 0, wood: 0, iron: 0, workers: 0 };
                let stepMs = 0;

                for (let lvl = startLevel; lvl <= endLevel; lvl++) {
                    const idx = lvl - 1;
                    const lim = def.limit || {};
                    stepRes.stone += (lim.stone && lim.stone[idx]) || 0;
                    stepRes.wood += (lim.wood && lim.wood[idx]) || 0;
                    stepRes.iron += (lim.iron && lim.iron[idx]) || 0;
                    stepRes.workers += (lim.workers && lim.workers[idx]) || 0;

                    if (timeOk && Core.Adapter?.KingAge?.bobTheBuilder) {
                        try {
                            const castleLvl = futureLevels.main || curLevels.main || 1;
                            const ms = Core.Adapter.KingAge.bobTheBuilder.getMilliseconds(def.buildTime[idx]);
                            const castleDef = STRUCTURE.main;
                            const castleMax = castleDef.maxLevel - 1;
                            const cIdx = Math.max(0, Math.min(castleMax, (castleLvl || 1) - 1));
                            const factor = castleDef.special.value[cIdx] / castleDef.special.value[castleMax];
                            stepMs += (ms * factor) / worldSpeed;
                        } catch { timeOk = false; }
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

        function createBlueprintFeature({ adapter, storage, modules }: BlueprintFeatureDeps): BlueprintFeature {
            const S: BlueprintSchemaApi = Core.Features!.BlueprintSchema as BlueprintSchemaApi;
            if (!S) throw new Error("[Blueprint] BlueprintSchema not loaded");

            let _blueprints: BlueprintMap | null = null;
            let _activeId = "";
            let _captureOn = false;
            let _saveTimer: ReturnType<typeof setTimeout> | 0 = 0;
            let _destroyed = false;
            let _panelMounted = false;

            function migrateLegacyKeys(): void {
                const already = storage.get<unknown>(NS_KEY_MAP, null);
                if (already != null) return;

                let rawMap: unknown = null, rawActive = "", rawCapture = "";
                try { const v = localStorage.getItem(LEGACY_KEY_MAP); if (v) rawMap = JSON.parse(v); }
                catch { /* ignore */ }
                try { rawActive = localStorage.getItem(LEGACY_KEY_ACTIVE) || ""; } catch { /* ignore */ }
                try { rawCapture = localStorage.getItem(LEGACY_KEY_CAPTURE) || ""; } catch { /* ignore */ }

                if (!rawMap) return;
                const migrated = S.normalizeBlueprintMap(rawMap, adapter);
                if (Object.keys(migrated).length === 0) return;

                storage.set(NS_KEY_MAP, migrated);
                storage.set(NS_KEY_VERSION, S.SCHEMA_VERSION);
                if (rawActive) storage.set(NS_KEY_ACTIVE, rawActive);
                if (rawCapture) storage.set(NS_KEY_CAPTURE, rawCapture === "true");

                try {
                    localStorage.removeItem(LEGACY_KEY_MAP);
                    localStorage.removeItem(LEGACY_KEY_BACKUP);
                    localStorage.removeItem(LEGACY_KEY_ACTIVE);
                    localStorage.removeItem(LEGACY_KEY_CAPTURE);
                } catch { /* ignore */ }
            }

            function load(): void {
                if (_blueprints !== null) return;
                migrateLegacyKeys();

                const rawMap = storage.get<unknown>(NS_KEY_MAP, {});
                const storedVersion = storage.get<number>(NS_KEY_VERSION, 1);

                const migrated = S.migrate(rawMap, adapter, storedVersion);
                _blueprints = migrated.blueprints;
                if (migrated.version !== storedVersion) {
                    storage.set(NS_KEY_VERSION, migrated.version);
                }

                _activeId = storage.get<string>(NS_KEY_ACTIVE, "") || "";
                if (_activeId && !_blueprints[_activeId]) _activeId = "";
                if (!_activeId) _activeId = Object.keys(_blueprints)[0] || "";

                _captureOn = !!storage.get<boolean>(NS_KEY_CAPTURE, false);
            }

            function flush(): boolean {
                if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
                if (_blueprints === null) return false;

                const toWrite: BlueprintMap = {};
                for (const id of Object.keys(_blueprints)) {
                    const bp = _blueprints[id];
                    if (!S.isBlueprint(bp)) {
                        console.error(`[Blueprint] refusing to save malformed blueprint "${id}"`, bp);
                        return false;
                    }
                    toWrite[id] = S.serializeBlueprint(bp);
                }

                try {
                    storage.set(NS_KEY_MAP, toWrite);
                    storage.set(NS_KEY_VERSION, S.SCHEMA_VERSION);
                    storage.set(NS_KEY_ACTIVE, _activeId || "");
                    storage.set(NS_KEY_CAPTURE, !!_captureOn);

                    const check = storage.get<unknown>(NS_KEY_MAP, null);
                    if (JSON.stringify(check) !== JSON.stringify(toWrite)) {
                        throw new Error("Blueprint save did not verify after writing.");
                    }
                    return true;
                } catch (e) {
                    console.warn("[Blueprint] flush failed:", e);
                    return false;
                }
            }

            function scheduleSave(immediate = false): void {
                if (_saveTimer) clearTimeout(_saveTimer);
                if (immediate) flush();
                else {
                    _saveTimer = setTimeout(() => { _saveTimer = 0; flush(); }, 150);
                }
            }

            function getActiveInternal(): Blueprint | null {
                load();
                return _activeId ? _blueprints![_activeId] || null : null;
            }

            function getActive(): Blueprint | null {
                const bp = getActiveInternal();
                return bp ? structuredClone(bp) : null;
            }

            function ensureActive(): Blueprint {
                load();
                let bp = getActiveInternal();
                if (!bp) {
                    const id = newId();
                    _blueprints![id] = {
                        id, name: "Blueprint 1", notes: "", steps: [],
                        createdAt: Date.now(), updatedAt: Date.now(),
                    };
                    _activeId = id;
                    scheduleSave();
                    bp = _blueprints![id];
                }
                return bp;
            }

            function touch(bp: Blueprint): void {
                if (!bp) return;
                bp.updatedAt = Date.now();
                scheduleSave(true);
            }

            function state() {
                load();
                const bobEnabled = (() => {
                    try { return modules.isEnabled("bob-the-builder"); } catch { return false; }
                })();
                return {
                    blueprints: _blueprints!,
                    activeId: _activeId,
                    captureOn: _captureOn,
                    bobAvailable: bobEnabled,
                    curLevels: adapter.getCurLevels() || {},
                    buildPageOk: adapter.isBuildPage(),
                };
            }

            function render(): void {
                if (!_panelMounted) return;
                adapter.renderBody(state(), handlers);
            }

            function syncCapture(): void {
                if (_captureOn && adapter.isBuildPage()) {
                    adapter.installCaptureHandler(onCapture);
                } else {
                    adapter.removeCaptureHandler();
                }
            }

            function onCapture({ buildKey }: { buildKey: string }): void {
                if (_destroyed || !_captureOn) return;
                const bp = ensureActive();
                const max = adapter.getBuildingMaxLevel(buildKey);

                const existing = bp.steps[bp.steps.length - 1];
                if (existing && existing.build === buildKey && !existing.repeat) {
                    const currentTarget = existing.targetLevel ?? existing.level;
                    if (currentTarget < max) {
                        existing.targetLevel = currentTarget + 1;
                        touch(bp);
                        render();
                        toast(T("toastExpandedBuilding", adapter.getBuildingName(buildKey), existing.targetLevel));
                    } else {
                        toast(T("toastAlreadyMax", adapter.getBuildingName(buildKey)), true);
                    }
                    return;
                }

                let startLevel: number;
                const cur = (adapter.getCurLevels() || {})[buildKey];
                const allExisting = bp.steps.filter(s => s.build === buildKey);
                const last = allExisting[allExisting.length - 1];
                if (last) {
                    if (last.repeat) {
                        toast(T("toastAlreadyMaxRepeat", adapter.getBuildingName(buildKey)), true);
                        return;
                    }
                    startLevel = (last.targetLevel ?? last.level) + 1;
                } else {
                    startLevel = (typeof cur === "number" && cur >= 0) ? cur + 1 : 1;
                }
                if (startLevel > max) startLevel = max;

                bp.steps.push({
                    build: buildKey,
                    level: startLevel,
                    targetLevel: startLevel,
                    repeat: false,
                });
                touch(bp);
                render();
                toast(T("toastAddedBuilding", adapter.getBuildingName(buildKey), startLevel));
            }

            let _toastT: ReturnType<typeof setTimeout> | 0 = 0;
            function toast(msg: string, isErr?: boolean): void {
                const body = document.getElementById("bp-body");
                if (!body) return;
                let t = body.querySelector(".bp-toast") as HTMLElement | null;
                if (!t) {
                    t = document.createElement("div");
                    t.className = "bp-toast";
                    body.appendChild(t);
                }
                t.textContent = msg;
                t.classList.toggle("is-err", !!isErr);
                t.classList.add("is-visible");
                if (_toastT) clearTimeout(_toastT);
                _toastT = setTimeout(() => t!.classList.remove("is-visible"), 1600);
            }

            const handlers = {
                onLangChange(lang: "en" | "cs"): void {
                    const i18n = getI18n();
                    if (i18n) i18n.setLang(lang);
                    render();
                },

                async onBulkApply(_bp: Blueprint, villageIds: number[], updateStatus: (msg: string) => void): Promise<void> {
                    const freshBp = getActive();
                    if (!freshBp || !freshBp.steps.length) throw new Error("Empty blueprint.");

                    const priority = [
                        "main", "storage", "farm", "hide", "barracks",
                        "wall", "market", "stable", "garage", "snob", "smith", "statue",
                    ];
                    const steps = [...freshBp.steps].sort((a, b) => {
                        const ai = priority.indexOf(a.build);
                        const bi = priority.indexOf(b.build);
                        return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
                    });

                    const currentVid = (() => {
                        try { return parseInt(new URL(location.href).searchParams.get("village") || "0", 10) || 0; }
                        catch { return 0; }
                    })();

                    let okVillages = 0;
                    let failVillages = 0;
                    let totalQueued = 0;
                    const total = villageIds.length;
                    const errors: string[] = [];

                    for (let i = 0; i < total; i++) {
                        const vid = villageIds[i];
                        const isCurrent = (vid === currentVid);
                        updateStatus(`(${i + 1}/${total}) village ${vid}${isCurrent ? " " + T("bulkCurrentMark") + " (current)" : ""}…`);

                        try {
                            let queued = 0;
                            const hostUpper = window.location.hostname.toUpperCase();
                            const label = `${hostUpper} ${vid}`;

                            const allQueues = storage.get<Record<string, string>>("bobTheBuilder.queues", {});
                            const rawQueue = allQueues[label] || "";
                            const parts = rawQueue.split("&");
                            const levelTxt = parts[0] || "";
                            const existingItems = parts.length > 1 ? parts.slice(1) : [];

                            for (const step of steps) {
                                const rec = `${step.build}=O=${step.repeat ? "B" : "N"}`;
                                existingItems.push(rec);
                                queued++;
                            }

                            allQueues[label] = [levelTxt, ...existingItems].join("&");
                            storage.set("bobTheBuilder.queues", allQueues);

                            const ucsLabel = `${hostUpper} UCS`;
                            const allUcs = storage.get<Record<string, string>>("bobTheBuilder.ucs", {}) || {};
                            const rawUcs = allUcs[ucsLabel] || "";
                            const ucsParts = rawUcs.split("&").filter(Boolean);
                            const vidStr = String(vid);

                            const existingIdx = ucsParts.findIndex(p => p.split("=")[0] === vidStr);
                            if (existingIdx < 0) {
                                // Zkusíme najít vesnici v našich lokálních seznamech
                                let known = adapter.getKnownVillagesForBulk().find(v => String(v.vid) === vidStr);

                                // Záloha: Pokud je to aktuální vesnice, zkusíme ji načíst přímo z DOM (Bob to tak dělá)
                                let name = known?.name || "";
                                let x = known?.x || 0;
                                let y = known?.y || 0;

                                if (vid === currentVid) {
                                    try {
                                        const bobAdapter = Core.Adapter?.KingAge?.bobTheBuilder;
                                        if (bobAdapter && typeof bobAdapter.parseLevelsFromDoc === "function") {
                                            // Můžeme použít Bobovu metodu pro čtení Settlementu, ale ta čte jen levely.
                                            // Zkusíme přímo DOM element "settlement"
                                            const div = document.getElementById("settlement");
                                            if (div) {
                                                const [px, py, pname] = div.innerHTML.split("|");
                                                if (px !== undefined && py !== undefined && pname !== undefined) {
                                                    x = parseInt(px, 10) || x;
                                                    y = parseInt(py, 10) || y;
                                                    name = pname.trim() || name;
                                                }
                                            }
                                        }
                                    } catch { /* ignore */ }
                                }

                                // Pokud stále nemáme jméno, zkusíme ho vyparsovat z <title> nebo nadpisu stránky,
                                // ale to funguje jen pro aktuální vesnici. Pro ostatní prostě necháme prázdné.
                                if (!name && vid === currentVid) {
                                    try {
                                        const h1 = document.querySelector("h1");
                                        if (h1) {
                                            const match = h1.textContent?.match(/^([^(]+)/);
                                            const captured = match?.[1];
                                            if (captured !== undefined) name = captured.trim();
                                        }
                                    } catch { /* ignore */ }
                                }

                                ucsParts.push([vidStr, name, x, y, "", "0"].join("="));
                                allUcs[ucsLabel] = ucsParts.join("&");
                                storage.set("bobTheBuilder.ucs", allUcs);
                            } else {
                                // Pokud už tam je, ale má prázdné jméno nebo 0|0, zkusíme aktualizovat
                                const existing = ucsParts[existingIdx];
                                if (existing === undefined) return;
                                const [, p1 = "", p2 = "", p3 = ""] = existing.split("=");
                                if (!p1 || p2 === "0" || p3 === "0") {
                                    const known = adapter.getKnownVillagesForBulk().find(v => String(v.vid) === vidStr);
                                    let name = p1 || known?.name || "";
                                    let x = parseInt(p2, 10) || known?.x || 0;
                                    let y = parseInt(p3, 10) || known?.y || 0;

                                    if (vid === currentVid) {
                                        const div = document.getElementById("settlement");
                                        if (div) {
                                            const [px, py, pname] = div.innerHTML.split("|");
                                            if (px !== undefined && py !== undefined && pname !== undefined) {
                                                x = parseInt(px, 10) || x;
                                                y = parseInt(py, 10) || y;
                                                name = pname.trim() || name;
                                            }
                                        }
                                        if (!name) {
                                            const h1 = document.querySelector("h1");
                                            if (h1) {
                                                const captured = h1.textContent?.match(/^([^(]+)/)?.[1];
                                                if (captured !== undefined) name = captured.trim();
                                            }
                                        }
                                    }

                                    if (name || x > 0 || y > 0) {
                                        ucsParts[existingIdx] = [vidStr, name, x, y, "", "0"].join("=");
                                        allUcs[ucsLabel] = ucsParts.join("&");
                                        storage.set("bobTheBuilder.ucs", allUcs);
                                    }
                                }
                            }

                            totalQueued += queued;
                            okVillages++;
                            updateStatus(`(${i + 1}/${total}) village ${vid}: queued ${queued} step(s).`);
                            await new Promise(r => setTimeout(r, 50));
                        } catch (e) {
                            console.warn(`[Blueprint] Bulk apply failed on village ${vid}:`, e);
                            errors.push(`#${vid}: ${(e as Error).message}`);
                            failVillages++;
                        }
                    }

                    if (okVillages > 0) {
                        try {
                            const ad = Core.Adapter?.KingAge?.bobTheBuilder as any;
                            if (ad) {
                                if (!document.getElementById(ad.QUEUE_PANEL_ID)) {
                                    const saved = modules.getModuleData<{ left: string; top: string } | null>(MODULE_ID, "queuePanelPos", null);
                                    ad.mountQueuePanel({
                                        handlers: {
                                            onClose() { /* no-op */ },
                                            onSavePosition(left: string, top: string) {
                                                modules.setModuleData(MODULE_ID, "queuePanelPos", { left, top });
                                            },
                                        },
                                        savedPos: saved && typeof saved === "object" ? saved : null,
                                    });
                                }
                                ad.openQueuePanel();
                            }
                        } catch { /* ignore */ }
                    }

                    if (failVillages > 0) {
                        updateStatus(T("bulkFailed", okVillages, total, failVillages));
                        toast(`${totalQueued} steps queued, ${failVillages} failed. (${errors[0]})`, true);
                    } else {
                        updateStatus(T("bulkDone", okVillages, total));
                        toast(`Bulk apply: Queued ${totalQueued} steps across ${okVillages} villages.`);
                    }

                    if (villageIds.includes(currentVid)) {
                        setTimeout(() => location.reload(), 800);
                    }
                },

                onClose(): void { /* no-op */ },
                onSavePosition(left: string, top: string): void {
                    modules.setModuleData(MODULE_ID, "panelPos", { left, top });
                },

                onSelect(id: string): void {
                    load();
                    if (!id || !_blueprints![id]) return;
                    _activeId = id;
                    scheduleSave();
                    render();
                },

                onNew(): void {
                    load();
                    const id = newId();
                    const n = Object.keys(_blueprints!).length + 1;
                    _blueprints![id] = {
                        id, name: "Blueprint " + n, notes: "", steps: [],
                        createdAt: Date.now(), updatedAt: Date.now(),
                    };
                    _activeId = id;
                    scheduleSave();
                    render();
                },

                onDuplicate(): void {
                    const cur = getActive();
                    if (!cur) return;
                    const id = newId();
                    _blueprints![id] = {
                        ...cur, id,
                        name: cur.name + " (copy)",
                        createdAt: Date.now(),
                        updatedAt: Date.now(),
                    };
                    _activeId = id;
                    scheduleSave();
                    render();
                },

                onRename(): void {
                    const bp = getActiveInternal();
                    if (!bp) return;
                    const newName = prompt(T("promptRename"), bp.name);
                    if (newName !== null) {
                        const trimmed = newName.trim();
                        if (trimmed) {
                            bp.name = trimmed;
                            touch(bp);
                            render();
                        }
                    }
                },

                onDelete(): void {
                    const cur = getActiveInternal();
                    if (!cur) return;
                    if (!confirm(T("promptDeleteConfirm", cur.name))) return;
                    delete _blueprints![cur.id];
                    _activeId = Object.keys(_blueprints!)[0] || "";
                    scheduleSave();
                    render();
                },

                onToggleCapture(): void {
                    load();
                    _captureOn = !_captureOn;
                    scheduleSave();
                    syncCapture();
                    render();
                },

                onAddStep(step: { build: string; level: number; repeat: boolean }): void {
                    const bp = ensureActive();
                    const s = S.normalizeStep(step, adapter);
                    if (!s) return;
                    bp.steps.push(s);
                    touch(bp);
                    render();
                },

                onRemoveStep(i: number): void {
                    const bp = getActiveInternal();
                    if (!bp || i < 0 || i >= bp.steps.length) return;
                    bp.steps.splice(i, 1);
                    touch(bp);
                    render();
                },

                onMoveStep(i: number, dir: 1 | -1): void {
                    const bp = getActiveInternal();
                    if (!bp) return;
                    const j = i + dir;
                    if (j < 0 || j >= bp.steps.length) return;
                    const a = bp.steps[i];
                    const b = bp.steps[j];
                    if (!a || !b) return;
                    bp.steps[i] = b;
                    bp.steps[j] = a;
                    touch(bp);
                    render();
                },

                onSetStep(i: number, patch: Partial<BlueprintStep>): void {
                    const bp = getActiveInternal();
                    if (!bp || !bp.steps[i]) return;
                    const merged = { ...bp.steps[i], ...patch };
                    const s = S.normalizeStep(merged, adapter);
                    if (!s) return;
                    bp.steps[i] = s;
                    touch(bp);
                    render();

                    if (patch.targetLevel !== undefined) {
                        requestAnimationFrame(() => {
                            const body = document.getElementById("bp-body");
                            const row = body?.querySelector(`.bp-step[data-idx="${i}"]`);
                            (row?.querySelector(".bp-lvl-to") as HTMLInputElement | null)?.focus();
                        });
                    }
                },

                onToast(msg: string, isErr?: boolean): void { toast(msg, isErr); },

                onImport(text: string) {
                    const result = S.decodeBlueprint(text, adapter);
                    if (!result.ok) return result;

                    load();
                    const id = newId();
                    _blueprints![id] = {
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
                    toast(T("impImported", result.name, result.steps.length));
                    return { ok: true as const, blueprint: _blueprints![id] };
                },
                onOpenBobQueue(container: HTMLElement): void {
                    const ad = Core.Adapter?.KingAge?.bobTheBuilder as any;
                    if (!ad) {
                        container.innerHTML = `<div style="padding:20px; color:var(--seed-text-mute); text-align:center;">Bob the Builder není načten.</div>`;
                        return;
                    }
                    container.innerHTML = "";
                    container.id = "seed-bob-queue-panel";
                    container.innerHTML = `
                        <div class="bq-body" style="padding:12px 16px;overflow-y:auto;flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;"></div>`;
                    if (typeof ad.renderQueuePanel === "function") {
                        ad.renderQueuePanel();
                    }
                },
                onApplyToBob(clearQueue: boolean): void {
                    const bp = getActive();
                    if (!bp || !bp.steps.length) return;

                    const bridge = (window as any).__SEED_BobBuilderBridge;
                    if (!bridge) {
                        toast(T("toastBobNotRunning"), true);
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
                        toast(T("toastNothingToQueue"), true);
                        return;
                    }

                    if (!flush()) {
                        toast(T("toastSaveFailed"), true);
                        return;
                    }

                    toast(T("toastQueued", queued));
                    setTimeout(() => window.location.reload(), 500);
                },
            };

            function ensurePanel(): void {
                if (_panelMounted) return;
                const saved = modules.getModuleData<{ left: string; top: string } | null>(MODULE_ID, "panelPos", null);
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
                    void ctx;
                },

                togglePanel(): void {
                    ensurePanel();
                    if (!adapter.isPanelOpen()) {
                        adapter.openPanel();
                        render();
                    } else {
                        adapter.closePanel();
                    }
                },

                loadAll(): BlueprintMap {
                    load();
                    return structuredClone(_blueprints!);
                },

                getActive,

                _replaceAll(map: BlueprintMap): void {
                    if (!map || typeof map !== "object" || Array.isArray(map)) return;
                    load();
                    _blueprints = S.normalizeBlueprintMap(map, adapter);
                    if (!_activeId || !_blueprints[_activeId]) {
                        _activeId = Object.keys(_blueprints)[0] || "";
                    }
                    scheduleSave(true);
                    render();
                },

                encodeActive(): string {
                    const bp = getActive();
                    return bp ? S.encodeBlueprint(bp) : "";
                },

                computePreview(): Preview {
                    const bp = getActive();
                    return bp ? computePreview(bp, adapter) : { ok: false, reason: "No active blueprint" };
                },

                isCaptureOn(): boolean { load(); return _captureOn; },
                _adapter: adapter,

                destroy(): void {
                    _destroyed = true;
                    if (_saveTimer) { clearTimeout(_saveTimer); _saveTimer = 0; }
                    if (_blueprints !== null) flush();
                    adapter.removeCaptureHandler();
                    const p = document.getElementById(adapter.PANEL_ID);
                    const detach = (p as any)?._bpDetachDrag;
                    if (detach) { try { detach(); } catch { /* ignore */ } }
                    adapter.destroyPanel();
                    _panelMounted = false;
                },

                _selfCheck(): boolean {
                    return S.runSelfCheck(adapter);
                },
            };
        }

        return createBlueprintFeature;
    })();

// ── Publish ───────────────────────────────────────────────────────
{
    window.__SEED_CORE__ ??= {};
    getFeaturesReg().createBlueprintFeature = createBlueprintFeature;
}