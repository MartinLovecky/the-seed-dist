// packages/adapter-kingsage/scr/market.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const LANG = (document.documentElement.lang || "").startsWith("en") ? "en" : "cs";

    // ── Resource inputs ───────────────────────────────────────────────
    function findSendInputs() {
        const byPartial = Array.from(
            document.querySelectorAll('input[name*="send_res"]'),
        ).filter(el => el && el.type !== "hidden");
        if (byPartial.length >= 3) return byPartial.slice(0, 3);

        const a = document.querySelector('input[name="send_res[0]"]');
        const b = document.querySelector('input[name="send_res[1]"]');
        const c = document.querySelector('input[name="send_res[2]"]');
        if (a && b && c) return [a, b, c];

        const r1 = document.querySelector('input[name="send_res1"]');
        const r2 = document.querySelector('input[name="send_res2"]');
        const r3 = document.querySelector('input[name="send_res3"]');
        if (r1 && r2 && r3) return [r1, r2, r3];

        return [];
    }

    function applyResources(stone, wood, ore) {
        const inputs = findSendInputs();
        if (inputs.length !== 3) return;
        inputs[0].value = String(stone);
        inputs[1].value = String(wood);
        inputs[2].value = String(ore);
        for (const el of inputs) {
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
        }
    }

    // ── Available resources / capacity ────────────────────────────────
    function getAvailableResources() {
        const inputs = findSendInputs();
        if (inputs.length !== 3) return [0, 0, 0];
        const row = inputs[0].closest("tr") || inputs[0].closest("table") || document;
        const t = (row.textContent || "").replace(/\s+/g, " ");
        const matches = Array.from(t.matchAll(/\(([\d.]+)\)/g)).map(
            m => Number(String(m[1]).replace(/\./g, "")) || 0,
        );
        if (matches.length >= 3) return matches.slice(0, 3);
        return [0, 0, 0];
    }

    function getDonkeyCapacity() {
        const txt = document.body?.textContent || "";
        const m = txt.match(/Maximum transport amount:\s*([\d.]+)/i);
        if (!m) return 0;
        return Number(String(m[1]).replace(/\./g, "")) || 0;
    }

    // ── Button bar injection ──────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById("seed-market-inpage-style")) return;
        const st = document.createElement("style");
        st.id = "seed-market-inpage-style";
        st.textContent = `
      .kes_mark_wrap { margin-top:6px; }
      .kes_mark_btn {
        cursor:pointer; text-decoration:none !important; font-weight:normal !important;
        margin-right:10px; white-space:nowrap; color:inherit;
      }
      .kes_mark_btn:hover { text-decoration:underline; }
      .kes_mark_btn.kes_active { text-decoration:underline; }
      .kes_mark_row td { padding:6px; }
      #kes-fav-target-select { margin-left:8px; min-width:140px; }
    `;
        document.head.appendChild(st);
    }

    /**
     * Mount the preset button row into the market page.
     * Returns an unmount function.
     *
     * @param {Array<Preset>} presets
     * @param {Function} onApply - called with the preset id
     */
    function mountButtonBar(presets, onApply) {
        ensureStyles();

        const inputs = findSendInputs();
        if (inputs.length !== 3) return () => { };

        const table = inputs[0].closest("table.borderlist") || inputs[0].closest("table");
        if (!table) return () => { };

        // Remove any stale bar first.
        const existing = document.getElementById("kes-market-presets");
        if (existing) existing.closest("tr")?.remove();

        const tr = document.createElement("tr");
        tr.className = "kes_mark_row";
        const td = document.createElement("td");
        td.colSpan = 10;
        const wrap = document.createElement("div");
        wrap.className = "kes_mark_wrap";
        wrap.id = "kes-market-presets";

        for (const p of presets) {
            const btn = document.createElement("span");
            btn.className = "kes_mark_btn";
            btn.textContent = p.label;
            btn.dataset.presetId = p.id;
            btn.addEventListener("click", () => onApply(p.id));
            wrap.appendChild(btn);
        }

        td.appendChild(wrap);
        tr.appendChild(td);
        const tbody = table.querySelector("tbody") || table;
        tbody.appendChild(tr);

        return function unmount() {
            tr.remove();
        };
    }

    function highlightActivePreset(presetId) {
        const wrap = document.getElementById("kes-market-presets");
        if (!wrap) return;
        for (const b of wrap.querySelectorAll(".kes_mark_btn")) {
            b.classList.toggle("kes_active", b.dataset.presetId === presetId);
        }
    }

    // ── Settlement dropdown (unchanged behavior) ─────────────────────
    function findSettlementSelect() {
        const selects = document.querySelectorAll("select");
        for (const sel of selects) {
            const first = sel.querySelector("option");
            if (!first) continue;
            const text = first.textContent.toLowerCase();
            if (/select settlement|vybrat osadu|vyberte osadu|zvolte osadu|zvolit osadu/i.test(text)) return sel;
        }
        for (const sel of selects) {
            const first = sel.querySelector("option");
            if (first && /osad|settlement/i.test(first.textContent)) return sel;
        }
        return null;
    }

    function getMarketXY() {
        let x = document.querySelector('input#send_x, input[name="send_x"]');
        let y = document.querySelector('input#send_y, input[name="send_y"]');
        if (x && y) return { x, y };

        for (const form of document.querySelectorAll("form")) {
            let ix = null, iy = null;
            for (const inp of form.querySelectorAll("input")) {
                const name = (inp.getAttribute("name") || "").toLowerCase();
                const id = (inp.getAttribute("id") || "").toLowerCase();
                if (!ix && (name === "x" || name.endsWith("_x") || id === "x" || id.endsWith("_x"))) ix = inp;
                if (!iy && (name === "y" || name.endsWith("_y") || id === "y" || id.endsWith("_y"))) iy = inp;
                if (ix && iy) break;
            }
            if (ix && iy) return { x: ix, y: iy };
        }
        return { x: null, y: null };
    }

    /**
     * Wires the settlement dropdown so selecting a settlement fills the
     * coordinate inputs. Returns an unmount function.
     */
    function wireSettlementDropdown() {
        const sel = findSettlementSelect();
        if (!sel || sel.dataset.seedSettlementWired) return () => { };
        sel.dataset.seedSettlementWired = "1";

        const handler = () => {
            const opt = sel.options[sel.selectedIndex];
            if (!opt) return;
            const m = (opt.textContent || "").match(/\((\d+)\|(\d+)\)/);
            if (!m) return;
            const { x, y } = getMarketXY();
            if (x) {
                x.value = m[1];
                x.dispatchEvent(new Event("input", { bubbles: true }));
                x.dispatchEvent(new Event("change", { bubbles: true }));
            }
            if (y) {
                y.value = m[2];
                y.dispatchEvent(new Event("input", { bubbles: true }));
                y.dispatchEvent(new Event("change", { bubbles: true }));
            }
        };
        sel.addEventListener("change", handler);

        return function unmount() {
            sel.removeEventListener("change", handler);
        };
    }

    function showAllResources(stone, wood, ore) {
        const cap = getDonkeyCapacity();
        const avail = getAvailableResources();

        let s = Math.max(0, Math.min(stone, avail[0] || stone));
        let w = Math.max(0, Math.min(wood, avail[1] || wood));
        let o = Math.max(0, Math.min(ore, avail[2] || ore));

        const total = s + w + o;
        if (cap > 0 && total > cap) {
            const k = cap / total;
            s = Math.floor(s * k);
            w = Math.floor(w * k);
            o = Math.floor(o * k);
        }
        return [s, w, o];
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.market = {
        LANG,
        findSendInputs,
        applyResources,
        getAvailableResources,
        getDonkeyCapacity,
        mountButtonBar,
        highlightActivePreset,
        findSettlementSelect,
        getMarketXY,
        wireSettlementDropdown,
        showAllResources,
    };
})();