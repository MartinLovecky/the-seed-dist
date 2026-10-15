// packages/alliance-coordinates/alliance-coordinates-adapter.js/
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const STYLE_ID = "seed-coords-style";

    // ── i18n ───────────────────────────────────────────────────────
    const LANG = (() => {
        const h1 = document.querySelector("h1");
        if (h1 && /^Player\b/i.test(h1.textContent.trim())) return "en";
        return "cs";
    })();

    const T = {
        playerBtn: {
            cs: "Zobrazit souřadnice hráče",
            en: "Show player coordinates",
        },
        allyBtn: {
            cs: "Získat souřadnice celé aliance",
            en: "Get alliance coordinates",
        },
        exportLabel: { cs: "Export: ", en: "Export: " },
        bbCode: { cs: "(kes) BB-Code", en: "(kes) BB-Code" },
        csvExport: { cs: "CSV Export", en: "CSV Export" },
        coordsOnly: { cs: "Jen souřadnice", en: "Coords Only" },
        allFilter: { cs: "Vše", en: "All" },
        attackFilter: { cs: "⚔️ Pouze napadnutelní", en: "⚔️ Attackable only" },
        settlementCol: { cs: "Osada", en: "Settlement" },
        coordsCol: { cs: "Souřadnice", en: "Coordinates" },
        pointsCol: { cs: "Body", en: "Points" },
        totalPointsHeader: { cs: "Body celkem", en: "Total Points" },
        totalRow: { cs: "Celkem", en: "Total" },
        totalSuffix: { cs: "osad", en: "settlements" },
        playerCol: { cs: "Hráč", en: "Player" },
        statusCol: { cs: "Stav", en: "Status" },
        sleepTag: { cs: "💤 Spánek", en: "💤 Sleep" },
        tooBigTag: { cs: "🛡️ 10:1", en: "🛡️ 10:1" },
        okTag: { cs: "⚔️ OK", en: "⚔️ OK" },
        loading: { cs: "Načítám", en: "Loading" },
        cancel: { cs: "Zrušit", en: "Cancel" },
        canceling: { cs: "Ruším…", en: "Canceling…" },
        allyBB: { cs: "Aliance", en: "Alliance" },
    };

    function t(key) {
        return (T[key] && T[key][LANG]) || T[key]?.cs || key;
    }

    // ── Utility ────────────────────────────────────────────────────
    function prettyNumber(n) {
        const s = String(Math.floor(Number(n) || 0));
        return s.replace(/(\d)(?=(\d\d\d)+(?!\d))/g, "$1.");
    }

    function textNum(s) {
        return Number(String(s || "0").replace(/\./g, "").replace(/,/g, "").trim()) || 0;
    }

    function escapeHtml(str) {
        const div = document.createElement("div");
        div.textContent = str;
        return div.innerHTML;
    }

    function getCurrentVillageId() {
        return new URL(location.href).searchParams.get("village") || "";
    }

    // ── Table finders ──────────────────────────────────────────────
    function findSettlementsTableFromDoc(doc) {
        return [...doc.querySelectorAll("table.borderlist")].find((t) =>
            [...t.querySelectorAll("td")].some((td) => /\d{3}\|\d{3}/.test(td.textContent)),
        );
    }

    function findPropertiesTableFromDoc(doc) {
        const tables = Array.from(doc.querySelectorAll("table.borderlist"));
        for (const table of tables) {
            const rows = Array.from(table.querySelectorAll("tr"));
            if (rows.length < 3) continue;
            const hasTwoCols = rows.some((r) => r.querySelectorAll("td").length === 2);
            if (!hasTwoCols) continue;
            const tText = (table.textContent || "").toLowerCase();
            if (
                tText.includes("properties") ||
                tText.includes("vlastnosti") ||
                tText.includes("jméno:") ||
                tText.includes("name:") ||
                tText.includes("tag:") ||
                tText.includes("body")
            ) {
                return table;
            }
        }
        return tables[0] || null;
    }

    function findPropertiesTable() {
        return findPropertiesTableFromDoc(document);
    }

    // ── Doc parsing ────────────────────────────────────────────────
    function extractPlayerNameFromPlayerDoc(doc) {
        const h1 = doc.querySelector("h1");
        let t = (h1?.textContent || "").trim();
        t = t.replace(/^(hráč|player|jugador|spieler|joueur|игрок)\s*:?\s+/i, "");
        t = t.replace(/\(.*?\)\s*$/, "").trim();
        if (t) return t;

        const props = findPropertiesTableFromDoc(doc);
        if (props) {
            for (const r of props.querySelectorAll("tr")) {
                const low = (r.textContent || "").toLowerCase();
                if (
                    low.includes("jméno:") ||
                    low.includes("name:") ||
                    low.includes("nombre:")
                ) {
                    const td = r.querySelector("td:last-child");
                    const v = (td?.textContent || "").trim();
                    if (v) return v;
                }
            }
        }
        return "Unknown";
    }

    function extractSleepModeFromPlayerDoc(doc) {
        const props = findPropertiesTableFromDoc(doc);
        if (!props) return false;

        const th = props.querySelector("th");
        if (th) {
            const thText = (th.textContent || "").toLowerCase();
            if (thText.includes("režim spánku") || thText.includes("sleep mode")) {
                return true;
            }
        }

        for (const r of props.querySelectorAll("tr")) {
            const cells = r.querySelectorAll("td");
            if (cells.length < 2) continue;
            const label = (cells[0].textContent || "").toLowerCase().trim();
            if (
                label.includes("režim spánku") ||
                label.includes("spánek") ||
                label.includes("sleep mode") ||
                label.includes("sleep")
            ) {
                const value = (cells[1].textContent || "").toLowerCase();
                return (
                    value.includes("aktivní") ||
                    value.includes("ano") ||
                    value.includes("zapnuto") ||
                    value.includes("active") ||
                    value.includes("yes")
                );
            }
        }
        return false;
    }

    function extractPlayerPointsFromDoc(doc) {
        const props = findPropertiesTableFromDoc(doc);
        if (!props) return 0;

        for (const r of props.querySelectorAll("tr")) {
            const cells = r.querySelectorAll("td");
            if (cells.length < 2) continue;
            const label = (cells[0].textContent || "").toLowerCase().trim();
            if (
                (label.includes("body") &&
                    !label.includes("průměr") &&
                    !label.includes("voj") &&
                    !label.includes("osady") &&
                    !label.includes("sídla") &&
                    !label.includes("měst")) ||
                (label.includes("point") &&
                    !label.includes("average") &&
                    !label.includes("troop") &&
                    !label.includes("settlement"))
            ) {
                return textNum(cells[1].textContent);
            }
        }
        return 0;
    }

    function extractSettlementsFromPlayerDoc(doc) {
        const table = findSettlementsTableFromDoc(doc);
        if (!table) return [];

        const settlements = [];
        for (const row of table.querySelectorAll("tr")) {
            const cells = [...row.querySelectorAll("td")];
            if (!cells.length) continue;

            let coords = "", points = "", name = "";
            for (const cell of cells) {
                const txt = cell.textContent.trim();
                if (!coords && /^\d{3}\|\d{3}$/.test(txt)) { coords = txt; continue; }
                if (!points && /^\d[\d.,]*$/.test(txt)) { points = txt; continue; }
                if (!name && txt && !/^\d{3}\|\d{3}$/.test(txt) && !/^\d[\d.,]*$/.test(txt)) {
                    name = txt;
                }
            }
            if (coords) settlements.push({ name, coords, points: points || "0" });
        }
        return settlements;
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

        for (const r of table.querySelectorAll("tr")) {
            const low = (r.textContent || "").toLowerCase().trim();
            if (
                low.startsWith("jméno") ||
                low.startsWith("název") ||
                low.startsWith("name")
            ) {
                const td = r.querySelector("td:last-child");
                return (td?.textContent || "").trim();
            }
        }
        return (document.querySelector("h1")?.textContent || "").trim();
    }

    function pickMembersTable(membersDoc) {
        const tables = Array.from(membersDoc.querySelectorAll("table.borderlist"));
        let best = null;
        let bestCount = 0;
        for (const tbl of tables) {
            const links = tbl.querySelectorAll('a[href*="s=info_player"]');
            if (links.length > bestCount) {
                bestCount = links.length;
                best = tbl;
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

    function parseMemberUrls(membersHtml) {
        const membersDoc = new DOMParser().parseFromString(membersHtml, "text/html");
        const membersTable = pickMembersTable(membersDoc);
        if (!membersTable) return [];

        const anchors = Array.from(
            membersTable.querySelectorAll('a[href*="s=info_player"]'),
        );
        const out = [];
        const seen = new Set();
        const villageId = getCurrentVillageId();

        for (const a of anchors) {
            const href = a.getAttribute("href");
            if (!href) continue;
            const pid = parsePlayerIdFromHref(href);
            if (!pid || seen.has(pid)) continue;
            seen.add(pid);

            const fullUrl = new URL(href, location.href);
            fullUrl.searchParams.set("village", villageId);
            out.push(fullUrl.href);
        }
        return out;
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        // Styles bundled in src/ui/styles/adapters/alliance-coordinates.css
        /* no-op */
    }

    // ── Injected rows ──────────────────────────────────────────────
    /**
     * Insert the "Show player coordinates" row into the properties table.
     * Returns { tr, btn, setOnClick, setProgress, setCancelPending, getCancelButton, remove }.
     */
    function injectPlayerLine() {
        ensureStyles();
        const table = findPropertiesTable();
        if (!table) return null;
        if (table.querySelector("#seed_getPlayerCoords")) return null;

        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="2"><span id="seed_getPlayerCoords" class="seed_coords_btnlike">${t("playerBtn")}</span></td>`;
        table.appendChild(tr);

        return makeRowHandles(tr, "#seed_getPlayerCoords");
    }

    /**
     * Insert the "Get alliance coordinates" row.
     */
    function injectAllianceLine() {
        ensureStyles();
        const table = findPropertiesTable();
        if (!table) return null;
        if (table.querySelector("#seed_getAllyCoordinates")) return null;

        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="2"><span id="seed_getAllyCoordinates" class="seed_coords_btnlike">${t("allyBtn")}</span></td>`;
        table.appendChild(tr);

        return makeRowHandles(tr, "#seed_getAllyCoordinates");
    }

    function makeRowHandles(tr, btnSelector) {
        const btn = tr.querySelector(btnSelector);
        let wired = false;

        return {
            tr,

            setOnClick(fn) {
                if (wired) return;
                wired = true;
                btn.addEventListener("click", () => fn(), { once: true });
            },

            setProgress(done, total) {
                tr.innerHTML = `<td class="kes_tp_cell-nowrap">${t("loading")}: ${done}/${total}</td>
                    <td class="kes_tp_cell-nowrap">
                        <span class="kes_progressOuter"><span id="kes_coords_progress" class="kes_progressInner"></span></span>
                        <span id="seed_coords_cancel" class="seed_coords_cancel">${t("cancel")}</span>
                    </td>`;
                const bar = tr.querySelector("#kes_coords_progress");
                if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
            },

            updateProgress(done, total) {
                const left = tr.querySelector("td:first-child");
                const bar = tr.querySelector("#kes_coords_progress");
                if (left) left.textContent = `${t("loading")}: ${done}/${total}`;
                if (bar) bar.style.width = `${total > 0 ? (done * 100) / total : 0}%`;
            },

            setCancelPending() {
                const el = tr.querySelector("#seed_coords_cancel");
                if (!el) return;
                el.textContent = t("canceling");
                el.style.pointerEvents = "none";
                el.style.opacity = "0.7";
            },

            getCancelButton() {
                return tr.querySelector("#seed_coords_cancel");
            },

            remove() {
                tr.remove();
            },
        };
    }

    // ── Results UI: single player ──────────────────────────────────
    function showSinglePlayer(name, settlements, playerPoints, myPoints) {
        ensureStyles();
        document
            .querySelectorAll(".seed_coords_wrap_player")
            .forEach((n) => n.remove());
        document.querySelectorAll(".kes_tp_wrap").forEach((n) => n.remove());

        const wrap = document.createElement("div");
        wrap.className = "seed_coords_wrap seed_coords_wrap_player";

        const tooBig = myPoints > 0 && playerPoints > myPoints * 10;
        const statusTag = tooBig ? t("tooBigTag") : t("okTag");
        const statusClass = tooBig ? "seed_coords_toobig" : "seed_coords_ok";

        const buttonsDiv = document.createElement("div");
        buttonsDiv.className = "seed_coords_buttons";

        const bbBtn = makeButton(t("bbCode"));
        const csvBtn = makeButton(t("csvExport"));
        const plainBtn = makeButton(t("coordsOnly"));
        buttonsDiv.append(t("exportLabel"), bbBtn, csvBtn, plainBtn);

        const exportBox = document.createElement("textarea");
        exportBox.className = "seed_coords_export_box";

        const tableWrap = document.createElement("div");

        const renderTable = () => {
            tableWrap.innerHTML = "";
            const table = document.createElement("table");
            table.className = "borderlist seed_coords_table";

            const head = document.createElement("tr");
            head.innerHTML = `
                <th>${t("playerCol")}</th>
                <th>${t("settlementCol")}</th>
                <th>${t("coordsCol")}</th>
                <th>${t("pointsCol")}</th>
                <th>${t("statusCol")}</th>`;
            table.appendChild(head);

            for (let i = 0; i < settlements.length; i++) {
                const sett = settlements[i];
                const tr = document.createElement("tr");
                if (tooBig) tr.classList.add("seed_coords_row_toobig");

                if (i === 0) {
                    const playerCell = document.createElement("td");
                    playerCell.rowSpan = settlements.length;
                    playerCell.textContent = name;
                    tr.appendChild(playerCell);

                    tr.appendChild(document.createElement("td")).textContent = sett.name;
                    tr.appendChild(document.createElement("td")).textContent = sett.coords;
                    tr.appendChild(document.createElement("td")).textContent = sett.points;

                    const statusCell = document.createElement("td");
                    statusCell.rowSpan = settlements.length;
                    statusCell.innerHTML = `<span class="seed_coords_tag ${statusClass}">${statusTag}</span>`;
                    tr.appendChild(statusCell);
                } else {
                    tr.innerHTML = `
                        <td>${escapeHtml(sett.name)}</td>
                        <td>${escapeHtml(sett.coords)}</td>
                        <td>${escapeHtml(sett.points)}</td>`;
                }
                table.appendChild(tr);
            }

            const footer = document.createElement("tr");
            footer.innerHTML = `
                <th colspan="2">${t("totalRow")}</th>
                <th colspan="3">${settlements.length} ${t("totalSuffix")}</th>`;
            table.appendChild(footer);
            tableWrap.appendChild(table);
        };

        bbBtn.addEventListener("click", () => {
            let text = `[b]${escapeHtml(name)}[/b]\n\n`;
            for (const sett of settlements) {
                text += `  ${sett.name} [coord]${sett.coords}[/coord] (${sett.points} b.)\n`;
            }
            text += `\n[b]${t("totalRow")}:[/b] ${settlements.length} ${t("totalSuffix")}`;
            exportBox.value = text;
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        csvBtn.addEventListener("click", () => {
            let text = `${t("playerCol")},${t("settlementCol")},${t("coordsCol")},X,Y,${t("pointsCol")},Attackable\n`;
            for (const sett of settlements) {
                const [x, y] = sett.coords.split("|");
                text += `"${name}","${sett.name}","${sett.coords}",${x},${y},${sett.points},${tooBig ? "no" : "yes"}\n`;
            }
            exportBox.value = text;
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        plainBtn.addEventListener("click", () => {
            exportBox.value = settlements.map((s) => s.coords).join("\n");
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        wrap.append(buttonsDiv, tableWrap, exportBox);
        renderTable();

        const anchor =
            findPropertiesTable()?.parentElement || document.body;
        anchor.appendChild(wrap);
    }

    // ── Results UI: alliance ───────────────────────────────────────
    /**
     * @param {string} allyName
     * @param {Array<{name, settlements, sleepMode, totalPoints}>} playerData
     * @param {number} myPoints
     */
    function showAllianceData(allyName, playerData, myPoints) {
        ensureStyles();
        document.querySelectorAll(".seed_coords_wrap").forEach((n) => n.remove());
        document.querySelectorAll(".kes_tp_wrap").forEach((n) => n.remove());

        playerData.sort((a, b) => b.settlements.length - a.settlements.length);

        const wrap = document.createElement("div");
        wrap.className = "seed_coords_wrap";

        let filterMode = "all";

        const buttonsDiv = document.createElement("div");
        buttonsDiv.className = "seed_coords_buttons";

        const allBtn = makeButton(t("allFilter"), true);
        const attackBtn = makeButton(t("attackFilter"));
        const bbBtn = makeButton(t("bbCode"));
        const csvBtn = makeButton(t("csvExport"));
        const plainBtn = makeButton(t("coordsOnly"));
        buttonsDiv.append(
            allBtn,
            attackBtn,
            document.createTextNode(" | "),
            bbBtn,
            csvBtn,
            plainBtn,
        );

        const exportBox = document.createElement("textarea");
        exportBox.className = "seed_coords_export_box";

        const tableWrap = document.createElement("div");

        const isAttackable = (player) => {
            if (player.sleepMode) return false;
            if (myPoints > 0 && player.totalPoints > myPoints * 10) return false;
            return true;
        };

        const getFiltered = () =>
            filterMode === "attackable"
                ? playerData.filter(isAttackable)
                : playerData;

        const renderTable = () => {
            tableWrap.innerHTML = "";
            exportBox.style.display = "none";

            const filtered = getFiltered();
            const visibleTotal = filtered.reduce((s, p) => s + p.settlements.length, 0);

            const table = document.createElement("table");
            table.className = "borderlist seed_coords_table";

            const head = document.createElement("tr");
            head.innerHTML = `
                <th>${t("playerCol")}</th>
                <th>${t("totalPointsHeader")}</th>
                <th>${t("settlementCol")}</th>
                <th>${t("coordsCol")}</th>
                <th>${t("pointsCol")}</th>
                <th>${t("statusCol")}</th>`;
            table.appendChild(head);

            for (const player of filtered) {
                const sleeping = player.sleepMode;
                const tooBig = myPoints > 0 && player.totalPoints > myPoints * 10;
                const statusTag = sleeping
                    ? t("sleepTag")
                    : tooBig
                        ? t("tooBigTag")
                        : t("okTag");
                const statusClass = sleeping
                    ? "seed_coords_sleep"
                    : tooBig
                        ? "seed_coords_toobig"
                        : "seed_coords_ok";

                for (let j = 0; j < player.settlements.length; j++) {
                    const sett = player.settlements[j];
                    const tr = document.createElement("tr");
                    if (sleeping) tr.classList.add("seed_coords_row_sleep");
                    else if (tooBig) tr.classList.add("seed_coords_row_toobig");

                    if (j === 0) {
                        const playerCell = document.createElement("td");
                        playerCell.rowSpan = player.settlements.length;
                        playerCell.textContent = player.name;
                        tr.appendChild(playerCell);

                        const totalCell = document.createElement("td");
                        totalCell.rowSpan = player.settlements.length;
                        totalCell.textContent = prettyNumber(player.totalPoints);
                        tr.appendChild(totalCell);

                        tr.appendChild(document.createElement("td")).textContent = sett.name;
                        tr.appendChild(document.createElement("td")).textContent = sett.coords;
                        tr.appendChild(document.createElement("td")).textContent = sett.points;

                        const statusCell = document.createElement("td");
                        statusCell.rowSpan = player.settlements.length;
                        statusCell.innerHTML = `<span class="seed_coords_tag ${statusClass}">${statusTag}</span>`;
                        tr.appendChild(statusCell);
                    } else {
                        tr.innerHTML = `
                            <td>${escapeHtml(sett.name)}</td>
                            <td>${escapeHtml(sett.coords)}</td>
                            <td>${escapeHtml(sett.points)}</td>`;
                    }
                    table.appendChild(tr);
                }
            }

            const footer = document.createElement("tr");
            const suffix = filterMode === "attackable"
                ? ` (${t("attackFilter").replace("⚔️ ", "")})`
                : "";
            footer.innerHTML = `<th colspan="2">${t("totalRow")}</th><th colspan="4">${visibleTotal} ${t("totalSuffix")}${suffix}</th>`;
            table.appendChild(footer);
            tableWrap.appendChild(table);
        };

        const setFilter = (mode) => {
            filterMode = mode;
            allBtn.classList.toggle("seed_coords_filter_active", mode === "all");
            attackBtn.classList.toggle("seed_coords_filter_active", mode === "attackable");
            renderTable();
        };

        allBtn.addEventListener("click", () => setFilter("all"));
        attackBtn.addEventListener("click", () => setFilter("attackable"));

        bbBtn.addEventListener("click", () => {
            const filtered = getFiltered();
            let text = `[b]${allyName || t("allyBB")}[/b]\n\n`;
            for (const player of filtered) {
                text += `[player]${player.name}[/player]:\n`;
                for (const sett of player.settlements) {
                    text += `  ${sett.name} [coord]${sett.coords}[/coord] (${sett.points} b.)\n`;
                }
                text += `\n`;
            }
            text += `[b]${t("totalRow")}:[/b] ${filtered.reduce((s, p) => s + p.settlements.length, 0)} ${t("totalSuffix")}`;
            exportBox.value = text;
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        csvBtn.addEventListener("click", () => {
            const filtered = getFiltered();
            let text = `${t("playerCol")},${t("totalPointsHeader")},${t("settlementCol")},${t("coordsCol")},X,Y,${t("pointsCol")},Sleep,Attackable\n`;
            for (const player of filtered) {
                for (const sett of player.settlements) {
                    const [x, y] = sett.coords.split("|");
                    text += `"${player.name}","${player.totalPoints}","${sett.name}","${sett.coords}",${x},${y},${sett.points},${player.sleepMode ? "yes" : "no"},${isAttackable(player) ? "yes" : "no"}\n`;
                }
            }
            exportBox.value = text;
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        plainBtn.addEventListener("click", () => {
            exportBox.value = getFiltered()
                .flatMap((p) => p.settlements.map((s) => s.coords))
                .join("\n");
            exportBox.style.display = "block";
            exportBox.focus();
            exportBox.select();
        });

        wrap.append(buttonsDiv, tableWrap, exportBox);
        renderTable();

        const anchor = findPropertiesTable()?.parentElement || document.body;
        anchor.appendChild(wrap);
    }

    function makeButton(text, isActive = false) {
        const btn = document.createElement("span");
        btn.className =
            "seed_coords_btnlike" +
            (isActive ? " seed_coords_filter_active" : "");
        btn.textContent = text;
        return btn;
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        document.getElementById("seed_getPlayerCoords")?.closest("tr")?.remove();
        document.getElementById("seed_getAllyCoordinates")?.closest("tr")?.remove();
        document
            .querySelectorAll(".seed_coords_wrap, .seed_coords_wrap_player")
            .forEach((el) => el.remove());
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.allianceCoordinates = {
        STYLE_ID,

        // i18n
        t,
        LANG,

        // Utility
        prettyNumber,
        textNum,
        escapeHtml,
        getCurrentVillageId,

        // Doc parsing
        findSettlementsTableFromDoc,
        findPropertiesTableFromDoc,
        findPropertiesTable,
        extractPlayerNameFromPlayerDoc,
        extractSleepModeFromPlayerDoc,
        extractPlayerPointsFromDoc,
        extractSettlementsFromPlayerDoc,
        getAllianceMembersLink,
        getAllianceName,
        pickMembersTable,
        parsePlayerIdFromHref,
        parseMemberUrls,

        // UI
        ensureStyles,
        injectPlayerLine,
        injectAllianceLine,
        showSinglePlayer,
        showAllianceData,

        // Lifecycle
        cleanup,
    };
})();