// packages/local-aliases/local-aliases-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const PANEL_ID = "seed-alias-panel";
    const STYLE_ID = "seed-alias-style";
    const SORT_DONE_ATTR = "data-seed-sort-done";

    function el(id) { return document.getElementById(id); }

    function vidFromHref(href) {
        const m = String(href || "").match(/[?&]village=(\d+)/);
        return m ? m[1] : null;
    }

    // ── Current village ID (best-effort scraping) ──────────────────
    function getCurrentVid() {
        try {
            const urlVid = new URL(location.href).searchParams.get("village");
            if (urlVid && /^\d+$/.test(urlVid)) return urlVid;

            const dropdown =
                document.getElementById("village_drop_down") ||
                document.getElementById("container_village_drop_down");

            if (dropdown) {
                if (dropdown.tagName === "SELECT" && dropdown.value) {
                    return dropdown.value;
                }
                const active = dropdown.querySelector(".selected, .active, [selected]");
                if (active) {
                    const vid = vidFromHref(active.getAttribute("href"));
                    if (vid) return vid;
                }
            }

            const nav = document.querySelector(".villageName a[href*='village=']");
            if (nav) return vidFromHref(nav.getAttribute("href"));

            return "";
        } catch { return ""; }
    }

    // ── Coord → vid mapping (scrapes) ─────────────────────────────
    function scrapeCurrentVillageCoords() {
        const vid = getCurrentVid();
        if (!vid) return null;

        const headerB = document.querySelector(".villageName b");
        if (!headerB) return null;

        const origText =
            headerB.getAttribute("data-seed-orig-text") || headerB.textContent;
        const cm = origText.match(/\((\d+)\|(\d+)\)/);
        if (!cm) return null;

        return { coord: `${cm[1]}|${cm[2]}`, vid };
    }

    function scrapeVisibleCoords() {
        const out = [];
        document.querySelectorAll("table.borderlist td[title]").forEach((td) => {
            const cm = td.getAttribute("title").match(/\((\d+)\|(\d+)\)/);
            if (!cm) return;
            const link = td.querySelector("a[href*='village=']");
            if (!link) return;
            const vm = link.getAttribute("href").match(/village=(\d+)/);
            if (!vm) return;
            out.push({ coord: `${cm[1]}|${cm[2]}`, vid: vm[1] });
        });
        return out;
    }

    function scrapeCoordsFromHtml(html) {
        const doc = new DOMParser().parseFromString(html, "text/html");
        const out = [];
        doc.querySelectorAll("table.borderlist td[title]").forEach((td) => {
            const cm = td.getAttribute("title").match(/\((\d+)\|(\d+)\)/);
            if (!cm) return;
            const link = td.querySelector("a[href*='village=']");
            if (!link) return;
            const vm = link.getAttribute("href").match(/village=(\d+)/);
            if (!vm) return;
            out.push({ coord: `${cm[1]}|${cm[2]}`, vid: vm[1] });
        });
        return out;
    }

    function scrapeCoordsFromOverview() {
        if (!location.search.includes("s=overview_villages")) return [];
        const table = document.querySelector("table.borderlist");
        if (!table) return [];

        const out = [];
        table.querySelectorAll("tr").forEach((tr) => {
            const link = tr.querySelector("a[href*='village=']");
            const td = tr.querySelector("td[title]");
            if (!link || !td) return;
            const vm = link.getAttribute("href").match(/village=(\d+)/);
            const cm = td.getAttribute("title").match(/\((\d+)\|(\d+)\)/);
            if (!vm || !cm) return;
            out.push({ coord: `${cm[1]}|${cm[2]}`, vid: vm[1] });
        });
        return out;
    }

    // ── Village list (for the panel) ──────────────────────────────
    function scrapeVillageList() {
        const villages = [];

        const dropdown =
            document.getElementById("village_drop_down") ||
            document.getElementById("container_village_drop_down");

        if (dropdown) {
            if (dropdown.tagName === "SELECT") {
                for (const opt of dropdown.options) {
                    if (!opt.value || !/^\d+$/.test(opt.value)) continue;
                    villages.push({
                        vid: opt.value,
                        name: (opt.getAttribute("data-seed-alias-orig") || opt.text).trim(),
                    });
                }
            } else {
                dropdown.querySelectorAll("a[href*='village=']").forEach((a) => {
                    const vid = vidFromHref(a.getAttribute("href"));
                    if (!vid) return;
                    const name = (
                        a.getAttribute("data-seed-alias-orig") || a.textContent
                    ).trim();
                    villages.push({ vid, name });
                });
            }
        }

        if (!villages.length) {
            const table = findSettlementTable();
            if (table) {
                table.querySelectorAll("tr").forEach((tr) => {
                    const v = vidFromRow(tr);
                    if (!v) return;
                    const name =
                        tr.querySelector("td:first-child")?.textContent.trim() || v;
                    villages.push({ vid: v, name });
                });
            }
        }

        return villages;
    }

    // ── Alias application to DOM ──────────────────────────────────
    function applyToDropdown(map) {
        const dropdown =
            document.getElementById("village_drop_down") ||
            document.getElementById("container_village_drop_down");
        if (!dropdown) return;

        if (dropdown.tagName === "SELECT") {
            for (const option of dropdown.options) {
                const vid = option.value;
                if (vid && map[vid]) {
                    if (!option.hasAttribute("data-seed-alias-orig")) {
                        option.setAttribute("data-seed-alias-orig", option.text);
                    }
                    option.text = map[vid];
                } else if (option.hasAttribute("data-seed-alias-orig")) {
                    option.text = option.getAttribute("data-seed-alias-orig");
                    option.removeAttribute("data-seed-alias-orig");
                }
            }
        } else {
            dropdown.querySelectorAll("a[href*='village=']").forEach((a) => {
                const vid = vidFromHref(a.getAttribute("href"));
                if (!vid || !map[vid]) return;
                for (const node of a.childNodes) {
                    if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                        if (node.textContent.trim() === map[vid]) break;
                        if (!a.hasAttribute("data-seed-alias-orig")) {
                            a.setAttribute("data-seed-alias-orig", node.textContent.trim());
                        }
                        node.textContent = map[vid];
                        break;
                    }
                }
            });
        }
    }

    function applyToPlayerName(map, currentVid) {
        const pn = document.getElementById("playerName");
        if (!pn) return;

        if (currentVid && map[currentVid]) {
            if (!pn.hasAttribute("data-seed-orig-text")) {
                pn.setAttribute("data-seed-orig-text", pn.textContent.trim());
            }
            if (pn.textContent.trim() !== map[currentVid]) {
                pn.textContent = map[currentVid];
            }
        } else if (pn.hasAttribute("data-seed-orig-text")) {
            pn.textContent = pn.getAttribute("data-seed-orig-text");
            pn.removeAttribute("data-seed-orig-text");
        }
    }

    function applyToOverviewLinks(map) {
        document
            .querySelectorAll("table.borderlist td[title] a[href*='village=']")
            .forEach((a) => {
                const vid = vidFromHref(a.getAttribute("href"));
                if (!vid || !map[vid]) return;
                if (!a.hasAttribute("data-seed-alias-orig")) {
                    a.setAttribute("data-seed-alias-orig", a.textContent.trim());
                }
                a.textContent = map[vid];
            });
    }

    function applyToCommandText(map, coordVidMap) {
        document
            .querySelectorAll("span.command-icon-text, td[class*='command']")
            .forEach((el) => {
                const text = el.textContent || el.innerText || "";
                if (!text.includes("(")) return;

                const match = text.match(/^(.+?)\s*(\(\d+\|\d+\))/);
                if (!match) return;

                const coordPart = match[2];
                const cm = coordPart.match(/\((\d+)\|(\d+)\)/);
                if (!cm) return;

                const key = `${cm[1]}|${cm[2]}`;
                const vid = coordVidMap[key];
                if (vid && map[vid]) {
                    el.textContent = map[vid] + " " + coordPart;
                }
            });
    }

    function applyToMapTiles(map, coordVidMap) {
        document
            .querySelectorAll("#map_tooltip .village_name, td[title] span.map-village")
            .forEach((el) => {
                const parent = el.closest("td[title]");
                if (!parent) return;
                const title = parent.getAttribute("title") || "";
                const cm = title.match(/\((\d+)\|(\d+)\)/);
                if (!cm) return;

                const key = `${cm[1]}|${cm[2]}`;
                const vid = coordVidMap[key];
                if (vid && map[vid]) {
                    if (!el.hasAttribute("data-seed-alias-orig")) {
                        el.setAttribute(
                            "data-seed-alias-orig",
                            el.textContent.trim(),
                        );
                    }
                    el.textContent = map[vid];
                }
            });
    }

    function applyToInfoVillage(map, currentVid) {
        document.querySelectorAll("table.vis tr").forEach((row) => {
            const th = row.querySelector("th");
            const td = row.querySelector("td");
            if (!th || !td) return;
            if (th.textContent.trim() === "Name:" && currentVid && map[currentVid]) {
                td.textContent = map[currentVid];
            }
        });
    }

    function applyToDocumentTitle(map, currentVid) {
        if (!currentVid || !map[currentVid]) return;
        if (!document.title) return;

        const m = document.title.match(/^(.+?)(\s*-\s*.+)$/);
        if (m && m[1].trim() !== map[currentVid]) {
            document.title = map[currentVid] + m[2];
        }
    }

    /**
     * Apply all DOM aliasing rules.
     */
    function applyAliases(map, coordVidMap, currentVid) {
        applyToDropdown(map);
        applyToPlayerName(map, currentVid);

        const isMap = location.search.includes("s=map");
        const isInfoVillage = location.search.includes("s=info_village");

        if (!isMap) applyToOverviewLinks(map);
        applyToCommandText(map, coordVidMap);
        if (isMap) applyToMapTiles(map, coordVidMap);
        if (isInfoVillage) applyToInfoVillage(map, currentVid);

        applyToDocumentTitle(map, currentVid);
    }

    // ── Settlement table detection ─────────────────────────────────
    function vidFromRow(tr) {
        const link = tr.querySelector("td:first-child a[href*='village=']");
        if (!link) return null;
        const href = link.getAttribute("href");
        if (
            href.includes("s=premium") ||
            href.includes("s=map") ||
            href.includes("info_")
        ) return null;
        return (href.match(/village=(\d+)/) || [])[1] || null;
    }

    function findSettlementTable() {
        for (const t of document.querySelectorAll("table.borderlist")) {
            const th = t.querySelector("tr > th:first-child");
            if (th) {
                const headerText = th.textContent.trim().toLowerCase();
                const words = [
                    "settlement", "siedlung", "aldea",
                    "osada", "yerleşim", "colonie",
                ];
                if (words.includes(headerText)) return t;
            }
        }

        for (const t of document.querySelectorAll("table.borderlist")) {
            const headerRow = t.querySelector("tr");
            if (headerRow) {
                const allText = headerRow.textContent.toLowerCase();
                if (/(wood|clay|iron|warehouse|holz|lehm|eisen|lager)/.test(allText)) continue;
                if (t.querySelector(".seed-res-1, .seed-res-2, .seed-res-3, .seed-res-4")) continue;
            }
            let count = 0;
            for (const r of t.querySelectorAll("tr")) if (vidFromRow(r)) count++;
            if (count >= 3) return t;
        }
        return null;
    }

    function hasGroupParam() {
        return new URLSearchParams(location.search).has("group");
    }

    function collectCurrentOrder(table) {
        if (hasGroupParam()) return [];
        const tbody = table.querySelector("tbody") || table;
        return Array.from(tbody.querySelectorAll("tr"))
            .filter((r) => vidFromRow(r))
            .map((r) => vidFromRow(r))
            .filter(Boolean);
    }

    function applyOrder(table, order) {
        if (hasGroupParam() || !order.length) return;
        const tbody = table.querySelector("tbody") || table;
        const rows = Array.from(tbody.querySelectorAll("tr"));
        const settlementRows = rows.filter((r) => vidFromRow(r));
        if (settlementRows.length < 2) return;

        const rowMap = new Map();
        for (const r of settlementRows) {
            const v = vidFromRow(r);
            if (v) rowMap.set(v, r);
        }

        const desired = [];
        const used = new Set();
        for (const v of order) {
            if (rowMap.has(v)) {
                desired.push(rowMap.get(v));
                used.add(v);
            }
        }
        for (const r of settlementRows) {
            const v = vidFromRow(r);
            if (v && !used.has(v)) {
                desired.push(r);
                used.add(v);
            }
        }

        if (settlementRows.every((r, i) => r === desired[i])) return;

        const headerRows = rows.filter((r) => r.querySelector("th"));
        for (let i = 0; i < desired.length; i++) {
            const target = desired[i];
            const idx = settlementRows.indexOf(target);
            if (idx === i) continue;

            const before = desired[i - 1];
            if (before && before.nextSibling !== target) {
                before.insertAdjacentElement("afterend", target);
            } else if (!before) {
                const anchor = headerRows.length
                    ? headerRows[headerRows.length - 1]
                    : null;
                if (anchor && anchor.nextSibling !== target) {
                    anchor.insertAdjacentElement("afterend", target);
                } else if (!anchor && tbody.firstChild !== target) {
                    tbody.insertBefore(target, tbody.firstChild);
                }
            }
        }
    }

    function disableGameSorting(table) {
        table.querySelectorAll("th").forEach((th) => {
            th.style.cursor = "default";
            th.removeAttribute("onclick");
            const link = th.querySelector("a");
            if (link && (link.getAttribute("href") || "").includes("sort=")) {
                link.removeAttribute("href");
                link.style.pointerEvents = "none";
            }
        });
    }

    // ── Drag handles ───────────────────────────────────────────────
    /**
     * Inject drag handles and reorder handlers.
     *
     * @param {HTMLElement} table
     * @param {Object} handlers - { onReorder: (vids: string[]) => void }
     */
    function injectDragHandles(table, handlers) {
        if (table.hasAttribute(SORT_DONE_ATTR)) return;
        table.setAttribute(SORT_DONE_ATTR, "1");

        const tbody = table.querySelector("tbody") || table;
        const rows = Array.from(tbody.querySelectorAll("tr")).filter((r) =>
            vidFromRow(r),
        );
        let dragRow = null;

        for (const row of rows) {
            const td = row.querySelector("td:first-child");
            if (!td) continue;

            const handle = document.createElement("span");
            handle.className = "sa-drag-handle";
            handle.textContent = "☰";
            handle.title = "Drag to reorder";
            handle.draggable = true;

            handle.addEventListener("dragstart", (e) => {
                dragRow = row;
                row.classList.add("sa-dragging");
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", "");
                e.stopPropagation();
            });
            handle.addEventListener("dragend", () => {
                row.classList.remove("sa-dragging");
                table
                    .querySelectorAll(".sa-drag-over")
                    .forEach((r) => r.classList.remove("sa-drag-over"));
                dragRow = null;
            });

            td.insertBefore(handle, td.firstChild);

            row.addEventListener("dragover", (e) => {
                if (!dragRow || dragRow === row) return;
                e.preventDefault();
                e.stopPropagation();
                e.dataTransfer.dropEffect = "move";
                row.classList.add("sa-drag-over");
            });
            row.addEventListener("dragleave", () =>
                row.classList.remove("sa-drag-over"),
            );
            row.addEventListener("drop", (e) => {
                e.preventDefault();
                e.stopPropagation();
                row.classList.remove("sa-drag-over");
                if (!dragRow || dragRow === row) return;

                const allRows = Array.from(tbody.querySelectorAll("tr"));
                const dragIndex = allRows.indexOf(dragRow);
                const dropIndex = allRows.indexOf(row);
                if (dragIndex < dropIndex) {
                    row.insertAdjacentElement("afterend", dragRow);
                } else {
                    row.insertAdjacentElement("beforebegin", dragRow);
                }

                // Persist new order after DOM has settled
                setTimeout(() => {
                    const vids = collectCurrentOrder(table);
                    handlers?.onReorder?.(vids);
                }, 0);
            });
        }
    }

    function injectSortBar(table, onReset) {
        if (table.previousElementSibling?.classList?.contains("sa-sort-bar")) return;
        const bar = document.createElement("div");
        bar.className = "sa-sort-bar";
        bar.innerHTML = `
            <span class="sa-sort-hint">☰ Drag handles to reorder settlements</span>
            <span class="sa-sort-btn" id="sa-reset-order">Reset order</span>
        `;
        bar.querySelector("#sa-reset-order").addEventListener("click", onReset);
        table.insertAdjacentElement("beforebegin", bar);
    }

    // ── Panel ──────────────────────────────────────────────────────
    function ensureStyles() {
        // Styles bundled in src/ui/styles/adapters/local-aliases.css
        /* no-op */
    }

    /**
     * Mount the alias panel.
     *
     * @param {Object} opts - {
     *   onClose: () => void,
     *   onSave: (vid, name) => void,   // name === "" clears
     *   loadAliases: () => { vid: name },
     *   loadVillageList: () => Array<{ vid, name }>,
     *   loadPosition: () => { left, top } | null,
     *   savePosition: (left, top) => void,
     * }
     * @returns {Object} handles
     */
    function mountPanel(opts) {
        ensureStyles();
        if (el(PANEL_ID)) return null;

        const panel = document.createElement("div");
        panel.id = PANEL_ID;
        panel.innerHTML = `
            <div class="sa-hdr" id="sa-alias-drag-handle">
                <span class="sa-title">📝 Village Aliases</span>
                <span class="sa-close" id="sa-alias-close">✕</span>
            </div>
            <div class="sa-body" id="sa-alias-body"></div>
        `;
        document.body.appendChild(panel);

        // Restore position
        const pos = opts.loadPosition?.();
        if (pos && pos.left && pos.top) {
            panel.style.left = pos.left;
            panel.style.top = pos.top;
            panel.style.right = "auto";
        }

        // Drag
        const hdr = panel.querySelector("#sa-alias-drag-handle");
        let dragging = false;
        let offsetX = 0;
        let offsetY = 0;

        const onMove = (e) => {
            if (!dragging) return;
            panel.style.left = (e.clientX - offsetX) + "px";
            panel.style.top = (e.clientY - offsetY) + "px";
            panel.style.right = "auto";
        };
        const onUp = () => {
            if (!dragging) return;
            dragging = false;
            opts.savePosition?.(panel.style.left, panel.style.top);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        };
        const onDown = (e) => {
            if (e.target.classList.contains("sa-close")) return;
            dragging = true;
            offsetX = e.clientX - panel.offsetLeft;
            offsetY = e.clientY - panel.offsetTop;
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);
        };
        hdr.addEventListener("mousedown", onDown);

        // Close
        panel
            .querySelector("#sa-alias-close")
            .addEventListener("click", () => opts.onClose());

        // Populate
        populatePanelContent(panel, opts);

        return {
            panel,
            _detachDrag() {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
            },
        };
    }

    function populatePanelContent(panel, opts) {
        const body = panel.querySelector("#sa-alias-body");
        if (!body) return;
        body.innerHTML = "";

        const filter = document.createElement("input");
        filter.type = "text";
        filter.className = "sa-filter";
        filter.placeholder = "🔍 Filter villages…";
        body.appendChild(filter);

        const villages = opts.loadVillageList();
        if (!villages.length) {
            const empty = document.createElement("div");
            empty.className = "sa-empty";
            empty.textContent = "No villages detected on this page.";
            body.appendChild(empty);
            return;
        }

        const aliases = opts.loadAliases();
        const rowRefs = [];

        for (const v of villages) {
            const row = document.createElement("div");
            row.className = "sa-row";

            const realSpan = document.createElement("span");
            realSpan.className = "sa-real";
            realSpan.textContent = v.name;
            realSpan.title = v.name;

            const inp = document.createElement("input");
            inp.type = "text";
            inp.className = "sa-input";
            inp.value = aliases[v.vid] || "";
            inp.placeholder = "alias…";

            const saveBtn = document.createElement("span");
            saveBtn.className = "sa-save-btn";
            saveBtn.textContent = "Save";

            const doSave = () => {
                const val = inp.value.trim();
                opts.onSave(v.vid, val || null);
                saveBtn.textContent = "✓";
                saveBtn.classList.add("is-saved");
                const ref = rowRefs.find((r) => r.row === row);
                if (ref) ref.text = (v.name + " " + (val || "")).toLowerCase();
                setTimeout(() => {
                    saveBtn.textContent = "Save";
                    saveBtn.classList.remove("is-saved");
                }, 1000);
            };

            saveBtn.addEventListener("click", doSave);
            inp.addEventListener("keydown", (e) => {
                if (e.key === "Enter") doSave();
            });

            row.appendChild(realSpan);
            row.appendChild(inp);
            row.appendChild(saveBtn);
            body.appendChild(row);

            rowRefs.push({
                row,
                text: (v.name + " " + (aliases[v.vid] || "")).toLowerCase(),
            });
        }

        filter.addEventListener("input", () => {
            const t = filter.value.toLowerCase();
            rowRefs.forEach(({ row, text }) => {
                row.style.display = text.includes(t) ? "" : "none";
            });
        });
        filter.focus();
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        el(PANEL_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.localAliases = {
        PANEL_ID,
        SORT_DONE_ATTR,

        // Scraping
        getCurrentVid,
        vidFromHref,
        scrapeCurrentVillageCoords,
        scrapeVisibleCoords,
        scrapeCoordsFromHtml,
        scrapeCoordsFromOverview,
        scrapeVillageList,
        findSettlementTable,
        collectCurrentOrder,

        // Aliasing
        applyAliases,
        applyToDropdown,
        applyToPlayerName,
        applyToOverviewLinks,
        applyToCommandText,
        applyToMapTiles,
        applyToInfoVillage,
        applyToDocumentTitle,

        // Sorting
        hasGroupParam,
        applyOrder,
        disableGameSorting,
        injectDragHandles,
        injectSortBar,

        // Panel
        ensureStyles,
        mountPanel,

        // Lifecycle
        cleanup,
    };
})();