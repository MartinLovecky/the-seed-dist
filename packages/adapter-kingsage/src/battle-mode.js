// packages/adapter-kingsage/scr/battle-mode.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const PANEL_ID = "seed-bm-panel";
    const STYLE_ID = "seed-bm-style";

    // ── Small helpers ──────────────────────────────────────────────
    function elById(id) { return document.getElementById(id); }

    function esc(s) {
        return String(s ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    // ── Village discovery from DOM ─────────────────────────────────
    /**
     * Best-effort discovery of the player's villages on the current page.
     * Returns Array<{ vid, name }>.
     */
    function discoverVillages() {
        const villages = [];
        const seen = new Set();

        function addVillage(vid, name) {
            const id = String(vid);
            if (!/^\d+$/.test(id)) return;
            if (parseInt(id, 10) <= 0) return;
            if (/prémium|premium|rozbalovací/i.test(name)) return;
            if (seen.has(id)) return;
            seen.add(id);
            villages.push({ vid: id, name: (name || "").trim() });
        }

        // 1) Dropdown (native <select> or custom container)
        const dropdown =
            document.getElementById("village_drop_down") ||
            document.getElementById("container_village_drop_down");

        if (dropdown) {
            if (dropdown.tagName === "SELECT") {
                for (const opt of dropdown.options) {
                    if (opt.disabled) continue;
                    addVillage(opt.value, opt.textContent);
                }
            } else {
                dropdown.querySelectorAll("a[href*='village=']").forEach((a) => {
                    const vid = (a.getAttribute("href") || "")
                        .match(/[?&]village=(\d+)/)?.[1];
                    if (vid) addVillage(vid, a.textContent);
                });
            }
        }

        // 2) Fallback: overview table
        if (villages.length === 0) {
            const table = document.querySelector("table.borderlist");
            if (table) {
                table.querySelectorAll("tr").forEach((tr) => {
                    const link = tr.querySelector("td:first-child a[href*='village=']");
                    if (!link) return;
                    const vid = (link.getAttribute("href") || "")
                        .match(/[?&]village=(\d+)/)?.[1];
                    if (vid) addVillage(vid, link.textContent);
                });
            }
        }

        // 3) Last resort: any link with village= in href
        if (villages.length === 0) {
            document.querySelectorAll("a[href*='village=']").forEach((a) => {
                const href = a.getAttribute("href") || "";
                const vid = href.match(/[?&]village=(\d+)/)?.[1];
                if (vid) addVillage(vid, a.textContent);
            });
        }

        return villages;
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (elById(STYLE_ID)) return;
        const s = document.createElement("style");
        s.id = STYLE_ID;
        s.textContent = `
            #${PANEL_ID} {
                position:fixed; z-index:999999; display:none;
                width:380px; min-height:180px;
                background:linear-gradient(170deg,#faf3e3 0%,#f0e4c8 40%,#e8d5aa 100%);
                border:2px solid #b8860b; border-radius:6px;
                box-shadow:0 12px 40px rgba(0,0,0,.25),0 0 0 1px rgba(255,240,200,.3) inset;
                font-family:'IM Fell English',Georgia,serif; color:#3e2723;
                right:60px; top:100px;
            }
            #${PANEL_ID} * { box-sizing:border-box; }
            .bm-hdr {
                display:flex; align-items:center; justify-content:space-between;
                padding:8px 12px; background:linear-gradient(180deg,#8b0000,#b22222);
                border-bottom:2px solid #5a0000; cursor:move; user-select:none;
            }
            .bm-title { font:bold 14px 'Almendra',Georgia,serif; letter-spacing:.6px; color:#fff; text-shadow:0 1px 3px rgba(0,0,0,.4); }
            .bm-close { cursor:pointer; font-size:16px; color:rgba(255,255,255,.7); padding:0 4px; }
            .bm-close:hover { color:#fff; }
            .bm-body { padding:12px; }
            .bm-row { display:flex; gap:6px; align-items:center; margin-bottom:8px; }
            .bm-lbl { font:bold 12px 'Almendra',Georgia,serif; color:#5a3810; min-width:56px; }
            .bm-input {
                background:#fdf8ef; border:1px solid #c8a060; border-radius:3px;
                color:#3e2723; font-family:'IM Fell English',serif; padding:5px 8px; font-size:13px; flex:1;
            }
            .bm-input:focus { outline:none; border-color:#8a5a20; box-shadow:0 0 4px rgba(139,90,43,.2); }
            .bm-btn {
                cursor:pointer; border:1px solid #b8860b; border-radius:4px;
                background:linear-gradient(180deg,#f5e6c8,#e0d0a0);
                color:#5a3810; font-family:'Almendra',serif; font-size:12px; font-weight:700;
                padding:6px 14px; text-transform:uppercase; letter-spacing:.3px; transition:all .15s;
            }
            .bm-btn:hover { background:linear-gradient(180deg,#ffe8b0,#f0d890); border-color:#8a5a20; color:#3e1a08; }
            .bm-btn:disabled { opacity:.4; cursor:not-allowed; }
            .bm-btn.danger { border-color:#8b0000; background:linear-gradient(180deg,#ffebee,#ffcdd2); color:#8b0000; }
            .bm-btn.danger:hover { background:linear-gradient(180deg,#ffcdd2,#ef9a9a); }
            .bm-btn.armed { border-color:#2e7d32; background:linear-gradient(180deg,#e8f5e9,#c8e6c9); color:#1b5e20; }
            .bm-btn.armed:hover { background:linear-gradient(180deg,#c8e6c9,#a5d6a7); }
            .bm-toggle-wrap {
                display:flex; align-items:center; gap:10px; margin-bottom:10px; padding:8px;
                border-radius:4px; border:1px solid rgba(139,90,43,.3);
            }
            .bm-toggle-wrap.on { background:rgba(139,0,0,.08); border-color:rgba(139,0,0,.3); }
            .bm-toggle-wrap.off { background:rgba(46,125,50,.05); border-color:rgba(46,125,50,.2); }
            .bm-toggle-label { font:bold 13px 'Almendra',Georgia,serif; flex:1; }
            .bm-toggle-label.on { color:#8b0000; }
            .bm-toggle-label.off { color:#2e7d32; }
            .bm-progress { height:6px; background:#e8d5aa; border:1px solid #c8a060; border-radius:3px; margin:6px 0; overflow:hidden; }
            .bm-progress-bar { height:100%; width:0%; background:linear-gradient(90deg,#8b0000,#e83030); transition:width .3s; }
            .bm-status { font-size:12px; font-weight:700; margin-top:4px; min-height:16px; color:#5a3810; }
            .bm-status.err { color:#c62828; }
            .bm-log { max-height:100px; overflow-y:auto; font-size:11px; margin-top:6px; color:#8a6830; line-height:1.4; }
            .bm-log-line { padding:2px 0; border-bottom:1px solid rgba(139,90,43,.1); }
            .bm-hint {
                font-size:11px; color:#8a6830; margin-top:6px; font-style:italic; line-height:1.4;
            }
        `;
        document.head.appendChild(s);
    }

    // ── Panel ──────────────────────────────────────────────────────
    /**
     * Build the panel once.
     *
     * @param {Object} opts
     *   {
     *     isActive: () => boolean,
     *     decoy: string,
     *     onActivate: (decoyName) => Promise<void>,
     *     onDeactivate: () => Promise<void>,
     *     onClose: () => void,
     *   }
     * @returns {Object|null} handles or null if already built
     */
    function mountPanel(opts) {
        if (elById(PANEL_ID)) return null;
        ensureStyles();

        const active = opts.isActive();
        const decoy = opts.decoy || "";

        const panel = document.createElement("div");
        panel.id = PANEL_ID;
        panel.style.display = "none";
        panel.innerHTML = `
            <div class="bm-hdr">
                <span class="bm-title">⚔ Battle Mode</span>
                <span class="bm-close" id="bm_close">✕</span>
            </div>
            <div class="bm-body">
                <div id="bm_toggle_wrap" class="bm-toggle-wrap ${active ? "on" : "off"}">
                    <span id="bm_toggle_label" class="bm-toggle-label ${active ? "on" : "off"}">
                        ${active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off"}
                    </span>
                </div>
                <div class="bm-row">
                    <span class="bm-lbl">Decoy</span>
                    <input id="bm_decoy" class="bm-input" value="${esc(decoy)}" placeholder="Enter fake name…" maxlength="25" ${active ? "disabled" : ""}>
                </div>
                <div class="bm-row" style="gap:8px;">
                    <button class="bm-btn ${active ? "" : "armed"}" id="bm_activate" ${active ? "disabled" : ""}>⚔ Activate</button>
                    <button class="bm-btn ${active ? "danger" : ""}" id="bm_deactivate" ${active ? "" : "disabled"}>🛡 Deactivate</button>
                </div>
                <div class="bm-progress"><div id="bm_progbar" class="bm-progress-bar"></div></div>
                <div id="bm_status" class="bm-status"></div>
                <div id="bm_log" class="bm-log"></div>
                <div class="bm-hint">
                    Activate: renames all settlements to the decoy. Your real names become local aliases.<br>
                    Deactivate: restores all original names and clears aliases.
                </div>
            </div>`;
        document.body.appendChild(panel);

        // ── Dragging ───────────────────────────────────────────────
        const hdr = panel.querySelector(".bm-hdr");
        let dragging = false, ox = 0, oy = 0;
        const onDown = (e) => {
            if (e.target.id === "bm_close") return;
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
        };
        const onUp = () => { dragging = false; };
        hdr.addEventListener("mousedown", onDown);
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);

        // ── Close ──────────────────────────────────────────────────
        const closeBtn = panel.querySelector("#bm_close");
        closeBtn.addEventListener("click", () => {
            panel.style.display = "none";
            opts.onClose();
        });

        // ── Action buttons ─────────────────────────────────────────
        const activateBtn = panel.querySelector("#bm_activate");
        const deactivateBtn = panel.querySelector("#bm_deactivate");
        const decoyInput = panel.querySelector("#bm_decoy");

        activateBtn.addEventListener("click", async () => {
            const d = decoyInput.value.trim();
            if (!d) {
                setStatus("Enter a decoy name first.", true);
                return;
            }
            activateBtn.disabled = true;
            deactivateBtn.disabled = true;
            decoyInput.disabled = true;
            await opts.onActivate(d);
        });

        deactivateBtn.addEventListener("click", async () => {
            if (!confirm(
                "Deactivate Battle Mode?\n\n" +
                "All settlements will be renamed back to their original names."
            )) return;
            activateBtn.disabled = true;
            deactivateBtn.disabled = true;
            await opts.onDeactivate();
        });

        return {
            panel,
            show() { panel.style.display = "block"; },
            hide() { panel.style.display = "none"; },
            isVisible() { return panel.style.display !== "none"; },

            updateToggle(active) {
                const wrap = panel.querySelector("#bm_toggle_wrap");
                const lbl = panel.querySelector("#bm_toggle_label");
                if (wrap) wrap.className = "bm-toggle-wrap " + (active ? "on" : "off");
                if (lbl) {
                    lbl.className = "bm-toggle-label " + (active ? "on" : "off");
                    lbl.textContent = active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off";
                }
                activateBtn.disabled = active;
                activateBtn.className = "bm-btn " + (active ? "" : "armed");
                deactivateBtn.disabled = !active;
                deactivateBtn.className = "bm-btn " + (active ? "danger" : "");
                decoyInput.disabled = active;
            },

            setStatus(msg, err = false) {
                const s = panel.querySelector("#bm_status");
                if (!s) return;
                s.textContent = msg;
                s.className = "bm-status" + (err ? " err" : "");
            },

            setProgress(done, total) {
                const b = panel.querySelector("#bm_progbar");
                if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
            },

            appendLog(msg) {
                const log = panel.querySelector("#bm_log");
                if (!log) return;
                const d = document.createElement("div");
                d.className = "bm-log-line";
                d.textContent = msg;
                log.insertBefore(d, log.firstChild);
                while (log.children.length > 30) log.removeChild(log.lastChild);
            },

            _detachDrag() {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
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
        elById(PANEL_ID)?.remove();
        elById(STYLE_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.battleMode = {
        PANEL_ID,
        discoverVillages,
        ensureStyles,
        mountPanel,
        setActiveHandles,
        getActiveHandles,
        cleanup,
    };
})();