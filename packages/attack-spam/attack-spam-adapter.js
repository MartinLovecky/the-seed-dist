// packages/adapter-kingsage/src/attack-spam.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const TOOLBOX_ID = "seed_attackSpam_toolbox";
    const STYLE_ID = "seed_attackSpam_style";

    const IDS = {
        toolbox: TOOLBOX_ID,
        status: "seed_attackSpam_status",
        progressBar: "seed_attackSpam_progress_bar",
        btnAttack: "seed_attackSpam_attack_btn",
        btnPause: "seed_attackSpam_pause_btn",
        btnStop: "seed_attackSpam_stop_btn",
        coords: "seed_attackSpam_coords",
        hours: "seed_attackSpam_hours",
        mins: "seed_attackSpam_mins",
        secs: "seed_attackSpam_secs",
        multiCount: "seed_attackSpam_multi_count",
        randomize: "seed_attackSpam_randomize",
        loop: "seed_attackSpam_loop",
    };

    const TROOP_TYPES = [
        { name: "Farmer's militia", field: "farmer" },
        { name: "Templar", field: "sword" },
        { name: "Squire", field: "spear" },
        { name: "Berserker", field: "axe" },
        { name: "Long-bow", field: "bow" },
        { name: "Spy", field: "spy" },
        { name: "Crusader", field: "light" },
        { name: "Black knight", field: "heavy" },
        { name: "Battering ram", field: "ram" },
        { name: "Trebuchet", field: "kata" },
        { name: "Count", field: "snob" },
    ];

    function el(id) { return document.getElementById(id); }

    // ── Session token scraping ─────────────────────────────────────
    function getSessionToken() {
        try { if (window.csrf_token) return window.csrf_token; } catch { }

        const hInputs = document.querySelectorAll('input[name="h"]');
        if (hInputs.length > 0) return hInputs[0].value;

        for (const form of document.querySelectorAll("form")) {
            for (const input of form.querySelectorAll('input[type="hidden"]')) {
                if (input.name === "h") return input.value;
            }
        }

        const html = document.documentElement.innerHTML;
        const matches = [
            html.match(/name="h"\s+value="([^"]+)"/),
            html.match(/csrf_token\s*=\s*['"]([^'"]+)['"]/),
            html.match(/var\s+h\s*=\s*['"]([^'"]+)['"]/),
            html.match(/h:\s*['"]([^'"]+)['"]/),
            html.match(/authenticity_token\s*=\s*['"]([^'"]+)['"]/),
        ];
        for (const m of matches) if (m && m[1]) return m[1];

        for (const script of document.getElementsByTagName("script")) {
            const text = script.textContent || script.innerText;
            if (!text) continue;
            const patterns = [
                /['"]h['"]\s*:\s*['"]([^'"]+)['"]/,
                /['"]csrf_token['"]\s*:\s*['"]([^'"]+)['"]/,
                /['"]token['"]\s*:\s*['"]([^'"]+)['"]/,
                /h\s*=\s*['"]([^'"]+)['"]/,
                /csrf_token\s*=\s*['"]([^'"]+)['"]/,
                /token\s*=\s*['"]([^'"]+)['"]/,
            ];
            for (const p of patterns) {
                const m = text.match(p);
                if (m && m[1]) return m[1];
            }
        }
        return null;
    }

    // ── Village ID scraping ────────────────────────────────────────
    function getVillageId() {
        try {
            const m = location.href.match(/[?&]village=(\d+)/);
            if (m && m[1]) return m[1];
        } catch { }
        try {
            if (window.game_data?.village?.id)
                return String(window.game_data.village.id);
        } catch { }
        return "";
    }

    // ── Progress + status ──────────────────────────────────────────
    function setStatus(message, isError = false) {
        const e = el(IDS.status);
        if (!e) return;
        e.textContent = message;
        e.classList.remove("is-err", "is-ok");
        e.classList.add(isError ? "is-err" : "is-ok");
    }

    function setProgress(current, total) {
        const bar = el(IDS.progressBar);
        if (!bar) return;
        const pct = total > 0 ? (current / total) * 100 : 0;
        bar.style.width = Math.max(0, Math.min(100, pct)) + "%";
    }

    function setButtons(running) {
        const a = el(IDS.btnAttack);
        const p = el(IDS.btnPause);
        const s = el(IDS.btnStop);
        if (a) {
            a.disabled = running;
            a.textContent = running ? "Attacking..." : "Start Attack";
        }
        if (p) { p.disabled = !running; p.textContent = "Pause"; }
        if (s) s.disabled = !running;
    }

    function updatePauseLabel(paused) {
        const p = el(IDS.btnPause);
        if (p) p.textContent = paused ? "Resume" : "Pause";
    }

    // ── UI construction ────────────────────────────────────────────
    function ensureStyles() {
        // Styles bundled in src/ui/styles/adapters/attack-spam.css
        /* no-op */
    }

    function mountToolbox({ handlers, savedPosition }) {
        ensureStyles();
        if (el(TOOLBOX_ID)) return null;

        const box = document.createElement("div");
        box.id = TOOLBOX_ID;

        const header = document.createElement("div");
        header.className = "hdr";
        header.innerHTML = `
            <span class="title">⚔️ Command-Center</span>
            <span class="close">×</span>
        `;
        box.appendChild(header);

        const content = document.createElement("div");
        content.className = "content";

        const hint = document.createElement("div");
        hint.className = "hint";
        hint.textContent = "Works from ANY page.";
        content.appendChild(hint);

        const coordsLabel = document.createElement("div");
        coordsLabel.className = "section-label";
        coordsLabel.textContent = "Target coordinates (one per line: xxx|yyy)";
        content.appendChild(coordsLabel);

        const coords = document.createElement("textarea");
        coords.id = IDS.coords;
        coords.placeholder = "498|521\n498|515\n496|518";
        content.appendChild(coords);

        const unitsWrap = document.createElement("div");
        unitsWrap.className = "units";
        TROOP_TYPES.forEach((t) => {
            const lbl = document.createElement("div");
            lbl.textContent = t.name;
            const inp = document.createElement("input");
            inp.type = "number";
            inp.min = "0";
            inp.value = "0";
            inp.dataset.field = t.field;
            unitsWrap.appendChild(lbl);
            unitsWrap.appendChild(inp);
        });
        content.appendChild(unitsWrap);

        const row1 = document.createElement("div");
        row1.className = "inline";
        row1.innerHTML = `
            <span style="font-weight:700;">Interval:</span>
            <input id="${IDS.hours}" type="number" min="0" value="0" title="Hours"><span>h</span>
            <input id="${IDS.mins}" type="number" min="0" value="0" title="Minutes"><span>m</span>
            <input id="${IDS.secs}" type="number" min="0" value="1" title="Seconds"><span>s</span>
        `;
        content.appendChild(row1);

        const row2 = document.createElement("div");
        row2.className = "inline";
        row2.innerHTML = `
            <span style="font-weight:700;">Multi:</span>
            <input id="${IDS.multiCount}" type="number" min="1" value="1" title="Attacks per target">
            <span style="opacity:.85;">x</span>
        `;
        content.appendChild(row2);

        const row4 = document.createElement("div");
        row4.className = "inline";
        row4.innerHTML = `
            <label>
                <input id="${IDS.randomize}" type="checkbox" checked>
                <span><b>Randomize</b> (shuffle target order)</span>
            </label>
        `;
        content.appendChild(row4);

        const row5 = document.createElement("div");
        row5.className = "inline";
        row5.innerHTML = `
            <label>
                <input id="${IDS.loop}" type="checkbox">
                <span><b>Loop</b> (repeat until stopped or out of troops)</span>
            </label>
        `;
        content.appendChild(row5);

        const btnRow = document.createElement("div");
        btnRow.className = "btnrow";

        const btnAttack = document.createElement("button");
        btnAttack.id = IDS.btnAttack;
        btnAttack.textContent = "Start Attack";
        btnAttack.addEventListener("click", () => {
            if (!btnAttack.disabled) handlers.onStart();
        });

        const btnPause = document.createElement("button");
        btnPause.id = IDS.btnPause;
        btnPause.textContent = "Pause";
        btnPause.disabled = true;
        btnPause.addEventListener("click", () => handlers.onPauseToggle());

        const btnStop = document.createElement("button");
        btnStop.id = IDS.btnStop;
        btnStop.textContent = "Stop";
        btnStop.disabled = true;
        btnStop.addEventListener("click", () => handlers.onStop());

        btnRow.append(btnAttack, btnPause, btnStop);
        content.appendChild(btnRow);

        const status = document.createElement("div");
        status.id = IDS.status;
        content.appendChild(status);

        const barOuter = document.createElement("div");
        barOuter.className = "barOuter";
        const bar = document.createElement("div");
        bar.id = IDS.progressBar;
        barOuter.appendChild(bar);
        content.appendChild(barOuter);

        box.appendChild(content);

        // Restore position
        if (savedPosition && savedPosition.left && savedPosition.top) {
            box.style.left = savedPosition.left;
            box.style.top = savedPosition.top;
        } else {
            box.style.left = "120px";
            box.style.top = "120px";
        }

        document.body.appendChild(box);

        // ── Drag handling ──────────────────────────────────────────
        let dragging = false, offsetX = 0, offsetY = 0;

        const onDown = (e) => {
            if (e.target && e.target.classList.contains("close")) return;
            dragging = true;
            offsetX = e.clientX - box.offsetLeft;
            offsetY = e.clientY - box.offsetTop;
        };
        const onMove = (e) => {
            if (!dragging) return;
            box.style.left = e.clientX - offsetX + "px";
            box.style.top = e.clientY - offsetY + "px";
        };
        const onUp = () => {
            if (!dragging) return;
            dragging = false;
            handlers.onSavePosition(box.style.left, box.style.top);
        };

        header.addEventListener("mousedown", onDown);
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);

        header.querySelector(".close").addEventListener("click", () => {
            handlers.onClose();
        });

        return {
            box,
            _detachDrag() {
                header.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
            },
        };
    }

    // ── Value readers ──────────────────────────────────────────────
    function readCoords() {
        const raw = String(el(IDS.coords)?.value || "");
        return raw.split("\n").map((s) => s.trim()).filter(Boolean);
    }

    function readTroops() {
        const box = el(TOOLBOX_ID);
        if (!box) return {};
        const out = {};
        box.querySelectorAll('input[type="number"][data-field]').forEach((inp) => {
            const f = inp.dataset.field;
            const n = parseInt(String(inp.value || "0"), 10);
            out[f] = Number.isFinite(n) && n > 0 ? n : 0;
        });
        return out;
    }

    function readInterval() {
        const hh = Math.max(0, parseInt(el(IDS.hours)?.value, 10) || 0);
        const mm = Math.max(0, parseInt(el(IDS.mins)?.value, 10) || 0);
        const ss = Math.max(0, parseInt(el(IDS.secs)?.value, 10) || 0);
        return hh * 3600 + mm * 60 + ss;
    }

    function readMultiCount() {
        return Math.max(1, parseInt(el(IDS.multiCount)?.value, 10) || 1);
    }

    function isRandomizeOn() {
        return !!el(IDS.randomize)?.checked;
    }

    function isLoopOn() {
        return !!el(IDS.loop)?.checked;
    }

    // ── Toolbox visibility ─────────────────────────────────────────
    function toggleVisibility() {
        const box = el(TOOLBOX_ID);
        if (box) box.classList.toggle("seed-cc-visible");
    }

    function showToolbox() {
        const box = el(TOOLBOX_ID);
        if (box) box.classList.add("seed-cc-visible");
    }

    // ── Cleanup ────────────────────────────────────────────────────
    let _handles = null;
    function setHandles(h) { _handles = h; }

    function cleanup() {
        if (_handles) {
            try { _handles._detachDrag(); } catch { }
            _handles = null;
        }
        el(TOOLBOX_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.attackSpam = {
        IDS,
        TROOP_TYPES,

        // Auth + scraping
        getSessionToken,
        getVillageId,

        // UI updates
        setStatus,
        setProgress,
        setButtons,
        updatePauseLabel,

        // UI construction
        ensureStyles,
        mountToolbox,

        // Readers
        readCoords,
        readTroops,
        readInterval,
        readMultiCount,
        isRandomizeOn,
        isLoopOn,

        // Visibility
        toggleVisibility,
        showToolbox,

        // Lifecycle
        setHandles,
        cleanup,
    };
})();