// packages/adapter-kingsage/scr/auto-rename-attacks.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const PANEL_ID = "ara_panel";
    const STYLE_ID = "ara_style";
    const STATUS_ID = "ara_status";
    const LOG_ID = "ara_log";

    // ── Language detection ─────────────────────────────────────────
    function detectLang() {
        const h1 = document.querySelector("h1");
        if (h1 && /\bAttacks\b/i.test(h1.textContent)) return "en";
        return "cs";
    }

    // ── URL helpers ────────────────────────────────────────────────
    function getCurrentVillageId() {
        try { return new URL(location.href).searchParams.get("village") || ""; }
        catch { return ""; }
    }

    function getAvSuffix() {
        try {
            const m = location.href.match(/[?&]av=([^&]+)/);
            return m ? "&av=" + m[1] : "";
        } catch { return ""; }
    }

    function urlParam(url, key) {
        const m = String(url || "").match(new RegExp("[?&]" + key + "=([^&]+)"));
        return m ? decodeURIComponent(m[1]) : null;
    }

    // ── Text helpers ───────────────────────────────────────────────
    function sanitise(s) {
        return String(s || "").replace(/\s+/g, " ").trim().substring(0, 80);
    }

    function parseCoords(text) {
        const m = String(text || "").match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
        return m ? m[1].padStart(3, "0") + "|" + m[2].padStart(3, "0") : null;
    }

    function normalizeTime(t) {
        const parts = t.split(":");
        return String(parseInt(parts[0], 10)).padStart(2, "0") + ":" + parts[1] + ":" + parts[2];
    }

    // ── Attacks page parsing ───────────────────────────────────────
    /**
     * Parse the "overview_villages&m=6&subtype=attacks" page.
     * Returns Array<Attack> where Attack = { commandId, currentLabel,
     * srcCoords, tgtCoords, originName, arrivalTimestamp }.
     */
    function parseAttacksPage(html, pageServerTime) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const tables = doc.querySelectorAll("table.borderlist");
        const out = [];
        const candidates = [];

        // The attacks table is usually tables[3], but be defensive.
        if (tables[3]) candidates.push(tables[3]);
        for (let i = 0; i < tables.length; i++) {
            if (i !== 3) candidates.push(tables[i]);
        }

        for (const tbl of candidates) {
            const rows = tbl.querySelectorAll("tr");
            let found = 0;

            for (let r = 1; r < rows.length; r++) {
                const tds = rows[r].querySelectorAll("td");
                if (tds.length < 5 || tds[0].getAttribute("colspan")) continue;

                const cmdA = tds[0].querySelector("a[href*='id=']");
                if (!cmdA) continue;

                const commandId = urlParam(cmdA.getAttribute("href"), "id");
                if (!commandId) continue;

                const labelSpan = tds[0].querySelector("span[id^='qeText']");
                const currentLabel = labelSpan
                    ? (labelSpan.getAttribute("title") || labelSpan.textContent || "").trim()
                    : (tds[0].textContent || "").trim().split(/\s+/)[0] || "Attack";

                const tgtCoords = parseCoords(tds[1].textContent);

                const originLinks = tds[2].querySelectorAll("a");
                let originName = "";
                let srcCoords = "";

                if (originLinks.length >= 1) {
                    originName = (
                        originLinks[0].getAttribute("title") ||
                        originLinks[0].textContent ||
                        ""
                    ).trim();
                }
                if (originLinks.length >= 2) {
                    srcCoords =
                        parseCoords(originLinks[1].textContent) ||
                        parseCoords(tds[2].textContent);
                } else {
                    srcCoords = parseCoords(tds[2].textContent);
                }

                let remaining = 0;
                const timeSpan = tds[4].querySelector("span[time]");
                if (timeSpan) {
                    remaining = parseInt(timeSpan.getAttribute("time"), 10) || 0;
                } else {
                    const m = (tds[4].textContent || "").match(/(\d+):(\d+):(\d+)/);
                    if (m) remaining = +m[1] * 3600 + +m[2] * 60 + +m[3];
                }

                if (!commandId || !srcCoords || !tgtCoords || remaining <= 0) continue;

                out.push({
                    commandId,
                    currentLabel,
                    srcCoords,
                    tgtCoords,
                    originName,
                    arrivalTimestamp: Math.floor(pageServerTime + remaining),
                });
                found++;
            }

            if (found > 0) break;
        }
        return out;
    }

    /**
     * Extract the server timestamp from a fetched page's HTML.
     * Falls back to the live DOM's #servertime, then to Date.now().
     */
    function extractServerTime(html) {
        const m = html.match(/id="servertime"[^>]*time="(\d+)"/);
        if (m) return parseInt(m[1], 10);

        const live = document.getElementById("servertime");
        const t = live ? parseInt(live.getAttribute("time"), 10) : 0;
        return t || Math.floor(Date.now() / 1000);
    }

    /**
     * Parse the maximum "start=" pagination offset from an attacks page.
     */
    function extractMaxStart(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        let maxStart = 0;
        for (const a of doc.querySelectorAll('a[href*="start="]')) {
            const s = urlParam(a.getAttribute("href"), "start");
            if (s) maxStart = Math.max(maxStart, parseInt(s, 10));
        }
        return maxStart;
    }

    /**
     * Extract exact arrival time (HH:MM:SS) from a command detail page.
     * Returns null if not found.
     */
    function parseExactArrival(html) {
        let m = html.match(/at\s+(\d{1,2}:\d{2}:\d{2})\s+O'Clock/i);
        if (m) return normalizeTime(m[1]);
        m = html.match(/v\s+(\d{1,2}:\d{2}:\d{2})(?:\s+hodin)?/i);
        if (m) return normalizeTime(m[1]);
        return null;
    }

    // ── URLs ───────────────────────────────────────────────────────
    function attacksListUrl() {
        const vid = getCurrentVillageId();
        return "/game.php?village=" + vid +
            "&s=overview_villages&m=6&type=all&subtype=attacks" + getAvSuffix();
    }

    function commandDetailUrl(commandId) {
        const vid = getCurrentVillageId();
        return "/game.php?village=" + vid +
            "&s=info_command&id=" + commandId + getAvSuffix();
    }

    function renameCommandUrl(commandId) {
        return "/zjax.php?func=renamecommand&fclass=game&id=" +
            encodeURIComponent(commandId) + "&type=2" + getAvSuffix();
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const s = document.createElement("style");
        s.id = STYLE_ID;
        s.textContent = `
            #${PANEL_ID}{position:fixed;left:58px;top:165px;z-index:99999;width:380px;background:#1c2230;border:1px solid #2a7abf;border-radius:8px;font:12px Verdana,Arial,sans-serif;color:#eee;box-shadow:0 8px 30px rgba(0,0,0,.6);display:none;}
            .ara-bar{background:#1a4a6b;padding:8px 12px;border-radius:7px 7px 0 0;cursor:move;display:flex;align-items:center;justify-content:space-between;user-select:none;font-weight:700;font-size:13px;}
            .ara-x{cursor:pointer;font-size:16px;line-height:1;padding:0 2px}.ara-x:hover{color:#aaddff}
            .ara-body{padding:10px 12px}
            .ara-info{font-size:11px;color:#8ab;margin-bottom:8px;padding:6px 8px;background:rgba(42,122,191,.10);border-radius:4px;line-height:1.5;}
            .ara-msg{font-size:11px;color:#aaa;margin-bottom:10px;padding:6px 8px;background:rgba(255,255,255,.04);border-radius:4px;min-height:16px;line-height:1.4;word-break:break-word;}
            .ara-btns{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap;}
            .ara-b{padding:6px 10px;border-radius:5px;cursor:pointer;font:700 11px Verdana,Arial,sans-serif;user-select:none;}
            .ara-bg{background:#1a6b3a;border:1px solid #22c55e;color:#fff}.ara-bg:hover{background:#1e854a}
            .ara-by{background:#6b5c1a;border:1px solid #d4aa00;color:#fff}.ara-by:hover{background:#856e1e}
            .ara-br{background:#1a4a6b;border:1px solid #2a7abf;color:#fff}.ara-br:hover{background:#1e5a85}
            .ara-bw{background:#3a1a1a;border:1px solid #6b2a2a;color:#ccc}.ara-bw:hover{background:#4a2020}
            .ara-log-label{font-size:10px;color:#667;margin-bottom:4px;text-transform:uppercase;letter-spacing:.5px}
            .ara-log{max-height:160px;overflow-y:auto;background:rgba(0,0,0,.2);border-radius:4px;padding:6px;}
            .ara-lrow{font-size:10px;color:#bbb;padding:2px 0;border-bottom:1px solid rgba(255,255,255,.04);line-height:1.4}.ara-lrow:last-child{border-bottom:none}
            .ara-lts{color:#567;margin-right:5px}
        `;
        document.head.appendChild(s);
    }

    // ── Panel ──────────────────────────────────────────────────────
    /**
     * Mount the panel.
     *
     * @param {Object} opts
     *   {
     *     strings: { panelTitle, infoText, status, start, stop, runNow, clearMemory, logLabel, noRenames },
     *     isRunning: () => boolean,
     *     onStart, onStop, onRunNow, onClearMemory,
     *     onClose,    // feature flips its own panelOpen flag
     *     loadPosition: () => { left, top },
     *     savePosition: (left, top) => void,
     *     getLog: () => Array<{ t, m }>,
     *   }
     * @returns {Object} handles
     */
    function mountPanel(opts) {
        ensureStyles();

        document.getElementById(PANEL_ID)?.remove();

        const panel = document.createElement("div");
        panel.id = PANEL_ID;

        const bar = document.createElement("div");
        bar.className = "ara-bar";
        bar.innerHTML = "<span>" + opts.strings.panelTitle + "</span>";
        const xBtn = document.createElement("span");
        xBtn.className = "ara-x";
        xBtn.textContent = "✕";
        xBtn.addEventListener("click", () => opts.onClose());
        bar.appendChild(xBtn);

        const body = document.createElement("div");
        body.className = "ara-body";

        const info = document.createElement("div");
        info.className = "ara-info";
        info.textContent = opts.strings.infoText;
        body.appendChild(info);

        const msg = document.createElement("div");
        msg.id = STATUS_ID;
        msg.className = "ara-msg";
        msg.textContent = opts.strings.status || "";
        body.appendChild(msg);

        const btns = document.createElement("div");
        btns.className = "ara-btns";

        const startBtn = document.createElement("div");
        startBtn.id = "ara_startbtn";
        const running = opts.isRunning();
        startBtn.className = "ara-b " + (running ? "ara-by" : "ara-bg");
        startBtn.textContent = running ? opts.strings.stop : opts.strings.start;
        startBtn.addEventListener("click", () => {
            if (opts.isRunning()) opts.onStop();
            else opts.onStart();
        });

        const nowBtn = document.createElement("div");
        nowBtn.className = "ara-b ara-br";
        nowBtn.textContent = opts.strings.runNow;
        nowBtn.addEventListener("click", () => opts.onRunNow());

        const clearBtn = document.createElement("div");
        clearBtn.className = "ara-b ara-bw";
        clearBtn.textContent = opts.strings.clearMemory;
        clearBtn.addEventListener("click", () => opts.onClearMemory());

        btns.append(startBtn, nowBtn, clearBtn);
        body.appendChild(btns);

        const logLabel = document.createElement("div");
        logLabel.className = "ara-log-label";
        logLabel.textContent = opts.strings.logLabel;

        const logDiv = document.createElement("div");
        logDiv.id = LOG_ID;
        logDiv.className = "ara-log";

        body.append(logLabel, logDiv);
        panel.append(bar, body);
        document.body.appendChild(panel);

        // ── Restore position ───────────────────────────────────────
        const saved = opts.loadPosition();
        if (saved.left && saved.top) {
            panel.style.left = saved.left;
            panel.style.top = saved.top;
        }

        // ── Drag-to-move ───────────────────────────────────────────
        let ox = 0, oy = 0, sx = 0, sy = 0;
        let onMove = null;
        let onUp = null;

        const onDown = (e) => {
            if (e.button !== 0 || e.target.classList.contains("ara-x")) return;
            const r = panel.getBoundingClientRect();
            ox = e.clientX - r.left;
            oy = e.clientY - r.top;
            sx = e.clientX;
            sy = e.clientY;

            onMove = (ev) => {
                if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) < 5) return;
                panel.style.left = ev.clientX - ox + "px";
                panel.style.top = ev.clientY - oy + "px";
                panel.style.right = panel.style.bottom = "auto";
            };
            onUp = () => {
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
                opts.savePosition(panel.style.left, panel.style.top);
                onMove = null;
                onUp = null;
            };
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
        };
        bar.addEventListener("mousedown", onDown);

        return {
            panel,

            show() { panel.style.display = "block"; },
            hide() { panel.style.display = "none"; },
            isVisible() { return panel.style.display !== "none"; },

            setStatus(text) {
                const e = document.getElementById(STATUS_ID);
                if (e) e.textContent = text;
            },

            setButtonState(running) {
                const b = document.getElementById("ara_startbtn");
                if (!b) return;
                b.textContent = running ? opts.strings.stop : opts.strings.start;
                b.className = "ara-b " + (running ? "ara-by" : "ara-bg");
            },

            renderLog() {
                const e = document.getElementById(LOG_ID);
                if (!e) return;
                try {
                    const log = opts.getLog();
                    e.innerHTML = log.slice().reverse().map((entry) => {
                        const ts = new Date(entry.t)
                            .toLocaleTimeString("en-GB", { hour12: false });
                        return `<div class="ara-lrow"><span class="ara-lts">${ts}</span> ${entry.m}</div>`;
                    }).join("") ||
                        `<div style="color:#555">${opts.strings.noRenames}</div>`;
                } catch {
                    e.innerHTML = "";
                }
            },

            _detachDrag() {
                bar.removeEventListener("mousedown", onDown);
                if (onMove) document.removeEventListener("mousemove", onMove);
                if (onUp) document.removeEventListener("mouseup", onUp);
            },
        };
    }

    // ── Cleanup ────────────────────────────────────────────────────
    let _activeHandles = null;

    function setActiveHandles(h) { _activeHandles = h; }
    function getActiveHandles() { return _activeHandles; }

    function cleanup() {
        if (_activeHandles) {
            try { _activeHandles._detachDrag(); } catch { }
            _activeHandles = null;
        }
        document.getElementById(PANEL_ID)?.remove();
        document.getElementById(STYLE_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.autoRenameAttacks = {
        PANEL_ID,

        detectLang,

        // URL helpers
        getCurrentVillageId,
        getAvSuffix,
        attacksListUrl,
        commandDetailUrl,
        renameCommandUrl,

        // text utils
        sanitise,
        parseCoords,

        // parsers
        parseAttacksPage,
        extractServerTime,
        extractMaxStart,
        parseExactArrival,

        // UI
        ensureStyles,
        mountPanel,
        setActiveHandles,
        getActiveHandles,
        cleanup,
    };
})();