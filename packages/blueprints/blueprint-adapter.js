// packages/adapter-kingsage/src/blueprint-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};

    const PANEL_ID = "seed-bp-panel";
    const CAPTURE_KEY = "__seedBpCaptureHandler";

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

    function renderGlobalStatus(state) {
        const g = window.__SEED_BobGlobal;
        if (!g) return `<span class="bp-warn">Bob the Builder is not running.</span>`;
        const q = g.getQueue();
        const pending = g.getPending();
        if (!q.length) return `<span class="bp-empty">Global queue is empty.</span>`;
        if (state.globalPaused) return `<span class="bp-warn">Paused.</span>`;
        if (pending) {
            const age = Math.round((Date.now() - pending.at) / 1000);
            return `<span class="bp-count">⏳ Navigating to village ${pending.vid} for ${esc(pending.build)} (${age}s)</span>`;
        }
        return `<span class="bp-count">Ready — head: ${esc(q[0].build)} @ ${q[0].vid}</span>`;
    }

    function globalIndexOf(g, vid, localIdx) {
        const q = g.getQueue();
        let seen = 0;
        for (let i = 0; i < q.length; i++) {
            if (q[i].vid === vid) {
                if (seen === localIdx) return i;
                seen++;
            }
        }
        return -1;
    }

    function renderGlobalVillages(state) {
        const g = window.__SEED_BobGlobal;
        if (!g) return `<div class="bp-warn">Bob the Builder is not running.</div>`;

        const villages = g.getKnownVillages ? g.getKnownVillages() : [];
        const byVid = g.getQueueByVillage ? g.getQueueByVillage() : {};

        function readRoster(keyA, keyB) {
            if (!Core.Modules) return null;
            let sn = null;
            try { sn = Core.Modules.getModuleData(keyA, "villages", null); } catch { }
            if (sn == null && keyB) {
                try { sn = Core.Modules.getModuleData(keyB, "villages", null); } catch { }
            }
            if (typeof sn === "string") {
                try { sn = JSON.parse(sn); } catch { sn = null; }
            }
            return Array.isArray(sn) ? sn : null;
        }

        const snRoster = readRoster("settlementNavigator", "settlement-navigator");
        if (snRoster) {
            const existing = new Set(villages.map(v => String(v.vid)));
            for (const v of snRoster) {
                const vid = v && v.vid != null ? String(v.vid) : null;
                if (!vid || existing.has(vid)) continue;
                let x = 0, y = 0;
                if (v.coords) {
                    const m = String(v.coords).match(/(\d{1,3})\s*\|\s*(\d{1,3})/);
                    if (m) { x = +m[1]; y = +m[2]; }
                }
                villages.push({ vid, name: v.name || ("Village " + vid), x, y, wLevel: 0 });
                existing.add(vid);
            }
        }

        try {
            const stored = Core.Modules && Core.Modules.getModuleData("localAliases", "coordVid", null);
            const coordVid = typeof stored === "string" ? JSON.parse(stored) : stored;
            if (coordVid && typeof coordVid === "object") {
                const existing = new Set(villages.map(v => String(v.vid)));
                for (const [coord, vidRaw] of Object.entries(coordVid)) {
                    const vid = String(vidRaw);
                    if (!vid || existing.has(vid)) continue;
                    const m = String(coord).match(/^(\d{1,3})\|(\d{1,3})$/);
                    if (!m) continue;
                    const aliasesRaw = Core.Modules.getModuleData("localAliases", "aliases", null);
                    const aliases = typeof aliasesRaw === "string" ? JSON.parse(aliasesRaw) : aliasesRaw;
                    const name = (aliases && aliases[vid]) || ("Village " + vid);
                    villages.push({ vid, name, x: +m[1], y: +m[2], wLevel: 0 });
                    existing.add(vid);
                }
            }
        } catch { }

        const seen = new Set(villages.map(v => String(v.vid)));
        for (const vidStr of Object.keys(byVid)) {
            const vidN = parseInt(vidStr, 10);
            if (!Number.isFinite(vidN)) continue;
            if (!seen.has(String(vidN))) {
                villages.push({ vid: vidN, name: "Village " + vidN, x: 0, y: 0, wLevel: 0 });
                seen.add(String(vidN));
            }
        }

        villages.sort((a, b) => (a.name || "").localeCompare(b.name || "") || a.vid - b.vid);

        const filter = (state.globalFilter || "").toLowerCase().trim();
        const filtered = villages.filter(v => {
            if (!filter) return true;
            if ((v.name || "").toLowerCase().includes(filter)) return true;
            if (String(v.vid).includes(filter)) return true;
            return (byVid[v.vid] || []).some(it =>
                adapter.getBuildingName(it.build).toLowerCase().includes(filter)
            );
        });

        if (!filtered.length) {
            const emptyMsg = villages.length
                ? "No villages match the filter."
                : "No villages known yet. Run Bob on a village (or import a queue) to register one.";
            return `<div class="bp-empty">${esc(emptyMsg)}</div>`;
        }

        const expanded = state.globalExpanded || {};

        return filtered.map(v => {
            const items = byVid[v.vid] || [];
            const isOpen = !!expanded[v.vid];
            const isCurrent = v.vid === state.currentVillage;
            const star = isCurrent ? "⭐" : "🏘";
            const countLabel = items.length
                ? `${items.length} building${items.length === 1 ? "" : "s"}`
                : `<span style="color:#666">empty</span>`;

            let body = "";
            if (isOpen) {
                if (!items.length) {
                    body = `<div class="bp-empty" style="padding:6px;">No buildings queued for this village.</div>`;
                } else {
                    body = items.map((it, i) => {
                        const name = adapter.getBuildingName(it.build);
                        const max = adapter.getBuildingMaxLevel(it.build);
                        const lvl = it.repeat ? `→ max (${max})` : "1 step";
                        const gIdx = globalIndexOf(g, v.vid, i);
                        return `
                            <div class="bp-step bp-step-nested">
                                <span class="bp-step-ico">🔨</span>
                                <span class="bp-step-name">${esc(name)}</span>
                                <span class="bp-lvl">${lvl}</span>
                                <span class="bp-step-actions">
                                    <button class="bp-mini bp-mini-del"
                                            data-gact="del"
                                            data-gidx="${gIdx}"
                                            title="Remove">✕</button>
                                </span>
                            </div>`;
                    }).join("");
                }
            }

            return `
                <div class="bp-village" data-vid="${v.vid}">
                    <div class="bp-village-hdr" data-vid="${v.vid}">
                        <span class="bp-village-toggle">${isOpen ? "▼" : "▶"}</span>
                        <span class="bp-village-star">${star}</span>
                        <span class="bp-village-name">${esc(v.name)}</span>
                        <span class="bp-cur">@ ${v.vid}${v.x ? ` (${v.x},${v.y})` : ""}</span>
                        <span class="bp-village-count">${countLabel}</span>
                        <span class="bp-mini bp-mini-del" data-gact="hide" data-vid="${v.vid}" title="Hide this village" style="margin-left: 6px; opacity: 0.5; cursor: pointer;">✕</span>
                    </div>
                    ${isOpen ? `<div class="bp-village-body">${body}</div>` : ""}
                </div>`;
        }).join("");
    }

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

        getVillageId() {
            const b = bobAdapter();
            if (b && typeof b.getVillageID === "function") {
                try {
                    const v = b.getVillageID();
                    return v > 0 ? v : -1;
                } catch { }
            }
            try {
                const m = window.location.href.match(/[?&]village=(\d+)/i);
                if (m) return parseInt(m[1], 10);
            } catch { }
            return -1;
        },
        getGameVersion() {
            const b = bobAdapter();
            if (b && typeof b.getGameVersion === "function") {
                try { return b.getGameVersion(); } catch { }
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
            window.addEventListener("click", handler, true);
            window[CAPTURE_KEY] = handler;
        },
        removeCaptureHandler() {
            const h = window[CAPTURE_KEY];
            if (!h) return;
            window.removeEventListener("click", h, true);
            delete window[CAPTURE_KEY];
        },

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
            panel.style.display = "none";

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

        renderBody(state, handlers) {
            const body = el("bp-body");
            if (!body) return;

            const { blueprints, activeId, captureOn, bobAvailable, curLevels, buildPageOk } = state;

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
                let lvlCell = "";
                if (s.repeat) {
                    lvlCell = `<span class="bp-lvl">→ max</span>`;
                } else {
                    const targetVal = s.targetLevel ?? s.level;
                    const isDisabled = s.repeat ? "disabled" : "";
                    lvlCell = `
                        <input class="bp-lvl-inp bp-lvl-from" type="number" value="${s.level}" readonly title="From (auto)" style="opacity:.7">
                        <span class="bp-lvl" style="padding:0 2px;">→</span>
                        <input class="bp-lvl-inp bp-lvl-to" type="number" ${isDisabled} min="${s.level}" max="${max}" value="${targetVal}" data-idx="${i}" data-target="1" title="To">
                    `;
                }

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

            const warnBits = [];
            if (!bobAvailable) warnBits.push(`<span class="bp-warn">Bob the Builder disabled — 👷 buttons not present, use manual add.</span>`);
            if (!buildPageOk) warnBits.push(`<span class="bp-warn">Not on build_main page.</span>`);

            body.innerHTML = `
    <div class="bp-tabs">
        <button class="bp-tab ${state.tab === 'blueprint' ? 'is-active' : ''}" data-tab="blueprint">📘 Blueprint</button>
        <button class="bp-tab ${state.tab === 'global' ? 'is-active' : ''}" data-tab="global">🌍 Global Bob</button>
    </div>

    <div class="bp-pane bp-pane-bp" style="${state.tab === 'global' ? 'display:none' : ''}">
        <div class="bp-toolbar">
            <select id="bp-select" class="bp-select">${opts}</select>
            <button id="bp-rename" class="bp-btn" title="Rename blueprint" ${active ? "" : "disabled"}>✏️</button>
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

        <details class="bp-bulk" id="bp-bulk" style="margin-top:8px;">
            <summary>📦 Bulk apply to villages</summary>
            <div class="bp-bulk-body" style="padding-top:8px;">
                <div id="bp-bulk-list" style="max-height:150px; overflow-y:auto; margin-bottom:8px; border:1px solid var(--seed-border-2); border-radius:6px; padding:4px; font-size:12px; background:rgba(11,22,38,.4);">
                    <div style="color:#64748b; padding:4px; font-style:italic;">Loading villages…</div>
                </div>
                <div style="display:flex; gap:8px;">
                    <button id="bp-bulk-apply-btn" class="bp-btn bp-btn-primary" style="flex:1;">Apply to Selected Villages</button>
                    <button id="bp-bulk-select-all" class="bp-btn">Select All</button>
                </div>
                <div id="bp-bulk-status" style="font-size:11px; margin-top:4px; color:var(--seed-accent-lo); min-height:16px;"></div>
                <div class="bp-warn" style="margin-top:6px;">
                    Uses current <b>active blueprint</b>. Buildings that are already at target level or that fail requirements will simply be skipped by the server.
                </div>
            </div>
        </details>

        <div class="bp-footer"></div>
    </div>

    <div class="bp-pane bp-pane-global" style="${state.tab === 'blueprint' ? 'display:none' : ''}">
        <div class="bp-toolbar">
            <button id="bp-global-run" class="bp-btn ${state.globalPaused ? 'bp-btn-primary' : ''}">
                ${state.globalPaused ? '▶ Resume' : '⏸ Pause'}
            </button>
            <button id="bp-global-clear" class="bp-btn bp-btn-danger">Clear all</button>
            <button id="bp-global-autoimport" class="bp-btn ${window.__SEED_BobGlobal?.isAutoImportOn?.() ? 'bp-btn-primary' : ''}">
                ${window.__SEED_BobGlobal?.isAutoImportOn?.() ? '🤖 Auto-Import: ON' : '🤖 Auto-Import: OFF'}
            </button>
            <button id="bp-global-add-all" class="bp-btn">
                ➕ Add all current village buildings
            </button>
            <button id="bp-global-restore" class="bp-btn" title="Unhide all previously hidden villages">
                👁️ Restore Hidden
            </button>
        </div>

        <div class="bp-global-status">${renderGlobalStatus(state)}</div>

        <div class="bp-row" style="margin-bottom:6px;">
            <input id="bp-global-filter" class="bp-select" type="text"
                   placeholder="Filter villages or buildings…"
                   value="${esc(state.globalFilter || "")}">
        </div>
        <div class="bp-villages" id="bp-global-steps">${renderGlobalVillages(state)}</div>

        <div class="bp-footer">
            Head is executed first. Items rotate to the back when the target village has no free slot.
        </div>
    </div>
            `;

            bindBody(handlers);
        },
    };

    function bindBody(handlers) {
        const body = el("bp-body");
        if (!body) return;

        body.querySelector("#bp-select")?.addEventListener("change", (e) => handlers.onSelect?.(e.target.value));
        body.querySelector("#bp-new")?.addEventListener("click", () => handlers.onNew?.());
        body.querySelector("#bp-rename")?.addEventListener("click", () => handlers.onRename?.());
        body.querySelector("#bp-dup")?.addEventListener("click", () => handlers.onDuplicate?.());
        body.querySelector("#bp-del")?.addEventListener("click", () => handlers.onDelete?.());
        body.querySelector("#bp-capture")?.addEventListener("click", () => handlers.onToggleCapture?.());
        body.querySelectorAll(".bp-tab").forEach(t => {
            t.addEventListener("click", () => handlers.onSetTab?.(t.dataset.tab));
        });
        body.querySelector("#bp-global-autoimport")?.addEventListener("click", () => {
            handlers.onToggleAutoImport?.();
        });
        body.querySelector("#bp-global-add-all")?.addEventListener("click", () => {
            handlers.onAddAllBuildings?.();
        });
        body.querySelector("#bp-global-run")?.addEventListener("click", () => handlers.onToggleGlobalRun?.());
        body.querySelector("#bp-global-clear")?.addEventListener("click", () => handlers.onClearGlobal?.());
        
        body.querySelector("#bp-global-restore")?.addEventListener("click", () => {
            const g = window.__SEED_BobGlobal;
            if (g && typeof g.unhideAllVillages === "function") {
                g.unhideAllVillages();
                handlers.onRefresh?.();
            }
        });

        // Per-village actions (Hide + remove inner building)
        body.querySelectorAll("[data-gact]").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation(); // prevent expand/collapse
                const i = parseInt(btn.dataset.gidx, 10);
                const act = btn.dataset.gact;
                
                if (act === "hide") {
                    const vid = parseInt(btn.dataset.vid, 10);
                    if (vid && window.__SEED_BobGlobal && window.__SEED_BobGlobal.hideVillage) {
                        window.__SEED_BobGlobal.hideVillage(vid);
                        handlers.onRefresh?.();
                    }
                }
                else if (act === "up") handlers.onGlobalMove?.(i, -1);
                else if (act === "down") handlers.onGlobalMove?.(i, +1);
                else if (act === "del") handlers.onGlobalRemove?.(i);
            });
        });

        body.querySelectorAll(".bp-village-hdr").forEach(h => {
            h.addEventListener("click", () => {
                const vid = parseInt(h.dataset.vid, 10);
                handlers.onToggleVillageExpand?.(vid);
            });
        });

        body.querySelector("#bp-global-filter")?.addEventListener("input", (e) => {
            handlers.onGlobalFilter?.(e.target.value);
        });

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
            row.querySelector(".bp-rep input")?.addEventListener("change", (e) => {
                handlers.onSetStep?.(idx, { repeat: e.target.checked });
            });
            row.querySelectorAll(".bp-lvl-inp").forEach(input => {
                if (input.readOnly) return;
                input.addEventListener("change", (e) => {
                    const v = parseInt(e.target.value, 10) || 1;
                    if (input.dataset.target) handlers.onSetStep?.(idx, { targetLevel: v });
                    else handlers.onSetStep?.(idx, { level: v });
                });
            });
        });

        // ── Bulk Apply widget ─────────────────────────────────
        const bulkList = body.querySelector("#bp-bulk-list");
        const bulkBtn = body.querySelector("#bp-bulk-apply-btn");
        const bulkSelectAll = body.querySelector("#bp-bulk-select-all");
        const bulkStatus = body.querySelector("#bp-bulk-status");
        if (bulkList && bulkBtn) {
            const paint = () => {
                const g = window.__SEED_BobGlobal;
                const villages = (g && g.getKnownVillages) ? g.getKnownVillages() : [];
                villages.sort((a, b) =>
                    (a.name || "").localeCompare(b.name || "") || a.vid - b.vid
                );

                if (!villages.length) {
                    bulkList.innerHTML = `<div style="color:#64748b; padding:4px;">No villages known. Visit a village first.</div>`;
                    return false;
                }

                const currentVid = (() => {
                    try { return parseInt(new URL(location.href).searchParams.get("village"), 10) || 0; }
                    catch { return 0; }
                })();
                bulkList.innerHTML = villages.map(v => {
                    const checked = (v.vid === currentVid) ? "checked" : "";
                    const mark = (v.vid === currentVid) ? " ⭐" : "";
                    const coord = (v.x && v.y) ? ` (${v.x}|${v.y})` : "";
                    return `
                                                <label style="display:flex; align-items:center; gap:6px; padding:3px 4px; cursor:pointer; border-radius:4px;">
                            <input type="checkbox" class="bp-bulk-vid" value="${v.vid}" ${checked}>
                            <span style="flex:1; overflow:hidden; text-overflow:ellipsis;">${esc(v.name || ("Village " + v.vid))}${mark}${coord}</span>
                            <span style="color:#64748b; font-size:10px;">@${v.vid}</span>
                        </label>`;
                }).join("");
                return true;
            };

            // Paint once now; if the roster isn't loaded yet, retry briefly.
            if (!paint()) {
                let tries = 0;
                const iv = setInterval(() => {
                    tries++;
                    if (paint() || tries > 20) clearInterval(iv);
                }, 500);
            }

            if (bulkSelectAll) {
                bulkSelectAll.addEventListener("click", () => {
                    const boxes = bulkList.querySelectorAll(".bp-bulk-vid");
                    const allChecked = Array.from(boxes).every(c => c.checked);
                    boxes.forEach(c => c.checked = !allChecked);
                    bulkSelectAll.textContent = allChecked ? "Select All" : "Deselect All";
                });
            }

            bulkBtn.addEventListener("click", () => {
                const vids = Array.from(bulkList.querySelectorAll(".bp-bulk-vid:checked"))
                    .map(c => parseInt(c.value, 10))
                    .filter(Number.isFinite);
                if (!vids.length) {
                    if (bulkStatus) bulkStatus.textContent = "Select at least one village.";
                    return;
                }
                const bp = window.__SEED_BP_FEATURE?.getActive?.();
                if (!bp || !bp.steps || !bp.steps.length) {
                    if (bulkStatus) bulkStatus.textContent = "No active blueprint with steps.";
                    return;
                }
                if (!confirm(`Apply "${bp.name}" to ${vids.length} village(s)?\n\nThis queues builds silently in the background — no page reload.`)) return;

                bulkBtn.disabled = true;
                bulkBtn.textContent = "Working…";

                Promise.resolve()
                    .then(() => handlers.onBulkApply?.(bp, vids, (msg) => {
                        if (bulkStatus) bulkStatus.textContent = msg;
                    }))
                    .catch(e => {
                        if (bulkStatus) bulkStatus.textContent = "Error: " + (e && e.message ? e.message : e);
                    })
                    .finally(() => {
                        bulkBtn.disabled = false;
                        bulkBtn.textContent = "Apply to Selected Villages";
                    });
            });
        }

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

        const compactTa = body.querySelector("#bp-exp-compact");
        if (compactTa) {
            compactTa.value = window.__SEED_BP_FEATURE?.encodeActive?.() || "";
        }
        body.querySelector("#bp-exp-copy-compact")?.addEventListener("click", async () => {
            const ta = body.querySelector("#bp-exp-compact");
            if (!ta || !ta.value) return;
            try {
                await navigator.clipboard.writeText(ta.value);
                handlers.onToast?.("Compact string copied.");
            } catch {
                ta.select();
                handlers.onToast?.("Copy failed — text is selected, press Ctrl+C.", true);
            }
        });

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
            renderPreview();
            previewEl.addEventListener("toggle", () => { if (previewEl.open) renderPreview(); });
        }
    }

    Core.Adapter.KingAge.blueprint = adapter;
})();