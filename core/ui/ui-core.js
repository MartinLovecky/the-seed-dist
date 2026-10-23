/* core/ui/ui-core.js */
"use strict";

const UI = {
    rootId: "kes-root",
    cssId: "kes-style",
    isOpen: false,
    currentChapter: 0,
    _dmSearch: '',
    _dmFilter: 'all',
    _dmInitialized: false,
    _scSearch: '',
    _scChip: 'all',
    // Caching for book render
    _cachedBook: null,
    _cachedChapter: null,
    _flipTimer: null,
    _cachedSize: null,
    _cachedSearch: '',
    _cachedFilter: 'all',

    // Pre‑compiled corner SVG template (cloned on use)
    _cornerTemplate: null,
    _cornerHTML: null, // raw string for innerHTML

    ensureCSS() {
        if (typeof injectAllCSS === "function") injectAllCSS();
    },

    // ── SVG helpers ──────────────────────────────────────────────────
    _cornerSVG() {
        if (!this._cornerHTML) {
            this._cornerHTML = `<svg viewBox="0 0 68 68" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 4 Q4 36 4 64" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
          <path d="M4 4 Q36 4 64 4" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
          <path d="M4 4 Q20 12 32 32" stroke="#6a4010" stroke-width="1.3" opacity=".45" fill="none"/>
          <circle cx="4" cy="4" r="3" fill="none" stroke="#8a5c20" stroke-width=".8" opacity=".55"/>
          <path d="M9 4 Q13 9 18 7 Q23 5 20 12 Q18 18 25 16" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
          <path d="M4 9 Q9 13 7 18 Q5 23 12 20 Q18 18 16 25" stroke="#8a5c20" stroke-width=".7" fill="none" opacity=".48"/>
          <circle cx="18" cy="18" r="2.5" fill="none" stroke="#a07030" stroke-width=".8" opacity=".38"/>
          <circle cx="18" cy="18" r="6" fill="none" stroke="#a07030" stroke-width=".45" opacity=".22"/>
          <path d="M11 26 Q16 21 20 26 Q24 31 20 33 Q16 35 13 30" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
          <path d="M26 11 Q21 16 26 20 Q31 24 33 20 Q35 16 30 13" stroke="#7a5020" stroke-width=".6" fill="none" opacity=".36"/>
        </svg>`;
        }
        return this._cornerHTML;
    },

    _runeSVG(size, opacity) {
        const s = size || 180;
        const op = opacity || 0.042;
        return `<svg viewBox="0 0 ${s} ${s}" width="${s}" height="${s}" fill="none" style="opacity:${op}">
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 4}" stroke="#6a4010" stroke-width=".9"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 16}" stroke="#6a4010" stroke-width=".5"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s / 2 - 28}" stroke="#6a4010" stroke-width=".4"/>
        <polygon points="${s / 2},${s * 0.08} ${s * 0.88},${s * 0.77} ${s * 0.12},${s * 0.77}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <polygon points="${s / 2},${s * 0.92} ${s * 0.12},${s * 0.23} ${s * 0.88},${s * 0.23}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <circle cx="${s / 2}" cy="${s / 2}" r="${s * 0.08}" stroke="#6a4010" stroke-width=".8" fill="none"/>
        <line x1="${s / 2}" y1="${s * 0.05}" x2="${s / 2}" y2="${s * 0.95}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
        <line x1="${s * 0.05}" y1="${s / 2}" x2="${s * 0.95}" y2="${s / 2}" stroke="#6a4010" stroke-width=".3" opacity=".5"/>
      </svg>`;
    },

    _ornamentSVG() {
        return `<svg viewBox="0 0 300 16" width="82%" style="display:block;margin:0 auto">
        <line x1="0" y1="8" x2="106" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
        <path d="M111 8 Q116 3 121 8 Q126 13 131 8 Q136 3 141 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
        <circle cx="150" cy="8" r="3.5" fill="none" stroke="#a07030" stroke-width=".9" opacity=".65"/>
        <circle cx="150" cy="8" r="1.5" fill="#a07030" opacity=".45"/>
        <path d="M159 8 Q164 3 169 8 Q174 13 179 8 Q184 3 189 8" stroke="#8a5c20" stroke-width=".8" fill="none" opacity=".55"/>
        <line x1="194" y1="8" x2="300" y2="8" stroke="#8a5c20" stroke-width=".8" opacity=".38"/>
      </svg>`;
    },

    _shieldSVG() {
        return `<svg viewBox="0 0 220 210" style="opacity:.16;max-width:100%;height:auto;">
            <path d="M78 18 L142 18 L158 82 Q142 144 110 168 Q78 144 62 82 Z" stroke="#5a3010" stroke-width="1.8" fill="rgba(90,48,16,.07)"/>
            <line x1="110" y1="26" x2="110" y2="158" stroke="#5a3010" stroke-width="1.4"/>
            <line x1="68" y1="68" x2="152" y2="68" stroke="#5a3010" stroke-width="1.4"/>
            <circle cx="110" cy="68" r="10" stroke="#8a5c20" stroke-width="1.4" fill="none"/>
            <circle cx="110" cy="68" r="5" stroke="#8a5c20" stroke-width="1" fill="rgba(138,92,32,.18)"/>
            <line x1="162" y1="8" x2="58" y2="184" stroke="#5a3010" stroke-width="2.2"/>
            <line x1="142" y1="88" x2="182" y2="58" stroke="#5a3010" stroke-width="1.8"/>
            <ellipse cx="152" cy="73" rx="18" ry="6" stroke="#5a3010" stroke-width="1.4" fill="none" transform="rotate(-35,152,73)"/>
            <text x="28" y="38" font-size="15" fill="#8a5c20" font-family="serif">✦</text>
            <text x="176" y="158" font-size="12" fill="#8a5c20" font-family="serif">✦</text>
            <text x="16" y="164" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
            <text x="186" y="38" font-size="10" fill="#8a5c20" font-family="serif">✧</text>
            </svg>`;
    },
    // ── Mount ─────────────────────────────────────────────────────────
    mount() {
        if (document.getElementById(this.rootId)) return;
        this.ensureCSS();

        const fab = document.createElement("div");
        fab.id = "kes-fab";
        fab.title = "The Seed – Open command center";
        fab.setAttribute("role", "button");
        fab.setAttribute("tabindex", "0");
        fab.setAttribute("aria-label", "Open The Seed command center");
        fab.innerHTML =
            `<span id="kes-fab-icon">S</span>` +
            `<span id="kes-fab-pulse"></span>` +
            `<span id="kes-fab-warn"></span>`;
        fab.addEventListener("click", () => this.open());
        fab.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") { event.preventDefault(); this.open(); }
        });

        const overlay = document.createElement("div");
        overlay.id = "kes-overlay";
        overlay.addEventListener("click", () => this.close());

        const panel = document.createElement("div");
        panel.id = "kes-panel";

        const idWarn = document.createElement("div");
        idWarn.id = "kes-id-warning";
        idWarn.innerHTML = `
            <span class="seed-id-warn-icon">⚠</span>
            <div class="seed-id-warn-text">
                <strong>Player ID not set</strong>
                <span>Your data is saved under a shared "anon" namespace that other accounts may also use.</span>
            </div>
            <button class="seed-id-warn-btn" type="button">Set it now →</button>
        `;
        idWarn.querySelector('.seed-id-warn-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this._flipTo(DATA_CHAPTER);
        });

        panel.appendChild(idWarn);

        // Append directly to <body> — no wrapper, so nothing can trap the fixed positioning.
        document.body.appendChild(fab);
        document.body.appendChild(overlay);
        document.body.appendChild(panel);

        if (!this._keyboardHandlerInstalled) {
            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && this.isOpen) this.close();
            });
            this._keyboardHandlerInstalled = true;
        }
    },

    // ── Open ──────────────────────────────────────────────────────────
    open() {
        this.isOpen = true;
        const overlay = document.getElementById("kes-overlay");
        const panel = document.getElementById("kes-panel");
        overlay.style.display = "block";
        panel.style.display = "block";
        const savedSize = Storage.get("uiSize", "size-1080");
        panel.classList.remove("size-1080", "size-2k");
        panel.classList.add(savedSize);
        this.render();
        requestAnimationFrame(() => panel.classList.add("seed-open"));
    },

    // ── Close ─────────────────────────────────────────────────────────
    close() {
        this.isOpen = false;
        const panel = document.getElementById("kes-panel");
        panel.classList.remove("seed-open");
        setTimeout(() => {
            panel.style.display = "none";
            document.getElementById("kes-overlay").style.display = "none";
        }, 350);
    },

    // ── Render ────────────────────────────────────────────────────────
    render() {
        const panel = document.getElementById("kes-panel");
        if (!panel) return;

        const currentSize = Storage.get("uiSize", "size-1080");
        panel.classList.toggle('seed-modern', this.currentChapter === 0);
        // If Data Management is already built, just refresh the key list
        if (this.currentChapter === DATA_CHAPTER && this._dmInitialized) {
            this._refreshDataManagementList();
            return;
        }

        // Full rebuild for other chapters or first load of Data Management
        const frag = document.createDocumentFragment();
        const allMods = Array.from(Modules.registry.values());
        const updateCbs = [];
        const totalCount = () =>
            allMods.filter((m) => Modules.isEnabled(m.id)).length;

        const totalEl = document.createElement("div");
        totalEl.className = "sb-total-count";
        totalEl.style.cssText =
            "font-family:'Georgia',serif;font-style:italic;font-size:10px;color:#9a7028;text-align:center;";
        updateCbs.push(() => {
            totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;
        });
        totalEl.textContent = `${totalCount()} of ${allMods.length} enchantments awakened`;

        let bookEl;
        if (this.currentChapter === 0) {
            bookEl = this._renderModulesSpread(updateCbs, totalEl);
        } else {
            bookEl = this._renderChapter(this.currentChapter, updateCbs, totalEl);
        }

        frag.appendChild(bookEl);
        const idWarn = document.getElementById('kes-id-warning');
        panel.innerHTML = "";
        if (idWarn) panel.appendChild(idWarn);
        panel.appendChild(frag);
        this._updateIdWarning();

        // Remove previous listener if any (using a property)
        if (this._moduleToggleHandler) {
            panel.removeEventListener("click", this._moduleToggleHandler);
        }
        this._moduleToggleHandler = (event) => {
            const modItem = event.target.closest(".sb-mod");
            if (!modItem || !panel.contains(modItem)) return;
            const id = modItem.dataset.modId;
            if (!id) return;
            Modules.toggle(id);
            // Update visual state locally
            const on = Modules.isEnabled(id);
            modItem.classList.toggle("is-on", on);
            const seal = modItem.querySelector(".sb-seal");
            if (seal) seal.textContent = on ? "✦" : "·";
            // Update group counts and total
            this._updateModuleToggles(panel);
            // Re-run all modules to reflect changes (could be optimized)
            Modules.runAll(buildContext());
        };
        panel.addEventListener("click", this._moduleToggleHandler);

        this._cachedBook = bookEl;
        this._cachedChapter = this.currentChapter;
        this._cachedSize = currentSize;
        this._cachedSearch = this._dmSearch;
        this._cachedFilter = this._dmFilter;
    },

    _updateIdWarning() {
        const hasId = !!Identity.storedPlayerId();

        const banner = document.getElementById('kes-id-warning');
        if (banner) banner.classList.toggle('visible', !hasId);

        const fab = document.getElementById('kes-fab');
        if (fab) fab.classList.toggle('warn', !hasId);
    },

    // ── Update toggles without full rebuild ──────────────────────────
    _updateModuleToggles(container) {
        const items = container.querySelectorAll(".sb-mod");
        items.forEach((el) => {
            const id = el.dataset.modId;
            if (!id) return;
            const on = Modules.isEnabled(id);
            el.classList.toggle("is-on", on);
            const seal = el.querySelector(".sb-seal");
            if (seal) seal.textContent = on ? "✦" : "·";
        });
        // Update group counts
        const groupCts = container.querySelectorAll(".sb-group-ct");
        groupCts.forEach((ct) => {
            const groupEl = ct.closest(".sb-group");
            if (!groupEl) return;
            const modEls = groupEl.querySelectorAll(".sb-mod");
            const total = modEls.length;
            const enabled = groupEl.querySelectorAll(".sb-mod.is-on").length;
            ct.textContent = `${enabled} / ${total} awakened`;
        });
    },

    // ── Flip to chapter ───────────────────────────────────────────────
    _flipTo(chapter) {
        const panel = document.getElementById("kes-panel");
        if (!panel) return;
        if (this._flipTimer) {
            clearTimeout(this._flipTimer);
            this._flipTimer = null;
        }
        const pages = panel.querySelectorAll(".sb-page");
        pages.forEach((p) => p.classList.add("flipping-out"));
        this._flipTimer = setTimeout(() => {
            this._flipTimer = null;
            this.currentChapter = chapter;
            this.render();
        }, 290);
    },

    // ── Placeholder — replaced by ui-chapters-mixin.js ────────────────
    _renderChapter(chapter, updateCbs, totalEl) {
        return this._renderComingSoon(chapter, updateCbs, totalEl);
    },
};

window.__SEED_CORE__ = window.__SEED_CORE__ || {};
window.__SEED_CORE__.UI = UI;