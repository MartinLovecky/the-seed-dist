// packages/market-presets/market-presets-adapter.js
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

    // ── Button bar ────────────────────────────────────────────────────
    function mountButtonBar(presets, onApply) {
        const inputs = findSendInputs();
        if (inputs.length !== 3) return () => { };

        const table = inputs[0].closest("table.borderlist") || inputs[0].closest("table");
        if (!table) return () => { };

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

    // ── Settlement dropdown ───────────────────────────────────────────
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

        const candidates = Array.from(
            document.querySelectorAll("input[type='text'], input:not([type])"),
        ).filter(inp => {
            const a = ((inp.name || '') + (inp.id || '')).toLowerCase();
            return a.includes('x') || a.includes('y');
        });

        if (candidates.length >= 2) {
            const cx = candidates.find(el => {
                const a = ((el.name || '') + (el.id || '')).toLowerCase();
                return a.includes('x') && !a.includes('y');
            });
            const cy = candidates.find(el => {
                const a = ((el.name || '') + (el.id || '')).toLowerCase();
                return a.includes('y') && !a.includes('x');
            });
            if (cx && cy) return { x: cx, y: cy };
        }
        return { x: null, y: null };
    }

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

    // ── NEW: Search filter above settlement select ────────────────────
    function addSearchFilterToSettlementSelect() {
        const sel = findSettlementSelect();
        if (!sel || sel.dataset.seedSearchWired) return () => { };
        sel.dataset.seedSearchWired = "1";

        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = LANG === "cs" ? "Filtrovat osady…" : "Filter settlements…";
        input.style.marginBottom = "4px";
        input.style.width = "200px";
        sel.parentNode.insertBefore(input, sel);

        const allOptions = Array.from(sel.options);

        const handler = () => {
            const rawTerm = input.value.trim();
            if (!rawTerm) {
                allOptions.forEach(opt => (opt.hidden = false));
                return;
            }
            const tokens = rawTerm.toLowerCase().split(/\s+/).filter(Boolean);
            let firstMatch = null;
            allOptions.forEach(opt => {
                if (opt.value === "" || opt.value === "0" || opt.index === 0) {
                    opt.hidden = false;
                    return;
                }
                const text = opt.textContent.toLowerCase();
                const match = tokens.every(token => text.includes(token));
                opt.hidden = !match;
                if (match && !firstMatch) firstMatch = opt;
            });
            if (firstMatch) {
                sel.value = firstMatch.value;
                sel.dispatchEvent(new Event("change", { bubbles: true }));
            }
        };
        input.addEventListener("input", handler);

        return function unmount() {
            input.removeEventListener("input", handler);
            input.remove();
            delete sel.dataset.seedSearchWired;
        };
    }

    // ── NEW: Alias settlements + custom sort ──────────────────────────
    let dropdownSorted = false;
    function aliasAndSortDropdown() {
        if (dropdownSorted) return () => { };
        const api = window.__SEED_LocalAliases;
        if (!api || !api.resolveByCoords) return () => { };
        const sel = findSettlementSelect();
        if (!sel || sel.dataset.seedAliased) return () => { };
        sel.dataset.seedAliased = "1";
        dropdownSorted = true;

        for (const opt of sel.options) {
            const cm = (opt.value || "").match(/^(\d+)\|(\d+)$/);
            if (!cm) continue;
            const coordKey = cm[1] + "|" + cm[2];
            const alias = api.resolveByCoords(coordKey);
            if (alias) {
                const kMatch = (opt.textContent || "").match(/(K\d+)\s*$/);
                const kSuffix = kMatch ? " " + kMatch[1] : "";
                opt.textContent = alias + " (" + coordKey + ")" + kSuffix;
            }
        }

        try {
            // NOTE: legacy raw keys — left as-is, they're read-only here
            const rawOrder = localStorage.getItem("SEED:settlementOrder");
            const rawCoordVid = localStorage.getItem("SEED:coordToVid");
            if (!rawOrder || !rawCoordVid) return () => { };
            let order = JSON.parse(rawOrder);
            if (typeof order === "string") order = JSON.parse(order);
            const coordVidMap = JSON.parse(rawCoordVid) || {};
            if (!Array.isArray(order) || order.length === 0) return () => { };

            const vidToPos = new Map();
            order.forEach((vid, i) => vidToPos.set(String(vid), i));
            const coordToPos = new Map();
            for (const [coord, vid] of Object.entries(coordVidMap)) {
                if (vidToPos.has(String(vid))) coordToPos.set(coord, vidToPos.get(String(vid)));
            }

            const opts = [];
            for (let i = 1; i < sel.options.length; i++) opts.push(sel.options[i]);
            opts.sort((a, b) => {
                const ca = a.value || "";
                const cb = b.value || "";
                const pa = coordToPos.has(ca) ? coordToPos.get(ca) : 99999;
                const pb = coordToPos.has(cb) ? coordToPos.get(cb) : 99999;
                if (pa !== pb) return pa - pb;
                return (a.textContent || "").localeCompare(b.textContent || "");
            });
            for (const opt of opts) sel.appendChild(opt);
        } catch { }

        return () => { delete sel.dataset.seedAliased; dropdownSorted = false; };
    }

    // ── NEW: Save & prefill last target coordinates ───────────────────
    function wireTargetSaveAndPrefill(kv) {
        const { x, y } = getMarketXY();
        if (!x || !y) return () => { };

        const K_LAST_TARGET = "marketPresets.lastTarget";

        const lastTarget = kv.getItem(K_LAST_TARGET, "");
        if (lastTarget && String(x.value || "") === "" && String(y.value || "") === "") {
            const parts = lastTarget.split("|");
            if (parts.length >= 2) {
                x.value = parts[0];
                y.value = parts[1];
            }
        }

        if (x.dataset.seedMarketTargetWired) return () => { };
        x.dataset.seedMarketTargetWired = "1";
        y.dataset.seedMarketTargetWired = "1";

        const saveNow = () => {
            const xx = String(x.value || "").trim();
            const yy = String(y.value || "").trim();
            if (!/^\d+$/.test(xx) || !/^\d+$/.test(yy)) return;
            if (parseInt(xx, 10) <= 0 || parseInt(yy, 10) <= 0) return;
            kv.setItem(K_LAST_TARGET, `${xx}|${yy}`);
        };

        const clickHandler = () => {
            saveNow();
            setTimeout(saveNow, 50);
            setTimeout(saveNow, 150);
        };

        const attached = [];

        document.querySelectorAll('input[type="submit"], button[type="submit"]').forEach(btn => {
            btn.addEventListener("click", clickHandler, true);
            attached.push(() => btn.removeEventListener("click", clickHandler, true));
        });
        document.querySelectorAll("input,button").forEach(el => {
            const label = String(el.value || el.textContent || "").trim().toLowerCase();
            if (label === "ok") {
                el.addEventListener("click", clickHandler, true);
                attached.push(() => el.removeEventListener("click", clickHandler, true));
            }
        });
        document.querySelectorAll("form").forEach(f => {
            f.addEventListener("submit", clickHandler, true);
            attached.push(() => f.removeEventListener("submit", clickHandler, true));
        });

        return function unmount() {
            for (const fn of attached) try { fn(); } catch { }
        };
    }

    // ── NEW: Favourites dropdown from popup.php ───────────────────────
    let favouritesFetched = false;
    let favouritesCache = null;
    let _favInFlight = null;

    async function fetchFavourites(kv) {
        if (favouritesFetched) return favouritesCache;
        if (_favInFlight) return _favInFlight;
        const K_FAVOURITES = "marketPresets.favourites";
        _favInFlight = (async () => {
            try {
                const url = "popup.php?s=targets&m=favorites&build=market";
                const resp = await SEED.fetchWithTimeout(url, { credentials: "include" }, 10000);
                if (!resp.ok) throw new Error("HTTP " + resp.status);
                const html = await resp.text();
                const doc = new DOMParser().parseFromString(html, "text/html");

                let targetTable = null;
                for (const t of doc.querySelectorAll("table.borderlist")) {
                    if (t.querySelector('[onclick*="propagateTarget"]')) { targetTable = t; break; }
                }
                if (!targetTable) {
                    const allSpans = doc.querySelectorAll('span[onclick*="propagateTarget"]');
                    if (allSpans.length) targetTable = allSpans[0].closest("table");
                }

                const list = [];
                if (targetTable) {
                    for (const row of targetTable.querySelectorAll("tr")) {
                        const span = row.querySelector('span[onclick*="propagateTarget"]');
                        if (!span) continue;
                        const onclick = span.getAttribute("onclick") || "";
                        const m = onclick.match(/propagateTarget\('(\d+)',\s*'(\d+)'\)/);
                        if (!m) continue;
                        const coords = m[1] + "|" + m[2];
                        const labelTd = row.querySelector("td:last-child");
                        const label = (labelTd?.textContent || "").trim() || coords;
                        list.push({ coords, label });
                    }
                }

                favouritesCache = list;
                favouritesFetched = true;
                try { kv.setItem(K_FAVOURITES, JSON.stringify({ ts: Date.now(), data: list })); } catch { }
                return list;
            } catch (e) {
                Core.SEED.warn("[MarketPresets] fetchFavourites failed:", e);
                try {
                    const cached = JSON.parse(kv.getItem(K_FAVOURITES) || "null");
                    if (cached?.data?.length) {
                        favouritesCache = cached.data;
                        favouritesFetched = true;
                        return cached.data;
                    }
                } catch { }
                return [];
            } finally {
                _favInFlight = null;
            }
        })();
        return _favInFlight;
    }

    function buildFavouritesDropdown(kv) {
        if (document.getElementById("kes-fav-target-select")) return () => { };

        let targetTable = null;
        const targetKeywords = ["cíl", "target", "ziel", "destination"];
        for (const th of document.querySelectorAll("th")) {
            const text = (th.textContent || "").trim().toLowerCase();
            if (targetKeywords.includes(text)) {
                targetTable = th.closest("table.borderlist");
                break;
            }
        }
        if (!targetTable) {
            Core.SEED.warn("[MarketPresets] Could not find the target table");
            return () => { };
        }

        const K_LAST_FAV = "marketPresets.lastFavourite";

        const select = document.createElement("select");
        select.id = "kes-fav-target-select";
        select.style.minWidth = "140px";
        select.style.marginLeft = "6px";

        const optDefault = document.createElement("option");
        optDefault.value = "";
        optDefault.textContent = LANG === "cs" ? "Oblíbené cíle…" : "Favourite targets…";
        select.appendChild(optDefault);

        fetchFavourites(kv).then(list => {
            while (select.options.length > 1) select.remove(1);
            for (const fav of list) {
                const opt = document.createElement("option");
                opt.value = fav.coords;
                opt.textContent = fav.label + " (" + fav.coords + ")";
                select.appendChild(opt);
            }
            const lastFav = kv.getItem(K_LAST_FAV, "");
            if (lastFav && select.querySelector(`option[value="${lastFav}"]`)) {
                select.value = lastFav;
            }
        });

        const changeHandler = () => {
            if (!select.value) return;
            const [x, y] = select.value.split("|");
            const { x: xInput, y: yInput } = getMarketXY();
            if (xInput) {
                xInput.value = x;
                xInput.dispatchEvent(new Event("input", { bubbles: true }));
                xInput.dispatchEvent(new Event("change", { bubbles: true }));
            }
            if (yInput) {
                yInput.value = y;
                yInput.dispatchEvent(new Event("input", { bubbles: true }));
                yInput.dispatchEvent(new Event("change", { bubbles: true }));
            }
            try { kv.setItem(K_LAST_FAV, select.value); } catch { }
        };
        select.addEventListener("change", changeHandler);

        const tbody = targetTable.querySelector("tbody") || targetTable;
        const headerRow = Array.from(tbody.querySelectorAll("tr")).find(r => r.querySelector("th"));

        const newRow = document.createElement("tr");
        const newCell = document.createElement("td");
        newCell.colSpan = 3;
        newCell.style.textAlign = "center";
        newCell.style.padding = "4px";

        const labelSpan = document.createElement("span");
        labelSpan.textContent = LANG === "cs" ? "Oblíbené:" : "Favourites:";
        labelSpan.style.marginRight = "4px";
        labelSpan.style.fontWeight = "bold";

        newCell.appendChild(labelSpan);
        newCell.appendChild(select);
        newRow.appendChild(newCell);

        if (headerRow) headerRow.insertAdjacentElement("afterend", newRow);
        else tbody.insertBefore(newRow, tbody.firstChild);

        return function unmount() {
            select.removeEventListener("change", changeHandler);
            select.remove();
            newRow.remove();
        };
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
        addSearchFilterToSettlementSelect,
        aliasAndSortDropdown,
        wireTargetSaveAndPrefill,
        buildFavouritesDropdown,
        showAllResources,
    };
})();