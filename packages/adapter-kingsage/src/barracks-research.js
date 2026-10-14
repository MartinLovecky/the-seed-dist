// packages/adapter-kingsage/scr/barracks-research.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const BTN_ID = "seed-research-all-btn";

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

    function applyStyle(btn, style) {
        if (style === "modern") {
            btn.style.cssText = `
        display:block;width:100%;margin:0 0 10px 0;padding:8px 18px;
        background:linear-gradient(180deg,#8b1a1a,#6a1010);
        border:1px solid #5a0808;border-radius:4px;
        color:#f5e8ce;font-family:Garamond,"Times New Roman",serif;
        font-size:14px;font-weight:bold;cursor:pointer;
        box-shadow:0 2px 6px rgba(139,26,26,.4);
      `;
        } else if (style === "classicBox") {
            btn.style.cssText = `
        display:block;width:calc(100% - 2px);margin:0 0 10px 0;padding:8px 12px;
        background:linear-gradient(180deg,#8b1a1a,#6a1010);
        border:1px solid #5a0808;border-radius:4px;
        color:#f5e8ce;font-family:Arial,sans-serif;
        font-size:14px;font-weight:bold;cursor:pointer;
        text-align:center;box-shadow:0 2px 4px rgba(0,0,0,0.3);
      `;
        } else if (style === "classicTable") {
            btn.style.cssText = `
        display:inline-block;padding:8px 24px;
        background:linear-gradient(180deg,#8b1a1a,#6a1010);
        border:1px solid #5a0808;border-radius:4px;
        color:#f5e8ce;font-family:Arial,sans-serif;
        font-size:14px;font-weight:bold;cursor:pointer;
        text-align:center;box-shadow:0 2px 4px rgba(0,0,0,0.3);
      `;
        }
    }

    /**
     * Inject the button. Returns true if inserted, false if the DOM isn't
     * ready yet (the router will retry).
     */
    function mountButton(onClick) {
        if (document.getElementById(BTN_ID)) return true;

        const style = detectStyle();
        if (!style) return false;

        const btn = document.createElement("button");
        btn.id = BTN_ID;
        btn.type = "button";
        btn.textContent = "⚗ Research All";
        applyStyle(btn, style);

        btn.addEventListener("mouseover", () => {
            btn.style.background = "linear-gradient(180deg,#a01e1e,#8b1a1a)";
        });
        btn.addEventListener("mouseout", () => {
            btn.style.background = "linear-gradient(180deg,#8b1a1a,#6a1010)";
        });
        btn.addEventListener("click", () => onClick(btn));

        // Insert based on style — same logic as the old code.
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

    /**
     * Update button visual state.
     * state: "idle" | "running" | "done" | "partial"
     */
    function setButtonState(btn, state, done = 0, total = 0) {
        if (!btn) return;
        if (state === "running") {
            btn.disabled = true;
            btn.textContent = `Researching ${done} / ${total}...`;
            btn.style.background = "linear-gradient(180deg,#6a5010,#4a3a08)";
        } else if (state === "done") {
            btn.disabled = true;
            btn.textContent = total > 0
                ? `✓ Queued ${total} research${total !== 1 ? "es" : ""}`
                : "✓ Nothing to research";
            btn.style.background = "linear-gradient(180deg,#2d5a1e,#1a3d0f)";
            btn.style.borderColor = "#1a3d0f";
            btn.style.cursor = "default";
        } else if (state === "partial") {
            btn.disabled = false;
            btn.textContent = `⚠ Queued ${done} / ${total} (some failed)`;
            btn.style.background = "linear-gradient(180deg,#8b6d1a,#6a5010)";
            btn.style.borderColor = "#6a5010";
        }
    }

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