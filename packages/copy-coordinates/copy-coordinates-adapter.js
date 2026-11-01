// packages/copy-coordinates/copy-coordinates-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const CLS = "seed-cc";

    // Matches "(488|517)" or "488|517" — with or without parens
    const RE = /\(?(\d{1,3})\|(\d{1,3})\)?/g;
    const ONE = /(\d{1,3})\|(\d{1,3})/;

    // Never inject inside these
    const SKIP = [
        "script", "style", "textarea", "input", "select", "option",
        "button", "[contenteditable]",
        "#kes_attacks_wrapper", "#kes-root",
        '[id^="kes"]', '[id^="seed"]', '[id^="WzTt"]',
        "." + CLS,
    ].join(",");

    const LINK_SVG =
        '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" ' +
        'stroke-width="1.8" stroke-linecap="round">' +
        '<path d="M6.5 9.5l3-3"/>' +
        '<path d="M7 4.5l1.2-1.2a2.8 2.8 0 0 1 4 4L11 8.5"/>' +
        '<path d="M9 11.5l-1.2 1.2a2.8 2.8 0 0 1-4-4L5 7.5"/>' +
        '</svg>';

    const CHECK_SVG =
        '<svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" ' +
        'stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M3 8.5l3 3 7-7"/>' +
        '</svg>';

    function el(id) { return document.getElementById(id); }

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        // Styles bundled in src/ui/styles/adapters/copy-coordinates.css
        /* no-op */
    }

    // ── Icon factory ───────────────────────────────────────────────
    function makeIcon(coord) {
        const s = document.createElement("span");
        s.className = CLS;
        s.title = "Copy " + coord;
        s.dataset.coord = coord;
        s.innerHTML = LINK_SVG;
        return s;
    }

    function setSuccess(icon) {
        icon.classList.add("ok");
        icon.innerHTML = CHECK_SVG;
    }

    function setReset(icon) {
        icon.classList.remove("ok");
        icon.innerHTML = LINK_SVG;
    }

    // ── Skip predicate ─────────────────────────────────────────────
    // The Seed's floating panels are fixed-position children of <body>;
    // the game's own page content is not. Cache the result per top-level
    // element to avoid repeated getComputedStyle calls.
    const fixedTopCache = new WeakMap();

    function isSkipped(el, ctx) {
        if (el.closest(SKIP)) return true;

        let top = el;
        while (top.parentElement && top.parentElement !== document.body) {
            top = top.parentElement;
        }
        if (top.parentElement !== document.body) return false;

        if (!fixedTopCache.has(top)) {
            fixedTopCache.set(
                top,
                getComputedStyle(top).position === "fixed",
            );
        }
        return fixedTopCache.get(top);
    }

    // ── Node handlers ──────────────────────────────────────────────
    /**
     * Inject an icon after every coordinate in a single text node.
     * If the text is inside an <a>, inject one icon after the whole link.
     *
     * @param {Text} node
     * @param {Object} ctx - {
     *   done: WeakSet,          // nodes already handled (shared with feature)
     *   isSkipped: (el) => bool
     * }
     */
    function handleTextNode(node, ctx) {
        if (ctx.done.has(node)) return;
        ctx.done.add(node);

        const parent = node.parentElement;
        if (!parent || !node.nodeValue.includes("|")) return;
        if (isSkipped(parent, ctx)) return;

        // Inside a link — one icon after the whole link
        const link = parent.closest("a");
        if (link) {
            if (ctx.done.has(link)) return;
            const m = link.textContent.match(ONE);
            if (!m) return;
            ctx.done.add(link);
            link.after(makeIcon(m[1] + "|" + m[2]));
            return;
        }

        // Plain text node — split and inject after each match
        const text = node.nodeValue;
        const hits = [...text.matchAll(RE)];
        if (!hits.length) return;

        const frag = document.createDocumentFragment();
        let last = 0;

        for (const m of hits) {
            const end = m.index + m[0].length;
            const before = document.createTextNode(text.slice(last, end));
            ctx.done.add(before);
            frag.append(before, makeIcon(m[1] + "|" + m[2]));
            last = end;
        }

        const rest = document.createTextNode(text.slice(last));
        ctx.done.add(rest);
        frag.append(rest);

        node.replaceWith(frag);
    }

    /**
     * Scan an element subtree for coordinate text nodes and inject icons.
     * @param {Element} root
     * @param {Object} ctx - { done, isSkipped }
     */
    function scanSubtree(root, ctx) {
        const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const toHandle = [];
        for (let n = w.nextNode(); n; n = w.nextNode()) {
            if (!ctx.done.has(n) && n.nodeValue.includes("|")) toHandle.push(n);
        }
        toHandle.forEach((n) => handleTextNode(n, ctx));
    }

    // ── Clipboard ──────────────────────────────────────────────────
    async function copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch { /* fall through */ }

        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;left:-9999px;top:0;";
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch { }
        ta.remove();
        return ok;
    }

    // ── Click delegation ───────────────────────────────────────────
    /**
     * Install the delegated click handler for icons.
     * @param {Function} onCopy - async (coord) => bool
     * @returns {Function} detach
     */
    function attachClickHandler(onCopy) {
        const handler = (e) => {
            const icon = e.target.closest?.("." + CLS);
            if (!icon) return;
            e.preventDefault();
            e.stopPropagation();
            onCopy(icon.dataset.coord).then((ok) => {
                if (!ok) return;
                setSuccess(icon);
                setTimeout(() => setReset(icon), 900);
            });
        };
        document.addEventListener("click", handler, true);
        return () => document.removeEventListener("click", handler, true);
    }

    // ── Removal ────────────────────────────────────────────────────
    function removeAllIcons() {
        document.querySelectorAll("." + CLS).forEach((icon) => {
            const p = icon.parentNode;
            icon.remove();
            p?.normalize();
        });
    }

    function cleanup() {
        removeAllIcons();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.coordCopy = {
        CLS,

        // UI
        ensureStyles,
        makeIcon,
        setSuccess,
        setReset,

        // Scanning
        isSkipped,
        handleTextNode,
        scanSubtree,

        // Interaction
        copyToClipboard,
        attachClickHandler,

        // Cleanup
        removeAllIcons,
        cleanup,
    };
})();