// packages/adapter-kingsage/src/message-center-pro.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const BAR_ID = "msg_pro_bar";
    const SINGLE_BAR_ID = "msg_single_bar";
    const STYLE_ID = "seed-msgpro-css";
    const NAV_BTN_CLASS = "mc-nav-btn";

    // ── DOM helpers ────────────────────────────────────────────────
    function el(id) { return document.getElementById(id); }

    function findMessageForm() {
        const all = document.querySelectorAll("form");
        for (const f of all) {
            if (f.querySelector('input[name="mid[]"]')) return f;
        }
        return document.querySelector('form[name="kingsage"]') || all[0] || null;
    }

    function getRows() {
        const form = findMessageForm();
        return form ? form.querySelectorAll("tr") : [];
    }

    function getId(row) {
        return row.querySelector('input[name="mid[]"]')?.value;
    }

    // ── Type detection ─────────────────────────────────────────────
    const TYPE_MAP = [
        ["mail_unread", "unread"],
        ["mail_read", "mailRead"],
        ["mailRead", "mailRead"],
        ["dots/green", "green"],
        ["dots/yellow", "yellow"],
        ["dots/blue", "blue"],
        ["dots/red", "red"],
        ["trade", "trade"],
        ["support", "support"],
        ["misc", "misc"],
    ];

    function detectType(row) {
        const imgs = row.querySelectorAll("img");
        for (const img of imgs) {
            const src = img.getAttribute("src") || "";
            for (const [key, type] of TYPE_MAP) {
                if (src.includes(key)) return type;
            }
        }
        return "other";
    }

    // ── Checkbox sync ──────────────────────────────────────────────
    function getCheckbox(row) {
        return row.querySelector('input[name="mid[]"]');
    }

    function setCheckbox(row, checked) {
        const cb = getCheckbox(row);
        if (cb) cb.checked = !!checked;
    }

    function applyCheckboxes(selectedSet) {
        getRows().forEach((row) => {
            const id = getId(row);
            if (!id) return;
            setCheckbox(row, selectedSet.has(id));
        });
    }

    function checkCheckboxForIds(ids) {
        document.querySelectorAll('input[name="mid[]"]').forEach((cb) => {
            cb.checked = ids.includes(cb.value);
        });
    }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (el(STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = `
            #${BAR_ID} {
                width: 100%;
                max-width: 100%;
                box-sizing: border-box;
                margin: 2px auto;
                padding: 6px 8px;
                background: linear-gradient(#f6e8c8, #e2c58b);
                border: 2px solid #7b4a12;
                border-radius: 0 0 6px 6px;
                border-top: none;
                box-shadow: inset 0 1px rgba(255,255,255,.5),
                            inset 0 -1px rgba(0,0,0,.15);
            }
            .mc-nav-disabled {
                opacity: 0.45;
                pointer-events: none;
                text-decoration: none !important;
            }
            .mc-row {
                display: flex;
                flex-wrap: wrap;
                gap: 5px;
                align-items: center;
                margin-bottom: 7px;
            }
            .mc-row:last-child {
                margin-bottom: 0;
                padding-top: 5px;
                border-top: 1px solid rgba(0,0,0,0.2);
            }
            .mc-btn {
                min-width: 60px;
                height: 26px;
                padding: 0 10px;
                display: flex;
                align-items: center;
                justify-content: center;
                font: bold 14px/1.4 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Helvetica Neue", Arial, sans-serif;
                cursor: pointer;
                user-select: none;
                border: 1px solid #73450f;
                background: linear-gradient(#fff5dd, #e8c57a);
                box-shadow: inset 0 1px rgba(255,255,255,.6),
                            0 1px 1px rgba(0,0,0,.15);
            }
            .mc-btn:hover { filter: brightness(1.06); }
            .mc-btn:active { transform: translateY(1px); }
            .mc-green { border-bottom: 3px solid #3ba93b; }
            .mc-yellow { border-bottom: 3px solid #d7b019; }
            .mc-blue { border-bottom: 3px solid #3b79d8; }
            .mc-red { border-bottom: 3px solid #c64040; }
            .mc-orange { border-bottom: 3px solid #ff9933; }
            .mc-purple { border-bottom: 3px solid #9b8ad9; }
            .mc-gold { border-bottom: 3px solid #c68a15; }
            .mc-gray { border-bottom: 3px solid #6d6d6d; }
            .mc-danger {
                background: linear-gradient(#b03030, #7f1111);
                color: white;
                border-color: #540000;
                min-width: 80px;
            }
        `;
        document.head.appendChild(style);
    }

    // ── UI construction ────────────────────────────────────────────
    function createRow(buttons) {
        const row = document.createElement("div");
        row.className = "mc-row";
        buttons.forEach(([text, fn, theme]) => {
            const b = document.createElement("button");
            b.className = "mc-btn";
            b.textContent = text;
            b.onclick = fn;
            if (theme) b.classList.add(`mc-${theme}`);
            if (theme === "danger") b.classList.add("mc-danger");
            row.appendChild(b);
        });
        return row;
    }

    /**
     * Mount the bulk-action toolbar (only when the message list form exists).
     *
     * @param {Object} handlers - {
     *   onSelectByType, onSelectAll, onClearSelection, onBulkDelete
     * }
     * @returns {HTMLElement|null}
     */
    function mountBulkBar(handlers) {
        ensureStyles();
        const form = findMessageForm();
        if (!form) return null;
        if (el(BAR_ID)) return el(BAR_ID);

        const ROW_COLORS = [
            ["🟢 Green", () => handlers.onSelectByType("green"), "green"],
            ["🟡 Yellow", () => handlers.onSelectByType("yellow"), "yellow"],
            ["🔵 Blue", () => handlers.onSelectByType("blue"), "blue"],
            ["🔴 Red", () => handlers.onSelectByType("red"), "red"],
        ];
        const ROW_TYPES = [
            ["⚠️ Warning", () => handlers.onSelectByType("misc"), "orange"],
            ["📨 Read", () => handlers.onSelectByType("mailRead"), "purple"],
            ["💰 Trade", () => handlers.onSelectByType("trade"), "gold"],
            ["⚔ Support", () => handlers.onSelectByType("support"), "gray"],
        ];
        const ROW_ACTIONS = [
            ["📥 All", () => handlers.onSelectAll(), "all"],
            ["🧹 Clear", () => handlers.onClearSelection(), "clear"],
            ["💀 DELETE", () => handlers.onBulkDelete(), "danger"],
        ];

        const bar = document.createElement("div");
        bar.id = BAR_ID;
        bar.appendChild(createRow(ROW_COLORS));
        bar.appendChild(createRow(ROW_TYPES));
        bar.appendChild(createRow(ROW_ACTIONS));
        form.parentNode.insertBefore(bar, form);

        return bar;
    }

    /**
     * Mount the single-message toolbar (only on message detail view).
     *
     * @param {Object} handlers - { onSingleDelete }
     * @returns {HTMLElement|null}
     */
    function mountSingleBar(handlers) {
        ensureStyles();
        const deleteLink = document.querySelector(
            'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]'
        );
        if (!deleteLink) return null;
        if (el(SINGLE_BAR_ID)) return el(SINGLE_BAR_ID);

        const deleteWrapper = deleteLink.closest("div.smallButton");
        if (!deleteWrapper) return null;
        const actionRow = deleteWrapper.parentNode;
        if (!actionRow) return null;

        const bar = document.createElement("div");
        bar.id = SINGLE_BAR_ID;
        bar.appendChild(createRow([
            ["🗑️ Delete msg", () => handlers.onSingleDelete(), "danger"],
        ]));
        actionRow.parentNode.insertBefore(bar, actionRow);
        return bar;
    }

    /**
     * Add Previous / Next navigation buttons to the message detail view.
     * Idempotent.
     */
    function addNavigationButtons() {
        const params = new URLSearchParams(location.search);
        if (params.get("s") !== "messages") return;
        if (document.querySelector("." + NAV_BTN_CLASS)) return;

        const leftImg = document.querySelector('td.left img[src*="arrow_left"]');
        const rightImg = document.querySelector('td.right img[src*="arrow_right"]');
        if (!rightImg) return;

        const rightTd = rightImg.closest("td.right");
        const rightLink = rightTd ? rightTd.querySelector("a[href]") : null;
        const nextHref = rightLink ? rightLink.getAttribute("href") : null;

        let prevHref = null;
        if (leftImg) {
            const leftTd = leftImg.closest("td.left");
            const leftLink = leftTd ? leftTd.querySelector("a[href]") : null;
            prevHref = leftLink ? leftLink.getAttribute("href") : null;
        }

        const predatBtn = document.querySelector('div.smallButton a[href*="forward_report"]');
        if (!predatBtn) return;
        const buttonRow = predatBtn.closest("div.smallButton").parentNode;
        if (!buttonRow) return;

        const saveBtn = document.getElementById("seed-spy-save-btn")?.closest("div.smallButton");

        function makeNavButton(label, href) {
            const container = document.createElement("div");
            container.className = "smallButton " + NAV_BTN_CLASS;
            const a = document.createElement("a");
            a.href = href || "#";
            a.style.cursor = href ? "pointer" : "default";
            const span = document.createElement("span");
            span.textContent = label;
            a.appendChild(span);
            container.appendChild(a);
            if (!href) {
                a.classList.add("mc-nav-disabled");
                a.addEventListener("click", (e) => e.preventDefault());
            }
            return container;
        }

        const prevBtn = makeNavButton("◀ Previous", prevHref);
        predatBtn.closest("div.smallButton").before(prevBtn);

        const nextBtn = makeNavButton("Next ▶", nextHref);
        if (saveBtn) saveBtn.after(nextBtn);
        else buttonRow.appendChild(nextBtn);
    }

    // ── Delete ─────────────────────────────────────────────────────
    function clickDeleteInForm() {
        const form = findMessageForm();
        if (!form) return false;
        const btn = form.querySelector('input[name="delete"]');
        if (!btn) return false;
        btn.click();
        return true;
    }

    function clickSingleDelete() {
        const deleteLink = document.querySelector(
            'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]'
        );
        if (!deleteLink) return false;
        deleteLink.click();
        return true;
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        el(BAR_ID)?.remove();
        el(SINGLE_BAR_ID)?.remove();
        document.querySelectorAll("." + NAV_BTN_CLASS).forEach((el) => el.remove());
        el(STYLE_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.messageCenterPro = {
        // DOM
        findMessageForm,
        getRows,
        getId,
        getCheckbox,
        setCheckbox,
        applyCheckboxes,
        checkCheckboxForIds,

        // type detection
        detectType,

        // UI
        ensureStyles,
        mountBulkBar,
        mountSingleBar,
        addNavigationButtons,

        // delete
        clickDeleteInForm,
        clickSingleDelete,

        // lifecycle
        cleanup,
    };
})();