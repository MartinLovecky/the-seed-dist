// packages/arrival-time/arrival-time-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const ATTR_DONE = "data-act-done";
    const ATTR_ORIG = "data-act-orig";

    // ── Row detection ─────────────────────────────────────────────
    function findArrivalCell(row) {
        const tds = row.querySelectorAll("td");
        if (tds.length < 5) return null;

        const cmdLink = row.querySelector('a[href*="s=info_command"]');
        if (!cmdLink) return null;

        const dateTimeRegex =
            /(today|tomorrow|dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|on\s+\d{1,2}\/\d{1,2}(\/\d{2,4})?)\s+(at|v)\s+\d{1,2}:\d{2}(\s+(O'Clock|hodin))?/i;

        for (const td of tds) {
            if (dateTimeRegex.test(td.textContent)) return td;
        }
        return null;
    }

    function extractCommandId(row) {
        const cmdLink = row.querySelector('a[href*="s=info_command"]');
        if (!cmdLink) return null;
        const m = cmdLink.href.match(/[?&]id=(\d+)/);
        return m ? m[1] : null;
    }

    /**
     * Enumerate rows that have not been processed yet.
     * Marks them with ATTR_DONE = "pending" and saves original text.
     * Returns an array of { cmdId, url, cell, row }.
     */
    function collectPendingRows(alreadyQueued) {
        const out = [];
        const tables = document.querySelectorAll("table.borderlist");

        for (const table of tables) {
            for (const tr of table.querySelectorAll("tr")) {
                if (tr.hasAttribute(ATTR_DONE)) continue;
                if (tr.querySelectorAll("td").length < 5) continue;

                const cell = findArrivalCell(tr);
                if (!cell) continue;

                const cmdId = extractCommandId(tr);
                if (!cmdId) continue;
                if (alreadyQueued.has(cmdId)) continue;

                const cmdLink = tr.querySelector('a[href*="s=info_command"]');
                const url = cmdLink.href;

                tr.setAttribute(ATTR_DONE, "pending");
                cell.setAttribute(ATTR_ORIG, cell.textContent.trim());
                cell.style.opacity = "0.5";

                out.push({ cmdId, url, cell, row: tr });
            }
        }
        return out;
    }

    // ── Fetch ─────────────────────────────────────────────────────
    async function fetchCommandHtml(url) {
        const res = await fetch(url, { credentials: "include" });
        if (!res.ok) throw new Error("HTTP " + res.status);
        return await res.text();
    }

    // ── Parse the fetched HTML ────────────────────────────────────
    /**
     * Extract a displayable arrival string from a command detail page.
     * Returns a string like "24.5.2025 14:23:07", "14:23:07", or null.
     */
    function parseArrivalFromHtml(html) {
        let arrivalText = null;

        // 1) Look for the "Příjezd:" / "Arrival:" row
        const labelRegex =
            /<td[^>]*>(Příjezd|Arrival)[^<]*<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>/i;
        const labelMatch = html.match(labelRegex);
        if (labelMatch) {
            arrivalText = labelMatch[2].replace(/<[^>]+>/g, "").trim();
        }

        // 2) Fallback: anchored regex over the whole HTML
        if (!arrivalText) {
            const anchoredRegex =
                /(?:dnes|zítra|dne\s+\d{1,2}\.\d{1,2}\.|today|tomorrow|on\s+\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s+(?:at\s+|v\s+)?(\d{1,2}:\d{2}:\d{2})(?:\s+(?:O'Clock|hodin))?/i;
            const m = html.match(anchoredRegex);
            if (m) arrivalText = m[0];
        }

        // Safety: reject absurdly long matches
        if (arrivalText && arrivalText.length > 100) {
            Core.SEED.warn("[ArrivalTime] arrivalText too long, ignoring");
            arrivalText = null;
        }

        if (!arrivalText) return null;

        // Extract time with seconds and optional date
        const timeMatch = arrivalText.match(/(\d{1,2}:\d{2}:\d{2})/);
        const dateMatch = arrivalText.match(
            /(?:dne\s+|on\s+)?(\d{1,2}\.\d{1,2}\.\d{4}|\d{1,2}\.\d{1,2}\.|\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/i,
        );

        if (timeMatch) {
            const [h, m, s] = timeMatch[1].split(":");
            const formattedTime =
                String(parseInt(h, 10)).padStart(2, "0") + ":" + m + ":" + s;

            if (dateMatch && dateMatch[1]) {
                let dateStr = dateMatch[1]
                    .replace(/\//g, ".")
                    .replace(/\.\s*$/, "")
                    .trim();
                if (!dateStr.endsWith(".")) dateStr += ".";
                return dateStr + " " + formattedTime;
            }
            return formattedTime;
        }

        return arrivalText;
    }

    // ── Apply result / restore ────────────────────────────────────
    function setCellSuccess(cell, row, displayText) {
        cell.textContent = displayText;
        cell.style.opacity = "";
        cell.style.fontFamily = "monospace";
        cell.title = cell.getAttribute(ATTR_ORIG) || "";
        row.setAttribute(ATTR_DONE, "done");
    }

    function setCellFailure(cell, row) {
        cell.textContent = cell.getAttribute(ATTR_ORIG) || cell.textContent;
        cell.style.opacity = "";
        row.setAttribute(ATTR_DONE, "failed");
    }

    function restoreOriginals() {
        document.querySelectorAll("[" + ATTR_ORIG + "]").forEach((cell) => {
            cell.textContent = cell.getAttribute(ATTR_ORIG);
            cell.removeAttribute(ATTR_ORIG);
            cell.style.fontFamily = "";
            cell.style.opacity = "";
            cell.title = "";
        });
        document.querySelectorAll("[" + ATTR_DONE + "]").forEach((tr) => {
            tr.removeAttribute(ATTR_DONE);
        });
    }

    // ── Cleanup ───────────────────────────────────────────────────
    function cleanup() {
        restoreOriginals();
    }

    // ── Exports ───────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.arrivalTime = {
        ATTR_DONE,
        ATTR_ORIG,

        // row discovery
        collectPendingRows,
        findArrivalCell,
        extractCommandId,

        // fetch + parse
        fetchCommandHtml,
        parseArrivalFromHtml,

        // result application
        setCellSuccess,
        setCellFailure,
        restoreOriginals,

        // lifecycle
        cleanup,
    };
})();