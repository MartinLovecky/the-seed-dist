// packages/barracks-research/barracks-research-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const BTN_ID = "seed-research-all-btn";

    // ── Page layout detection ──────────────────────────────────────
    function detectStyle() {
        if (document.querySelector("div.mainBuildModern")) return "modern";
        if (document.querySelector("div.mainBuildList")) return "classicBox";
        if (document.querySelector("table.borderlist")) return "classicTable";
        return null;
    }

    function getLinks() {
        const style = detectStyle();
        let links;
        if (style === "modern") {
            links = document.querySelectorAll(
                "div.mainBuildModern a[href*='a=research'][href*='unit=']"
            );
        } else if (style === "classicBox") {
            links = document.querySelectorAll(
                "div.mainBuildList div.box a[href*='a=research'][href*='unit=']"
            );
        } else if (style === "classicTable") {
            links = document.querySelectorAll(
                "table.borderlist a[href*='a=research'][href*='unit=']"
            );
        } else {
            links = [];
        }
        return Array.from(links).map(a => a.getAttribute("href")).filter(Boolean);
    }

    // ── Button mount / unmount ─────────────────────────────────────
    /**
     * Inject the button. Returns true if inserted, false if the DOM
     * isn't ready yet (the router will retry).
     */
    function mountButton(onClick) {
        if (document.getElementById(BTN_ID)) return true;

        const style = detectStyle();
        if (!style) return false;

        const btn = document.createElement("button");
        btn.id = BTN_ID;
        btn.type = "button";
        btn.dataset.layout = style;
        btn.textContent = "⚗ Research All";

        btn.addEventListener("click", () => onClick(btn));

        // Insert based on layout — same logic as the old code.
        if (style === "modern") {
            const modern = document.querySelector("div.mainBuildModern");
            if (!modern) return false;
            modern.insertBefore(btn, modern.firstChild);
        } else if (style === "classicBox") {
            const buildList = document.querySelector("div.mainBuildList");
            if (!buildList) return false;
            buildList.insertBefore(btn, buildList.firstChild);
        } else if (style === "classicTable") {
            const contentpane = document.querySelector("div.contentpane");
            if (!contentpane) return false;
            const wrap = document.createElement("div");
            wrap.style.cssText = "text-align:center;padding:10px 0;margin-top:5px;";
            wrap.appendChild(btn);
            contentpane.appendChild(wrap);
        }
        return true;
    }

    function unmountButton() {
        const existing = document.getElementById(BTN_ID);
        if (!existing) return;
        const wrapper = existing.parentElement;
        if (
            wrapper &&
            wrapper.tagName === "DIV" &&
            wrapper.style.textAlign === "center" &&
            wrapper.children.length === 1
        ) {
            wrapper.remove();
        } else {
            existing.remove();
        }
    }

    // ── State ──────────────────────────────────────────────────────
    /**
     * Update button visual state.
     * state: "idle" | "running" | "done" | "partial"
     */
    function setButtonState(btn, state, done = 0, total = 0) {
        if (!btn) return;
        if (state === "running") {
            btn.disabled = true;
            btn.textContent = `Researching ${done} / ${total}...`;
            btn.dataset.state = "running";
        } else if (state === "done") {
            btn.disabled = true;
            btn.textContent = total > 0
                ? `✓ Queued ${total} research${total !== 1 ? "es" : ""}`
                : "✓ Nothing to research";
            btn.dataset.state = "done";
        } else if (state === "partial") {
            btn.disabled = false;
            btn.textContent = `⚠ Queued ${done} / ${total} (some failed)`;
            btn.dataset.state = "partial";
        } else {
            // "idle"
            btn.disabled = false;
            btn.textContent = "⚗ Research All";
            delete btn.dataset.state;
        }
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.barracksResearch = {
        detectStyle,
        getLinks,
        mountButton,
        unmountButton,
        setButtonState,
    };
})();