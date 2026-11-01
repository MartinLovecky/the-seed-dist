// packages/attack-spam/attack-spam-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "attackSpam";
    const MIN_ATTACK_DELAY_MS = 700;

    /**
     * attackSpam — single-adapter feature.
     *
     * Sends bursts of attacks to coordinates on an interval.
     * Adapter owns DOM + scraping; feature owns state + network + timer loop.
     */
    function createAttackSpamFeature({ adapter, modules }) {
        let started = false;
        let isPaused = false;
        let shouldStop = false;
        let currentTargetIndex = 0;
        let targetsList = [];
        let pendingTimeout = null;
        let loopCount = 0;
        let handles = null;

        // ── Storage helpers ────────────────────────────────────────
        const loadNum = (key, fb = 0) => modules.getModuleData(MOD_ID, key, fb);
        const saveNum = (key, v) => modules.setModuleData(MOD_ID, key, v);
        const loadStr = (key, fb = "") => modules.getModuleData(MOD_ID, key, fb);
        const saveStr = (key, v) => modules.setModuleData(MOD_ID, key, v);

        // ── Session token (cached) ─────────────────────────────────
        function getH() {
            const fresh = adapter.getSessionToken();
            if (fresh) {
                saveStr("token", fresh);
                return fresh;
            }
            return loadStr("token", "");
        }

        // ── Utility ────────────────────────────────────────────────
        function shuffleArray(arr) {
            const a = [...arr];
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        }

        function buildFormData(troops, tx, ty, h) {
            const form = new URLSearchParams();
            form.append("h", String(h || ""));
            for (const k in troops) {
                if (!Object.prototype.hasOwnProperty.call(troops, k)) continue;
                const v = parseInt(String(troops[k] || 0), 10);
                if (Number.isFinite(v) && v > 0) form.append(k, String(v));
            }
            form.append("send_x", String(tx));
            form.append("send_y", String(ty));
            form.append("attack", "Attack");
            return form;
        }

        function extractConfirmInfo(html) {
            try {
                const doc = new DOMParser().parseFromString(html, "text/html");
                const err = doc.querySelector(".error");
                if (err && err.textContent)
                    return { p: "", hConfirm: "", error: err.textContent.trim() };

                const form = doc.querySelector("form");
                if (!form || !form.action) return { p: "", hConfirm: "", error: "" };

                const u = new URL(form.action, location.origin);
                const p = u.searchParams.get("p") || "";
                const hInput = doc.querySelector('input[name="h"]');
                const hConfirm = hInput?.value ? String(hInput.value).trim() : "";

                return { p, hConfirm, error: "" };
            } catch {
                return { p: "", hConfirm: "", error: "Parse error" };
            }
        }

        function isOutOfTroopsError(text) {
            const t = text.toLowerCase();
            return (
                t.includes("troops") ||
                t.includes("unit") ||
                t.includes("enough") ||
                t.includes("verfügbar") ||
                t.includes("truppen")
            );
        }

        // ── Control flow ───────────────────────────────────────────
        function pauseSequence() {
            isPaused = true;
            adapter.setStatus("Paused");
            adapter.updatePauseLabel(true);
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                pendingTimeout = null;
            }
        }

        function resumeSequence() {
            if (!isPaused) return;
            isPaused = false;
            adapter.setStatus("Resuming...");
            adapter.updatePauseLabel(false);
            sendTarget(currentTargetIndex);
        }

        function stopSequence() {
            shouldStop = true;
            isPaused = false;
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                pendingTimeout = null;
            }
            finishSequence("Stopped.");
        }

        function finishSequence(message) {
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

        function scheduleNextTarget(currentIndex, intervalSec) {
            if (shouldStop) { finishSequence("Stopped."); return; }
            if (isPaused) return;

            const delayMs = Math.max(MIN_ATTACK_DELAY_MS, (intervalSec || 0) * 1000);
            pendingTimeout = setTimeout(() => {
                pendingTimeout = null;
                sendTarget(currentIndex + 1);
            }, delayMs);
        }

        // ── Start ──────────────────────────────────────────────────
        async function startSequence() {
            const targets = adapter.readCoords();
            if (!targets.length) {
                adapter.setStatus("No targets entered.", true);
                return;
            }

            const vilnum = adapter.getVillageId();
            if (!vilnum) {
                adapter.setStatus("Could not get village ID.", true);
                return;
            }

            const troops = adapter.readTroops();
            if (!Object.values(troops).some((v) => v > 0)) {
                adapter.setStatus("No troops selected (all 0).", true);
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
                doRandomize ? "randomized" : null,
                doLoop ? "looping" : null,
            ].filter(Boolean).join(", ");
            adapter.setStatus(labels ? `Starting (${labels})...` : "Starting...");

            await sendTarget(0);
        }

        // ── Send loop ──────────────────────────────────────────────
        async function sendTarget(targetIndex) {
            currentTargetIndex = targetIndex;

            if (shouldStop) { finishSequence("Stopped."); return; }
            if (isPaused) return;

            if (targetIndex >= targetsList.length) {
                const doLoop = adapter.isLoopOn();
                if (doLoop) {
                    loopCount++;
                    const doRandomize = adapter.isRandomizeOn();
                    if (doRandomize) targetsList = shuffleArray(targetsList);
                    currentTargetIndex = 0;
                    adapter.setProgress(0, targetsList.length * adapter.readMultiCount());
                    adapter.setStatus(`Loop #${loopCount + 1} starting...`);
                    await sendTarget(0);
                    return;
                }
                adapter.setProgress(1, 1);
                finishSequence("All attacks completed.");
                return;
            }

            const line = targetsList[targetIndex] || "";
            if (!line.includes("|")) {
                scheduleNextTarget(targetIndex, 0);
                return;
            }

            const [txStr, tyStr] = line.split("|");
            const tx = Number(txStr.trim());
            const ty = Number(tyStr.trim());
            if (!Number.isFinite(tx) || !Number.isFinite(ty)) {
                adapter.setStatus(`Invalid coords: ${line}`, true);
                scheduleNextTarget(targetIndex, 0);
                return;
            }

            const vilnum = adapter.getVillageId();
            if (!vilnum) { finishSequence("Village ID missing."); return; }

            const troops = adapter.readTroops();
            const multi = adapter.readMultiCount();
            const intervalSec = adapter.readInterval();

            const h = getH();
            if (!h) {
                adapter.setStatus("Token (h) missing. Refresh any page.", true);
                finishSequence("Token missing.");
                return;
            }

            const base = location.origin;
            const sendUrl = `${base}/game.php?village=${encodeURIComponent(vilnum)}&s=build_barracks&m=command&sub=send`;

            try {
                adapter.setStatus(`Preparing burst to ${tx}|${ty}...`);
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
                        finishSequence(`Out of troops: ${info.error}`);
                        return;
                    }
                    adapter.setStatus(`Error: ${info.error}`, true);
                    scheduleNextTarget(targetIndex, intervalSec);
                    return;
                }

                if (!info.p) {
                    const total = targetsList.length * multi;
                    const sent = targetIndex * multi + 1;
                    adapter.setProgress(sent, total);
                    adapter.setStatus(`Sent 1/${multi} to ${tx}|${ty}`);
                    scheduleNextTarget(targetIndex, intervalSec);
                    return;
                }

                const hConfirm = info.hConfirm || h;
                const confirmUrl = `${base}/game.php?village=${encodeURIComponent(vilnum)}&s=build_barracks&m=command&a=sendTroop&p=${encodeURIComponent(info.p)}`;
                const total = targetsList.length * multi;

                for (let i = 0; i < multi; i++) {
                    if (shouldStop) { finishSequence("Stopped."); return; }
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
                    if (finalErrorEl && finalErrorEl.textContent.trim()) {
                        adapter.setStatus(`❌ Attack failed: ${finalErrorEl.textContent.trim()}`, true);
                        finishSequence("Stopped – attack failed");
                        return;
                    }

                    const sent = targetIndex * multi + (i + 1);
                    adapter.setProgress(sent, total);
                    adapter.setStatus(`Sent ${i + 1}/${multi} to ${tx}|${ty}`);

                    if (i + 1 < multi) {
                        await new Promise((r) => setTimeout(r, MIN_ATTACK_DELAY_MS));
                    }
                }

                scheduleNextTarget(targetIndex, intervalSec);
            } catch (e) {
                adapter.setStatus("Error sending attack (network/parse).", true);
                scheduleNextTarget(targetIndex, intervalSec);
            }
        }

        // ── UI lifecycle ───────────────────────────────────────────
        function ensureUI() {
            if (handles) return;
            handles = adapter.mountToolbox({
                savedPosition: {
                    left: loadStr("posX", ""),
                    top: loadStr("posY", ""),
                },
                handlers: {
                    onStart: startSequence,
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
            adapter.setHandles(handles);
        }

        function openToolbox() {
            ensureUI();
            adapter.showToolbox();
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick() {
            if (!modules.isEnabled(MOD_ID)) {
                if (started) destroy();
                started = false;
                return;
            }
            if (!started) {
                started = true;
                ensureUI();
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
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

    Core.Features = Core.Features || {};
    Core.Features.createAttackSpamFeature = createAttackSpamFeature;
})();