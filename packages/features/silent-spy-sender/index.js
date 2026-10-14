// packages/features/silent-spy-sender/index.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MIN_ATTACK_DELAY_MS = 700;

    /**
     * Silent Spy Sender — single-adapter feature.
     *
     * Owns: session token cache, target iteration, pause/resume/stop state,
     * GM_xmlhttpRequest round-trips, prefs storage, UI mounting.
     */
    function createSilentSpySenderFeature({ adapter, storage, gmXhr }) {
        const K = (suffix) => `silentSpySender.${suffix}`;

        // ── Prefs ──────────────────────────────────────────────────
        function loadBool(k, fallback = false) {
            const v = storage.get(K(k), null);
            return v === null ? fallback : !!v;
        }
        function saveBool(k, v) { storage.set(K(k), !!v); }
        function loadNum(k, fallback = 0) {
            const v = storage.get(K(k), null);
            return v === null ? fallback : parseInt(v, 10) || fallback;
        }
        function saveNum(k, v) { storage.set(K(k), Number(v)); }

        function isDebug() { return loadBool("debug", false); }
        function isFilterOn() { return loadNum("minPts", 500) > 0; }
        function getMinPts() { return loadNum("minPts", 500); }

        // ── Closed/open state ──────────────────────────────────────
        let _closed = false;
        function isClosed() { return _closed || loadBool("closed", false); }
        function markClosed() { _closed = true; saveBool("closed", true); }
        function markOpen() { _closed = false; saveBool("closed", false); }

        // ── Position ───────────────────────────────────────────────
        function loadPosition() {
            const saved = storage.get(K("position"), {}) || {};
            return { left: saved.left || "100px", top: saved.top || "100px" };
        }
        function savePosition(left, top) {
            storage.set(K("position"), { left, top });
        }

        // ── Run state ──────────────────────────────────────────────
        let isPaused = false;
        let shouldStop = false;
        let currentTargetIndex = 0;
        let targetsList = [];
        let pendingTimeout = null;

        // ── UI mount ───────────────────────────────────────────────
        function mountToolbox() {
            adapter.mountToolbox({
                // prefs
                loadNum,
                saveNum,
                loadBool,
                saveBool,
                loadPosition,
                savePosition,

                // button handlers
                onClose: () => {
                    markClosed();
                    adapter.detachHover();
                    adapter.ensureToggle(() => openToolbox());
                },
                onStart: () => {
                    const btn = adapter.IDS.btnStart;
                    const el = document.getElementById(btn);
                    if (!el) return;
                    if (el.textContent === "Start Spying") sendSpies();
                    else if (el.textContent === "Resume") resumeSpying();
                },
                onPauseToggle: () => {
                    const pause = document.getElementById(adapter.IDS.btnPause);
                    if (!pause) return;
                    if (pause.textContent === "Pause") {
                        pauseSpying();
                        pause.textContent = "Resume";
                        const start = document.getElementById(adapter.IDS.btnStart);
                        if (start) start.textContent = "Stop";
                    } else {
                        resumeSpying();
                        pause.textContent = "Pause";
                    }
                },
                onStop: () => stopSpying(),
            });

            // attach hover with feature-side callbacks
            adapter.attachHover({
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
            });
        }

        function ensureUI() {
            adapter.ensureStyles();
            if (isClosed()) {
                adapter.ensureToggle(() => openToolbox());
                return;
            }
            mountToolbox();
            adapter.ensureToggle(() => openToolbox());
        }

        function openToolbox() {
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
        function postHtml(url, data) {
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
                    onerror: reject,
                });
            });
        }

        // ── Send flow ──────────────────────────────────────────────
        function sendSpies() {
            const targets = adapter.parseTargetsFromUI();
            if (!targets.length) { adapter.updateStatus("No targets entered", true); return; }

            const spyCount = adapter.getSpyCount();
            if (spyCount <= 0) { adapter.updateStatus("Spy count must be > 0", true); return; }

            const vilnum = adapter.getVillageId();
            if (!vilnum) { adapter.updateStatus("Could not get village ID", true); return; }

            const token = adapter.getSessionToken();
            if (!token) { adapter.updateStatus("Could not find session token. Try refreshing.", true); return; }

            if (typeof gmXhr === "undefined") {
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

            shouldStop = false;
            isPaused = false;
            currentTargetIndex = 0;
            targetsList = targets;

            const multi = adapter.getMultiCount();
            adapter.updateProgress(0, targets.length * multi);
            adapter.updateStatus("Sending...");

            storage.set(K("token"), token);

            sendNextSpy(0, targets).catch((e) => {
                adapter.updateStatus(`Error: ${e.message}`, true);
                finishSequence("Error");
            });
        }

        async function sendNextSpy(index, targets) {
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
                const h = storage.get(K("token"), "");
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
                adapter.updateStatus(`Error: ${e.message}`, true);
                finishSequence("Error");
            }
        }

        async function performSequentialBurst(index, targets, targetX, targetY, spyCount, vilnum, multi, burstDelayMs, h) {
            const sendUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&sub=send`;
            let pCode = null;
            let confirmH = h;

            // ── Step 1: confirm page ─────────────────────────────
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
                if (errorEl?.textContent.trim()) throw new Error(errorEl.textContent.trim());

                const form = confirmDoc.querySelector("form");
                if (!form || !form.action) throw new Error("No confirmation form");

                const actionUrl = form.action;
                const pMatch = actionUrl.match(/[?&]p=([^&]+)/);
                pCode = pMatch ? pMatch[1] : "";
                if (!pCode) throw new Error("No p code");

                const hInput = confirmDoc.querySelector('input[name="h"]');
                if (hInput?.value) confirmH = hInput.value;
                else {
                    for (const script of confirmDoc.getElementsByTagName("script")) {
                        const text = script.textContent || "";
                        const m = text.match(/var\s+h\s*=\s*['"]([^'"]+)['"]/);
                        if (m?.[1]) { confirmH = m[1]; break; }
                    }
                }
            } catch (e) {
                adapter.updateStatus(`Error: ${e.message}`, true);
                scheduleNextTarget(index);
                return;
            }

            const confirmUrl = `${location.origin}/game.php?village=${vilnum}&s=build_barracks&m=command&a=sendTroop&p=${pCode}`;

            // ── Step 2: multi-send loop ──────────────────────────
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
                    if (sendError?.textContent.trim()) {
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
                    await new Promise(r => setTimeout(r, burstDelayMs));
                }
            }

            scheduleNextTarget(index);
        }

        function scheduleNextTarget(currentIndex) {
            if (shouldStop) { finishSequence("Stopped"); return; }
            if (isPaused) return;

            pendingTimeout = setTimeout(() => {
                pendingTimeout = null;
                sendNextSpy(currentIndex + 1, targetsList).catch((e) => {
                    adapter.updateStatus(`Error: ${e.message}`, true);
                    finishSequence("Error");
                });
            }, MIN_ATTACK_DELAY_MS);
        }

        function pauseSpying() {
            isPaused = true;
            adapter.updateStatus("Paused");
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                pendingTimeout = null;
            }
        }

        function resumeSpying() {
            isPaused = false;
            adapter.updateStatus("Resuming...");
            sendNextSpy(currentTargetIndex, targetsList).catch((e) => {
                adapter.updateStatus(`Error: ${e.message}`, true);
                finishSequence("Error");
            });
        }

        function stopSpying() {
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
            adapter.updateStatus("Stopped");
        }

        function finishSequence(message) {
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
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                pendingTimeout = null;
            }
        }

        // ── Lifecycle ──────────────────────────────────────────────
        let uiReady = false;

        function tick() {
            if (uiReady) return;
            uiReady = true;
            ensureUI();
        }

        function openToolboxFromTower() {
            tick();
            openToolbox();
        }

        function destroy() {
            isPaused = false;
            shouldStop = true;
            if (pendingTimeout) {
                clearTimeout(pendingTimeout);
                pendingTimeout = null;
            }
            adapter.cleanup();
            uiReady = false;
        }

        return { tick, openToolbox: openToolboxFromTower, destroy };
    }

    Core.Features = Core.Features || {};
    Core.Features.createSilentSpySenderFeature = createSilentSpySenderFeature;
})();