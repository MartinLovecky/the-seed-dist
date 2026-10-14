// packages/adapter-kingsage/scr/intel-system.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // ── Layout constants ───────────────────────────────────────────
    const BB_MAX_CHARS = 6000;

    const UNIT_IMGS = [
        "/img/units/unit_spear.png",
        "/img/units/unit_sword.png",
        "/img/units/unit_bow.png",
        "/img/units/unit_axe.png",
        "/img/units/unit_spy.png",
        "/img/units/unit_light.png",
        "/img/units/unit_heavy.png",
        "/img/units/unit_farmer.png",
        "/img/units/unit_ram.png",
        "/img/units/unit_kata.png",
        "/img/units/unit_snob.png",
    ];
    const UNIT_TITLES = [
        "Squires", "Templars", "Bows", "Bers", "Spies",
        "Crusaders", "B.Knights", "Farmers", "Rams", "Trebs", "Counts",
    ];
    const UNIT_BB = [
        "[img_spear]", "[img_sword]", "[img_bow]", "[img_axe]", "[img_spy]",
        "[img_light]", "[img_heavy]", "[img_farmer]", "[img_ram]", "[img_kata]",
        "[img_snob]",
    ];
    const RES_IMGS = ["/img/res2.png", "/img/res1.png", "/img/res3.png"];

    const STYLE_OVERLAY_ID = "seed-enemy-overlay-style";
    const PANEL_ID = "seed-intel-panel";
    const TAG_ATTR = "data-seed-tag-init";
    const CHIP_CLASS = "seed-tag-chip";
    const INPUT_CLASS = "seed-tag-input";

    // ── Generic formatting helpers ─────────────────────────────────
    function fmtBB(n) {
        return (n || 0).toLocaleString("cs-CZ").replace(/\u00A0/g, ".");
    }

    function parseUnits(u) {
        if (Array.isArray(u)) return u;
        if (typeof u === "string") {
            try { return JSON.parse(u); } catch { return []; }
        }
        return [];
    }

    function formatAge(savedAt) {
        const diff = Date.now() - savedAt;
        const mins = Math.floor(diff / 60000);
        const hours = Math.floor(mins / 60);
        const days = Math.floor(hours / 24);
        if (days > 0) return `${days}d ${hours % 24}h ago`;
        if (hours > 0) return `${hours}h ${mins % 60}m ago`;
        return `${mins}m ago`;
    }

    // ── Tag-type mapping ───────────────────────────────────────────
    function getTagType(tag) {
        const t = (tag || "").toLowerCase();
        if (t.includes("spy") || t.includes("report")) return "intel";
        if (t.includes("vip") || t.includes("priority") || t.includes("high value")) return "purple";
        if (t.includes("incoming") || t.includes("scout") || t.includes("raid") || t.includes("attack")) return "orange";
        if (t.includes("enemy") || t.includes("hostile")) return "enemy";
        if (t.includes("ally") || t.includes("alliance")) return "ally";
        if (t.includes("neutral") || t.includes("farm")) return "neutral";
        return "default";
    }

    function buildChipClass(tag, hasIntel) {
        const type = getTagType(tag);
        const classes = [CHIP_CLASS];
        classes.push(tag ? type : "empty");
        if (hasIntel) classes.push("has-intel");
        return classes.join(" ");
    }

    // ── BBCode report builder ──────────────────────────────────────
    function buildBBReport(intel) {
        const name = intel.villageName || "Unknown";
        const units = parseUnits(intel.units);

        const unitParts = [];
        units.forEach((v, i) => {
            if (v > 0 && UNIT_BB[i]) unitParts.push(`${UNIT_BB[i]} ${fmtBB(v)}`);
        });

        if (!unitParts.length) return "";

        const coordMatch = name.match(/\((\d+\|\d+)\)/);
        if (coordMatch) {
            return `[village]${coordMatch[1]}[/village]\n${unitParts.join(" ")}`;
        }
        return `${name}\n${unitParts.join(" ")}`;
    }

    /**
     * Split an array of pre-rendered report strings into message-sized chunks.
     * Force-splits any single report that's larger than maxChars on newlines.
     */
    function chunkReports(reports, maxChars = BB_MAX_CHARS) {
        const chunks = [];
        let cur = [];
        let curLen = 0;

        for (const r of reports) {
            const sep = cur.length ? 1 : 0;
            const len = r.length + sep;

            if (len > maxChars) {
                if (cur.length) {
                    chunks.push(cur.join("\n"));
                    cur = [];
                    curLen = 0;
                }
                const lines = r.split("\n");
                let part = [];
                let partLen = 0;
                for (const line of lines) {
                    const llen = line.length + (part.length ? 1 : 0);
                    if (partLen + llen > maxChars && part.length) {
                        chunks.push(part.join("\n"));
                        part = [line];
                        partLen = line.length;
                    } else {
                        part.push(line);
                        partLen += llen;
                    }
                }
                if (part.length) chunks.push(part.join("\n"));
                continue;
            }

            if (curLen + len > maxChars && cur.length) {
                chunks.push(cur.join("\n"));
                cur = [r];
                curLen = r.length;
            } else {
                cur.push(r);
                curLen += len;
            }
        }
        if (cur.length) chunks.push(cur.join("\n"));

        return chunks;
    }

    // ── Intel panel ────────────────────────────────────────────────
    let _panel = null;

    function getPanel() {
        if (_panel && _panel.isConnected) return _panel;
        let p = document.getElementById(PANEL_ID);
        if (!p) {
            p = document.createElement("div");
            p.id = PANEL_ID;
            p.style.display = "none";
            document.body.appendChild(p);
        }
        _panel = p;
        return p;
    }

    function renderPanelHtml(intel) {
        const units = parseUnits(intel.units);
        const unitCells = units
            .map((v, i) => ({ img: UNIT_IMGS[i], title: UNIT_TITLES[i] || `u${i}`, val: v }))
            .filter((u) => u.val > 0);

        const r = intel.resources || {};
        const resVals = [r.stone || 0, r.wood || 0, r.ore || 0];
        const hasRes = resVals.some((v) => v > 0);

        const exportInfo = intel.exportedAt
            ? `✅ Exportováno: ${new Date(intel.exportedAt).toLocaleString("cs-CZ")}`
            : `🟡 Neexportováno`;

        let html = `
            <div class='sip-header'>
                <span class='sip-header-name'>${intel.villageName}</span>
                <span class='sip-age'>📡 ${formatAge(intel.savedAt)}</span>
            </div>
            <div class='sip-export-info'>${exportInfo}</div>
            <div class='sip-section'><div class='sip-units-row'>`;

        if (unitCells.length) {
            unitCells.forEach((u) => {
                html += `<div class='sip-unit-cell' title='${u.title}'>
                    <img src='${u.img}' alt='${u.title}' />
                    <span class='sip-unit-val'>${u.val.toLocaleString()}</span>
                </div>`;
            });
        } else {
            html += `<span class='sip-empty'>No unit data</span>`;
        }

        html += `</div></div><div class='sip-section'><div class='sip-res-row'>`;
        if (hasRes) {
            resVals.forEach((v, i) => {
                html += `<div class='sip-res-cell'>
                    <img src='${RES_IMGS[i]}' alt='' />
                    <span class='sip-res-val'>${v.toLocaleString()}</span>
                </div>`;
            });
        } else {
            html += `<span class='sip-empty'>No resource data</span>`;
        }
        html += `</div></div>`;
        return html;
    }

    /**
     * Position the panel above/below a chip, clamped to viewport.
     */
    function showPanel(intel, chipEl) {
        try {
            const panel = getPanel();
            panel.innerHTML = renderPanelHtml(intel);
            panel.style.display = "block";
            panel.style.visibility = "hidden";

            const chipRect = chipEl.getBoundingClientRect();
            const panelRect = panel.getBoundingClientRect();
            const gap = 6;
            let top = chipRect.top - panelRect.height - gap;
            let left = chipRect.left;

            if (top < 4) top = chipRect.bottom + gap;

            const vw = document.documentElement.clientWidth;
            if (left + panelRect.width > vw - 4) left = vw - panelRect.width - 4;
            if (left < 4) left = 4;

            const vh = document.documentElement.clientHeight;
            if (top + panelRect.height > vh - 4) top = vh - panelRect.height - 4;

            panel.style.left = left + "px";
            panel.style.top = top + "px";
            panel.style.visibility = "visible";
        } catch (e) {
            Core.SEED.warn("[Intel] showPanel error:", e.message);
        }
    }

    function hidePanel() {
        const panel = getPanel();
        panel.style.display = "none";
    }

    // ── Styles (single monolithic block) ───────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_OVERLAY_ID)) return;
        const s = document.createElement("style");
        s.id = STYLE_OVERLAY_ID;
        s.textContent = `
            .${CHIP_CLASS} {
                position: absolute;
                top: 10px;
                left: -2px;
                display: flex;
                align-items: center;
                height: 16px;
                max-width: 85px;
                padding: 0 6px;
                font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
                font-size: 10px;
                font-weight: 600;
                line-height: 16px;
                color: #ffffff;
                background: rgba(22, 28, 36, 0.82);
                backdrop-filter: blur(5px);
                border-radius: 999px;
                border: 1px solid rgba(255,255,255,0.08);
                box-shadow:
                    0 2px 6px rgba(0,0,0,0.25),
                    inset 0 1px 0 rgba(255,255,255,0.08);
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
                cursor: pointer;
                z-index: 20;
                pointer-events: all;
                transition: all 0.15s ease;
            }
            .${CHIP_CLASS}:hover {
                transform: translateY(-1px);
                background: rgba(32, 40, 50, 0.95);
                box-shadow:
                    0 4px 12px rgba(0,0,0,0.35),
                    inset 0 1px 0 rgba(255,255,255,0.08);
            }
            .${CHIP_CLASS}.empty {
                background: rgba(70,70,70,0.45);
                color: rgba(255,255,255,0.65);
            }
            .${CHIP_CLASS}.intel::before {
                background: #22d3ee;
                box-shadow: 0 0 8px rgba(34, 211, 238, 0.9);
            }
            .${CHIP_CLASS}.intel {
                border: 1px solid rgba(34, 211, 238, 0.35);
                box-shadow:
                    0 0 0 1px rgba(34, 211, 238, 0.15),
                    0 2px 8px rgba(0,0,0,0.25);
            }
            .${CHIP_CLASS}.enemy::before { background: #ff4d4d; }
            .${CHIP_CLASS}.ally::before { background: #3ddc84; }
            .${CHIP_CLASS}.neutral::before { background: #9aa4b2; }
            .${CHIP_CLASS}.default::before {
                background: #6aa9ff;
                opacity: 0.85;
            }
            .${CHIP_CLASS}.orange::before { background: #fb923c; }
            .${CHIP_CLASS}.purple::before { background: #a78bfa; }
            .${CHIP_CLASS}::before { content: none; }
            .${CHIP_CLASS}:not(.empty)::before {
                content: '';
                width: 6px;
                height: 6px;
                border-radius: 50%;
                margin-right: 4px;
                flex-shrink: 0;
                box-shadow: 0 0 6px rgba(0,0,0,0.4);
            }
            .${CHIP_CLASS}.has-intel {
                border: 1px solid rgba(45,212,191,0.25);
                box-shadow:
                    0 0 0 1px rgba(45,212,191,0.12),
                    0 2px 6px rgba(0,0,0,0.25);
            }
            .${CHIP_CLASS}.not-exported {
                border: 1px solid rgba(250, 204, 21, 0.7) !important;
                box-shadow:
                    0 0 0 1px rgba(250, 204, 21, 0.3),
                    0 2px 6px rgba(0,0,0,0.3) !important;
            }
            #${PANEL_ID} {
                position: fixed;
                z-index: 9999;
                min-width: 220px;
                max-width: 300px;
                background: rgba(42,48,58,0.96);
                color: #eef2f7;
                border-radius: 14px;
                overflow: hidden;
                border: 1px solid rgba(255,255,255,0.08);
                box-shadow: 0 12px 32px rgba(0,0,0,0.45);
                backdrop-filter: blur(12px);
                font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
                font-size: 12px;
                pointer-events: none;
            }
            #${PANEL_ID} .sip-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 10px 12px;
                background: rgba(255,255,255,0.10);
                border-bottom: 1px solid rgba(255,255,255,0.06);
                font-weight: 700;
                font-size: 13px;
            }
            #${PANEL_ID} .sip-header-name {
                flex: 1;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
            }
            #${PANEL_ID} .sip-age {
                font-size: 10px;
                color: rgba(255,255,255,0.55);
            }
            #${PANEL_ID} .sip-section {
                padding: 10px 12px;
                border-bottom: 1px solid rgba(255,255,255,0.05);
            }
            #${PANEL_ID} .sip-section:last-child { border-bottom: none; }
            #${PANEL_ID} .sip-units-row {
                display: flex;
                flex-wrap: wrap;
                gap: 8px 10px;
                align-items: center;
            }
            #${PANEL_ID} .sip-res-row {
                display: flex;
                flex-wrap: nowrap;
                gap: 8px 10px;
                align-items: center;
            }
            #${PANEL_ID} .sip-unit-cell,
            #${PANEL_ID} .sip-res-cell {
                display: flex;
                align-items: center;
                gap: 4px;
                padding: 3px 6px;
                border-radius: 6px;
                background: rgba(255,255,255,0.06);
            }
            #${PANEL_ID} .sip-unit-cell img,
            #${PANEL_ID} .sip-res-cell img {
                width: 20px;
                height: 20px;
                padding: 3px;
                border-radius: 6px;
                background: rgba(255,255,255,0.22);
                border: 1px solid rgba(255,255,255,0.12);
                object-fit: contain;
                object-position: center;
                filter: brightness(1.35) contrast(1.15) drop-shadow(0 1px 2px rgba(0,0,0,0.35));
                box-shadow: inset 0 1px 0 rgba(255,255,255,0.25);
            }
            #${PANEL_ID} .sip-unit-val,
            #${PANEL_ID} .sip-res-val {
                color: #f8fafc;
                font-size: 12px;
                font-weight: 700;
                text-shadow: 0 1px 2px rgba(0,0,0,0.5);
            }
            #${PANEL_ID} .sip-empty {
                color: rgba(255,255,255,0.5);
                font-style: italic;
                font-size: 11px;
            }
            #${PANEL_ID} .sip-export-info {
                font-size: 11px;
                padding: 8px 12px;
                color: rgba(255,255,255,0.75);
                background: rgba(0,0,0,0.15);
            }
            .${INPUT_CLASS} {
                position: fixed;
                z-index: 10000;
                width: 100px;
                padding: 5px 8px;
                font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
                font-size: 12px;
                color: #ffffff;
                background: rgba(20,24,31,0.97);
                border: 1px solid rgba(74,158,255,0.5);
                border-radius: 8px;
                outline: none;
                box-shadow: 0 8px 20px rgba(0,0,0,0.35);
            }
            .${INPUT_CLASS}:focus {
                border-color: #4a9eff;
                box-shadow:
                    0 0 0 2px rgba(74,158,255,0.25),
                    0 8px 20px rgba(0,0,0,0.35);
            }
        `;
        document.head.appendChild(s);
    }

    // ── Map tile scraping ──────────────────────────────────────────
    function getVillageIdFromTd(td) {
        const a = td.querySelector("a[href*='info_village']");
        if (!a) return null;
        try { return new URL(a.href).searchParams.get("id"); } catch { return null; }
    }

    function isOwnTd(td) {
        const bg = (td.style.background || td.style.backgroundColor || "")
            .replace(/\s/g, "").toLowerCase();
        return (
            bg === "#000000" ||
            bg === "#ffffff" ||
            bg === "rgb(0,0,0)" ||
            bg === "rgb(255,255,255)"
        );
    }

    /**
     * Build the tag chip for a village tile.
     *
     * @param {string} savedTag
     * @param {Object|null} intel
     * @param {Function} onChipClick - (chip) => void   opens tag editor
     * @param {Function} onChipHover - (intel, chip) => void
     * @param {Function} onChipLeave - () => void
     * @returns {HTMLElement}
     */
    function buildChip(savedTag, intel, { onChipClick, onChipHover, onChipLeave }) {
        const chip = document.createElement("div");
        chip.className = buildChipClass(savedTag, !!intel);

        if (intel && !intel.exportedAt) {
            chip.classList.add("not-exported");
            chip.title = "Nový report – dosud neexportován";
        } else if (intel && intel.exportedAt) {
            chip.title = `Exportováno: ${new Date(intel.exportedAt).toLocaleString("cs-CZ")}`;
        }

        chip.textContent = savedTag || "✎";

        chip.addEventListener("click", (e) => {
            e.stopPropagation();
            e.preventDefault();
            onChipClick(chip);
        });

        if (intel) {
            chip.addEventListener("mouseenter", () => onChipHover(intel, chip));
            chip.addEventListener("mouseleave", onChipLeave);
        }

        return chip;
    }

    // ── Tag editor input ───────────────────────────────────────────
    /**
     * Open the inline tag-editor input next to a chip.
     *
     * @param {HTMLElement} chip
     * @param {string} initialValue
     * @param {Function} onSave - (newTag) => void
     */
    function openTagEditor(chip, initialValue, onSave) {
        const input = document.createElement("input");
        input.type = "text";
        input.className = INPUT_CLASS;
        input.maxLength = 10;
        input.value = initialValue;
        input.placeholder = "tag…";

        const cr = chip.getBoundingClientRect();
        input.style.top = `${cr.bottom + 2}px`;
        input.style.left = `${cr.left}px`;

        const save = () => {
            if (!input.isConnected) return;
            const val = input.value.trim().slice(0, 10);
            onSave(val);
            input.removeEventListener("blur", save);
            input.remove();
        };

        input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") save();
            if (e.key === "Escape") {
                input.removeEventListener("blur", save);
                input.remove();
            }
        });

        input.addEventListener("blur", save);
        document.body.appendChild(input);
        input.focus();
        input.select();
    }

    // ── BBCode export modal ────────────────────────────────────────
    /**
     * Open the export modal.
     *
     * @param {Object} opts
     *   {
     *     reportCount: number,
     *     chunks: string[],
     *   }
     */
    function openExportModal({ reportCount, chunks }) {
        const modal = document.createElement("div");
        modal.id = "seed-bb-export-modal";
        modal.style.cssText = `
            position: fixed; inset: 0; z-index: 99999;
            background: rgba(0,0,0,0.7);
            display: flex; align-items: center; justify-content: center;
            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
        `;

        const box = document.createElement("div");
        box.style.cssText = `
            background: #1e2530; color: #eef2f7;
            border-radius: 12px; padding: 16px;
            width: min(900px, 92vw); max-height: 88vh;
            display: flex; flex-direction: column;
            box-shadow: 0 20px 60px rgba(0,0,0,0.6);
            border: 1px solid rgba(255,255,255,0.08);
        `;

        const header = document.createElement("div");
        header.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;";
        header.innerHTML = `<b style="font-size:15px;">BBCode Export — ${reportCount} reportů / ${chunks.length} zpráv (limit ${BB_MAX_CHARS})</b>`;

        const closeBtn = document.createElement("button");
        closeBtn.textContent = "✕";
        closeBtn.style.cssText = "background:transparent;border:none;color:#fff;font-size:18px;cursor:pointer;";
        closeBtn.onclick = () => modal.remove();
        header.appendChild(closeBtn);

        const tabs = document.createElement("div");
        tabs.style.cssText = "display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;";

        const ta = document.createElement("textarea");
        ta.style.cssText = `
            flex: 1; min-height: 300px;
            background: #0f141a; color: #d4e0ec;
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 8px; padding: 10px;
            font-family: ui-monospace, Menlo, Consolas, monospace;
            font-size: 11px; line-height: 1.4; resize: vertical;
            white-space: pre; overflow: auto;
        `;

        const copyBtn = document.createElement("button");
        copyBtn.textContent = "📋 Kopírovat tuto zprávu";
        copyBtn.style.cssText = `
            margin-top:8px;padding:8px 14px;border-radius:8px;border:none;cursor:pointer;
            background:#3b82f6;color:#fff;font-weight:600;align-self:flex-start;
        `;

        function selectChunk(i) {
            ta.value = chunks[i];
            [...tabs.children].forEach((b, idx) => {
                b.style.background = idx === i ? "#3b82f6" : "rgba(255,255,255,0.08)";
            });
        }

        chunks.forEach((chunk, i) => {
            const b = document.createElement("button");
            const len = chunk.length;
            const over = len > BB_MAX_CHARS;
            b.textContent = `Zpráva ${i + 1} (${len}/${BB_MAX_CHARS})`;
            b.style.cssText = `
                padding:5px 10px;border-radius:6px;border:none;cursor:pointer;
                color:#fff;font-size:11px;font-weight:600;
                background: ${over ? "#dc2626" : "rgba(255,255,255,0.08)"};
            `;
            b.onclick = () => selectChunk(i);
            tabs.appendChild(b);
        });

        copyBtn.onclick = () => {
            ta.select();
            navigator.clipboard.writeText(ta.value).then(() => {
                copyBtn.textContent = "✓ Zkopírováno!";
                setTimeout(() => (copyBtn.textContent = "📋 Kopírovat tuto zprávu"), 1500);
            });
        };

        box.appendChild(header);
        box.appendChild(tabs);
        box.appendChild(ta);
        box.appendChild(copyBtn);
        modal.appendChild(box);
        modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
        document.body.appendChild(modal);

        if (chunks.length) selectChunk(0);
    }

    // ── Map action buttons ─────────────────────────────────────────
    function ensureExportButtons({ onExport, onReset }) {
        if (!document.getElementById("seed-bb-export-btn")) {
            const btn = document.createElement("div");
            btn.id = "seed-bb-export-btn";
            btn.textContent = "📋 Export BBCode";
            btn.style.cssText = `
                position: fixed; right: 12px; bottom: 12px; z-index: 9998;
                padding: 8px 14px; border-radius: 8px; cursor: pointer;
                background: #3b82f6; color: #fff; font-weight: 700;
                font-family: system-ui, -apple-system, sans-serif;
                font-size: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                user-select: none;
            `;
            btn.addEventListener("click", onExport);
            document.body.appendChild(btn);
        }

        if (!document.getElementById("seed-bb-reset-btn")) {
            const btn = document.createElement("div");
            btn.id = "seed-bb-reset-btn";
            btn.textContent = "↺ Reset export flagů";
            btn.style.cssText = `
                position: fixed; right: 12px; bottom: 52px; z-index: 9998;
                padding: 6px 12px; border-radius: 8px; cursor: pointer;
                background: rgba(100,100,100,0.85); color: #fff; font-weight: 600;
                font-family: system-ui, -apple-system, sans-serif;
                font-size: 11px; box-shadow: 0 4px 12px rgba(0,0,0,0.4);
                user-select: none;
            `;
            btn.addEventListener("click", onReset);
            document.body.appendChild(btn);
        }
    }

    // ── Spy-report parser (s=messages) ─────────────────────────────
    /**
     * Parse the spy report on the current page.
     * Returns null if this isn't a spy report page.
     */
    function parseSpyReport() {
        const villageLinks = document.querySelectorAll("a[href*='info_village'][href*='id=']");
        if (villageLinks.length < 2) return null;

        const defenderLink = villageLinks[1];
        const villageId = new URL(defenderLink.href).searchParams.get("id");
        const villageName = defenderLink.textContent.trim();
        if (!villageId) return null;

        const defTable = defenderLink.closest("table");
        if (!defTable) return null;

        // ── units ─────────────────────────────────────────────────
        const units = [];
        for (const row of defTable.querySelectorAll("tr")) {
            const cells = row.querySelectorAll("td");
            if (!cells.length) continue;
            const label = cells[0]?.textContent.trim().replace(/:$/, "");
            if (label === "Amount" || label === "Množství") {
                for (let i = 1; i < cells.length; i++) {
                    units.push(
                        parseInt(
                            cells[i].textContent.trim().replace(/\./g, "").replace(/,/g, ""),
                            10,
                        ) || 0,
                    );
                }
                break;
            }
        }

        // ── timestamp ─────────────────────────────────────────────
        let timestamp = "";
        const tsMatch = document.body.innerText.match(
            /(?:Received|Obdrženo):\s*(\d{2}\.\d{2}\.\d{4}\s+\d{2}:\d{2}:\d{2})/,
        );
        if (tsMatch) timestamp = tsMatch[1];

        // ── resources ─────────────────────────────────────────────
        let resources = { stone: 0, wood: 0, ore: 0, warehouse: 0 };
        const resHeader = [...document.querySelectorAll("th")].find((th) => {
            const t = th.textContent.trim();
            return t === "Espied resources:" || t === "Špehované suroviny:";
        });
        if (resHeader) {
            const resTable = resHeader.closest("table");
            if (resTable) {
                const tds = resTable.querySelectorAll("tr:nth-child(2) td");
                if (tds.length >= 7) {
                    const n = (td) =>
                        parseInt(td.textContent.replace(/\./g, "").replace(/,/g, "").trim(), 10) || 0;
                    resources = {
                        stone: n(tds[1]),
                        wood: n(tds[3]),
                        ore: n(tds[5]),
                        warehouse: n(tds[6]),
                    };
                }
            }
        }

        // ── buildings + wall + memorial ───────────────────────────
        let buildings = [];
        let wallLevel = 0;
        let hasMemorial = false;

        const bldHeader = [...document.querySelectorAll("th")].find((th) => {
            const t = th.textContent.trim();
            return t === "Espied buildings:" || t === "Špehované budovy:";
        });
        if (bldHeader) {
            const bldTable = bldHeader.closest("table");
            if (bldTable) {
                const rows = bldTable.querySelectorAll("tr");
                for (let i = 1; i < rows.length; i++) {
                    const td = rows[i].querySelector("td");
                    if (!td) continue;

                    const img = td.querySelector("img");
                    let buildingName = td.textContent.trim();
                    if (img) {
                        const alt = img.getAttribute("alt") || "";
                        if (alt) buildingName = alt;
                    }

                    const bold = td.querySelector("b");
                    let level = 0;
                    if (bold) {
                        const match = bold.textContent.trim().match(/\d+/);
                        if (match) level = parseInt(match[0], 10);
                    }

                    if (level > 0) {
                        buildings.push(level);
                        const lowerName = buildingName.toLowerCase();
                        if (lowerName.includes("wall") || lowerName.includes("hradby")) {
                            wallLevel = level;
                        }
                        if (
                            lowerName.includes("památník") ||
                            lowerName.includes("statue") ||
                            lowerName.includes("monument")
                        ) {
                            hasMemorial = true;
                        }
                    }
                }
            }
        }

        if (wallLevel === 0 && buildings.length > 0) {
            const first = buildings[0];
            if (first <= 20) wallLevel = first;
        }

        return {
            villageId,
            villageName,
            timestamp,
            units,
            resources,
            buildings,
            wallLevel,
            hasMemorial,
            anchorTable: defTable,
        };
    }

    /**
     * Insert a "Save to Map" button next to the spy report.
     * Returns an unmount function, or null if the anchor isn't present.
     */
    function injectSaveButton(anchorTable, onSave) {
        const BTN_ID = "seed-spy-save-btn";
        if (document.getElementById(BTN_ID)) return null;

        const wrapper = document.createElement("div");
        wrapper.className = "smallButton";
        const a = document.createElement("a");
        a.id = BTN_ID;
        a.href = "#";
        a.style.cursor = "pointer";
        const span = document.createElement("span");
        span.textContent = "Save to Map";
        a.appendChild(span);
        wrapper.appendChild(a);

        a.addEventListener("click", (e) => {
            e.preventDefault();
            onSave(span);
        });

        const btnRow = document.querySelector("div.smallButton")?.parentElement;
        if (btnRow) btnRow.appendChild(wrapper);
        else anchorTable.parentElement.insertBefore(wrapper, anchorTable);

        return function unmount() {
            wrapper.remove();
        };
    }

    // ── Info-village remove link ───────────────────────────────────
    /**
     * Insert "Remove from Map" link on the info_village page.
     * Returns an unmount function, or null if the anchor isn't present.
     */
    function injectRemoveLink(villageId, { getIntel, getTag, onRemove }) {
        const LINK_ID = "seed-remove-from-map";
        if (document.getElementById(LINK_ID)) return null;

        const hasIntel = !!getIntel(villageId);
        const hasTag = !!getTag(villageId);
        if (!hasIntel && !hasTag) return null;

        const markLink = [...document.querySelectorAll("a")].find((a) =>
            a.getAttribute("href")?.includes("edit_player_colors"),
        );
        if (!markLink) return null;

        const br = document.createElement("br");
        const link = document.createElement("a");
        link.id = LINK_ID;
        link.href = "#";

        const updateLink = () => {
            const intel = !!getIntel(villageId);
            const tag = !!getTag(villageId);
            if (!intel && !tag) {
                link.parentElement?.removeChild(br);
                link.remove();
                return;
            }
            const parts = [];
            if (intel) parts.push("intel");
            if (tag) parts.push("tag");
            link.innerHTML =
                `<img src='/img/arrow_right_raquo.png' alt='' /> Remove from Map (${parts.join(" & ")})`;
        };

        link.addEventListener("click", (e) => {
            e.preventDefault();
            onRemove(villageId);
            updateLink();
        });

        updateLink();
        markLink.before(br);
        br.before(link);
        link.before(document.createElement("br"));

        return function unmount() {
            br.remove();
            link.remove();
        };
    }

    // ── Map observer ───────────────────────────────────────────────
    /**
     * Observe the map for new village tiles. Idempotent.
     */
    let _mapObserver = null;

    function startMapObserver(onTick) {
        if (_mapObserver) return;

        let debounceTimer;
        _mapObserver = new MutationObserver(() => {
            clearTimeout(debounceTimer);
            debounceTimer = setTimeout(() => onTick(), 200);
        });

        const mapEl = document.getElementById("map");
        if (mapEl) {
            _mapObserver.observe(mapEl, { childList: true, subtree: true });
        } else {
            _mapObserver = null;
        }
    }

    function stopMapObserver() {
        if (_mapObserver) {
            _mapObserver.disconnect();
            _mapObserver = null;
        }
    }

    // ── Full cleanup ───────────────────────────────────────────────
    function cleanup() {
        document.querySelectorAll(`.${CHIP_CLASS}`).forEach((el) => el.remove());
        document.querySelectorAll(`[${TAG_ATTR}]`).forEach((el) =>
            el.removeAttribute(TAG_ATTR)
        );
        document.getElementById(PANEL_ID)?.remove();
        document.querySelectorAll(`.${INPUT_CLASS}`).forEach((el) => el.remove());
        document.getElementById(STYLE_OVERLAY_ID)?.remove();
        document.getElementById("seed-bb-export-btn")?.remove();
        document.getElementById("seed-bb-reset-btn")?.remove();
        document.getElementById("seed-bb-export-modal")?.remove();
        stopMapObserver();
        _panel = null;
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.intelSystem = {
        // constants
        BB_MAX_CHARS,
        CHIP_CLASS,
        TAG_ATTR,

        // formatting
        fmtBB,
        parseUnits,
        formatAge,
        buildBBReport,
        chunkReports,

        // tag helpers
        getTagType,
        buildChipClass,

        // map tile helpers
        getVillageIdFromTd,
        isOwnTd,

        // chip + panel
        buildChip,
        showPanel,
        hidePanel,
        openTagEditor,

        // spy-report parsing
        parseSpyReport,
        injectSaveButton,

        // info_village
        injectRemoveLink,

        // map observer
        startMapObserver,
        stopMapObserver,

        // export modal
        ensureExportButtons,
        openExportModal,

        // styles + lifecycle
        ensureStyles,
        cleanup,
    };
})();