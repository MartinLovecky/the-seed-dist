// packages/attack-spam/attack-spam-feature.ts
export { };

import type {
    AttackSpamAdapter,
    ToolboxHandles,
    Troops,
} from "./attack-spam-adapter";
import { getFeaturesReg } from "../../core/src/registry";
import type { I18n } from "../../core/src/i18n";
import type { AttackSpamStrings } from "./attack-spam-i18n";

const Core: NonNullable<Window["__SEED_CORE__"]> = (window.__SEED_CORE__ ??= {});

// ── i18n bridge ───────────────────────────────────────────────────
function getI18n(): I18n<AttackSpamStrings> | null {
    return (Core.Features as any)?.attackSpamI18n ?? null;
}

function T<K extends keyof AttackSpamStrings>(
    key: K,
    ...args: AttackSpamStrings[K] extends (...a: infer A) => string ? A : never[]
): string {
    const i18n = getI18n();
    if (!i18n) return String(key);
    return i18n.t(key, ...args);
}

export interface FeatureDeps {
    adapter: AttackSpamAdapter;
}

export interface AttackSpamFeature {
    tick(ctx?: unknown): void;
    destroy(): void;
    openToolbox(): void;
}

interface ConfirmInfo {
    p: string;
    hConfirm: string;
    error: string;
}

const MOD_ID = "attackSpam";
const STORAGE_PREFIX = "attackSpam.";
const MIN_ATTACK_DELAY_MS = 700;

