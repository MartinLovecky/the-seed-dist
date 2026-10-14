// packages/adapter-kingsage/scr/troop-points.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const STYLE_ID = "kes-tp-style";
    const WRAP_CLASS = "kes_tp_wrap";
    const TP_ROW_ATTR = "data-kes-tp";
    const TP_ROW_ID = "kes_getAllyTroopPoints";

    const _escDiv = document.createElement("div");
    function escapeHtml(str) {
        _escDiv.textContent = str;
        return _escDiv.innerHTML;
    }

    function prettyNumber(n) {
        const s = String(Math.floor(Number(n) || 0));
        return s.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
    }

    function textNum(s) {
        return Number(String(s || "0").replace(/[.,]/g, "").trim()) || 0;
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const st = document.createElement("style");
        st.id = STYLE_ID;
        st.textContent = `
            .kes_progressOuter{border:1px solid #CFAB65;overflow:hidden;width:120px;height:10px;background:#CFAB65;display:inline-block;vertical-align:middle;margin-left:8px;}
            .kes_progressInner{width:0;height:10px;background:#FFCC6E;}
            .kes_tp_wrap{margin-top:10px;}
            .kes_tp_table td,.kes_tp_table th{padding:2px 6px;}
            .kes_tp_btnlike{cursor:pointer;text-decoration:underline;}
            .kes_tp_cancel{margin-left:10px;cursor:pointer;text-decoration:underline;}
            .kes_bbcode_box{width:98%;height:260px;margin-top:6px;display:none;}
        `;
        document.head.appendChild(st);
    }

    // ── Table detection (local + remote docs) ──────────────────────
    function findPropertiesTableFromDoc(doc) {
        const tables = Array.from(doc.querySelectorAll("table.borderlist"));
        let best = null;
        let bestScore = -1;
        for (const t of tables) {
            const rows = Array.from(t.querySelectorAll("tr"));
            if (rows.length < 2) continue;
            const hasTwoCols = rows.some(r => r.querySelectorAll("td").length === 2);
            if (!hasTwoCols) continue;
            const tText = (t.textContent || "").toLowerCase();
            if (
                tText.includes("properties") || tText.includes("vlastnosti") ||
                tText.includes("jméno:") || tText.includes("name:") ||
                tText.includes("tag:") || tText.includes("body") ||
                tText.includes("points") || tText.includes("rank")
            ) {
                return t;
            }
            const score = rows.filter(r => r.querySelectorAll("td").length === 2).length;
            if (score > bestScore) {
                bestScore = score;
                best = t;
            }
        }
        return best || tables[0] || null;
    }

    function findSettlementsTableFromDoc(doc) {
        const tables = Array.from(doc.querySelectorAll("table.borderlist"));
        let bestCoordCount = -1;
        let bestTable = null;

        for (const t of tables) {
            const rows = Array.from(t.querySelectorAll("tr"));
            if (rows.length < 2) continue;

            const tText = (t.textContent || "").toLowerCase();
            if (
                tText.includes("properties") || tText.includes("vlastnosti") ||
                tText.includes("points:") || tText.includes("rank:")
            ) continue;

            let coordCount = 0;
            for (const row of rows) {
                const cells = row.querySelectorAll("td");
                if (cells.length >= 3) {
                    const coordText = (cells[1]?.textContent || "").trim();
                    if (coordText.match(/\d{3}\|\d{3}/)) coordCount++;
                }
            }
            if (coordCount > bestCoordCount) {
                bestCoordCount = coordCount;
                bestTable = t;
            }

            const headerRow = rows.find(r => r.querySelector("th"));
            if (headerRow) {
                const thText = (headerRow.textContent || "").toLowerCase();
                if (
                    (thText.includes("settlements") || thText.includes("osady") || thText.includes("sídla")) &&
                    (thText.includes("coordinates") || thText.includes("koordináty"))
                ) return t;
            }
        }
        return bestTable || null;
    }

    function findPropertiesTable() {
        return findPropertiesTableFromDoc(document);
    }

    // ── Remote doc scraping ────────────────────────────────────────
    function extractPlayerNameFromPlayerDoc(doc) {
        const h1 = doc.querySelector("h1");
        let t = (h1?.textContent || "").trim();
        t = t.replace(/^(player|jugador|spieler|joueur|игрок|hráč)\s*:?\s+/i, "");
        t = t.replace(/\(.*?\)\s*$/, "").trim();
        if (t) return t;

        const props = findPropertiesTableFromDoc(doc);
        if (props) {
            const rows = Array.from(props.querySelectorAll("tr"));
            for (const r of rows) {
                const low = (r.textContent || "").toLowerCase();
                if (low.includes("jméno:") || low.includes("name:") || low.includes("nombre:")) {
                    const td = r.querySelector("td:last-child");
                    const v = (td?.textContent || "").trim();
                    if (v) return v;
                }
            }
        }
        return "Unknown";
    }

    function calculateTroopScoreFromDoc(doc) {
        const propsTable = findPropertiesTableFromDoc(doc);
        const cityTable = findSettlementsTableFromDoc(doc);
        if (!propsTable || !cityTable) return [0, 0];

        const cleanLabel = raw => (raw || "").replace(/:$/, "").replace(/[\s\u00A0]+/g, " ").trim().toLowerCase();

        const findPropValueExact = exactLabels => {
            const rows = Array.from(propsTable.querySelectorAll("tr"));
            for (const r of rows) {
                const cells = r.querySelectorAll("td");
                if (cells.length < 2) continue;
                const label = cleanLabel(cells[0].textContent);
                if (exactLabels.has(label)) return textNum(cells[1].textContent);
            }
            return 0;
        };

        let totalScore = findPropValueExact(new Set(["points", "punkte", "puntos", "body"]));
        let cities = findPropValueExact(new Set(["settlements", "osady", "sídla", "stadt", "aldea"]));

        if (!totalScore || !cities) {
            const rows = Array.from(propsTable.querySelectorAll("tr"));
            for (const r of rows) {
                const cells = r.querySelectorAll("td");
                if (cells.length < 2) continue;
                const label = cleanLabel(cells[0].textContent);

                if (
                    !totalScore &&
                    (label.includes("point") || label.includes("body")) &&
                    !label.includes("average") &&
                    !label.includes("settlement") &&
                    !label.includes("osad")
                ) {
                    totalScore = textNum(cells[1].textContent);
                }
                if (
                    !cities &&
                    (label.includes("settlement") || label.includes("osad") || label.includes("sídl")) &&
                    !label.includes("average") &&
                    !label.includes("point")
                ) {
                    cities = textNum(cells[1].textContent);
                }
                if (totalScore && cities) break;
            }
        }

        if (!totalScore && !cities) return [0, 0];

        let bonusScore = 2250 * (cities - 1);
        if (bonusScore < 0) bonusScore = 0;
        const troopScoreMax = 10000 * cities;

        const rows = Array.from(cityTable.querySelectorAll("tr"));
        let startIndex = -1;
        for (let i = 0; i < rows.length; i++) {
            if (rows[i].querySelector("th:last-child")) { startIndex = i; break; }
        }
        if (startIndex < 0) startIndex = 0;

        let cityScore = 0;
        for (let i = startIndex + 1; i < rows.length; i++) {
            const lastTd = rows[i].querySelector("td:last-child");
            if (lastTd) cityScore += textNum(lastTd.textContent);
        }

        return [totalScore - (bonusScore + cityScore), troopScoreMax];
    }

    // ── Member table parsing ───────────────────────────────────────
    function pickMembersTable(membersDoc) {
        const tables = Array.from(membersDoc.querySelectorAll("table.borderlist"));
        let best = null;
        let bestCount = 0;
        for (const t of tables) {
            const links = t.querySelectorAll('a[href*="s=info_player"]');
            if (links.length > bestCount) {
                bestCount = links.length;
                best = t;
            }
        }
        return best;
    }

    function parsePlayerIdFromHref(href) {
        try {
            const u = new URL(href, location.origin);
            if (u.searchParams.get("s") !== "info_player") return null;
            const id = u.searchParams.get("id");
            return id ? String(id) : null;
        } catch {
            if (!String(href).match(/[?&]s=info_player\b/)) return null;
            const idm = String(href).match(/[?&]id=(\d+)/);
            return idm ? idm[1] : null;
        }
    }

    /**
     * Parse the alliance-members page and return the list of member
     * profile hrefs (deduped, in DOM order).
     */
    function parseMemberHrefs(membersHtml) {
        const membersDoc = new DOMParser().parseFromString(membersHtml, "text/html");
        const membersTable = pickMembersTable(membersDoc);
        if (!membersTable) return [];

        const anchors = Array.from(membersTable.querySelectorAll('a[href*="s=info_player"]'));
        const hrefs = [];
        const seen = new Set();
        for (const a of anchors) {
            const href = a.getAttribute("href");
            if (!href) continue;
            const pid = parsePlayerIdFromHref(href);
            if (!pid || seen.has(pid)) continue;
            seen.add(pid);
            hrefs.push(href);
        }
        return hrefs;
    }

    /**
     * Given a player profile HTML, return { name, score: [tp, max] }.
     */
    function parsePlayerProfile(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return {
            name: extractPlayerNameFromPlayerDoc(doc),
            score: calculateTroopScoreFromDoc(doc),
        };
    }

    // ── Local DOM: player info page ────────────────────────────────
    function injectPlayerLine() {
        ensureStyles();
        const table = findPropertiesTable();
        if (!table) return;
        if (table.querySelector(`[${TP_ROW_ATTR}="1"]`)) return;

        const [tp, max] = calculateTroopScoreFromDoc(document);
        const pct = max > 0 ? (tp / max) * 100 : 0;

        const tr = document.createElement("tr");
        tr.setAttribute(TP_ROW_ATTR, "1");
        tr.innerHTML = `<td>Trooppoints:</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
        table.appendChild(tr);
    }

    function getAllianceMembersLink() {
        const table = findPropertiesTable();
        if (!table) return null;
        const a = table.querySelector('a[href*="info_member"]');
        return a?.getAttribute("href") || null;
    }

    function getAllianceName() {
        const table = findPropertiesTable();
        if (!table) return "";
        const rows = Array.from(table.querySelectorAll("tr"));
        for (const r of rows) {
            const low = (r.textContent || "").toLowerCase().trim();
            if (low.startsWith("jméno") || low.startsWith("name") || low.startsWith("název")) {
                const td = r.querySelector("td:last-child");
                return (td?.textContent || "").trim();
            }
        }
        return (document.querySelector("h1")?.textContent || "").trim();
    }

    /**
     * Insert the "Calculate trooppoints of alliance" row.
     * Returns handles with setOnClick / setProgress / setCancelPending / remove.
    */
    function injectAllianceLine() {
        ensureStyles();
        const table = findPropertiesTable();
        if (!table) return null;
        if (table.querySelector(`#${TP_ROW_ID}`)) return null;

        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="2"><span id="${TP_ROW_ID}" class="kes_tp_btnlike">Calculate trooppoints of alliance</span></td>`;
        table.appendChild(tr);

        const btn = tr.querySelector(`#${TP_ROW_ID}`);
        let wired = false;

        return {
            tr,

            setOnClick(fn) {
                if (wired) return;
                wired = true;
                btn.addEventListener("click", () => fn(), { once: true });
            },

            setProgress(done, total) {
                tr.innerHTML = `<td style="white-space:nowrap;">Loading: ${done}/${total}</td><td style="white-space:nowrap;">
                <span class="kes_progressOuter"><span id="kes_progress" class="kes_progressInner"></span></span>
                <span id="kes_cancel" class="kes_tp_cancel">Cancel</span></td>`;
                const bar = tr.querySelector("#kes_progress");
                if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
            },

            setCancelPending() {
                const el = tr.querySelector("#kes_cancel");
                if (!el) return;
                el.textContent = "Canceling…";
                el.style.pointerEvents = "none";
                el.style.opacity = "0.7";
            },

            getCancelButton() {
                return tr.querySelector("#kes_cancel");
            },

            remove() {
                tr.remove();
            },
        };
    }

    // ── Local DOM: alliance results table ──────────────────────────
    /**
     * Render the "alliance trooppoints" wrap under the properties table.
     *
     * @param {string} allyName
     * @param {Array<[string, [number, number]]>} allyTroopPoints
     */
    function showAllianceData(allyName, allyTroopPoints) {
        ensureStyles();
        document.querySelectorAll(`.${WRAP_CLASS}`).forEach(n => n.remove());
        document.querySelectorAll(".seed_coords_wrap").forEach(n => n.remove());
        document.querySelectorAll(".seed_coords_wrap_player").forEach(n => n.remove());

        allyTroopPoints.sort((a, b) => (b[1][0] || 0) - (a[1][0] || 0));

        let allTroopPoints = 0;
        let allDenom = 0;

        const wrap = document.createElement("div");
        wrap.className = WRAP_CLASS;

        const toggle = document.createElement("span");
        toggle.className = "kes_tp_btnlike";
        toggle.textContent = "(kes) Show as BB-Code";

        const bb = document.createElement("textarea");
        bb.className = "kes_bbcode_box";

        const table = document.createElement("table");
        table.className = "borderlist kes_tp_table";
        table.style.width = "100%";

        const head = document.createElement("tr");
        head.innerHTML = `<th>Player</th><th>Trooppoints</th>`;
        table.appendChild(head);

        let bbText = `[b]${allyName || "Alliance"}[/b]\n`;

        for (const [name, score] of allyTroopPoints) {
            const tp = score?.[0] || 0;
            const denom = score?.[1] || 0;
            const pct = denom > 0 ? (tp / denom) * 100 : 0;
            allTroopPoints += tp;
            allDenom += denom;
            const tr = document.createElement("tr");
            tr.innerHTML = `<td>${escapeHtml(name)}</td><td>${prettyNumber(tp)} (${pct.toFixed(2)}%)</td>`;
            table.appendChild(tr);
            bbText += `[b]${name}[/b] ${prettyNumber(tp)} (${pct.toFixed(2)}%)\n`;
        }

        const overallPct = allDenom > 0 ? (allTroopPoints / allDenom) * 100 : 0;
        const overall = document.createElement("tr");
        overall.innerHTML = `<th>Overall</th><th>${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)</th>`;
        table.appendChild(overall);
        bbText += `\n[b]Overall[/b] ${prettyNumber(allTroopPoints)} (${overallPct.toFixed(2)}%)\n`;
        bb.value = bbText;

        toggle.addEventListener("click", () => {
            const on = bb.style.display !== "none" && bb.style.display !== "";
            bb.style.display = on ? "none" : "block";
            if (!on) { bb.focus(); bb.select(); }
        });

        wrap.appendChild(toggle);
        wrap.appendChild(table);
        wrap.appendChild(bb);
        const anchor = findPropertiesTable()?.parentElement || document.body;
        anchor.appendChild(wrap);
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        document.querySelectorAll(`[${TP_ROW_ATTR}="1"]`).forEach(el => el.remove());
        document.querySelectorAll(`#${TP_ROW_ID}`).forEach(el => el.remove());
        document.querySelectorAll(`.${WRAP_CLASS}`).forEach(el => el.remove());
        document.querySelectorAll(".seed_coords_wrap, .seed_coords_wrap_player").forEach(el => el.remove());
        document.getElementById(STYLE_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.troopPoints = {
        ensureStyles,
        prettyNumber,

        // local page scraping
        injectPlayerLine,
        getAllianceMembersLink,
        getAllianceName,
        injectAllianceLine,
        showAllianceData,

        // remote doc parsing
        parseMemberHrefs,
        parsePlayerProfile,

        // lifecycle
        cleanup,
    };
})();