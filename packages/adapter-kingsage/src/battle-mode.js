// packages/adapter-kingsage/scr/battle-mode.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const PANEL_ID = "seed-bm-panel";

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
    *     loadPosition: () => ({ left: string, top: string } | null),
    *     savePosition: (left: string, top: string) => void,
    *   }
    * @returns {Object|null} handles or null if already built
    */
    function mountPanel(opts) {
        if (elById(PANEL_ID)) return null;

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
                <div class="bm-row is-actions">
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
        if (typeof opts.loadPosition === "function") {
            const pos = opts.loadPosition();
            if (pos && pos.left && pos.top) {
                panel.style.left = pos.left;
                panel.style.top = pos.top;
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            }
        }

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
        const onUp = () => {
            if (!dragging) return;
            dragging = false;
            if (typeof opts.savePosition === "function") {
                opts.savePosition(panel.style.left, panel.style.top);
            }
        };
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
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.battleMode = {
        PANEL_ID,
        discoverVillages,
        mountPanel,
        setActiveHandles,
        getActiveHandles,
        cleanup,
    };
})();