// packages/silent-spy-sender/silent-spy-sender-feature.ts
export { };

import type {
    HoverHandlers,
    SilentSpySenderAdapter,
} from "./silent-spy-sender-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
type StartButtonState = "idle" | "running" | "paused";

interface GmXhrResponse {
    responseText: string;
    status?: number;
}

interface GmXhrOptions {
    method: string;
    url: string;
    headers?: Record<string, string>;
    data?: string;
    onload?: (res: GmXhrResponse) => void;
    onerror?: () => void;
}

export type GmXhr = (opts: GmXhrOptions) => void;

export interface FeatureDeps {
    adapter: SilentSpySenderAdapter;
    gmXhr: GmXhr;
}

export interface SilentSpySenderFeature {
    tick(): void;
    destroy(): void;
    openToolbox(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const MIN_ATTACK_DELAY_MS = 700;
const KEY_PREFIX = "silentSpySender.";

function K(suffix: string): string {
    return KEY_PREFIX + suffix;
}

// ── Factory ───────────────────────────────────────────────────────
export function createSilentSpySenderFeature(
    { adapter, gmXhr }: FeatureDeps,
): SilentSpySenderFeature {
    const Storage = Core.Storage!;

    // ── Prefs ──────────────────────────────────────────────────
    function loadBool(key: string, fallback = false): boolean {
        const v = Storage.get<boolean>(K(key), fallback);
        return typeof v === "boolean" ? v : fallback;
    }
    function saveBool(key: string, v: boolean): void {
        Storage.set(K(key), !!v);
    }
    function loadNum(key: string, fallback = 0): number {
        const v = Storage.get<number | null>(K(key), null);
        if (v === null || typeof v !== "number" || !Number.isFinite(v)) return fallback;
        const n = parseInt(String(v), 10);
        return Number.isFinite(n) ? n : fallback;
    }
    function saveNum(key: string, v: number): void {
        Storage.set(K(key), Number(v));
    }

    function isDebug(): boolean { return loadBool("debug", false); }
    function isFilterOn(): boolean { return loadNum("minPts", 500) > 0; }
    function getMinPts(): number { return loadNum("minPts", 500); }

    // ── Closed/open state ──────────────────────────────────────
    let _closed = false;
    function isClosed(): boolean { return _closed || loadBool("closed", false); }
    function markClosed(): void { _closed = true; saveBool("closed", true); }
    function markOpen(): void { _closed = false; saveBool("closed", false); }

    // ── Position ───────────────────────────────────────────────
    function loadPosition(): { left: string; top: string } {
        const saved = Storage.get<{ left?: string; top?: string }>(K("position"), {});
        return { left: saved?.left ?? "100px", top: saved?.top ?? "100px" };
    }
    function savePosition(left: string, top: string): void {
        Storage.set(K("position"), { left, top });
    }

    // ── Run state ──────────────────────────────────────────────
    let isPaused = false;
    let shouldStop = false;
    let currentTargetIndex = 0;
    let targetsList: string[] = [];
    let pendingTimeout: ReturnType<typeof setTimeout> | null = null;
    let startButtonState: StartButtonState = "idle";

    // ── UI mount ───────────────────────────────────────────────
    function mountToolbox(): void {
        adapter.mountToolbox({
            loadNum,
            saveNum,
            loadBool,
            saveBool,
            loadPosition,
            savePosition,

            onClose: () => {
                markClosed();
                adapter.detachHover();
                adapter.ensureToggle(() => openToolbox());
            },
            onStart: () => {
                if (startButtonState === "idle") {
                    sendSpies();
                } else if (startButtonState === "paused") {
                    resumeSpying();
                }
            },
            onPauseToggle: () => {
                if (startButtonState === "running") {
                    pauseSpying();
                    adapter.setButtonState({
                        pauseText: "Resume",
                        startText: "Stop",
                    });
                    startButtonState = "paused";
                } else if (startButtonState === "paused") {
                    resumeSpying();
                    adapter.setButtonState({
                        pauseText: "Pause",
                        startText: "Spying...",
                    });
                    startButtonState = "running";
                }
            },
            onStop: () => stopSpying(),
        });

        const hoverHandlers: HoverHandlers = {
            isDebug,
            isFilterOn,
            getMinPts,
            onAccept: (coords, points) => {
                if (isFilterOn()) {
                    adapter.updateStatus(`✅ Added ${coords} (${points} pts)`, false);
                    setTimeout(() => {
                        const el = document.getElementById(adapter.IDS.status);
                        if (el?.innerText.includes("Added")) adapter.updateStatus("Ready! 🕵️");
                    }, 1000);
                }
            },
            onRejectLow: (coords, points, minPts) => {
                adapter.updateStatus(`⛔ Ignored ${coords} (${points} pts < ${minPts})`, true);
                setTimeout(() => {
                    const el = document.getElementById(adapter.IDS.status);
                    if (el?.innerText.includes("Ignored")) adapter.updateStatus("Ready! 🕵️");
                }, 1500);
            },
            onRejectUnreadable: (coords) => {
                adapter.updateStatus(`⚠️ Cannot read points for ${coords} – rejected`, true);
                setTimeout(() => {
                    const el = document.getElementById(adapter.IDS.status);
                    if (el?.innerText.includes("rejected")) adapter.updateStatus("Ready! 🕵️");
                }, 2000);
            },
        };
        adapter.attachHover(hoverHandlers);
    }

    function ensureUI(): void {
        if (isClosed()) {
            adapter.ensureToggle(() => openToolbox());
            return;
        }
        mountToolbox();
        adapter.ensureToggle(() => openToolbox());
    }

    function openToolbox(): void {
        markOpen();
        const tool = document.getElementById(adapter.IDS.toolbox);
        if (tool) {
            tool.style.display = "block";
            mountToolbox();
            adapter.removeToggle();
        } else {
            mountToolbox();
        }
    }

    // ── Network ────────────────────────────────────────────────
    function postHtml(url: string, data: URLSearchParams): Promise<GmXhrResponse> {
        return new Promise((resolve, reject) => {
            gmXhr({
                method: "POST",
                url,
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Accept: "text/html",
                },
                data: data.toString(),
                onload: resolve,
                onerror: () => reject(new Error("network error")),
            });
        });
    }

    // ── Send flow ──────────────────────────────────────────────
    function sendSpies(): void {
        const targets = adapter.parseTargetsFromUI();
        if (!targets.length) {
            adapter.updateStatus("No targets entered", true);
            return;
        }

        const spyCount = adapter.getSpyCount();
        if (spyCount <= 0) {
            adapter.updateStatus("Spy count must be > 0", true);
            return;
        }

        const vilnum = adapter.getVillageId();
        if (!vilnum) {
            adapter.updateStatus("Could not get village ID", true);
            return;
        }

        const token = adapter.getSessionToken();
        if (!token) {
            adapter.updateStatus("Could not find session token. Try refreshing.", true);
            return;
        }

        if (typeof gmXhr !== "function") {
            adapter.updateStatus("GM_xmlhttpRequest not available!", true);
            alert("ERROR: Add @grant GM_xmlhttpRequest to The_Seed header!");
            return;
        }

        adapter.setButtonState({
            startText: "Spying...",
            startDisabled: true,
            pauseText: "Pause",
            pauseDisabled: false,
            stopDisabled: false,
        });
        startButtonState = "running";

        shouldStop = false;
        isPaused = false;
        currentTargetIndex = 0;
        targetsList = targets;

        const multi = adapter.getMultiCount();
        adapter.updateProgress(0, targets.length * multi);
        adapter.updateStatus("Sending...");

        Storage.set(K("token"), token);

        void sendNextSpy(0, targets).catch((e: Error) => {
            adapter.updateStatus(`Error: ${e.message}`, true);
            finishSequence("Error");
        });
    }

    async function sendNextSpy(index: number, targets: string[]): Promise<void> {
        try {
            currentTargetIndex = index;
            targetsList = targets;

            if (shouldStop) { finishSequence("Stopped"); return; }
            if (isPaused) return;

            if (index >= targets.length) {
                const multi = adapter.getMultiCount();
                adapter.updateProgress(targets.length * multi, targets.length * multi);
                finishSequence("All done! 🎉");
                return;
            }

            const line = targets[index] || "";
            if (!line.includes("|")) { scheduleNextTarget(index); return; }

            const [tx, ty] = line.split("|");
            const targetX = Number(String(tx).trim());
            const targetY = Number(String(ty).trim());
            if (!Number.isFinite(targetX) || !Number.isFinite(targetY)) {
                adapter.updateStatus(`Invalid coords: ${line}`, true);
                scheduleNextTarget(index);
                return;
            }

            const spyCount = adapter.getSpyCount();
            const vilnum = adapter.getVillageId();
            const multi = adapter.getMultiCount();
            const burstDelayMs = Math.max(MIN_ATTACK_DELAY_MS, adapter.getMultiDelay());
            const h = Storage.get<string>(K("token"), "");
            if (!h) {
                adapter.updateStatus("Token lost. Try again.", true);
                finishSequence("Token lost");
                return;
            }

            await performSequentialBurst(
                index, targets, targetX, targetY,
                spyCount, vilnum, multi, burstDelayMs, h,
            );
        } catch (e) {
            adapter.updateStatus(`Error: ${(e as Error).message}`, true);
            finishSequence("Error");
        }
    }

    async function performSequentialBurst(
        index: number,
        targets: string[],
        targetX: number,
        targetY: number,
        spyCount: number,
        vilnum: string,
        multi: number,
        burstDelayMs: number,
        h: string,
    ): Promise<void> {
        const sendUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&sub=send`;
        let pCode: string;
        let confirmH = h;

        try {
            const formData = new URLSearchParams();
            formData.append("h", h);
            formData.append("spy", String(spyCount));
            formData.append("send_x", String(targetX));
            formData.append("send_y", String(targetY));
            formData.append("x", String(targetX));
            formData.append("y", String(targetY));
            formData.append("espy", "Spy");

            const confirmResp = await postHtml(sendUrl, formData);
            const confirmDoc = new DOMParser().parseFromString(confirmResp.responseText, "text/html");
            const errorEl = confirmDoc.querySelector(".error");
            if (errorEl?.textContent?.trim()) throw new Error(errorEl.textContent.trim());

            const form = confirmDoc.querySelector<HTMLFormElement>("form");
            if (!form || !form.action) throw new Error("No confirmation form");

            const actionUrl = form.action;
            const pMatch = actionUrl.match(/[?&]p=([^&]+)/);
            pCode = pMatch ? pMatch[1] : "";
            if (!pCode) throw new Error("No p code");

            const hInput = confirmDoc.querySelector<HTMLInputElement>('input[name="h"]');
            if (hInput?.value) confirmH = hInput.value;
            else {
                for (const script of Array.from(confirmDoc.getElementsByTagName("script"))) {
                    const text = script.textContent ?? "";
                    const m = text.match(/var\s+h\s*=\s*['"]([^'"]+)['"]/);
                    if (m?.[1]) { confirmH = m[1]; break; }
                }
            }
        } catch (e) {
            adapter.updateStatus(`Error: ${(e as Error).message}`, true);
            scheduleNextTarget(index);
            return;
        }

        const confirmUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&a=sendTroop&p=${pCode}`;

        for (let i = 0; i < multi; i++) {
            if (shouldStop) { finishSequence("Stopped"); return; }
            if (isPaused) return;

            const confirmData = new URLSearchParams();
            confirmData.append("h", confirmH);
            confirmData.append("spy", String(spyCount));
            confirmData.append("send_x", String(targetX));
            confirmData.append("send_y", String(targetY));
            confirmData.append("x", String(targetX));
            confirmData.append("y", String(targetY));
            confirmData.append("espy", "Spy");
            confirmData.append("overwrite_attack", "1");

            try {
                const sendResp = await postHtml(confirmUrl, confirmData);
                const sendDoc = new DOMParser().parseFromString(sendResp.responseText, "text/html");
                const sendError = sendDoc.querySelector(".error");
                if (sendError?.textContent?.trim()) {
                    adapter.updateStatus(`❌ Send failed: ${sendError.textContent.trim()}`, true);
                    finishSequence("Stopped – send failed");
                    return;
                }

                adapter.updateProgress(index * multi + i + 1, targetsList.length * multi);
                adapter.updateStatus(`Sent ${i + 1}/${multi} to ${targetX}|${targetY}`);
            } catch {
                adapter.updateStatus("Network error during confirm", true);
                scheduleNextTarget(index);
                return;
            }

            if (i + 1 < multi) {
                await new Promise<void>((r) => setTimeout(r, burstDelayMs));
            }
        }

        scheduleNextTarget(index);
    }

    function scheduleNextTarget(currentIndex: number): void {
        if (shouldStop) { finishSequence("Stopped"); return; }
        if (isPaused) return;

        pendingTimeout = setTimeout(() => {
            pendingTimeout = null;
            void sendNextSpy(currentIndex + 1, targetsList).catch((e: Error) => {
                adapter.updateStatus(`Error: ${e.message}`, true);
                finishSequence("Error");
            });
        }, MIN_ATTACK_DELAY_MS);
    }

    function pauseSpying(): void {
        isPaused = true;
        adapter.updateStatus("Paused");
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
    }

    function resumeSpying(): void {
        isPaused = false;
        adapter.updateStatus("Resuming...");
        void sendNextSpy(currentTargetIndex, targetsList).catch((e: Error) => {
            adapter.updateStatus(`Error: ${e.message}`, true);
            finishSequence("Error");
        });
    }

    function stopSpying(): void {
        shouldStop = true;
        isPaused = false;
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
        adapter.setButtonState({
            startText: "Start Spying",
            startDisabled: false,
            pauseText: "Pause",
            pauseDisabled: true,
            stopDisabled: true,
        });
        startButtonState = "idle";
        adapter.updateStatus("Stopped");
    }

    function finishSequence(message: string): void {
        adapter.updateStatus(message);
        adapter.setButtonState({
            startText: "Start Spying",
            startDisabled: false,
            pauseText: "Pause",
            pauseDisabled: true,
            stopDisabled: true,
        });
        isPaused = false;
        shouldStop = false;
        startButtonState = "idle";
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
    }

    // ── Lifecycle ──────────────────────────────────────────────
    let uiReady = false;

    function tick(): void {
        if (uiReady) return;
        uiReady = true;
        ensureUI();
    }

    function openToolboxFromTower(): void {
        tick();
        openToolbox();
    }

    function destroy(): void {
        isPaused = false;
        shouldStop = true;
        startButtonState = "idle";
        if (pendingTimeout) {
            clearTimeout(pendingTimeout);
            pendingTimeout = null;
        }
        adapter.cleanup();
        uiReady = false;
    }

    return { tick, destroy, openToolbox: openToolboxFromTower };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createSilentSpySenderFeature = createSilentSpySenderFeature;