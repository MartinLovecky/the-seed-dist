// packages/attack-planner/attack-planner-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const PANEL_ID = "seed_ap2_panel";
    const LOG_ID = "seed_ap2_log";

    // ── Shared UI constants ────────────────────────────────────────
    const TROOP_KEYS = [
        "farmer", "sword", "spear", "axe", "bow", "spy",
        "light", "heavy", "ram", "kata", "snob",
    ];
    const TROOP_LABELS = Object.freeze({
        farmer: "Militia", sword: "Templar", spear: "Squire",
        axe: "Berserker", bow: "Longbow", spy: "Spy",
        light: "Crusader", heavy: "Black Knt", ram: "Ram",
        kata: "Trebuchet", snob: "Count",
    });
    const KATA_TARGETS = Object.freeze({
        main: "Castle", stone: "Quarry", wood: "Sawmill", iron: "Ore Mine",
        storage: "Warehouse", farm: "Miller", barracks: "Barracks",
        wall: "Town Wall", stable: "Donkey Stable", market: "Market",
        garage: "Alchemist", snob: "Residence", smith: "Goldsmith",
        statue: "Memorial",
    });
    const HL_PALETTE = [
        "#ef4444", "#f97316", "#eab308", "#22c55e", "#06b6d4",
        "#3b82f6", "#8b5cf6", "#ec4899", "#78716c", "#ffffff",
    ];

    // ── Small helpers ──────────────────────────────────────────────
    function el(id) { return document.getElementById(id); }
    function esc(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // ── Game-form reader ───────────────────────────────────────────
    function getPlannerForm() {
        return document.querySelector('form[name="kingsage"]');
    }

    function readFormDefaults() {
        const f = getPlannerForm();
        if (!f) return null;

        const g = (n) => f.querySelector(`input[name="${n}"]`)?.value ?? "";
        const troops = {};
        for (const k of TROOP_KEYS) troops[k] = g(k) || "0";

        return {
            action: f.action,
            start_x: g("start_x"),
            start_y: g("start_y"),
            day: g("day"),
            month: g("month"),
            year: g("year"),
            hour: g("hour"),
            minute: g("minute"),
            second: g("second"),
            troops,
            ownlist: f.querySelector("#ownlist"),
        };
    }

    // ── Panel ──────────────────────────────────────────────────────
    /**
     * Build the panel. Returns handles.
     *
     * @param {Object} opts
     *   {
     *     defaults,         // from readFormDefaults()
     *     savedState: {     // from feature's storage
     *       panelPos, fontSize, activeTab, targets, delay, sendMode,
     *       kataTarget, useKata, startMode, multi, multiSel, autoref,
     *       earlyMs, prefetchMs, staggerMs, arThresh,
     *       hlMode, hlRules
     *     },
     *     onClose,          // () => void
     *     onSavePanelPos,   // (left, top, w, h) => void
     *     onSaveSetting,    // (key, value) => void
     *     onSaveHlRules,    // (rules) => void
     *     onPlan1,          // () => void
     *     onPlanAll,        // () => void
     *     onStop,           // () => void
     *     onCopyPage,       // () => void
     *     onStartSelChanged,// (x, y) => void
     *     onAutoRefToggle,  // () => void
     *     onSliderChange,   // (which, value) => void
     *     onCleanerStart,   // () => void
     *     getAlias,         // (coordStr) => string | null
     *     getOwnlistOptions,// () => Array<{value,label}>
     *   }
     * @returns {Object} handles
     */
    function mountPanel(opts) {
        if (el(PANEL_ID)) return null;

        const { defaults, savedState } = opts;
        if (!defaults) return null;

        const panel = document.createElement("div");
        panel.id = PANEL_ID;
        panel.classList.add("seed-ap-visible");

        // ── Position + size ────────────────────────────────────────
        try {
            const p = savedState.panelPos || {};
            if (p.left) panel.style.left = p.left;
            if (p.top) panel.style.top = p.top;
            if (p.w) panel.style.width = p.w;
            if (p.h) panel.style.height = p.h;
            if (!p.left && !p.top) {
                panel.style.right = "60px";
                panel.style.bottom = "60px";
            }
        } catch {
            panel.style.right = "60px";
            panel.style.bottom = "60px";
        }

        const fs = parseInt(savedState.fontSize, 10) || 12;
        panel.style.fontSize = fs + "px";
        const activeTab = savedState.activeTab || "planner";

        // ── Build ownlist options + checks ────────────────────────
        let ownOpts = '<option value="">— select —</option>';
        let ownChecks = "";

        if (defaults.ownlist) {
            const aliased = opts.getOwnlistOptions();
            ownOpts = aliased
                .map((o) => `<option value="${esc(o.value)}">${esc(o.label)}</option>`)
                .join("");
            const savedSel = new Set(
                (savedState.multiSel || "").split(",").filter(Boolean),
            );
            ownChecks = aliased
                .filter((o) => (o.value || "").includes("|"))
                .map(
                    (o) => `<label><input type="checkbox" data-coords="1" value="${esc(o.value)}" ${savedSel.has(o.value) ? "checked" : ""
                        }>${esc(o.label)}</label>`
                )
                .join("");
        }

        // ── Initial field values ──────────────────────────────────
        const smDef = savedState.sendMode || "attack";
        const ktDef = savedState.kataTarget || "main";
        const useKataDef = savedState.useKata === "1";
        const useDD = (savedState.startMode || "dropdown") !== "coords";
        const multiOn = savedState.multi === "1";

        panel.innerHTML = `
<div class="ap2-hdr">
    <span class="ap2-title">⚔ Attack Planner</span>
    <span id="ap2_count" class="ap2-count"></span>
    <span class="ap2-close" id="ap2_close">✕</span>
</div>
<div class="ap2-tabs">
    <div class="ap2-tab${activeTab === "planner" ? " active" : ""}" data-tab="planner">Planner</div>
    <div class="ap2-tab${activeTab === "executor" ? " active" : ""}" data-tab="executor">Executor</div>
    <div class="ap2-tab${activeTab === "highlight" ? " active" : ""}" data-tab="highlight">Highlight</div>
    <div class="ap2-tab${activeTab === "cleaner" ? " active" : ""}" data-tab="cleaner">Cleaner</div>
</div>
<div class="ap2-body">
    <div class="ap2-pane${activeTab === "planner" ? " active" : ""}" data-pane="planner">
        <div class="ap2-row">
            <span class="ap2-lbl">Start</span>
            <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_dd" ${useDD ? "checked" : ""}> Drop</label>
            <label class="ap2-radio-label"><input type="radio" name="ap2_sm" id="ap2_sm_co" ${!useDD ? "checked" : ""}> Coords</label>
            <label class="ap2-radio-label"><input type="checkbox" id="ap2_multi" ${multiOn ? "checked" : ""}> Multi</label>
        </div>
        <select id="ap2_startsel" class="ap2-select is-full">${ownOpts}</select>
        <div id="ap2_multibox" class="ap2-multibox" style="display:none;">${ownChecks}</div>
        <div class="ap2-row">
            <span class="ap2-lbl is-tiny">x</span>
            <input id="ap2_sx" class="ap2-input is-coord" value="${esc(defaults.start_x)}">
            <span class="ap2-lbl is-tiny">y</span>
            <input id="ap2_sy" class="ap2-input is-coord" value="${esc(defaults.start_y)}">
            <button class="ap2-btn is-tiny" id="ap2_copyfp">Copy page</button>
        </div>
        <div class="ap2-row is-top">
            <span class="ap2-lbl">Targets</span>
            <textarea id="ap2_targets" class="ap2-ta" placeholder="514|517&#10;520|520">${esc(savedState.targets || "")}</textarea>
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Arrival</span>
            <div class="ap2-arrival">
                <input id="ap2_day" class="ap2-input" value="${esc(defaults.day)}"><span>.</span>
                <input id="ap2_month" class="ap2-input" value="${esc(defaults.month)}"><span>.</span>
                <input id="ap2_year" class="ap2-input yr" value="${esc(defaults.year)}"><span>–</span>
                <input id="ap2_hour" class="ap2-input" value="${esc(defaults.hour)}"><span>:</span>
                <input id="ap2_min" class="ap2-input" value="${esc(defaults.minute)}"><span>:</span>
                <input id="ap2_sec" class="ap2-input" value="${esc(defaults.second)}">
            </div>
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Delay</span>
            <input id="ap2_delay" class="ap2-input is-num-sm" type="number" min="0" value="${esc(savedState.delay || "80")}">
        </div>
        <div class="ap2-row">
            <span class="ap2-lbl">Send as</span>
            <select id="ap2_sendmode" class="ap2-select is-md">
                <option value="attack" ${smDef === "attack" ? "selected" : ""}>⚔ Attack</option>
                <option value="support" ${smDef === "support" ? "selected" : ""}>🛡 Support</option>
                <option value="silentspy" ${smDef === "silentspy" ? "selected" : ""}>👁 Silent Spy</option>
            </select>
            <div class="ap2-kata-wrap">
                <label class="ap2-kata-label" title="Enable Trebuchet Target">
                    <input type="checkbox" id="ap2_use_kata" class="ap2-kata-check" ${useKataDef ? "checked" : ""}>🎯
                </label>
                <select id="ap2_katatarget" class="ap2-select${useKataDef ? "" : " is-disabled"}" style="min-width:90px;">
                    ${Object.entries(KATA_TARGETS)
                .map(([val, label]) =>
                    `<option value="${val}" ${val === ktDef ? "selected" : ""}>${label}</option>`
                )
                .join("")}
                </select>
            </div>
        </div>
        <div class="ap2-units">
            ${TROOP_KEYS.map((k) => `
                <div class="ap2-unit-cell">
                    <span class="ap2-ulbl">${TROOP_LABELS[k]}</span>
                    <input id="ap2_t_${k}" class="ap2-input" type="number" min="0" value="${esc(defaults.troops[k])}">
                </div>`).join("")}
        </div>
        <div class="ap2-row is-actions">
            <button class="ap2-btn" id="ap2_test1">Plan 1</button>
            <button class="ap2-btn primary" id="ap2_planall">Plan All</button>
            <button class="ap2-btn" id="ap2_stop" disabled>Stop</button>
        </div>
        <div class="ap2-progress"><div id="ap2_progbar" class="ap2-progress-bar"></div></div>
        <div id="ap2_progtxt" class="ap2-progtxt">0 / 0</div>
        <div id="ap2_status" class="ap2-status"></div>
    </div>
    <div class="ap2-pane${activeTab === "executor" ? " active" : ""}" data-pane="executor">
        <div id="ap2_autoref" class="ap2-autoref">Auto-Refresh: OFF</div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Lead (Ping)</span><input id="ap2_sl_early" type="range" min="0" max="2000" step="50"><span id="ap2_v_early" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Pre-fetch</span><input id="ap2_sl_pf" type="range" min="1000" max="10000" step="500"><span id="ap2_v_pf" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Stagger</span><input id="ap2_sl_st" type="range" min="0" max="200" step="5"><span id="ap2_v_st" class="ap2-slider-val"></span></div>
        <div class="ap2-slider-row"><span class="ap2-lbl">Refresh ></span><input id="ap2_sl_ar" type="range" min="5" max="300" step="5"><span id="ap2_v_ar" class="ap2-slider-val"></span></div>
        <div id="${LOG_ID}" class="ap2-log-wrap"><div class="ap2-empty">Scanning planner…</div></div>
    </div>
    <div class="ap2-pane${activeTab === "highlight" ? " active" : ""}" data-pane="highlight">
        <div class="ap2-row is-tight">
            <span class="ap2-lbl">Match</span>
            <label class="ap2-radio-label">
                <input type="radio" name="ap2_hlm" value="target" ${(savedState.hlMode || "target") === "target" ? "checked" : ""}> Target
            </label>
            <label class="ap2-radio-label">
                <input type="radio" name="ap2_hlm" value="start" ${(savedState.hlMode || "target") === "start" ? "checked" : ""}> Start
            </label>
        </div>
        <div id="ap2_hlrows"></div>
        <div class="ap2-row is-mt-sm">
            <input id="ap2_hlnew" class="ap2-input is-hl-new" placeholder="xxx|xxx">
            <div class="ap2-palette" id="ap2_hlpal"></div>
        </div>
        <div class="ap2-row is-mt-xs">
            <button class="ap2-btn" id="ap2_hladd">+ Add</button>
            <button class="ap2-btn is-right" id="ap2_hlclear">Clear</button>
        </div>
        <div class="ap2-hint">Rows matching coords get coloured backgrounds.</div>
    </div>
    <div class="ap2-pane${activeTab === "cleaner" ? " active" : ""}" data-pane="cleaner">
        <div class="ap2-cleaner-info">Deletes all planned entries from the Attack Planner. Handles pagination automatically.</div>
        <div id="ap2_cleaner_count" class="ap2-cleaner-count"></div>
        <button class="ap2-btn danger is-full-lg" id="ap2_clearall">🗑 Clear All Attacks</button>
        <div id="ap2_cleaner_status" class="ap2-status is-mt-md"></div>
    </div>
        </div>`;
        document.body.appendChild(panel);

        // ── Tabs ──────────────────────────────────────────────────
        panel.querySelectorAll(".ap2-tab").forEach((tab) => {
            tab.addEventListener("click", () => {
                panel.querySelectorAll(".ap2-tab").forEach((t) => t.classList.remove("active"));
                panel.querySelectorAll(".ap2-pane").forEach((p) => p.classList.remove("active"));
                tab.classList.add("active");
                panel.querySelector(`.ap2-pane[data-pane="${tab.dataset.tab}"]`)?.classList.add("active");
                opts.onSaveSetting("activeTab", tab.dataset.tab);
            });
        });

        // ── Close ─────────────────────────────────────────────────
        el("ap2_close").addEventListener("click", () => {
            panel.classList.remove("seed-ap-visible");
            opts.onClose();
        });

        // ── Ctrl+wheel font zoom ──────────────────────────────────
        panel.addEventListener("wheel", (e) => {
            if (!e.ctrlKey) return;
            e.preventDefault();
            let fsz = parseInt(panel.style.fontSize, 10) || 10;
            fsz = Math.max(7, Math.min(16, fsz + (e.deltaY < 0 ? 1 : -1)));
            panel.style.fontSize = fsz + "px";
            opts.onSaveSetting("fontSize", String(fsz));
        }, { passive: false });

        // ── Drag ──────────────────────────────────────────────────
        const hdr = panel.querySelector(".ap2-hdr");
        let dragging = false, ox = 0, oy = 0;

        const onDown = (e) => {
            if (e.target.id === "ap2_close") return;
            dragging = true;
            const r = panel.getBoundingClientRect();
            ox = e.clientX - r.left;
            oy = e.clientY - r.top;
            e.preventDefault();
        };
        const onMove = (e) => {
            if (!dragging) return;
            panel.style.left = e.clientX - ox + "px";
            panel.style.top = e.clientY - oy + "px";
            panel.style.right = "auto";
            panel.style.bottom = "auto";
        };
        const onUp = () => {
            if (!dragging) return;
            dragging = false;
            savePosition();
        };
        hdr.addEventListener("mousedown", onDown);
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);

        function savePosition() {
            opts.onSavePanelPos(
                panel.style.left, panel.style.top,
                panel.style.width || panel.offsetWidth + "px",
                panel.style.height || panel.offsetHeight + "px",
            );
        }

        const ro = new ResizeObserver(() => savePosition());
        ro.observe(panel);

        // ── Child wiring (delegated to feature) ───────────────────
        wirePlannerControls(panel, defaults, opts);
        wireExecutorControls(panel, savedState, opts);
        wireHighlighterControls(panel, savedState, opts);
        wireCleanerControls(panel, opts);

        return {
            panel,
            _detach() {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
                try { ro.disconnect(); } catch { }
            },

            toggleVisibility() {
                panel.classList.toggle("seed-ap-visible");
            },
            setCount(text) {
                const c = el("ap2_count");
                if (c) c.textContent = text;
            },
            setPlannerStatus(msg, err) {
                const s = el("ap2_status");
                if (!s) return;
                s.textContent = msg;
                s.className = "ap2-status " + (err ? "err" : "ok");
            },
            setPlannerProgress(done, total) {
                const b = el("ap2_progbar");
                const t = el("ap2_progtxt");
                if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
                if (t) t.textContent = `${done} / ${total}`;
            },
            setCleanerStatus(msg, err) {
                const s = el("ap2_cleaner_status");
                if (!s) return;
                s.textContent = msg;
                s.className = "ap2-status " + (err ? "err" : "ok");
            },
            setCleanerCount(text) {
                const c = el("ap2_cleaner_count");
                if (c) c.textContent = text;
            },
            setAutoRefLabel(on) {
                const b = el("ap2_autoref");
                if (!b) return;
                b.textContent = on ? "Auto-Refresh: ON" : "Auto-Refresh: OFF";
                b.className = "ap2-autoref" + (on ? " on" : "");
            },
            setPlannerButtons({ planAllDisabled, test1Disabled, stopDisabled }) {
                const pa = el("ap2_planall");
                const t1 = el("ap2_test1");
                const st = el("ap2_stop");
                if (pa && planAllDisabled !== undefined) pa.disabled = planAllDisabled;
                if (t1 && test1Disabled !== undefined) t1.disabled = test1Disabled;
                if (st && stopDisabled !== undefined) st.disabled = stopDisabled;
            },
            setCleanerButton(label, disabled) {
                const b = el("ap2_clearall");
                if (!b) return;
                b.textContent = label;
                b.disabled = !!disabled;
            },
            setSliders({ earlyMs, prefetchMs, staggerMs, arSec }) {
                const wireSlider = (sl, vl, val, fmt) => {
                    const s = el(sl), v = el(vl);
                    if (!s || !v) return;
                    s.value = val;
                    v.textContent = fmt(val);
                };
                if (earlyMs !== undefined) wireSlider("ap2_sl_early", "ap2_v_early", earlyMs, (v) => v + "ms");
                if (prefetchMs !== undefined) wireSlider("ap2_sl_pf", "ap2_v_pf", prefetchMs, (v) => (v / 1000).toFixed(1) + "s");
                if (staggerMs !== undefined) wireSlider("ap2_sl_st", "ap2_v_st", staggerMs, (v) => v + "ms");
                if (arSec !== undefined) wireSlider("ap2_sl_ar", "ap2_v_ar", arSec, (v) => v + "s");
            },

            // Expose for testing / debugging
            _panel: panel,
        };
    }

    // ── Child control wiring ───────────────────────────────────────
    function wirePlannerControls(panel, defaults, opts) {
        el("ap2_targets")?.addEventListener("input", () =>
            opts.onSaveSetting("targets", el("ap2_targets").value),
        );
        el("ap2_delay")?.addEventListener("change", () =>
            opts.onSaveSetting("delay", el("ap2_delay").value),
        );
        el("ap2_sendmode")?.addEventListener("change", () =>
            opts.onSaveSetting("sendMode", el("ap2_sendmode").value),
        );
        el("ap2_katatarget")?.addEventListener("change", () =>
            opts.onSaveSetting("kataTarget", el("ap2_katatarget").value),
        );
        el("ap2_sm_dd")?.addEventListener("change", () =>
            opts.onSaveSetting("startMode", "dropdown"),
        );
        el("ap2_sm_co")?.addEventListener("change", () =>
            opts.onSaveSetting("startMode", "coords"),
        );

        const ukCheck = el("ap2_use_kata");
        const ktSel = el("ap2_katatarget");
        if (ukCheck && ktSel) {
            ukCheck.addEventListener("change", () => {
                const on = ukCheck.checked;
                opts.onSaveSetting("useKata", on ? "1" : "0");
                ktSel.classList.toggle("is-disabled", !on);
            });
        }

        const syncMulti = () => {
            const on = el("ap2_multi")?.checked;
            opts.onSaveSetting("multi", on ? "1" : "0");
            const mb = el("ap2_multibox");
            if (mb) mb.style.display = on ? "block" : "none";
            const sel = el("ap2_startsel");
            if (sel) sel.disabled = !!on;
        };
        el("ap2_multi")?.addEventListener("change", syncMulti);
        syncMulti();

        el("ap2_multibox")?.addEventListener("change", () => {
            const sel = [
                ...el("ap2_multibox").querySelectorAll('input[data-coords="1"]:checked'),
            ].map((c) => c.value);
            opts.onSaveSetting("multiSel", sel.join(","));
        });

        el("ap2_startsel")?.addEventListener("change", () => {
            const m = (el("ap2_startsel").value || "").match(/^(\d+)\|(\d+)$/);
            if (m) {
                el("ap2_sx").value = m[1];
                el("ap2_sy").value = m[2];
                opts.onStartSelChanged?.(+m[1], +m[2]);
            }
        });

        el("ap2_copyfp")?.addEventListener("click", () => opts.onCopyPage());

        el("ap2_test1")?.addEventListener("click", () => opts.onPlan1());
        el("ap2_planall")?.addEventListener("click", () => opts.onPlanAll());
        el("ap2_stop")?.addEventListener("click", () => opts.onStop());
    }

    function wireExecutorControls(panel, savedState, opts) {
        el("ap2_autoref")?.addEventListener("click", () => opts.onAutoRefToggle());

        const wire = (sl, vl, key, getter, fmt) => {
            const s = el(sl), v = el(vl);
            if (!s || !v) return;
            const upd = (val) => { v.textContent = fmt(val); s.value = val; };
            s.addEventListener("input", () => {
                const n = +s.value;
                upd(n);
                opts.onSaveSetting(key, String(n));
            });
            upd(getter());
        };

        wire("ap2_sl_early", "ap2_v_early", "earlyMs",
            () => parseInt(savedState.earlyMs, 10) || 300,
            (v) => v + "ms");
        wire("ap2_sl_pf", "ap2_v_pf", "prefetchMs",
            () => parseInt(savedState.prefetchMs, 10) || 3000,
            (v) => (v / 1000).toFixed(1) + "s");
        wire("ap2_sl_st", "ap2_v_st", "staggerMs",
            () => parseInt(savedState.staggerMs, 10) || 30,
            (v) => v + "ms");

        const arSl = el("ap2_sl_ar");
        const arVl = el("ap2_v_ar");
        if (arSl && arVl) {
            const savedArSec = Math.round((parseInt(savedState.arThresh, 10) || 20000) / 1000);
            arVl.textContent = savedArSec + "s";
            arSl.value = savedArSec;
            arSl.addEventListener("input", () => {
                const v = +arSl.value;
                arVl.textContent = v + "s";
                opts.onSaveSetting("arThresh", String(v * 1000));
            });
        }
    }

    function wireHighlighterControls(panel, savedState, opts) {
        panel.querySelectorAll('input[name="ap2_hlm"]').forEach((r) => {
            r.addEventListener("change", () => {
                opts.onSaveSetting("hlMode", r.value);
                opts.onHighlightChanged?.();
            });
        });

        const pal = el("ap2_hlpal");
        if (pal) {
            pal.innerHTML = HL_PALETTE
                .map((c, i) => `<div class="ap2-swatch${i === 0 ? " sel" : ""}" data-c="${c}" style="background:${c};" title="${c}"></div>`)
                .join("");
            pal.addEventListener("click", (e) => {
                const sw = e.target.closest(".ap2-swatch");
                if (!sw) return;
                pal.querySelectorAll(".ap2-swatch").forEach((s) => s.classList.remove("sel"));
                sw.classList.add("sel");
            });
        }

        el("ap2_hladd")?.addEventListener("click", () => opts.onAddHlRule());
        el("ap2_hlnew")?.addEventListener("keydown", (e) => {
            if (e.key === "Enter") opts.onAddHlRule();
        });
        el("ap2_hlclear")?.addEventListener("click", () => opts.onClearHlRules());

        opts.renderHlRows?.();
    }

    function wireCleanerControls(panel, opts) {
        el("ap2_clearall")?.addEventListener("click", () => opts.onCleanerStart());
    }

    // ── Highlighter rendering ──────────────────────────────────────
    function renderHlRows(rules) {
        const c = el("ap2_hlrows");
        if (!c) return;
        c.innerHTML = rules
            .map((r, i) => `
        <div class="ap2-hl-row" data-idx="${i}">
            <input class="ap2-input is-hl-row" value="${esc(r.coord)}" readonly>
            <div class="ap2-swatch" style="background:${r.colour};"></div>
            <span class="ap2-hl-del">✕</span>
        </div>`)
            .join("");
    }

    function getSelectedHlColour() {
        const sel = el("ap2_hlpal")?.querySelector(".ap2-swatch.sel");
        return sel ? sel.dataset.c : HL_PALETTE[0];
    }

    /**
     * Apply highlights to the game's planner table (rows matching coord rules).
     *
     * @param {Array<{coord, colour}>} rules
     * @param {string} mode  'target' | 'start'
     */
    function applyHighlights(rules, mode) {
        try {
            if (!rules.length) {
                clearHighlights();
                return;
            }

            const colIdx = mode === "start" ? 1 : 2;
            const map = {};
            for (const r of rules) map[r.coord] = r.colour;

            const tables = document.querySelectorAll("table.borderlist");
            let tbl = null;
            for (const t of tables) {
                const rows = t.querySelectorAll("tr");
                let cnt = 0;
                for (let i = 0; i < rows.length && i < 10; i++) {
                    if (rows[i].querySelectorAll("td").length >= 6) cnt++;
                }
                if (cnt >= 2) tbl = t;
            }
            if (!tbl) return;

            for (const row of tbl.querySelectorAll("tr")) {
                const tds = row.querySelectorAll("td");
                if (tds.length < 6 || tds[0].getAttribute("colspan")) continue;

                const m = (tds[colIdx]?.textContent || "").match(/(\d{2,3})\|(\d{2,3})/);
                const coord = m ? m[1] + "|" + m[2] : null;
                const bg = coord ? map[coord] : null;

                if (bg) {
                    const hex = bg.replace("#", "");
                    const rgba = `rgba(${parseInt(hex.substring(0, 2), 16)},${parseInt(hex.substring(2, 4), 16)},${parseInt(hex.substring(4, 6), 16)},.35)`;
                    for (const td of tds) {
                        if (!td.hasAttribute("data-aph-orig")) {
                            td.setAttribute("data-aph-orig", td.getAttribute("style") || "");
                        }
                        td.setAttribute("style", `background:${rgba} !important;`);
                    }
                    row.setAttribute("data-aph", "1");
                } else if (row.getAttribute("data-aph")) {
                    for (const td of tds) {
                        td.setAttribute("style", td.getAttribute("data-aph-orig") || "");
                        td.removeAttribute("data-aph-orig");
                    }
                    row.removeAttribute("data-aph");
                }
            }
        } catch { }
    }

    function clearHighlights() {
        document.querySelectorAll("tr[data-aph]").forEach((row) => {
            row.querySelectorAll("td").forEach((td) => {
                td.setAttribute("style", td.getAttribute("data-aph-orig") || "");
                td.removeAttribute("data-aph-orig");
            });
            row.removeAttribute("data-aph");
        });
    }

    // ── Planner row parsing (DOM) ──────────────────────────────────
    /**
     * @param {Function} serverNow - () => number
     * @param {Function} lookupSendMode - (sx, sy, tx, ty, arrivalText, urlParams) => { mode, kata }
     * @returns {Array<Row>}
     */
    function parsePlannerRows(serverNow, lookupSendMode) {
        const rows = [];
        const TOMORROW_WORDS = [
            "tomorrow", "morgen", "demain", "domani", "mañana", "manana",
            "sutra", "jutro", "zítra", "zitra", "завтра", "jutri",
        ];

        for (const tr of document.querySelectorAll("table.borderlist tr, table tr")) {
            const cells = tr.querySelectorAll("td");
            if (cells.length < 5) continue;

            const link = tr.querySelector('a[href*="build_barracks"][href*="send_x"]');
            if (!link) continue;

            const href = link.getAttribute("href");
            const startTimeText = cells[3]?.textContent?.trim() || "";
            const arrivalText = cells[4]?.textContent?.trim() || "";
            const countdownText = cells[5]?.textContent?.trim() || "";
            if (countdownText.toLowerCase().includes("overdue")) continue;

            const tm = startTimeText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!tm) continue;

            const target = new Date(serverNow());
            target.setHours(+tm[1], +tm[2], +tm[3], 0);

            const lc = startTimeText.toLowerCase();
            const isTomorrow = TOMORROW_WORDS.some((w) => lc.includes(w));
            if (isTomorrow) target.setDate(target.getDate() + 1);
            else if (target - serverNow() < -60000) target.setDate(target.getDate() + 1);

            const hrefUrl = new URL(href.startsWith("http") ? href : location.origin + href);
            const tx = hrefUrl.searchParams.get("send_x") || "0";
            const ty = hrefUrl.searchParams.get("send_y") || "0";

            const sm = cells[1]?.textContent?.match(/\((\d{1,3})\|(\d{1,3})\)/);
            const sx = sm ? sm[1] : "0";
            const sy = sm ? sm[2] : "0";

            const modeData = lookupSendMode(sx, sy, tx, ty, arrivalText, hrefUrl.searchParams);

            const abort = tr.querySelector('a[href*="attackPlanerDelete"]');
            const um = abort?.getAttribute("href")?.match(/[?&]id=(\d+)/);
            const uid = um ? um[1] : href + startTimeText;

            rows.push({
                uid,
                href,
                startTimeText,
                arrivalText,
                targetDate: target,
                sendMode: modeData.mode,
                kataTarget: modeData.kata,
            });
        }
        return rows;
    }

    // ── Cleaner helpers ────────────────────────────────────────────
    function collectDeleteLinks() {
        return [...document.querySelectorAll('a[href*="attackPlanerDelete"]')].map((a) => a.href);
    }

    function getAttackPlanerUrl() {
        const u = new URL(location.href);
        return `${location.origin}/?village=${u.searchParams.get("village") || ""}&s=tools&m=attack_planer`;
    }

    function parseDeleteLinksFromHtml(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return [...doc.querySelectorAll('a[href*="attackPlanerDelete"]')].map((a) => {
            const href = a.getAttribute("href");
            return href.startsWith("http")
                ? href
                : location.origin + (href.startsWith("/") ? "" : "/") + href;
        });
    }

    // ── Dropdown refresh (alias engine) ───────────────────────────
    /**
     * @param {Function} getAliasByCoords - (coordStr) => string | null
     * @param {Function} getSettlementOrder - () => Array<string>
     * @param {Function} getCoordToVid - () => Record<string, string>
     */
    function refreshDropdowns(getAliasByCoords, getSettlementOrder, getCoordToVid) {
        if (!getAliasByCoords) return;

        const sel = el("ap2_startsel");
        if (sel) {
            for (const opt of sel.options) {
                const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
                if (!cm) continue;
                const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
                if (alias) {
                    const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                    if (opt.textContent !== d) opt.textContent = d;
                }
            }

            if (!sel.hasAttribute("data-seed-sorted")) {
                sel.setAttribute("data-seed-sorted", "1");
                const options = [...sel.options];
                const first = options.shift();

                try {
                    const order = getSettlementOrder();
                    const coordVidMap = getCoordToVid();

                    if (Array.isArray(order) && order.length > 0) {
                        const vidToPos = new Map();
                        order.forEach((vid, i) => vidToPos.set(String(vid), i));
                        const coordToPos = new Map();
                        for (const [coord, vid] of Object.entries(coordVidMap)) {
                            if (vidToPos.has(vid)) coordToPos.set(coord, vidToPos.get(vid));
                        }
                        options.sort((a, b) => {
                            const pa = coordToPos.get(a.value) ?? 99999;
                            const pb = coordToPos.get(b.value) ?? 99999;
                            return pa !== pb ? pa - pb : a.textContent.localeCompare(b.textContent);
                        });
                    } else {
                        options.sort((a, b) => a.textContent.localeCompare(b.textContent));
                    }
                } catch {
                    options.sort((a, b) => a.textContent.localeCompare(b.textContent));
                }

                sel.innerHTML = "";
                sel.appendChild(first);
                for (const o of options) sel.appendChild(o);
            }
        }

        const ownlist = document.getElementById("ownlist");
        if (ownlist) {
            for (const opt of ownlist.options) {
                const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
                if (!cm) continue;
                const alias = getAliasByCoords(cm[1] + "|" + cm[2]);
                if (alias) {
                    const d = alias + " (" + cm[1] + "|" + cm[2] + ")";
                    if (opt.textContent !== d) {
                        if (!opt.hasAttribute("data-seed-orig")) {
                            opt.setAttribute("data-seed-orig", opt.textContent);
                        }
                        opt.textContent = d;
                    }
                }
            }
        }

        document.querySelectorAll("table.borderlist td a[href*='info_village']").forEach((a) => {
            const idMatch = (a.getAttribute("href") || "").match(/[?&]id=(\d+)/);
            if (!idMatch) return;
            const alias = window.__SEED_LocalAliases?.resolveOrReal(idMatch[1], "") || "";
            if (!alias || alias === a.textContent.trim()) return;
            if (!a.hasAttribute("data-seed-orig")) {
                a.setAttribute("data-seed-orig", a.textContent);
            }
            a.textContent = alias;
        });
    }

    // ── Log rendering ──────────────────────────────────────────────
    function appendLog(lines) {
        const log = el(LOG_ID);
        if (!log) return;
        const frag = document.createDocumentFragment();
        for (const item of lines) {
            const d = document.createElement("div");
            d.className = "log-line" + (item.isErr ? " log-err" : "");
            d.innerHTML = `<span class="log-ts">${item.ts.toLocaleTimeString()}</span>${esc(item.msg)}`;
            frag.appendChild(d);
        }
        const existing = log.firstChild;
        if (existing) log.insertBefore(frag, existing);
        else log.appendChild(frag);
        while (log.children.length > 80) log.removeChild(log.lastChild);
    }

    // ── Full cleanup ───────────────────────────────────────────────
    function cleanup() {
        el(PANEL_ID)?.remove();
        clearHighlights();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.attackPlanner = {
        // constants
        TROOP_KEYS,
        TROOP_LABELS,
        KATA_TARGETS,
        HL_PALETTE,

        // helpers
        esc,
        getPlannerForm,
        readFormDefaults,

        // panel
        mountPanel,

        // child wiring exposed for feature callbacks
        renderHlRows,
        getSelectedHlColour,

        // highlighter
        applyHighlights,
        clearHighlights,

        // scraping
        parsePlannerRows,
        collectDeleteLinks,
        getAttackPlanerUrl,
        parseDeleteLinksFromHtml,

        // dropdowns
        refreshDropdowns,

        // log
        appendLog,

        // lifecycle
        cleanup,
    };
})();