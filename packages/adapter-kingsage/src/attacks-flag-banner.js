// packages/adapter-kingsage/scr/attacks-flag-banner.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // ── Element IDs ────────────────────────────────────────────────
    const STYLE_ID = "kes-attacks-banner-style-v2";
    const WRAPPER_ID = "kes_attacks_wrapper";
    const HOVERBOX_ID = "kes_attacks_hoverbox";
    const ORIGINS_OVERLAY_ID = "kes_origins_overlay";
    const ORIGINS_MODAL_ID = "kes_origins_modal";
    const EXTRACT_OVERLAY_ID = "kes_extract_overlay";
    const EXTRACT_MODAL_ID = "kes_extract_modal";
    const LOADING_INDICATOR_ID = "kes_loading_indicator";

    // ── Unit tables (adapter-owned: image paths, display names) ────
    const UNIT_IMG = {
        farmer: "/img/units/unit_farmer.png",
        sword: "/img/units/unit_sword.png",
        spear: "/img/units/unit_spear.png",
        axe: "/img/units/unit_axe.png",
        bow: "/img/units/unit_bow.png",
        spy: "/img/units/unit_spy.png",
        light: "/img/units/unit_light.png",
        heavy: "/img/units/unit_heavy.png",
        ram: "/img/units/unit_ram.png",
        kata: "/img/units/unit_kata.png",
        snob: "/img/units/unit_snob.png",
        unknown: "/img/command/attack.png",
    };

    const UNITS_DISPLAY = {
        spy: "Spy",
        light: "Crusader",
        heavy: "Black Knight",
        axe: "Berserker",
        farmer: "Militia",
        sword: "Templar",
        ram: "Battering Ram",
        kata: "Trebuchet",
        snob: "Count",
        spear: "Squire",
        bow: "Long-bow",
    };

    // ── Helpers ────────────────────────────────────────────────────
    function escapeHtml(s) {
        return String(s ?? "").replace(
            /[&<>"']/g,
            (c) =>
                ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
        );
    }

    function parseCoords(text) {
        const m = String(text || "").match(/(\d{3}\|\d{3})/);
        return m ? m[1] : null;
    }

    function coordsToXY(coords) {
        const [x, y] = coords.split("|").map(Number);
        return { x, y };
    }

    function calculateDistance(source, target) {
        const a = coordsToXY(source);
        const b = coordsToXY(target);
        const dx = Math.abs(a.x - b.x);
        const dy = Math.abs(a.y - b.y);
        return Math.sqrt(dx * dx + dy * dy);
    }

    function buildMapUrl(coords) {
        const [x, y] = String(coords).split("|");
        const p = new URLSearchParams(location.search);
        const villageId = p.get("village") || "";
        const u = new URL(location.origin + "/game.php");
        if (villageId) u.searchParams.set("village", villageId);
        u.searchParams.set("s", "map");
        u.searchParams.set("x", x);
        u.searchParams.set("y", y);
        return u.toString();
    }

    function decodeHtmlEntities(str) {
        const txt = document.createElement("textarea");
        txt.innerHTML = str;
        return txt.value;
    }

    function extractVillageName(cell) {
        if (!cell) return "";
        const links = cell.querySelectorAll("a");
        for (const link of links) {
            const href = link.getAttribute("href") || link.href || "";
            if (href.includes("info_village")) {
                const title = link.getAttribute("title");
                if (title && title.trim()) return title.trim();
                const text = (link.textContent || "").trim();
                if (text) return text;
            }
        }
        return "";
    }

    function formatDuration(sec) {
        sec = Math.max(0, Math.floor(Number(sec) || 0));
        const h = Math.floor(sec / 3600);
        const m = Math.floor((sec % 3600) / 60);
        const s = sec % 60;
        const pad = (x) => String(x).padStart(2, "0");
        return `${pad(h)}:${pad(m)}:${pad(s)}`;
    }

    function formatHHMMSSFromSecondsOfDay(sod) {
        sod = ((sod % 86400) + 86400) % 86400;
        return (
            String(Math.floor(sod / 3600)).padStart(2, "0") +
            ":" +
            String(Math.floor((sod % 3600) / 60)).padStart(2, "0") +
            ":" +
            String(sod % 60).padStart(2, "0")
        );
    }

    function getTimeColorClass(seconds) {
        const minutes = seconds / 60;
        if (minutes > 60) return "kes-time-green";
        if (minutes > 30) return "kes-time-yellow";
        return "kes-time-red";
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const st = document.createElement("style");
        st.id = STYLE_ID;
        st.textContent = `
            #${WRAPPER_ID} { margin: 0; }
            #kes_attacks_header_table, #kes_attacks_table { width: 100%; border-collapse: collapse; }
            #kes_attacks_header_table th, #kes_attacks_header_table td,
            #kes_attacks_table th, #kes_attacks_table td { padding: 4px 8px; font-size: 11px; vertical-align: middle; }
            #kes_attacks_count { font-size: 24px; font-weight: bold; }
            .kes-filter-section { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
            .kes-filter-section input[type="text"] { width: 100px; padding: 2px 6px; }
            .kes-filter-section label { font-size: 11px; cursor: pointer; }
            .kes-top-controls { display: flex; align-items: center; gap: 15px; justify-content: flex-end; flex-wrap: wrap; }
            .kes-top-controls label { font-size: 11px; cursor: pointer; white-space: nowrap; }
            .kes-btn-small { padding: 3px 10px; font-size: 11px; cursor: pointer; }
            .kes-unit-icon { width: 18px; height: 18px; vertical-align: middle; margin-right: 4px; }
            .kes-attack-link { text-decoration: none; font-weight: bold; font-size: 11px; }
            .kes-attack-link:hover { text-decoration: underline; }
            tr.kes-snob-row { background: rgba(220, 38, 38, 0.18) !important; }
            tr.kes-snob-row:hover { background: rgba(220, 38, 38, 0.28) !important; }
            tr.kes-swapped-row td { box-shadow: inset 0 0 0 2px #ff8c00; }
            tr.kes-swapped-row td:first-child { box-shadow: inset 2px 0 0 #ff8c00, inset 0 2px 0 #ff8c00, inset 0 -2px 0 #ff8c00; }
            tr.kes-swapped-row td:last-child  { box-shadow: inset -2px 0 0 #ff8c00, inset 0 2px 0 #ff8c00, inset 0 -2px 0 #ff8c00; }
            .kes-swap-warning { display: inline-block; margin-right: 3px; color: #ff8c00; font-weight: bold; cursor: help; }
            .kes-time-green { background-color: rgba(144, 238, 144, 0.5) !important; }
            .kes-time-yellow { background-color: rgba(255, 255, 150, 0.6) !important; }
            .kes-time-red { background-color: rgba(255, 160, 160, 0.6) !important; }
            #${LOADING_INDICATOR_ID} { padding: 20px; text-align: center; font-size: 14px; font-weight: bold; }
            #${HOVERBOX_ID} { position: fixed; top: 56px; right: 10px; z-index: 999999; width: 360px; max-width: 40vw; background: rgba(0,0,0,0.9); color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 8px; padding: 10px 12px; font: 11px/1.4 system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; box-shadow: 0 10px 25px rgba(0,0,0,0.5); display: none; pointer-events: none; }
            #${HOVERBOX_ID} b { font-weight: 900; }
            #${HOVERBOX_ID} .kes-dim { opacity: 0.7; }
            #${HOVERBOX_ID} .kes-sep { height: 1px; background: rgba(255,255,255,0.15); margin: 6px 0; }
            #${HOVERBOX_ID} .kes-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
            #${HOVERBOX_ID} .kes-warn { color: #ffb347; font-weight: bold; }
            #${ORIGINS_OVERLAY_ID}, #${EXTRACT_OVERLAY_ID} { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 999998; display: none; }
            #${ORIGINS_MODAL_ID}, #${EXTRACT_MODAL_ID} { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); background: #f5f0e1; border: 2px solid #7d510f; border-radius: 6px; padding: 15px; z-index: 999999; width: 350px; max-width: 90vw; display: none; }
            #${ORIGINS_MODAL_ID} h3, #${EXTRACT_MODAL_ID} h3 { margin: 0 0 10px 0; font-size: 14px; }
            #${ORIGINS_MODAL_ID} textarea, #${EXTRACT_MODAL_ID} textarea { width: 100%; height: 120px; font-family: monospace; font-size: 11px; resize: vertical; box-sizing: border-box; }
            #${ORIGINS_MODAL_ID} .kes-modal-hint, #${EXTRACT_MODAL_ID} .kes-modal-hint { font-size: 10px; color: #666; margin: 5px 0 10px 0; }
            #${ORIGINS_MODAL_ID} button, #${EXTRACT_MODAL_ID} button { margin-right: 8px; padding: 5px 12px; cursor: pointer; }
            #kes_attacks_footer { padding: 6px 10px; font-size: 11px; }
            #kes_attacks_footer span.kes-link { cursor: pointer; font-weight: bold; text-decoration: underline; }
        `;
        document.head.appendChild(st);
    }

    // ── Hover box ──────────────────────────────────────────────────
    function ensureHoverBox() {
        if (document.getElementById(HOVERBOX_ID)) return;
        const box = document.createElement("div");
        box.id = HOVERBOX_ID;
        document.body.appendChild(box);
    }

    function showHover(html) {
        const box = document.getElementById(HOVERBOX_ID);
        if (box) {
            box.innerHTML = html;
            box.style.display = "block";
        }
    }

    function hideHover() {
        const box = document.getElementById(HOVERBOX_ID);
        if (box) box.style.display = "none";
    }

    // ── Table / row finders ────────────────────────────────────────
    function findAttacksTable() {
        const tables = Array.from(document.querySelectorAll("table.borderlist"));
        let bestTable = null;
        let bestScore = -1;
        for (const t of tables) {
            const rows = t.querySelectorAll("tr");
            if (rows.length < 2) continue;
            let coordCount = 0;
            for (const row of rows) {
                const cells = row.querySelectorAll("td");
                if (cells.length < 5) continue;
                const destText = (cells[1]?.textContent || "").trim();
                const origText = (cells[2]?.textContent || "").trim();
                if (destText.match(/\d{3}\|\d{3}/) && origText.match(/\d{3}\|\d{3}/)) {
                    coordCount++;
                }
            }
            if (coordCount > bestScore) {
                bestScore = coordCount;
                bestTable = t;
            }
        }
        return bestTable;
    }

    function getAttackPagesCount() {
        const attacksNum = document.querySelector("td.lay_tower_right_top_attack");
        if (!attacksNum) return 1;
        const num = parseInt(attacksNum.textContent.trim(), 10) || 0;
        return Math.ceil(num / 50) || 1;
    }

    function getCurrentVillageCoords() {
        const candidates = [
            document.querySelector(".villageName b"),
            document.querySelector("#village_name"),
            document.querySelector(".village_name"),
        ].filter(Boolean);
        for (const el of candidates) {
            const c = parseCoords(el.textContent);
            if (c) return c;
        }
        return null;
    }

    // ── Row parsing (from live DOM) ────────────────────────────────
    function parseAttackRow(tr, serverTimestamp) {
        const tds = tr.querySelectorAll("td");
        if (!tds || tds.length < 5) return null;

        const orderCell = tds[0];
        const destinationCell = tds[1];
        const originCell = tds[2];
        const remainingCell = tds[4];

        const orderText = (orderCell?.textContent || "")
            .trim()
            .replace(/\s+/g, " ");
        const target = parseCoords(destinationCell.textContent);
        const source = parseCoords(originCell.textContent);

        const timeSpan = remainingCell.querySelector("span[time]");
        let remaining;
        if (timeSpan) {
            remaining = parseInt(timeSpan.getAttribute("time"), 10);
        } else {
            const remainingText = (remainingCell.textContent || "").trim();
            const m = remainingText.match(/(\d{1,2}):(\d{2}):(\d{2})/);
            if (!m) return null;
            remaining = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
        }

        if (!source || !target || remaining == null) return null;
        const arrivalTimestamp = Math.floor(serverTimestamp + remaining);

        const defenderLink = destinationCell.querySelector("a");
        const defender = defenderLink ? defenderLink.textContent.trim() : "";
        const defenderHref = defenderLink ? defenderLink.href : "";
        const defenderVillage = extractVillageName(destinationCell);

        const attackerLinks = originCell.querySelectorAll("a");
        const attacker = attackerLinks[0] ? attackerLinks[0].textContent.trim() : "";
        const attackerHref = attackerLinks[0] ? attackerLinks[0].href : "";
        const attackerVillage = extractVillageName(originCell);

        let attackingAlliance = "";
        let attackingAllianceHref = "";
        for (const link of attackerLinks) {
            if (link.href && link.href.includes("info_ally")) {
                attackingAlliance = link.textContent.trim().replace(/[\[\]]/g, "");
                attackingAllianceHref = link.href;
                break;
            }
        }

        return {
            source,
            target,
            timeRemaining: remaining,
            arrivalTimestamp,
            orderText,
            defender,
            defenderVillage,
            attacker,
            attackerVillage,
            attackingAlliance,
            defenderHref,
            attackerHref,
            attackingAllianceHref,
        };
    }

    // ── Row parsing (from fetched HTML) ────────────────────────────
    function parseAttackRowsFromHtml(html, fallbackServerTime) {
        const stMatch = html.match(/id="servertime"[^>]*time="(\d+)"/);
        const pageServerTime = stMatch ? parseInt(stMatch[1], 10) : fallbackServerTime;

        const tableRe = /<table[^>]*class="borderlist"[^>]*>([\s\S]*?)<\/table>/gi;
        let bestTableHtml = null;
        let bestCount = -1;
        let match;
        while ((match = tableRe.exec(html)) !== null) {
            const content = match[1];
            const coordMatches = content.match(/\d{3}\|\d{3}/g);
            const count = coordMatches ? coordMatches.length : 0;
            if (count > bestCount) {
                bestCount = count;
                bestTableHtml = content;
            }
        }
        if (!bestTableHtml) return [];

        const rowRe = /<tr>\s*<td class="list[01]">([\s\S]*?)<\/tr>/gi;
        const attacks = [];
        while ((match = rowRe.exec(bestTableHtml)) !== null) {
            const fullRowHtml =
                "<td " + match[0].substring(match[0].indexOf("<td"));
            const allCellRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
            const allCells = [];
            let cm;
            while ((cm = allCellRe.exec(fullRowHtml)) !== null) {
                allCells.push(cm[1]);
            }
            if (allCells.length < 5) continue;

            const orderCell = allCells[0];
            const destCell = allCells[1];
            const originCell = allCells[2];
            const remainCell = allCells[4];

            const orderText = decodeHtmlEntities(
                orderCell.replace(/<[^>]+>/g, "").trim().replace(/\s+/g, " "),
            );

            const coordRe = /(\d{3}\|\d{3})/;
            const targetCoord = destCell.match(coordRe);
            const sourceCoord = originCell.match(coordRe);
            if (!targetCoord || !sourceCoord) continue;

            const timeMatch = remainCell.match(/time="(\d+)"/);
            let remaining;
            if (timeMatch) {
                remaining = parseInt(timeMatch[1], 10);
            } else {
                const tmMatch = remainCell.match(/(\d{1,2}):(\d{2}):(\d{2})/);
                if (!tmMatch) continue;
                remaining =
                    Number(tmMatch[1]) * 3600 +
                    Number(tmMatch[2]) * 60 +
                    Number(tmMatch[3]);
            }

            const arrivalTimestamp = Math.floor(pageServerTime + remaining);

            const defLinkMatch = destCell.match(
                /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
            );
            const defender = defLinkMatch ? defLinkMatch[2].trim() : "";
            const defenderHref = defLinkMatch ? defLinkMatch[1] : "";

            const defVillMatch = destCell.match(
                /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
            );
            const defenderVillage = defVillMatch
                ? (defVillMatch[1] || defVillMatch[2] || "").trim()
                : "";

            const attLinkMatch = originCell.match(
                /<a[^>]*href="([^"]*info_player[^"]*)"[^>]*>([^<]*)<\/a>/,
            );
            const attacker = attLinkMatch ? attLinkMatch[2].trim() : "";
            const attackerHref = attLinkMatch ? attLinkMatch[1] : "";

            const attVillMatch = originCell.match(
                /<a[^>]*href="[^"]*info_village[^"]*"[^>]*title="([^"]*)"[^>]*>([^<]*)<\/a>/,
            );
            const attackerVillage = attVillMatch
                ? (attVillMatch[1] || attVillMatch[2] || "").trim()
                : "";

            const allyMatch = originCell.match(
                /<a[^>]*href="([^"]*info_ally[^"]*)"[^>]*>\[?([^\]<]*)\]?<\/a>/,
            );
            const attackingAlliance = allyMatch ? allyMatch[2].trim() : "";
            const attackingAllianceHref = allyMatch ? allyMatch[1] : "";

            attacks.push({
                source: sourceCoord[1],
                target: targetCoord[1],
                timeRemaining: remaining,
                arrivalTimestamp,
                orderText,
                defender,
                defenderVillage,
                attacker,
                attackerVillage,
                attackingAlliance,
                defenderHref,
                attackerHref,
                attackingAllianceHref,
            });
        }
        return attacks;
    }

    // ── Hover HTML builder ─────────────────────────────────────────
    /**
     * @param {Object} entry - attack memory entry
     * @param {Object} helpers - {
     *   getServerNowSeconds: () => number,
     *   calculateTravelTimeInSeconds: (src, tgt, unit) => number | null,
     *   formatServerTimeOfDayFromUnix: (ts) => string,
     * }
     */
    function buildHoverHtml(entry, helpers) {
        const serverNow = Math.floor(helpers.getServerNowSeconds());
        const dist = calculateDistance(entry.source, entry.target);
        const travel =
            helpers.calculateTravelTimeInSeconds(entry.source, entry.target, entry.unit) || 0;
        const returnTs = entry.sentAt ? entry.sentAt + 2 * travel : null;
        const timeLeft = Math.max(0, entry.arrivalTimestamp - serverNow);
        const own = getCurrentVillageCoords();

        const attacking_units = ["light", "axe", "ram", "snob"];
        const defending_units = ["heavy", "spear", "snob"];

        const unitLines = (from, to, units) => {
            if (!from || !to) {
                return `<span class="kes-dim">Unknown current village</span>`;
            }
            let out = "";
            for (const u of units) {
                const t = helpers.calculateTravelTimeInSeconds(from, to, u);
                out += `<div>${UNITS_DISPLAY[u] || u}: <span class="kes-mono">${t == null ? "?" : formatDuration(t)}</span></div>`;
            }
            return out;
        };

        let html = "";
        if (entry.swapped) {
            const prev = entry.previousRenameText
                ? `"${entry.previousRenameText}"`
                : "rename";
            html += `<div class="kes-warn">⚠ SWAP DETECTED — defender's ${escapeHtml(prev)} was lost, slot was relaunched.</div>`;
            html += `<div class="kes-dim" style="font-size:10px;">Original count was cancelled and replaced. Treat with suspicion.</div>`;
            html += `<div class="kes-sep"></div>`;
        }

        html += `<div><b>Detected Unit:</b> <span class="kes-mono">${UNITS_DISPLAY[entry.unit] || entry.unit}</span></div>`;
        html += `<div class="kes-dim" style="font-size:10px;">First seen: ${formatDuration(entry.firstSeenTimeRemaining)} remaining</div>`;
        html += `<div class="kes-sep"></div>`;

        if (entry.sentAt) {
            html += `<div>Sent at: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.sentAt)}</span></div>`;
        }
        if (returnTs) {
            html += `<div><b>Attacker returns:</b> <span class="kes-mono"><b>${helpers.formatServerTimeOfDayFromUnix(returnTs)}</b></span></div>`;
        }

        html += `<div>Arrival: <span class="kes-mono">${helpers.formatServerTimeOfDayFromUnix(entry.arrivalTimestamp)}</span></div>`;
        html += `<div>Time left: <span class="kes-mono">${formatDuration(timeLeft)}</span></div>`;
        html += `<div>Distance: <span class="kes-mono">${dist.toFixed(2)}</span> fields</div>`;
        html += `<div class="kes-sep"></div>`;

        html += `<div><b>Travel to attacker (${entry.source}):</b></div>`;
        html += unitLines(own, entry.source, attacking_units);
        html += `<div style="margin-top:4px"><b>Travel to defender (${entry.target}):</b></div>`;
        html += unitLines(own, entry.target, defending_units);

        return html;
    }

    // ── Custom UI construction ─────────────────────────────────────
    /**
     * Build the custom attacks UI, replacing the game's default table.
     *
     * @param {HTMLElement} originalTable
     * @param {Object} opts - {
     *   onFilterInput, onFilterTypeChange, onAlarmChange, onCountsOnlyChange,
     *   onShowNamesChange, onSelectAll, onIgnoreSelected, onManageOrigins,
     *   onExtractOrigins, onRefresh, onRowHover, onRowLeave, onRowActionClick
     * }
     * @returns {HTMLElement} wrapper element
     */
    function mountCustomUI(originalTable, opts) {
        ensureStyles();

        originalTable.style.display = "none";
        const paginationRow = originalTable.querySelector("tr:first-child td[colspan]");
        if (paginationRow) paginationRow.style.display = "none";

        const wrapper = document.createElement("div");
        wrapper.id = WRAPPER_ID;

        // ── Header table ───────────────────────────────────────────
        const headerTable = document.createElement("table");
        headerTable.id = "kes_attacks_header_table";
        headerTable.className = "borderlist";

        const headerRow1 = document.createElement("tr");
        headerRow1.innerHTML = `
            <th colspan="2" style="text-align:center;">Attacks</th>
            <th colspan="2" style="text-align:center;">Filter</th>
            <th colspan="2" style="text-align:center;">Controls</th>
        `;

        const headerRow2 = document.createElement("tr");
        headerRow2.innerHTML = `
            <td colspan="2" style="text-align:center;vertical-align:middle;">
                <span id="kes_attacks_count">0</span>
            </td>
            <td colspan="2" style="vertical-align:middle;">
                <div class="kes-filter-section">
                    <span>Coordinates:</span>
                    <input type="text" id="kes_filter_text" placeholder="">
                    <div>
                        <label><input type="radio" name="kes_filter_type" value="attacker" id="kes_filter_attacker" checked> Attacker</label>
                        <label><input type="radio" name="kes_filter_type" value="defender" id="kes_filter_defender"> Defender</label>
                    </div>
                </div>
            </td>
            <td colspan="2" style="vertical-align:middle;">
                <div class="kes-top-controls">
                    <label><input type="checkbox" id="kes_alarm_checkbox"> Alarm</label>
                    <label><input type="checkbox" id="kes_counts_only"> Counts only</label>
                    <label><input type="checkbox" id="kes_show_names"> Settlement Names</label>
                    <button class="kes-btn-small" id="kes_ignore_selected_btn">Ignore Selected</button>
                    <button class="kes-btn-small" id="kes_manage_origins_btn">Ignore Origins</button>
                    <button class="kes-btn-small" id="kes_extract_origins_btn">Extract Origins</button>
                    <button class="kes-btn-small" id="kes_refresh_btn" title="Clear cache and reload fresh attack data">↻ Refresh</button>
                </div>
            </td>
        `;

        headerTable.appendChild(headerRow1);
        headerTable.appendChild(headerRow2);

        // ── Scroll container ───────────────────────────────────────
        const scrollContainer = document.createElement("div");
        scrollContainer.id = "kes_scroll_container";
        scrollContainer.style.cssText = "max-height:600px; overflow-y:auto; position:relative;";

        const spacer = document.createElement("div");
        spacer.id = "kes_scroll_spacer";
        spacer.style.cssText =
            "height:0; width:1px; position:absolute; top:0; left:0; pointer-events:none;";
        scrollContainer.appendChild(spacer);

        // ── Main table ─────────────────────────────────────────────
        const mainTable = document.createElement("table");
        mainTable.id = "kes_attacks_table";
        mainTable.className = "borderlist";
        mainTable.style.cssText = "position:relative;";

        const mainTbody = document.createElement("tbody");
        mainTbody.id = "kes_attacks_tbody";

        const mainHeader = document.createElement("tr");
        mainHeader.innerHTML = `
            <th style="width:25px;"><input type="checkbox" id="kes_select_all" title="Select all visible"></th>
            <th>Order</th>
            <th>Target</th>
            <th>Origin</th>
            <th>Arrival time</th>
            <th>Time remaining</th>
        `;
        mainTbody.appendChild(mainHeader);
        mainTable.appendChild(mainTbody);
        scrollContainer.appendChild(mainTable);

        wrapper.appendChild(headerTable);
        wrapper.appendChild(scrollContainer);

        originalTable.parentNode.insertBefore(wrapper, originalTable.nextSibling);

        // ── Wire event listeners ───────────────────────────────────
        document.getElementById("kes_filter_text")?.addEventListener("input", (e) => {
            opts.onFilterInput(e.target.value);
        });

        document.querySelectorAll('input[name="kes_filter_type"]').forEach((radio) => {
            radio.addEventListener("change", (e) => {
                opts.onFilterTypeChange(e.target.value);
            });
        });

        document.getElementById("kes_alarm_checkbox")?.addEventListener("change", (e) => {
            opts.onAlarmChange(e.target.checked);
        });

        document.getElementById("kes_counts_only")?.addEventListener("change", (e) => {
            opts.onCountsOnlyChange(e.target.checked);
        });

        document.getElementById("kes_show_names")?.addEventListener("change", (e) => {
            opts.onShowNamesChange(e.target.checked);
        });

        document.getElementById("kes_select_all")?.addEventListener("change", (e) => {
            const checked = e.target.checked;
            document
                .querySelectorAll("#kes_attacks_tbody input.kes-row-checkbox")
                .forEach((cb) => { cb.checked = checked; });
        });

        document.getElementById("kes_ignore_selected_btn")?.addEventListener("click", opts.onIgnoreSelected);
        document.getElementById("kes_manage_origins_btn")?.addEventListener("click", opts.onManageOrigins);
        document.getElementById("kes_extract_origins_btn")?.addEventListener("click", opts.onExtractOrigins);
        document.getElementById("kes_refresh_btn")?.addEventListener("click", opts.onRefresh);

        return wrapper;
    }

    // ── Load settings into the UI ──────────────────────────────────
    /**
     * @param {Object} settings - { filterText, filterType, alarmEnabled, countsOnly, showNames }
     */
    function applySettings(settings) {
        const filterText = document.getElementById("kes_filter_text");
        const filterAttacker = document.getElementById("kes_filter_attacker");
        const filterDefender = document.getElementById("kes_filter_defender");
        const alarmCheckbox = document.getElementById("kes_alarm_checkbox");
        const countsOnly = document.getElementById("kes_counts_only");
        const showNames = document.getElementById("kes_show_names");

        if (filterText) filterText.value = settings.filterText || "";
        if (settings.filterType === "defender" && filterDefender) {
            filterDefender.checked = true;
        } else if (filterAttacker) {
            filterAttacker.checked = true;
        }
        if (alarmCheckbox) alarmCheckbox.checked = !!settings.alarmEnabled;
        if (countsOnly) countsOnly.checked = !!settings.countsOnly;
        if (showNames) showNames.checked = !!settings.showNames;
    }

    // ── Loading indicator ──────────────────────────────────────────
    function showLoadingIndicator(text) {
        const wrapper = document.getElementById(WRAPPER_ID);
        if (!wrapper || document.getElementById(LOADING_INDICATOR_ID)) return;
        const loader = document.createElement("div");
        loader.id = LOADING_INDICATOR_ID;
        loader.textContent = text;
        wrapper.appendChild(loader);
    }

    function updateLoadingIndicator(text) {
        const loader = document.getElementById(LOADING_INDICATOR_ID);
        if (loader) loader.textContent = text;
    }

    function removeLoadingIndicator() {
        document.getElementById(LOADING_INDICATOR_ID)?.remove();
    }

    // ── Virtualized rendering ──────────────────────────────────────
    const VIRTUAL_ROW_HEIGHT = 32;
    const VIRTUAL_OVERSCAN = 10;
    const VIRTUAL_MAX_HEIGHT = 600;

    /**
     * @param {Object} opts - {
     *   items: Array<{ attack, entry, key, unit, isSnob, isSwapped, showNames }>,
     *   filteredIndices: number[],
     *   serverNow: number,
     *   lastRange: { start, end } | null,
     * }
     * @returns {Object} { lastRange } — caller persists
     */
    function renderVisibleRows(opts) {
        const scrollContainer = document.getElementById("kes_scroll_container");
        const tbody = document.getElementById("kes_attacks_tbody");
        if (!scrollContainer || !tbody) return { lastRange: opts.lastRange };

        const scrollTop = scrollContainer.scrollTop;
        const viewportHeight = scrollContainer.clientHeight || VIRTUAL_MAX_HEIGHT;

        const startIdx = Math.max(
            0,
            Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN,
        );
        const endIdx = Math.min(
            opts.filteredIndices.length,
            Math.ceil((scrollTop + viewportHeight) / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN,
        );

        if (
            opts.lastRange &&
            opts.lastRange.start === startIdx &&
            opts.lastRange.end === endIdx
        ) {
            return { lastRange: opts.lastRange, skip: true };
        }

        const newRange = { start: startIdx, end: endIdx };
        const serverNow = opts.serverNow;
        const showNames = opts.items.length ? opts.items[0].showNames : false;

        const fragments = [];
        if (startIdx > 0) {
            fragments.push(
                `<tr style="height:${startIdx * VIRTUAL_ROW_HEIGHT}px;"><td colspan="6"></td></tr>`,
            );
        }

        for (let vi = startIdx; vi < endIdx; vi++) {
            const idx = opts.filteredIndices[vi];
            if (idx == null) continue;
            const item = opts.items[idx];
            if (!item) continue;
            const { attack, entry } = item;

            const timeLeft = Math.max(0, attack.arrivalTimestamp - serverNow);
            const targetMapHref = buildMapUrl(attack.target);
            const sourceMapHref = buildMapUrl(attack.source);

            const defenderNameHtml = attack.defenderHref
                ? `<a class="kes-attack-link" href="${attack.defenderHref}">${escapeHtml(attack.defender)}</a>`
                : escapeHtml(attack.defender);

            const attackerNameHtml = attack.attackerHref
                ? `<a class="kes-attack-link" href="${attack.attackerHref}">${escapeHtml(attack.attacker)}</a>`
                : escapeHtml(attack.attacker);

            const allyHtml = attack.attackingAlliance
                ? attack.attackingAllianceHref
                    ? ` <a class="kes-attack-link" href="${attack.attackingAllianceHref}">[${escapeHtml(attack.attackingAlliance)}]</a>`
                    : ` [${escapeHtml(attack.attackingAlliance)}]`
                : "";

            const targetVillagePart =
                showNames && attack.defenderVillage
                    ? `${escapeHtml(attack.defenderVillage)} - `
                    : "";
            const sourceVillagePart =
                showNames && attack.attackerVillage
                    ? `${escapeHtml(attack.attackerVillage)} - `
                    : "";

            const swapWarn = item.isSwapped
                ? `<span class="kes-swap-warning" title="SWAP DETECTED — defender's rename ${entry.previousRenameText
                    ? "(\u201c" + escapeHtml(entry.previousRenameText) + "\u201d) "
                    : ""
                }was lost. Original count cancelled and replaced.">⚠</span>`
                : "";

            const linkText = escapeHtml(attack.orderText || "Attack");

            const classes = [];
            if (item.isSnob) classes.push("kes-snob-row");
            if (item.isSwapped) classes.push("kes-swapped-row");

            fragments.push(
                `<tr class="${classes.join(" ")}" data-vidx="${vi}" data-pidx="${idx}" data-source="${attack.source}" data-target="${attack.target}" data-arrival="${attack.arrivalTimestamp}" data-key="${item.key}" data-remaining="${attack.timeRemaining}" data-order="${escapeHtml(attack.orderText || "")}">
                    <td><input type="checkbox" class="kes-row-checkbox" data-key="${item.key}"></td>
                    <td>
                        ${swapWarn}<img src="${UNIT_IMG[entry.unit] || UNIT_IMG.unknown}" class="kes-unit-icon" title="${UNITS_DISPLAY[entry.unit] || entry.unit}">
                        <a href="#" class="kes-attack-link kes-attack-action" data-source="${attack.source}" data-target="${attack.target}">${linkText}</a>
                    </td>
                    <td>(<a class="kes-attack-link" href="${targetMapHref}">${escapeHtml(attack.target)}</a>) ${targetVillagePart}${defenderNameHtml}</td>
                    <td>(<a class="kes-attack-link" href="${sourceMapHref}">${escapeHtml(attack.source)}</a>) ${sourceVillagePart}${attackerNameHtml}${allyHtml}</td>
                    <td class="kes-arrival-cell">${_formatServerTimeOfDay(attack.arrivalTimestamp, opts)}</td>
                    <td class="kes-remaining-cell ${getTimeColorClass(timeLeft)}">${formatDuration(timeLeft)}</td>
                </tr>`,
            );
        }

        const bottomSpace =
            Math.max(0, opts.filteredIndices.length - endIdx) * VIRTUAL_ROW_HEIGHT;
        if (bottomSpace > 0) {
            fragments.push(
                `<tr style="height:${bottomSpace}px;"><td colspan="6"></td></tr>`,
            );
        }

        const headerRow = tbody.querySelector("tr:first-child");
        tbody.innerHTML = "";
        if (headerRow) tbody.appendChild(headerRow);

        const temp = document.createElement("template");
        temp.innerHTML = fragments.join("");
        tbody.appendChild(temp.content);

        return { lastRange: newRange };
    }

    // ── updateRenderedCountdowns ───────────────────────────────────
    /**
     * Update the "Time remaining" cell on every rendered row without a full rebuild.
     */
    function updateRenderedCountdowns(serverNow) {
        const tbody = document.getElementById("kes_attacks_tbody");
        if (!tbody) return;
        const rows = tbody.querySelectorAll("tr[data-arrival]");
        for (const tr of rows) {
            const arrivalTs = parseInt(tr.dataset.arrival, 10);
            const timeLeft = Math.max(0, arrivalTs - serverNow);
            const cell = tr.querySelector(".kes-remaining-cell");
            if (cell) {
                cell.textContent = formatDuration(timeLeft);
                cell.className = `kes-remaining-cell ${getTimeColorClass(timeLeft)}`;
            }
        }
    }

    function setSpacerHeight(count) {
        const spacer = document.getElementById("kes_scroll_spacer");
        if (spacer) spacer.style.height = count * VIRTUAL_ROW_HEIGHT + "px";
    }

    function setCountDisplay(count) {
        const countEl = document.getElementById("kes_attacks_count");
        if (countEl) countEl.textContent = count;
    }

    function getFilterValues() {
        return {
            filterText: (document.getElementById("kes_filter_text")?.value || "")
                .trim()
                .toLowerCase(),
            filterType:
                document.querySelector('input[name="kes_filter_type"]:checked')?.value ||
                "attacker",
            countsOnly: document.getElementById("kes_counts_only")?.checked || false,
            alarmEnabled: document.getElementById("kes_alarm_checkbox")?.checked || false,
            showNames: !!document.getElementById("kes_show_names")?.checked,
        };
    }

    function getCheckedRowKeys() {
        const out = [];
        document
            .querySelectorAll("#kes_attacks_tbody input.kes-row-checkbox:checked")
            .forEach((cb) => {
                if (cb.dataset.key) out.push(cb.dataset.key);
            });
        return out;
    }

    // ── Modals ─────────────────────────────────────────────────────
    function showIgnoreOriginsModal(currentOrigins, handlers) {
        if (!document.getElementById(ORIGINS_OVERLAY_ID)) {
            const overlay = document.createElement("div");
            overlay.id = ORIGINS_OVERLAY_ID;
            overlay.addEventListener("click", () => closeIgnoreOriginsModal());
            document.body.appendChild(overlay);
        }

        if (!document.getElementById(ORIGINS_MODAL_ID)) {
            const modal = document.createElement("div");
            modal.id = ORIGINS_MODAL_ID;
            modal.innerHTML = `
                <h3 style="margin:0 0 10px 0;font-size:14px;">Ignore Origins</h3>
                <textarea id="kes_origins_textarea" placeholder="Enter coordinates to ignore, one per line:&#10;494|506&#10;507|519&#10;..."></textarea>
                <div class="kes-modal-hint">All attacks from these villages will be automatically hidden.<br>Accepts formats: 494|506, (494|506), etc.</div>
                <button id="kes_origins_save">Save</button>
                <button id="kes_origins_cancel">Cancel</button>
                <button id="kes_origins_clear" style="float:right;background:#ffcccc;">Clear All Ignored</button>
            `;
            modal.addEventListener("click", (e) => e.stopPropagation());
            document.body.appendChild(modal);

            document.getElementById("kes_origins_save").addEventListener("click", () => {
                const textarea = document.getElementById("kes_origins_textarea");
                if (!textarea) return;
                const lines = textarea.value
                    .split("\n")
                    .map((l) => {
                        const m = l.match(/(\d{2,3})\s*\|\s*(\d{2,3})/);
                        if (!m) return null;
                        return `${m[1].padStart(3, "0")}|${m[2].padStart(3, "0")}`;
                    })
                    .filter(Boolean);
                handlers.onSave([...new Set(lines)]);
                closeIgnoreOriginsModal();
            });

            document.getElementById("kes_origins_cancel").addEventListener("click", () => closeIgnoreOriginsModal());
            document.getElementById("kes_origins_clear").addEventListener("click", () => {
                if (confirm("Clear all ignored attacks AND origins list?")) {
                    handlers.onClearAll();
                    closeIgnoreOriginsModal();
                }
            });
        }

        const ta = document.getElementById("kes_origins_textarea");
        if (ta) ta.value = (currentOrigins || []).join("\n");

        document.getElementById(ORIGINS_OVERLAY_ID).style.display = "block";
        document.getElementById(ORIGINS_MODAL_ID).style.display = "block";
    }

    function closeIgnoreOriginsModal() {
        const o = document.getElementById(ORIGINS_OVERLAY_ID);
        const m = document.getElementById(ORIGINS_MODAL_ID);
        if (o) o.style.display = "none";
        if (m) m.style.display = "none";
    }

    function showExtractOriginsModal(origins) {
        if (!document.getElementById(EXTRACT_OVERLAY_ID)) {
            const overlay = document.createElement("div");
            overlay.id = EXTRACT_OVERLAY_ID;
            overlay.addEventListener("click", closeExtractOriginsModal);
            document.body.appendChild(overlay);
        }

        if (!document.getElementById(EXTRACT_MODAL_ID)) {
            const modal = document.createElement("div");
            modal.id = EXTRACT_MODAL_ID;
            modal.innerHTML = `
                <h3 style="margin:0 0 10px 0;font-size:14px;">Extract Origins</h3>
                <textarea id="kes_extract_textarea" readonly style="height:200px;"></textarea>
                <div class="kes-modal-hint">Unique origin coordinates of all loaded attacks (one per line).</div>
                <button id="kes_extract_close">Close</button>
            `;
            modal.addEventListener("click", (e) => e.stopPropagation());
            document.body.appendChild(modal);

            document.getElementById("kes_extract_close").addEventListener("click", closeExtractOriginsModal);
        }

        const ta = document.getElementById("kes_extract_textarea");
        if (ta) ta.value = (origins || []).join("\n");

        document.getElementById(EXTRACT_OVERLAY_ID).style.display = "block";
        document.getElementById(EXTRACT_MODAL_ID).style.display = "block";
    }

    function closeExtractOriginsModal() {
        const o = document.getElementById(EXTRACT_OVERLAY_ID);
        const m = document.getElementById(EXTRACT_MODAL_ID);
        if (o) o.style.display = "none";
        if (m) m.style.display = "none";
    }

    // ── Runtime calculator prefill ─────────────────────────────────
    function prefillRuntimeCalculator(data) {
        if (!data?.source || !data?.target) return;
        if (Date.now() - (data.ts || 0) > 120000) return;

        const [sx, sy] = data.source.split("|");
        const [tx, ty] = data.target.split("|");

        const startX = document.getElementById("start_x");
        const startY = document.getElementById("start_y");
        const targetX = document.getElementById("target_x");
        const targetY = document.getElementById("target_y");

        if (startX) startX.value = sx;
        if (startY) startY.value = sy;
        if (targetX) targetX.value = tx;
        if (targetY) targetY.value = ty;

        const btn =
            document.querySelector('input[type="submit"][value="Calculate"]') ||
            document.querySelector('button[type="submit"]') ||
            document.querySelector('input[type="submit"], button[type="submit"]');
        if (btn) setTimeout(() => btn.click(), 50);
    }

    // ── Tbody listener attach/detach ───────────────────────────────
    /**
     * @param {Object} handlers - { onMouseOver, onMouseOut, onClick }
     * @returns {Function} detach
     */
    function attachTbodyListeners(handlers) {
        const tbody = document.getElementById("kes_attacks_tbody");
        if (!tbody) return () => { };

        tbody.addEventListener("mouseover", handlers.onMouseOver);
        tbody.addEventListener("mouseout", handlers.onMouseOut);
        tbody.addEventListener("click", handlers.onClick);

        return function detach() {
            tbody.removeEventListener("mouseover", handlers.onMouseOver);
            tbody.removeEventListener("mouseout", handlers.onMouseOut);
            tbody.removeEventListener("click", handlers.onClick);
        };
    }

    // ── Scroll listener attach/detach ──────────────────────────────
    /**
     * @returns {Function} detach
     */
    function attachScrollListener(handler) {
        const scrollContainer = document.getElementById("kes_scroll_container");
        if (!scrollContainer) return () => { };

        scrollContainer.addEventListener("scroll", handler, { passive: true });
        return function detach() {
            scrollContainer.removeEventListener("scroll", handler);
        };
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        [
            WRAPPER_ID,
            HOVERBOX_ID,
            ORIGINS_OVERLAY_ID,
            ORIGINS_MODAL_ID,
            EXTRACT_OVERLAY_ID,
            EXTRACT_MODAL_ID,
            LOADING_INDICATOR_ID,
            STYLE_ID,
        ].forEach((id) => document.getElementById(id)?.remove());

        // Restore original table
        const originalTable = findAttacksTable();
        if (originalTable) originalTable.style.display = "";
    }

    // ── Private: server-time formatter used only by renderVisibleRows ──
    function _formatServerTimeOfDay(ts, opts) {
        if (!opts.formatServerTimeOfDayFromUnix) return "";
        return opts.formatServerTimeOfDayFromUnix(ts);
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.attacksFlagBanner = {
        // constants
        VIRTUAL_ROW_HEIGHT,
        VIRTUAL_MAX_HEIGHT,
        UNIT_IMG,
        UNITS_DISPLAY,

        // helpers
        escapeHtml,
        parseCoords,
        calculateDistance,
        buildMapUrl,
        formatDuration,
        formatHHMMSSFromSecondsOfDay,
        getTimeColorClass,

        // scraping
        findAttacksTable,
        getAttackPagesCount,
        getCurrentVillageCoords,
        parseAttackRow,
        parseAttackRowsFromHtml,

        // hover
        ensureHoverBox,
        showHover,
        hideHover,
        buildHoverHtml,

        // UI
        ensureStyles,
        mountCustomUI,
        applySettings,
        showLoadingIndicator,
        updateLoadingIndicator,
        removeLoadingIndicator,

        // virtual render
        renderVisibleRows,
        updateRenderedCountdowns,
        setSpacerHeight,
        setCountDisplay,
        getFilterValues,
        getCheckedRowKeys,

        // modals
        showIgnoreOriginsModal,
        closeIgnoreOriginsModal,
        showExtractOriginsModal,
        closeExtractOriginsModal,

        // runtime calc
        prefillRuntimeCalculator,

        // listeners
        attachTbodyListeners,
        attachScrollListener,

        // lifecycle
        cleanup,
    };
})();