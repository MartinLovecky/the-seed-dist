// core/ui/book/shell.js
"use strict";

const BookShell = {
    _cornerInner: null,

    /** Corner SVG without the outer <svg> wrapper (cached). */
    cornerInner() {
        if (!this._cornerInner) {
            this._cornerInner = UI._cornerSVG()
                .replace(/^<svg[^>]*>/, '')
                .replace(/<\/svg>$/, '');
        }
        return this._cornerInner;
    },

    /** Add 4 flourish corners + optional rune watermark to a page element. */
    decoratePage(page, { rune = true } = {}) {
        const inner = this.cornerInner();
        const corners = [
            ['tl', ''],
            ['tr', 'transform:scaleX(-1)'],
            ['bl', 'transform:scaleY(-1)'],
            ['br', 'transform:scale(-1,-1)'],
        ];
        const cornersHTML = corners.map(([cls, style]) =>
            `<svg class="sb-corner ${cls}" viewBox="0 0 68 68" fill="none"` +
            (style ? ` style="${style}"` : '') +
            `>${inner}</svg>`
        ).join('');
        const runeHTML = rune
            ? `<div class="sb-rune" style="top:50%;left:50%;transform:translate(-50%,-50%);">${UI._runeSVG(200, 0.03)}</div>`
            : '';
        page.insertAdjacentHTML('afterbegin', cornersHTML + runeHTML);
        return page;
    },

    /** Empty decorated page. */
    page(side = 'l', opts) {
        const page = document.createElement('div');
        page.className = `sb-page sb-page-${side} flipping-in`;
        return this.decoratePage(page, opts);
    },

    /** Complete book shell. Returns the wrapper ready to drop into the panel. */
    build({ page, pageNum, title, subtitle, body, prev, next, nextDisabled, home = true, data = true }) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';
        const book = document.createElement('div');
        book.className = 'sb-book';

        const coverL = document.createElement('div');
        coverL.className = 'sb-cover sb-cover-l';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';

        const pageEl = this.page('l');
        const content = document.createElement('div');
        content.className = 'sb-content';

        if (title || subtitle) {
            const hdr = document.createElement('div');
            hdr.className = 'sb-page-hdr';
            hdr.innerHTML =
                `<div class="sb-page-title">${title || ''}</div>` +
                (subtitle ? `<div class="sb-page-sub">${subtitle}</div>` : '');
            content.appendChild(hdr);
        }

        body(content);

        const num = document.createElement('div');
        num.className = 'sb-pgnum l';
        num.textContent = pageNum;

        pageEl.appendChild(content);
        pageEl.appendChild(num);
        pages.appendChild(pageEl);

        const coverR = document.createElement('div');
        coverR.className = 'sb-cover sb-cover-r';

        book.append(coverL, pages, coverR);
        wrap.appendChild(book);
        wrap.appendChild(BookShell.nav({ page, prev, next, nextDisabled, home, data }));

        return wrap;
    },

    /** Standard nav bar. */
    nav({ page, prev, next, nextDisabled, home = true, data = true }) {
        const nav = document.createElement('div');
        nav.className = 'sb-nav';

        if (home) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn home';
            b.textContent = '⌂ Home';
            b.addEventListener('click', () => UI._flipTo(MODULE_CHAPTER));
            nav.appendChild(b);
        }

        if (prev === null) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = '◀ Previous';
            b.disabled = true;
            nav.appendChild(b);
        } else if (prev !== undefined) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = '◀ Previous';
            b.addEventListener('click', () => UI._flipTo(prev));
            nav.appendChild(b);
        }

        nav.appendChild(BookShell.sizeBtn());

        if (data) nav.appendChild(BookShell.dataBtn());

        if (nextDisabled) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = 'Next ▶';
            b.disabled = true;
            nav.appendChild(b);
        } else if (next !== undefined) {
            const b = document.createElement('button');
            b.className = 'sb-nav-btn';
            b.textContent = 'Next ▶';
            b.addEventListener('click', () => UI._flipTo(next));
            nav.appendChild(b);
        }

        // Center label — split chapter / page
        const center = document.createElement('div');
        center.className = 'sb-nav-center';
        const parts = String(page).split('·').map(s => s.trim());
        const chapterPart = parts[0] || '';
        const pagePart = parts.slice(1).join(' · ') || '';
        center.innerHTML =
            `<div class="sb-nav-title">The Seed · Control Center</div>` +
            `<div class="sb-nav-page">${chapterPart}${pagePart ? ' · ' + pagePart : ''}</div>`;
        nav.appendChild(center);

        return nav;
    },

    /** The 1080p / 2K toggle button. */
    sizeBtn() {
        const current = Core.Storage.str('uiSize', 'size-1080');
        const btn = document.createElement('button');
        btn.className = 'sb-size-btn' + (current === 'size-2k' ? ' active-2k' : '');
        btn.textContent = current === 'size-2k' ? '2K' : '1080p';
        btn.title = 'Toggle panel size';
        btn.addEventListener('click', () => {
            const panel = document.getElementById('kes-panel');
            const next = panel.classList.contains('size-2k') ? 'size-1080' : 'size-2k';
            panel.classList.remove('size-1080', 'size-2k');
            panel.classList.add(next);
            Core.Storage.setStr('uiSize', next);
            btn.textContent = next === 'size-2k' ? '2K' : '1080p';
            btn.className = 'sb-size-btn' + (next === 'size-2k' ? ' active-2k' : '');
        });
        return btn;
    },

    dataBtn() {
        const b = document.createElement('button');
        b.className = 'sb-nav-btn';
        b.textContent = '🗄 Data';
        b.title = 'Open Data Management';
        b.addEventListener('click', () => UI._flipTo(DATA_CHAPTER));
        return b;
    },
};