// core/ui/chapters/Chapter-1.js (modules - dashboard)
"use strict";

Object.assign(UI, {
    // ── Module item builder ───────────────────────────────────────────
    _makeModItem(m, updateCbs) {
        const on = Modules.isEnabled(m.id);
        const item = document.createElement("div");
        item.className = "sb-mod" + (on ? " is-on" : "");
        item.dataset.modId = m.id;
        item.title = m.description || "";

        const nameEl = document.createElement("div");
        nameEl.className = "sb-mod-name";
        nameEl.textContent = m.title || m.id;

        const seal = document.createElement("div");
        seal.className = "sb-seal";
        seal.textContent = on ? "✦" : "·";

        item.appendChild(nameEl);
        item.appendChild(seal);
        return item;
    },

    // ── Build a group block ───────────────────────────────────────────
    _makeGroup(grp, updateCbs) {
        const mods = grp.ids
            .map((id) => Modules.registry.get(id))
            .filter(Boolean);
        if (!mods.length) return null;

        const enabledCount = () =>
            mods.filter((m) => Modules.isEnabled(m.id)).length;
        const wrap = document.createElement("div");
        wrap.className = "sb-group";
        const hdr = document.createElement("div");
        hdr.className = "sb-group-hdr";
        const nameEl = document.createElement("div");
        nameEl.className = "sb-group-name";
        nameEl.innerHTML = `<span class="sb-group-rune">${grp.rune || "✦"}</span> ${grp.label}`;
        const ct = document.createElement("div");
        ct.className = "sb-group-ct";
        ct.textContent = `${enabledCount()} / ${mods.length} awakened`;

        hdr.appendChild(nameEl);
        hdr.appendChild(ct);
        wrap.appendChild(hdr);

        updateCbs.push(() => {
            ct.textContent = `${enabledCount()} / ${mods.length} awakened`;
        });

        const grid = document.createElement("div");
        grid.className = `sb-grid sbg${grp.cols || 5}`;
        mods.forEach((m) => grid.appendChild(this._makeModItem(m, updateCbs)));
        wrap.appendChild(grid);

        if (grp.note) {
            const note = document.createElement("div");
            note.className = "sb-note";
            note.textContent = grp.note;
            wrap.appendChild(note);
        }
        return wrap;
    },

    // ── Modules spread (Chapter I) ────────────────────────────────────
    _renderModulesSpread(updateCbs, totalEl) {
        // Modern dashboard layout
        const allMods = Array.from(Modules.registry.values());
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';

        const book = document.createElement('div');
        book.className = 'sb-book';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l';
        page.style.cssText = 'display:flex;flex-direction:column;';

        // ── Topbar ─────────────────────────────────────────────
        const topbar = document.createElement('div');
        topbar.className = 'sc-topbar';
        topbar.innerHTML = `
        <div class="sc-logo">⟠</div>
        <div class="sc-title-block">
            <div class="sc-title">THE SEED</div>
            <div class="sc-subtitle">Strategy Control Center</div>
        </div>
        <div class="sc-online">ONLINE</div>
    `;
        page.appendChild(topbar);

        // ── Stat cards ─────────────────────────────────────────
        const total = allMods.length;
        const enabled = allMods.filter(m => Modules.isEnabled(m.id)).length;
        const disabled = total - enabled;

        const stats = document.createElement('div');
        stats.className = 'sc-stats';
        stats.innerHTML = `
        <div class="sc-stat">
            <div class="sc-stat-label">Total</div>
            <div class="sc-stat-value">${total}</div>
            <div class="sc-stat-foot">Modules</div>
        </div>
        <div class="sc-stat enabled">
            <div class="sc-stat-label">Enabled</div>
            <div class="sc-stat-value">${enabled}</div>
            <div class="sc-stat-foot">Active</div>
        </div>
        <div class="sc-stat disabled">
            <div class="sc-stat-label">Disabled</div>
            <div class="sc-stat-value">${disabled}</div>
            <div class="sc-stat-foot">Inactive</div>
        </div>
    `;
        page.appendChild(stats);

        updateCbs.push(() => {
            const e = allMods.filter(m => Modules.isEnabled(m.id)).length;
            const t = allMods.length;
            stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
            stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
        });

        // ── Search ─────────────────────────────────────────────
        const searchWrap = document.createElement('div');
        searchWrap.className = 'sc-search-wrap';
        searchWrap.innerHTML = `
        <span class="sc-search-icon">🔍</span>
        <input type="text" class="sc-search" placeholder="Search modules by name or description…" value="${this._scSearch || ''}">
        <span class="sc-search-hint">Ctrl K</span>
    `;
        page.appendChild(searchWrap);

        const searchInput = searchWrap.querySelector('.sc-search');
        searchInput.addEventListener('input', () => {
            this._scSearch = searchInput.value.toLowerCase();
            this._renderModuleList(listContainer);
        });
        // Ctrl+K focus
        if (!this._scKeyHandler) {
            this._scKeyHandler = (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && this.isOpen) {
                    e.preventDefault();
                    const inp = document.querySelector('#kes-panel .sc-search');
                    if (inp) inp.focus();
                }
            };
            document.addEventListener('keydown', this._scKeyHandler);
        }

        // ── Filter chips ───────────────────────────────────────
        const chips = document.createElement('div');
        chips.className = 'sc-chips';
        const chipDefs = [
            { id: 'all', label: 'All modules' },
            { id: 'combat', label: 'Combat' },
            { id: 'map', label: 'Map' },
            { id: 'premium', label: 'Premium' },
            { id: 'other', label: 'Utilities' },
        ];
        chipDefs.forEach(c => {
            const chip = document.createElement('button');
            chip.className = 'sc-chip' + (this._scChip === c.id ? ' active' : '');
            chip.textContent = c.label;
            chip.addEventListener('click', () => {
                this._scChip = c.id;
                chips.querySelectorAll('.sc-chip').forEach(el => el.classList.remove('active'));
                chip.classList.add('active');
                this._renderModuleList(listContainer);
            });
            chips.appendChild(chip);
        });
        page.appendChild(chips);

        // ── Module list ────────────────────────────────────────
        const listContainer = document.createElement('div');
        listContainer.className = 'sc-list';
        page.appendChild(listContainer);

        this._renderModuleList(listContainer);

        // ── Bottom actions ────────────────────────────────────
        const actRow = document.createElement('div');
        actRow.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;padding-top:14px;flex-shrink:0;';
        const resetBtn = document.createElement('button');
        resetBtn.className = 'sb-btn';
        resetBtn.textContent = 'Restore All';
        resetBtn.addEventListener('click', () => {
            Core.Storage.del(Modules.settingsKey);
            Modules._cachedSettings = null;
            this.render();
            Modules.runAll(buildContext());
        });
        const closeBtn = document.createElement('button');
        closeBtn.className = 'sb-btn is-danger';
        closeBtn.textContent = '✕ Seal';
        closeBtn.addEventListener('click', () => this.close());
        actRow.appendChild(resetBtn);
        actRow.appendChild(closeBtn);
        page.appendChild(actRow);

        pages.appendChild(page);
        book.appendChild(pages);
        wrap.appendChild(book);

        // Nav (keeps same nav as before)
        const nav = BookShell.nav({
            page: 'Chapter I — The Enchantments',
            prev: null,
            next: MARKET_CHAPTER,
            home: false,
        });
        wrap.appendChild(nav);

        return wrap;
    },

    _renderModuleList(container) {
        const allMods = Array.from(Modules.registry.values());
        const q = (this._scSearch || '').trim();
        const chip = this._scChip || 'all';

        const iconFor = (mod) => {
            const g = mod.group || 'other';
            return { standard: '✦', combat: '⚔', map: '✧', premium: '✪', other: '⚒' }[g] || '·';
        };

        const filtered = allMods.filter(m => {
            if (chip !== 'all' && (m.group || 'other') !== chip) return false;
            if (!q) return true;
            const hay = `${m.title || ''} ${m.description || ''}`.toLowerCase();
            return hay.includes(q);
        });

        container.innerHTML = '';

        if (!filtered.length) {
            const empty = document.createElement('div');
            empty.className = 'sc-empty';
            empty.textContent = 'No modules match your search.';
            container.appendChild(empty);
            return;
        }

        filtered.forEach(m => {
            const on = Modules.isEnabled(m.id);
            const row = document.createElement('div');
            row.className = 'sc-mod' + (on ? ' is-on' : '');
            row.dataset.modId = m.id;

            const icon = document.createElement('div');
            icon.className = 'sc-mod-icon';
            icon.textContent = iconFor(m);

            const info = document.createElement('div');
            info.className = 'sc-mod-info';
            const nameEl = document.createElement('div');
            nameEl.className = 'sc-mod-name';
            nameEl.textContent = m.title || m.id;
            const descEl = document.createElement('div');
            descEl.className = 'sc-mod-desc';
            descEl.textContent = m.description || '';
            info.appendChild(nameEl);
            info.appendChild(descEl);

            const badge = document.createElement('div');
            badge.className = 'sc-mod-badge';
            badge.textContent = on ? 'Enabled' : 'Disabled';

            row.appendChild(icon);
            row.appendChild(info);
            row.appendChild(badge);

            row.addEventListener('click', () => {
                Modules.toggle(m.id);
                const nowOn = Modules.isEnabled(m.id);
                row.classList.toggle('is-on', nowOn);
                badge.textContent = nowOn ? 'Enabled' : 'Disabled';

                // Update stat cards
                const e = allMods.filter(x => Modules.isEnabled(x.id)).length;
                const t = allMods.length;
                const stats = document.querySelector('#kes-panel .sc-stats');
                if (stats) {
                    stats.querySelector('.sc-stat.enabled .sc-stat-value').textContent = e;
                    stats.querySelector('.sc-stat.disabled .sc-stat-value').textContent = t - e;
                }

                Modules.runAll(buildContext());
            });

            container.appendChild(row);
        });
    },
});