export function createAttackSpamFeature(
    { adapter }: FeatureDeps,
): AttackSpamFeature {
    const Storage = Core.Storage!;

    let started = false;
    let isPaused = false;
    let shouldStop = false;
    let currentTargetIndex = 0;
    let targetsList: string[] = [];
    let pendingTimeout: ReturnType<typeof setTimeout> | null = null;
    let loopCount = 0;
    let handles: ToolboxHandles | null = null;

    function loadStr(key: string, fb = ""): string {
        return Storage.get<string>(STORAGE_PREFIX + key, fb);
    }
    function saveStr(key: string, v: string): void {
        Storage.set(STORAGE_PREFIX + key, v);
    }

    function getH(): string {
        const fresh = adapter.getSessionToken();
        if (fresh) {
            saveStr("token", fresh);
            return fresh;
        }
        return loadStr("token", "");
    }

    function shuffleArray<T>(arr: T[]): T[] {
        const a = [...arr];
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j]!, a[i]!];
        }
        return a;
    }

    function buildFormData(troops: Troops, tx: number, ty: number, h: string): URLSearchParams {
        const form = new URLSearchParams();
        form.append("h", String(h || ""));
        for (const k of Object.keys(troops) as Array<keyof Troops>) {
            const v = parseInt(String(troops[k] ?? 0), 10);
            if (Number.isFinite(v) && v > 0) form.append(String(k), String(v));
        }
        form.append("send_x", String(tx));
        form.append("send_y", String(ty));
        form.append("attack", "Attack");
        return form;
    }

    function extractConfirmInfo(html: string): ConfirmInfo {
        try {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const err = doc.querySelector(".error");
            if (err?.textContent)
                return { p: "", hConfirm: "", error: err.textContent.trim() };

            const form = doc.querySelector<HTMLFormElement>("form");
            if (!form || !form.action) return { p: "", hConfirm: "", error: "" };

            const u = new URL(form.action, location.origin);
            const p = u.searchParams.get("p") ?? "";
            const hInput = doc.querySelector<HTMLInputElement>('input[name="h"]');
            const hConfirm = hInput?.value ? String(hInput.value).trim() : "";

            return { p, hConfirm, error: "" };
        } catch {
            return { p: "", hConfirm: "", error: "Parse error" };
        }
    }

    function isOutOfTroopsError(text: string): boolean {
        const t = text.toLowerCase();
        return (
            t.includes("troops") ||
            t.includes("unit") ||
            t.includes("enough") ||
            t.includes("verfügbar") ||
            t.includes("truppen")
        );
    }

    function pauseSequence(): void {
        isPaused = true;
        adapter.setStatus(T("paused"));
        adapter.updatePauseLabel(true);
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
    }

    function resumeSequence(): void {
        if (!isPaused) return;
        isPaused = false;
        adapter.setStatus(T("resuming"));
        adapter.updatePauseLabel(false);
        void sendTarget(currentTargetIndex);
    }

    function stopSequence(): void {
        shouldStop = true;
        isPaused = false;
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
        finishSequence(T("stopped"));
    }

    function finishSequence(message: string): void {
        adapter.setButtons(false);
        adapter.setStatus(message);
        adapter.updatePauseLabel(false);
        isPaused = false;
        shouldStop = false;
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
    }

    function scheduleNextTarget(currentIndex: number, intervalSec: number): void {
        if (shouldStop) { finishSequence(T("stopped")); return; }
        if (isPaused) return;

        const delayMs = Math.max(MIN_ATTACK_DELAY_MS, (intervalSec || 0) * 1000);
        pendingTimeout = setTimeout(() => {
            pendingTimeout = null;
            void sendTarget(currentIndex + 1);
        }, delayMs);
    }

    async function startSequence(): Promise<void> {
        const targets = adapter.readCoords();
        if (!targets.length) {
            adapter.setStatus(T("noTargets"), true);
            return;
        }

        const vilnum = adapter.getVillageId();
        if (!vilnum) {
            adapter.setStatus(T("noVillageId"), true);
            return;
        }

        const troops = adapter.readTroops();
        if (!Object.values(troops).some((v) => (v ?? 0) > 0)) {
            adapter.setStatus(T("noTroops"), true);
            return;
        }

        shouldStop = false;
        isPaused = false;
        currentTargetIndex = 0;
        loopCount = 0;

        const doRandomize = adapter.isRandomizeOn();
        targetsList = doRandomize ? shuffleArray(targets) : targets;

        adapter.setButtons(true);

        const multi = adapter.readMultiCount();
        adapter.setProgress(0, targets.length * multi);

        const doLoop = adapter.isLoopOn();
        const labels = [
            doRandomize ? T("randomize") : null,
            doLoop ? T("loop") : null,
        ].filter(Boolean).join(", ");
        adapter.setStatus(labels ? T("startingWith", labels) : T("starting"));

        await sendTarget(0);
    }

    async function sendTarget(targetIndex: number): Promise<void> {
        currentTargetIndex = targetIndex;

        if (shouldStop) { finishSequence(T("stopped")); return; }
        if (isPaused) return;

        if (targetIndex >= targetsList.length) {
            const doLoop = adapter.isLoopOn();
            if (doLoop) {
                loopCount++;
                const doRandomize = adapter.isRandomizeOn();
                if (doRandomize) targetsList = shuffleArray(targetsList);
                currentTargetIndex = 0;
                adapter.setProgress(0, targetsList.length * adapter.readMultiCount());
                adapter.setStatus(T("loopCount", loopCount + 1));
                await sendTarget(0);
                return;
            }
            adapter.setProgress(1, 1);
            finishSequence(T("allDone"));
            return;
        }

        const line = targetsList[targetIndex] || "";
        if (!line.includes("|")) {
            scheduleNextTarget(targetIndex, 0);
            return;
        }

        const [txStr = "", tyStr = ""] = line.split("|");
        const tx = Number(txStr.trim());
        const ty = Number(tyStr.trim());
        if (!Number.isFinite(tx) || !Number.isFinite(ty)) {
            adapter.setStatus(T("invalidCoords", line), true);
            scheduleNextTarget(targetIndex, 0);
            return;
        }

        const vilnum = adapter.getVillageId();
        if (!vilnum) { finishSequence(T("noVillageId")); return; }

        const troops = adapter.readTroops();
        const multi = adapter.readMultiCount();
        const intervalSec = adapter.readInterval();

        const h = getH();
        if (!h) {
            adapter.setStatus(T("tokenMissing"), true);
            finishSequence(T("tokenMissing"));
            return;
        }

        const base = location.origin;
        const sendUrl = `${base}/game.php?village=${encodeURIComponent(vilnum)}&s=build_barracks&m=command&sub=send`;

        try {
            adapter.setStatus(T("preparing", tx, ty));
            const formData = buildFormData(troops, tx, ty, h);

            const confirmHtml = await fetch(sendUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Accept: "text/html,application/xhtml+xml,application/xml",
                },
                body: formData.toString(),
            }).then((r) => r.text());

            const info = extractConfirmInfo(confirmHtml);
            if (info.error) {
                if (isOutOfTroopsError(info.error)) {
                    finishSequence(T("outOfTroops", info.error));
                    return;
                }
                adapter.setStatus(T("error", info.error), true);
                scheduleNextTarget(targetIndex, intervalSec);
                return;
            }

            if (!info.p) {
                const total = targetsList.length * multi;
                const sent = targetIndex * multi + 1;
                adapter.setProgress(sent, total);
                adapter.setStatus(T("sentN", 1, multi, tx, ty));
                scheduleNextTarget(targetIndex, intervalSec);
                return;
            }

            const hConfirm = info.hConfirm || h;
            const confirmUrl = `${base}/game.php?village=${encodeURIComponent(vilnum)}&s=build_barracks&m=command&a=sendTroop&p=${encodeURIComponent(info.p)}`;
            const total = targetsList.length * multi;

            for (let i = 0; i < multi; i++) {
                if (shouldStop) { finishSequence(T("stopped")); return; }
                if (isPaused) return;

                const confirmData = buildFormData(troops, tx, ty, hConfirm);
                confirmData.append("overwrite_attack", "1");

                const finalHtml = await fetch(confirmUrl, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        Accept: "text/html,application/xhtml+xml,application/xml",
                    },
                    body: confirmData.toString(),
                }).then((r) => r.text());

                const finalDoc = new DOMParser().parseFromString(finalHtml, "text/html");
                const finalErrorEl = finalDoc.querySelector(".error");
                if (finalErrorEl && finalErrorEl.textContent?.trim()) {
                    adapter.setStatus(T("attackFailed", finalErrorEl.textContent.trim()), true);
                    finishSequence(T("stoppedFailed"));
                    return;
                }

                const sent = targetIndex * multi + (i + 1);
                adapter.setProgress(sent, total);
                adapter.setStatus(T("sentN", i + 1, multi, tx, ty));

                if (i + 1 < multi) {
                    await new Promise<void>((r) => setTimeout(r, MIN_ATTACK_DELAY_MS));
                }
            }

            scheduleNextTarget(targetIndex, intervalSec);
        } catch {
            adapter.setStatus(T("networkError"), true);
            scheduleNextTarget(targetIndex, intervalSec);
        }
    }

    function ensureUI(): void {
        if (handles) return;
        handles = adapter.mountToolbox({
            savedPosition: {
                left: loadStr("posX", ""),
                top: loadStr("posY", ""),
            },
            handlers: {
                onStart: () => { void startSequence(); },
                onPauseToggle: () => {
                    if (isPaused) resumeSequence();
                    else pauseSequence();
                },
                onStop: stopSequence,
                onSavePosition: (left, top) => {
                    saveStr("posX", left);
                    saveStr("posY", top);
                },
                onClose: () => {
                    adapter.toggleVisibility();
                },
            },
        });
    }

    function openToolbox(): void {
        ensureUI();
        adapter.showToolbox();
    }

    function tick(): void {
        if (!Core.Modules!.isEnabled(MOD_ID)) {
            if (started) destroy();
            started = false;
            return;
        }
        if (!started) {
            started = true;
            ensureUI();
        }
    }

    function destroy(): void {
        isPaused = false;
        shouldStop = true;
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
        adapter.cleanup();
        handles = null;
        started = false;
    }

    return { tick, openToolbox, destroy };
}

const reg = getFeaturesReg();
reg.createAttackSpamFeature = createAttackSpamFeature;