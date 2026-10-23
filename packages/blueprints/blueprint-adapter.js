// packages/adapter-kingsage/src/blueprint-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};

    const PANEL_ID = "seed-bp-panel";
    const CAPTURE_KEY = "__seedBpCaptureHandler";

    // Fallback catalog if Bob's STRUCTURE isn't loaded.
    const FALLBACK_CATALOG = [
        { key: "main", name: "Castle", maxLevel: 50 },
        { key: "stone", name: "Quarry", maxLevel: 50 },
        { key: "wood", name: "Sawmill", maxLevel: 50 },
        { key: "iron", name: "Ore Mine", maxLevel: 50 },
        { key: "storage", name: "Warehouse", maxLevel: 50 },
        { key: "farm", name: "Miller", maxLevel: 50 },
        { key: "hide", name: "Hideout", maxLevel: 30 },
        { key: "barracks", name: "Barracks", maxLevel: 30 },
        { key: "wall", name: "Town Wall", maxLevel: 20 },
        { key: "market", name: "Market", maxLevel: 30 },
        { key: "stable", name: "Donkey Stable", maxLevel: 30 },
        { key: "garage", name: "Alchemist", maxLevel: 5 },
        { key: "snob", name: "Residence", maxLevel: 10 },
        { key: "smith", name: "Goldsmith", maxLevel: 5 },
        { key: "statue", name: "Memorial", maxLevel: 1 },
    ];

    function getStructure() {
        return (Core.Features && Core.Features.BobBuilderStructure) || null;
    }

    function bobAdapter() {
        return Core.Adapter && Core.Adapter.KingAge && Core.Adapter.KingAge.bobTheBuilder;
    }

    function el(id) { return document.getElementById(id); }

    function esc(s) {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c]));
    }

    const adapter = {
        PANEL_ID,
        CAPTURE_KEY,
        FALLBACK_CATALOG,
        esc,

        // ── building catalog ────────────────────────────────────
        getBuildingCatalog() {
            const S = getStructure();
            if (!S) return FALLBACK_CATALOG.slice();
            return Object.keys(S).map(key => ({
                key,
                name: S[key].name || key,
                maxLevel: S[key].maxLevel || 1,
            }));
        },
        getBuildingName(key) {
            const S = getStructure();
            if (S && S[key]) return S[key].name || key;
            const f = FALLBACK_CATALOG.find(b => b.key === key);
            return f ? f.name : key;
        },
        getBuildingMaxLevel(key) {
            const S = getStructure();
            if (S && S[key]) return S[key].maxLevel || 1;
            const f = FALLBACK_CATALOG.find(b => b.key === key);
            return f ? f.maxLevel : 1;
        },
        getBuildingIconUrl(key) {
            const S = getStructure();
            if (S && S[key] && S[key].littleImg) return S[key].littleImg;
            return "";
        },

        // ── page context ────────────────────────────────────────
        getVillageId() {
            const b = bobAdapter();
            if (b && typeof b.getVillageID === "function") {
                try {
                    const v = b.getVillageID();
                    return v > 0 ? v : -1;
                } catch { /* fallthrough */ }
            }
            try {
                const m = window.location.href.match(/[?&]village=(\d+)/i);
                if (m) return parseInt(m[1], 10);
            } catch { /* ignore */ }
            return -1;
        },
        getGameVersion() {
            const b = bobAdapter();
            if (b && typeof b.getGameVersion === "function") {
                try { return b.getGameVersion(); } catch { /* fallthrough */ }
            }
            return { big: 0, mid: 0, low: 0 };
        },
        getCurLevels() {
            const out = {};
            const b = bobAdapter();
            if (!b) return out;
            try {
                const modern = b.isModernStyle && b.isModernStyle("mainBuild");
                const LoB = b.getListOfBuildings && b.getListOfBuildings(modern);
                if (!LoB) return out;
                const state = {
                    curLevels: {},
                    resources: {
                        stone: { amount: 0 }, wood: { amount: 0 },
                        iron: { amount: 0 }, workers: { amount: 0 },
                    },
                };
                b.setCurrentLevels(LoB, modern, state);
                return state.curLevels || {};
            } catch { return out; }
        },

        isBuildPage() {
            try {
                const u = new URL(window.location.href);
                if (u.searchParams.get("s") !== "build_main") return false;
                const m = u.searchParams.get("m");
                return !m || m === "build" || m === "BUILD";
            } catch { return false; }
        },

        // ── capture plumbing ────────────────────────────────────

        installCaptureHandler(cb) {
            if (window[CAPTURE_KEY]) return;
            let lastKey = "";
            let lastTime = 0;
            const handler = (ev) => {
                let target = ev.target.closest && ev.target.closest('a[id^="RxR_"]');
                let key = null;

                if (target) {
                    key = target.id.slice("RxR_".length);
                } else {
                    target = ev.target.closest && ev.target.closest('a[href*="a=buildBuilding"]');
                    if (target) {
                        const href = target.getAttribute("href") || "";
                        const m = href.match(/[?&]build=([a-z]+)/i);
                        if (m) key = m[1];
                    }
                }

                if (!key) return;

                // Debounce: ignore duplicate events (click firing twice, mousedown+click, etc.)
                const now = Date.now();
                if (key === lastKey && now - lastTime < 250) {
                    ev.preventDefault();
                    ev.stopImmediatePropagation();
                    ev.stopPropagation();
                    return;
                }
                lastKey = key;
                lastTime = now;

                ev.preventDefault();
                ev.stopImmediatePropagation();
                ev.stopPropagation();
                try { cb({ buildKey: key }); } catch (e) {
                    console.warn("[Blueprint] capture failed:", e);
                }
            };
            // Only 'click' — no more mousedown to avoid double-firing
            window.addEventListener("click", handler, true);
            window[CAPTURE_KEY] = handler;
        },
        removeCaptureHandler() {
            const h = window[CAPTURE_KEY];
            if (!h) return;
            window.removeEventListener("click", h, true);
            delete window[CAPTURE_KEY];
        },

        // ── panel ───────────────────────────────────────────────
        isPanelOpen() {
            const p = el(PANEL_ID);
            return !!p && p.style.display !== "none";
        },
        openPanel() {
            const p = el(PANEL_ID);
            if (p) p.style.display = "flex";
        },
        closePanel() {
            const p = el(PANEL_ID);
            if (p) p.style.display = "none";
        },
        destroyPanel() {
            el(PANEL_ID)?.remove();
        },

        mountPanel({ handlers, savedPos }) {
            if (el(PANEL_ID)) return el(PANEL_ID);
            const panel = document.createElement("div");
            panel.id = PANEL_ID;
            panel.style.display = "flex";

            if (savedPos && savedPos.left && savedPos.top) {
                panel.style.left = savedPos.left;
                panel.style.top = savedPos.top;
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            }

            panel.innerHTML = `
                <div class="bp-hdr" id="bp-hdr">
                    <span class="bp-title">🏗 Blueprint</span>
                    <span class="bp-close" id="bp-close">✕</span>
                </div>
                <div class="bp-body" id="bp-body"></div>
            `;

            document.body.appendChild(panel);

            // drag
            const hdr = panel.querySelector("#bp-hdr");
            let dragging = false, ox = 0, oy = 0;
            const onDown = (ev) => {
                if (ev.target.id === "bp-close") return;
                dragging = true;
                const r = panel.getBoundingClientRect();
                ox = ev.clientX - r.left;
                oy = ev.clientY - r.top;
                ev.preventDefault();
            };
            const onMove = (ev) => {
                if (!dragging) return;
                panel.style.left = (ev.clientX - ox) + "px";
                panel.style.top = (ev.clientY - oy) + "px";
                panel.style.right = "auto";
                panel.style.bottom = "auto";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                handlers.onSavePosition?.(panel.style.left, panel.style.top);
            };
            hdr.addEventListener("mousedown", onDown);
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
            panel._bpDetachDrag = () => {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
            };

            panel.querySelector("#bp-close").addEventListener("click", () => {
                adapter.closePanel();
                handlers.onClose?.();
            });

            return panel;
        },

        // Full re-render of the body. `state` is what the feature passes in.

        renderBody(state, handlers) {
            const body = el("bp-body");
            if (!body) return;

            const {
                blueprints, activeId, captureOn, bobAvailable,
                curLevels, buildPageOk,
            } = state;

            const list = Object.values(blueprints || {}).sort(
                (a, b) => (a.name || "").localeCompare(b.name || "")
            );
            const active = blueprints[activeId] || null;

            const opts = list.map(bp =>
                `<option value="${esc(bp.id)}" ${bp.id === activeId ? "selected" : ""}>${esc(bp.name || "(unnamed)")}</option>`
            ).join("") || `<option value="">— none —</option>`;

            const steps = (active && Array.isArray(active.steps)) ? active.steps : [];
            const stepRows = steps.map((s, i) => {
                const max = adapter.getBuildingMaxLevel(s.build);
                const name = adapter.getBuildingName(s.build);
                const iconUrl = adapter.getBuildingIconUrl(s.build);
                const cur = curLevels && curLevels[s.build] != null ? curLevels[s.build] : null;
                const lvlCell = s.repeat
                    ? `<span class="bp-lvl">→ max</span>`
                    : `<input class="bp-lvl-inp" type="number" min="1" max="${max}" value="${s.level}" data-idx="${i}">`;
                const repeatCell = `<label class="bp-rep" title="Repeat to max"><input type="checkbox" data-idx="${i}" ${s.repeat ? "checked" : ""}> ⟳</label>`;
                const curLabel = cur != null ? `<span class="bp-cur" title="Current level">(now ${cur})</span>` : "";
                const img = iconUrl ? `<img src="${esc(iconUrl)}" alt="">` : "";
                return `
                    <div class="bp-step" data-idx="${i}">
                        <span class="bp-step-i">${i + 1}.</span>
                        <span class="bp-step-ico">${img}</span>
                        <span class="bp-step-name">${esc(name)}</span>
                        ${lvlCell}
                        ${curLabel}
                        ${repeatCell}
                        <span class="bp-step-actions">
                            <button class="bp-mini" data-act="up"   data-idx="${i}" title="Move up"   ${i === 0 ? "disabled" : ""}>↑</button>
                            <button class="bp-mini" data-act="down" data-idx="${i}" title="Move down" ${i === steps.length - 1 ? "disabled" : ""}>↓</button>
                            <button class="bp-mini bp-mini-del" data-act="del" data-idx="${i}" title="Remove">✕</button>
                        </span>
                    </div>`;
            }).join("") || `<div class="bp-empty">No steps yet. Add one below or turn on capture.</div>`;

            const catalogOpts = adapter.getBuildingCatalog().map(b =>
                `<option value="${esc(b.key)}" data-max="${b.maxLevel}">${esc(b.name)}</option>`
            ).join("");

            const exportText = active
                ? esc(JSON.stringify({
                    id: active.id,
                    name: active.name,
                    notes: active.notes || "",
                    steps: active.steps || [],
                }, null, 2))
                : "";

            const warnBits = [];
            if (!bobAvailable) warnBits.push(`<span class="bp-warn">Bob the Builder disabled — 👷 buttons not present, use manual add.</span>`);
            if (!buildPageOk) warnBits.push(`<span class="bp-warn">Not on build_main page.</span>`);

            body.innerHTML = `
                <div class="bp-toolbar">
                    <select id="bp-select" class="bp-select">${opts}</select>
                    <button id="bp-new"   class="bp-btn" title="New blueprint">+ New</button>
                    <button id="bp-dup"   class="bp-btn" title="Duplicate" ${active ? "" : "disabled"}>Dup</button>
                    <button id="bp-del"   class="bp-btn bp-btn-danger" title="Delete" ${active ? "" : "disabled"}>Del</button>
                </div>

                <div class="bp-row">
                    <button id="bp-capture" class="bp-capture ${captureOn ? "on" : "off"}" ${bobAvailable && buildPageOk ? "" : "disabled"}>
                        ${captureOn ? "🔴 Capture: ON" : "⚪ Capture: OFF"}
                    </button>
                    <span class="bp-count">${steps.length} step${steps.length === 1 ? "" : "s"}</span>
                </div>
                ${warnBits.join("")}

                <div class="bp-steps" id="bp-steps">${stepRows}</div>
                                <details class="bp-preview" id="bp-preview" ${state.previewOpen ? "open" : ""}>
                    <summary>📊 Preview (cost &amp; time)</summary>
                    <div id="bp-preview-body" class="bp-preview-body">
                        <div class="bp-preview-hint">Loading…</div>
                    </div>
                </details>
                <!-- STEP 2 APPLY BUTTON -->
                <div class="bp-apply-row" style="display:flex;gap:8px;margin-top:4px;">
                    <button id="bp-apply-bob" class="bp-btn bp-btn-primary" style="flex:1;" ${bobAvailable && steps.length ? "" : "disabled"} title="Queue these steps in Bob">
                        ▶ Apply to Bob
                    </button>
                    <label style="display:flex;align-items:center;gap:4px;font-size:11px;cursor:pointer;">
                        <input type="checkbox" id="bp-apply-clear"> Clear first
                    </label>
                </div>

                <div class="bp-add">
                    <span class="bp-add-lbl">Add step</span>
                    <select id="bp-add-build" class="bp-select">${catalogOpts}</select>
                    <input id="bp-add-level" class="bp-num" type="number" min="1" value="1">
                    <label class="bp-rep"><input id="bp-add-repeat" type="checkbox"> ⟳</label>
                    <button id="bp-add-btn" class="bp-btn bp-btn-primary">+ Add</button>
                </div>

                <details class="bp-export">
                    <summary>Export / Import</summary>
                    <div class="bp-exp-lbl" style="margin-top: 4px;">Compact string (for chat / messages)</div>
                    <textarea id="bp-exp-compact" readonly></textarea>
                    <div class="bp-exp-actions" style="margin-bottom: 8px;">
                        <button id="bp-exp-copy-compact" class="bp-btn bp-btn-primary">Copy</button>
                    </div>
                    
                    <div class="bp-exp-lbl">Import (accepts BP1 string or legacy JSON)</div>
                    <textarea id="bp-imp-ta" placeholder='BP1.eyJuIjoi...'></textarea>
                    <div class="bp-exp-actions">
                        <button id="bp-imp-btn" class="bp-btn bp-btn-primary">Import</button>
                        <span id="bp-imp-status" class="bp-imp-status"></span>
                    </div>
                </details>

                <div class="bp-footer">Step 2: Apply to Bob's queue. Repeat steps are queued but defaults to single-level.</div>
            `;

            bindBody(handlers);
        },
    };

    function bindBody(handlers) {
        const body = el("bp-body");
        if (!body) return;

        // selector
        body.querySelector("#bp-select")?.addEventListener("change", (e) => {
            handlers.onSelect?.(e.target.value);
        });
        body.querySelector("#bp-new")?.addEventListener("click", () => handlers.onNew?.());
        body.querySelector("#bp-dup")?.addEventListener("click", () => handlers.onDuplicate?.());
        body.querySelector("#bp-del")?.addEventListener("click", () => handlers.onDelete?.());

        // capture
        body.querySelector("#bp-capture")?.addEventListener("click", () => handlers.onToggleCapture?.());

        // step rows
        body.querySelectorAll(".bp-step").forEach(row => {
            const idx = parseInt(row.dataset.idx, 10);
            row.querySelectorAll(".bp-mini").forEach(btn => {
                btn.addEventListener("click", () => {
                    const act = btn.dataset.act;
                    if (act === "up") handlers.onMoveStep?.(idx, -1);
                    if (act === "down") handlers.onMoveStep?.(idx, +1);
                    if (act === "del") handlers.onRemoveStep?.(idx);
                });
            });
            row.querySelector(".bp-lvl-inp")?.addEventListener("change", (e) => {
                const v = parseInt(e.target.value, 10) || 1;
                handlers.onSetStep?.(idx, { level: v });
            });
            row.querySelector(".bp-rep input")?.addEventListener("change", (e) => {
                handlers.onSetStep?.(idx, { repeat: e.target.checked });
            });
        });

        // manual add
        const addBuild = body.querySelector("#bp-add-build");
        const addLevel = body.querySelector("#bp-add-level");
        const addRepeat = body.querySelector("#bp-add-repeat");
        const syncMax = () => {
            const opt = addBuild.selectedOptions[0];
            const max = parseInt(opt?.dataset.max || "50", 10) || 50;
            addLevel.max = String(max);
            if (parseInt(addLevel.value, 10) > max) addLevel.value = String(max);
            addLevel.disabled = !!addRepeat.checked;
        };
        addBuild?.addEventListener("change", syncMax);
        addRepeat?.addEventListener("change", syncMax);
        syncMax();

        body.querySelector("#bp-add-btn")?.addEventListener("click", () => {
            const build = addBuild.value;
            const repeat = !!addRepeat.checked;
            const level = repeat ? 1 : Math.max(1, parseInt(addLevel.value, 10) || 1);
            handlers.onAddStep?.({ build, level, repeat });
        });

        // export / import
        body.querySelector("#bp-exp-copy")?.addEventListener("click", async () => {
            const ta = body.querySelector("#bp-exp-ta");
            if (!ta) return;
            try {
                await navigator.clipboard.writeText(ta.value);
                handlers.onToast?.("Copied to clipboard.");
            } catch {
                ta.select(); handlers.onToast?.("Copy failed — text is selected, press Ctrl+C.", true);
            }
        });

        body.querySelector("#bp-imp-btn")?.addEventListener("click", () => {
            const ta = body.querySelector("#bp-imp-ta");
            const status = body.querySelector("#bp-imp-status");
            const text = (ta?.value || "").trim();
            if (!text) { if (status) status.textContent = "Empty."; return; }
            const res = handlers.onImport?.(text);
            if (status) {
                status.textContent = res && res.ok ? "✓ Imported." : ("✕ " + ((res && res.error) || "Failed."));
                status.style.color = res && res.ok ? "#34d399" : "#f87171";
                setTimeout(() => { status.textContent = ""; }, 2500);
            }
            if (res && res.ok && ta) ta.value = "";
        });
        body.querySelector("#bp-apply-bob")?.addEventListener("click", () => {
            const clear = !!body.querySelector("#bp-apply-clear")?.checked;
            handlers.onApplyToBob?.(clear);
        });

        // ── compact string export ────────────────────────────────
        const compactTa = body.querySelector("#bp-exp-compact");
        if (compactTa) {
            const encoded = window.__SEED_BP_FEATURE?.encodeActive?.() || "";
            compactTa.value = encoded;
        }
        body.querySelector("#bp-exp-copy-compact")?.addEventListener("click", async () => {
            const ta = body.querySelector("#bp-exp-compact");
            if (!ta || !ta.value) return;
            try {
                await navigator.clipboard.writeText(ta.value);
                handlers.onToast?.("Compact string copied.");
            } catch {
                ta.select(); handlers.onToast?.("Copy failed — text is selected, press Ctrl+C.", true);
            }
        });

        // ── preview render (lazy, on open + on load) ─────────────
        const previewEl = body.querySelector("#bp-preview");
        const previewBody = body.querySelector("#bp-preview-body");
        const renderPreview = () => {
            if (!previewBody) return;
            const res = window.__SEED_BP_FEATURE?.computePreview?.();
            if (!res || !res.ok) {
                previewBody.innerHTML = `<div class="bp-preview-hint">${esc(res?.reason || "Preview unavailable.")}</div>`;
                return;
            }
            if (!res.rows.length) {
                previewBody.innerHTML = `<div class="bp-preview-hint">Empty blueprint.</div>`;
                return;
            }
            const fmtNum = n => Math.round(n).toLocaleString("en-US");
            const fmtMs = ms => {
                const s = Math.round(ms / 1000);
                const h = Math.floor(s / 3600);
                const m = Math.floor((s % 3600) / 60);
                return h ? `${h}h ${m}m` : `${m}m`;
            };
            let html = `<table class="bp-preview-table"><thead><tr>
                <th>Building</th><th>Lv</th><th>Stone</th><th>Wood</th><th>Iron</th><th>Workers</th><th>Time</th>
            </tr></thead><tbody>`;
            for (const row of res.rows) {
                if (row.skip) {
                    html += `<tr class="bp-preview-skip"><td colspan="7">${esc(adapter.getBuildingName(row.step.build))} already at target</td></tr>`;
                    continue;
                }
                html += `<tr>
                    <td>${esc(adapter.getBuildingName(row.step.build))}</td>
                    <td>${row.from}→${row.to}${row.step.repeat ? " ⟳" : ""}</td>
                    <td>${fmtNum(row.res.stone)}</td>
                    <td>${fmtNum(row.res.wood)}</td>
                    <td>${fmtNum(row.res.iron)}</td>
                    <td>${fmtNum(row.res.workers)}</td>
                    <td>${fmtMs(row.ms)}</td>
                </tr>`;
            }
            html += `</tbody><tfoot><tr class="bp-preview-total">
                <td colspan="2"><b>Total</b></td>
                <td>${fmtNum(res.total.stone)}</td>
                <td>${fmtNum(res.total.wood)}</td>
                <td>${fmtNum(res.total.iron)}</td>
                <td>${fmtNum(res.total.workers)}</td>
                <td>${fmtMs(res.totalMs)}${!res.timeOk ? " ⚠" : ""}</td>
            </tr></tfoot></table>`;
            previewBody.innerHTML = html;
        };

        if (previewEl) {
            // Render once now, and again each time the user opens it
            renderPreview();
            previewEl.addEventListener("toggle", () => {
                if (previewEl.open) renderPreview();
            });
        }
    }

    Core.Adapter.KingAge.blueprint = adapter;
})();