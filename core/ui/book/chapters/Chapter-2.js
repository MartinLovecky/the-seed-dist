// core/ui/chapters/Chapter-2.js (market presets)
"use strict";

Object.assign(UI, {
    _renderMarketPresets(chapter, updateCbs, totalEl) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';

        const book = document.createElement('div');
        book.className = 'sb-book';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';
        // Force dark bg regardless of parchment rules
        pages.style.background = '#0b1220';
        pages.style.border = '0';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l';
        page.style.cssText =
            'display:flex;flex-direction:column;' +
            'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
            'padding:24px 28px 32px;border:0;color:#e5edf8;';

        // ── Topbar ─────────────────────────────────────────────
        const topbar = document.createElement('div');
        topbar.className = 'mp-topbar';
        topbar.innerHTML = `
        <div class="mp-logo">🛒</div>
        <div class="mp-title-block">
            <div class="mp-title">Market Presets</div>
            <div class="mp-subtitle">Configure · One-click dispatch</div>
        </div>
    `;
        page.appendChild(topbar);

        // ── Section label ──────────────────────────────────────
        const sectionLabel = document.createElement('div');
        sectionLabel.className = 'mp-section-label';
        sectionLabel.textContent = 'Active presets — each appears as a button on the Market page';
        page.appendChild(sectionLabel);

        // ── Editor (produces .mp-page + .mp-scroll internally) ──
        const editorHost = document.createElement('div');
        editorHost.style.cssText = 'flex:1;display:flex;flex-direction:column;min-height:0;';
        page.appendChild(editorHost);

        const domain = Core.Features.createMarketPresetsDomain({
            kv: window.localStorage,
            emit: () => {
                window.dispatchEvent(new CustomEvent("seed-market-presets-changed"));
            },
        });

        Core.Features.renderMarketPresetsEditor(editorHost, { domain, css: null });

        pages.appendChild(page);
        book.appendChild(pages);
        wrap.appendChild(book);

        // ── Nav (uses existing BookShell) ──────────────────────
        const nav = BookShell.nav({
            page: "Chapter II — Market Presets · Page iii",
            prev: MODULE_CHAPTER,
            next: BOB_CHAPTER,
        });
        wrap.appendChild(nav);

        return wrap;
    },
});