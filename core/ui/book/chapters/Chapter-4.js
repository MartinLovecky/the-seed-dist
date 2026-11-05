// core/ui/chapters/Chapter-4.js (data)
"use strict";

Object.assign(UI, {
    _renderDataManagement(chapter, updateCbs, totalEl) {
        const importData = (json) => {
            try {
                const data = typeof json === 'string' ? JSON.parse(json) : json;
                if (typeof data !== 'object' || data === null) throw new Error('Invalid data');
                Core.Storage.import(data);
                return true;
            } catch (e) {
                alert('Import failed: ' + e.message);
                return false;
            }
        };

        const clearAllData = () => {
            if (!confirm('Delete ALL Seed data? This cannot be undone.')) return;
            Core.Storage.clear();
            alert('All Seed data cleared. The page will reload.');
            setTimeout(() => location.reload(), 100);
        };

        const createNewProfile = () => {
            if (!confirm('Create a new profile? All current data will be lost (unless exported first).')) return;
            Core.Storage.clear();
            localStorage.removeItem('SEED:gamePlayerId');
            localStorage.removeItem('SEED:deviceSecret');
            Identity._syncNamespace = null;
            Identity._deviceUid = null;
            alert('New profile created. The page will reload.');
            location.reload();
        };

        const allKeys = Core.Storage.keys();
        const groups = {};
        allKeys.forEach(k => {
            const mod = Core.Storage.moduleOf(k);
            if (!groups[mod]) groups[mod] = [];
            groups[mod].push(k);
        });
        const sortedModules = Object.keys(groups).sort();

        // ── Shell ──────────────────────────────────────────────
        const wrap = document.createElement('div');
        wrap.style.cssText = 'width:100%;min-width:0;display:flex;flex-direction:column;';

        const book = document.createElement('div');
        book.className = 'sb-book';

        const pages = document.createElement('div');
        pages.className = 'sb-pages';
        pages.style.background = '#0b1220';
        pages.style.border = '0';

        const page = document.createElement('div');
        page.className = 'sb-page sb-page-l';
        page.style.cssText =
            'display:flex;flex-direction:column;' +
            'background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);' +
            'padding:24px 28px 32px;border:0;color:#e5edf8;';

        // ── Topbar ──────────────────────────────────────────────
        const topbar = document.createElement('div');
        topbar.className = 'dm-topbar';
        topbar.innerHTML = `
        <div class="dm-logo">🗄</div>
        <div class="dm-title-block">
            <div class="dm-title">Data Management</div>
            <div class="dm-subtitle">Inspect · Export · Sync</div>
        </div>
    `;
        page.appendChild(topbar);

        // ── Scroll body ─────────────────────────────────────────
        const body = document.createElement('div');
        body.className = 'dm-scroll';
        body.style.flex = '1';
        body.style.minHeight = '0';
        page.appendChild(body);

        // ═══════════════════════════════════════════════════════
        // Player Identity
        // ═══════════════════════════════════════════════════════
        const idDetails = document.createElement('details');
        idDetails.className = 'dm-collapse';
        idDetails.open = !Identity.storedPlayerId();

        const ns = Identity.syncNamespace();
        const isAnon = ns.endsWith(':anon');

        const idSummary = document.createElement('summary');
        idSummary.innerHTML =
            '🪪 Player Identity' +
            `<span class="dm-badge ${isAnon ? 'err' : 'ok'}">${isAnon ? 'anon — not set' : ns.split(':')[1]}</span>`;
        idDetails.appendChild(idSummary);

        const idBody = document.createElement('div');
        idBody.className = 'dm-collapse-body';

        const idNote = document.createElement('div');
        idNote.className = 'dm-note';
        idNote.textContent =
            'Set your in-game player ID to namespace your data correctly. ' +
            'You can find it on your profile page in the URL (id=123456).';
        idBody.appendChild(idNote);

        const idRow = document.createElement('div');
        idRow.className = 'dm-field';

        const idLbl = document.createElement('span');
        idLbl.className = 'dm-field-lbl';
        idLbl.textContent = 'Player ID';
        idRow.appendChild(idLbl);

        const idInput = document.createElement('input');
        idInput.type = 'text';
        idInput.inputMode = 'numeric';
        idInput.pattern = '\\d*';
        idInput.placeholder = 'e.g. 123456';
        const stored = Identity.storedPlayerId();
        if (stored) idInput.value = stored;
        idRow.appendChild(idInput);
        idBody.appendChild(idRow);

        const idBtnRow = document.createElement('div');
        idBtnRow.className = 'dm-btn-row';

        const idSaveBtn = document.createElement('button');
        idSaveBtn.className = 'sb-btn is-primary';
        idSaveBtn.textContent = '💾 Save & Reload';
        idSaveBtn.addEventListener('click', () => {
            const raw = idInput.value.trim();
            if (!/^\d+$/.test(raw)) { alert('Player ID must be a positive integer (digits only).'); return; }
            if (raw.length < 3 || raw.length > 12) { alert('Player ID should be between 3 and 12 digits.'); return; }
            const result = Identity.setPlayerId(raw);
            if (!result) { alert('Failed to set player ID.'); return; }
            alert(
                `Player ID set to ${raw}.\n` +
                `Migrated ${result.migrated} keys from "${result.oldNs}" to "${result.newNs}".\n\n` +
                'The page will now reload.'
            );
            setTimeout(() => location.reload(), 150);
        });

        const idClearBtn = document.createElement('button');
        idClearBtn.className = 'sb-btn';
        idClearBtn.textContent = '✖ Clear';
        idClearBtn.title = 'Remove the manual player ID and fall back to "anon"';
        idClearBtn.addEventListener('click', () => {
            if (!confirm(
                'Clear the manual player ID?\n\n' +
                'Your current data will stay under its current namespace, but new ' +
                'writes will go to the "anon" namespace until you set an ID again.'
            )) return;
            Identity.clearPlayerId();
            idInput.value = '';
            idNote.textContent = 'Manual player ID cleared. Reloading…';
            setTimeout(() => location.reload(), 150);
        });

        idBtnRow.appendChild(idSaveBtn);
        idBtnRow.appendChild(idClearBtn);
        idBody.appendChild(idBtnRow);
        idDetails.appendChild(idBody);
        body.appendChild(idDetails);

        // ═══════════════════════════════════════════════════════
        // Cloud Sync
        // ═══════════════════════════════════════════════════════
        const cloudDetails = document.createElement('details');
        cloudDetails.className = 'dm-collapse';
        cloudDetails.open = false;

        const cloudSummary = document.createElement('summary');
        const cloudSt = SyncService.status();
        cloudSummary.innerHTML =
            '☁ Cloud Sync' +
            `<span class="dm-badge ${cloudSt.state === 'ok' ? 'ok' : cloudSt.state === 'err' ? 'err' : ''}">${cloudSt.text}</span>`;
        cloudDetails.appendChild(cloudSummary);

        const cloudBody = document.createElement('div');
        cloudBody.className = 'dm-collapse-body';

        const cfg = SyncService.cfg();
        const fields = {};

        function fieldRow(name, label, value, placeholder) {
            const row = document.createElement('div');
            row.className = 'dm-field';

            const lbl = document.createElement('span');
            lbl.className = 'dm-field-lbl';
            lbl.textContent = label;

            const inp = document.createElement('input');
            inp.type = 'text';
            inp.value = value || '';
            inp.placeholder = placeholder || '';

            let debounceTimer = null;
            inp.addEventListener('input', () => {
                if (debounceTimer) clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    SyncService.setCfg({ [name]: inp.value.trim() });
                    debounceTimer = null;
                }, 300);
            });
            inp.addEventListener('blur', () => {
                if (debounceTimer) {
                    clearTimeout(debounceTimer);
                    debounceTimer = null;
                    SyncService.setCfg({ [name]: inp.value.trim() });
                }
            });

            fields[name] = inp;
            row.appendChild(lbl);
            row.appendChild(inp);
            return row;
        }

        cloudBody.appendChild(fieldRow('server', 'Server URL', cfg.server, 'https://seed.example.com'));
        cloudBody.appendChild(fieldRow('token', 'Bearer token', cfg.token, '(auto after register)'));
        const worldRow = fieldRow('world', 'World', cfg.world, '');
        worldRow.querySelector('input').readOnly = true;
        cloudBody.appendChild(worldRow);

        const flushFields = () => {
            SyncService.setCfg({
                server: fields.server.value.trim(),
                token: fields.token.value.trim(),
                world: fields.world.value.trim(),
            });
        };

        const mkBtn = (text, title, handler) => {
            const b = document.createElement('button');
            b.className = 'sb-btn';
            b.textContent = text;
            b.title = title || '';
            b.addEventListener('click', async () => {
                flushFields();
                try {
                    b.disabled = true;
                    const prev = b.textContent;
                    b.textContent = '…';
                    await handler();
                    b.textContent = prev;
                } catch (e) {
                    alert('Sync error: ' + e.message);
                    b.textContent = text;
                } finally {
                    b.disabled = false;
                    this._refreshDataManagementList();
                }
            });
            return b;
        };

        const statusEl = document.createElement('div');
        statusEl.id = 'seed-dm-cloud-status';
        statusEl.className = 'dm-note';
        statusEl.style.margin = '12px 0 0 0';
        statusEl.style.color =
            cloudSt.state === 'ok' ? '#4ade80'
                : cloudSt.state === 'err' ? '#f87171'
                    : '#94a3b8';
        statusEl.textContent = cloudSt.text;
        cloudBody.appendChild(statusEl);

        const cloudBtns = document.createElement('div');
        cloudBtns.className = 'dm-btn-row';

        cloudBtns.appendChild(mkBtn('🔗 Register', 'Register this device with the server',
            () => SyncService.register()));
        cloudBtns.appendChild(mkBtn('⬆ Push', 'Send full local snapshot to server',
            () => SyncService.push()));
        cloudBtns.appendChild(mkBtn('⬇ Pull', 'Fetch latest snapshot from server',
            () => SyncService.pull()));
        cloudBtns.appendChild(mkBtn('➕ Link code', 'Generate a code to link another device',
            async () => {
                const code = await SyncService.createLinkCode();
                await navigator.clipboard.writeText(code).catch(() => { });
                alert('Link code: ' + code + '\n\n(Copied to clipboard. Paste it on the other device.)');
            }));
        cloudBtns.appendChild(mkBtn('🔓 Claim code', 'Claim a code from another device',
            async () => {
                const code = prompt('Enter link code:');
                if (!code) return;
                await SyncService.claimLinkCode(code.trim().toUpperCase());
                alert('Device linked to same account.');
            }));

        cloudBody.appendChild(cloudBtns);

        const autoRow = document.createElement('label');
        autoRow.className = 'dm-check';
        const autoCb = document.createElement('input');
        autoCb.type = 'checkbox';
        autoCb.checked = Core.Storage.bool('sync.auto', true);
        autoCb.addEventListener('change', () => {
            Core.Storage.setJson('sync.auto', autoCb.checked);
            if (autoCb.checked) SyncScheduler.start();
            else SyncScheduler.stop();
            this._refreshDataManagementList();
        });
        const autoLabel = document.createElement('span');
        autoLabel.textContent = 'Auto-sync (push on edit, pull every 5 min)';
        autoRow.appendChild(autoCb);
        autoRow.appendChild(autoLabel);
        cloudBody.appendChild(autoRow);

        const entityRow = document.createElement('label');
        entityRow.className = 'dm-check';
        const entityCb = document.createElement('input');
        entityCb.type = 'checkbox';
        entityCb.checked = Core.Storage.bool('sync.entitySyncEnabled', true);
        entityCb.addEventListener('change', () => {
            Core.Storage.setBool('sync.entitySyncEnabled', entityCb.checked);
        });
        const entityLabel = document.createElement('span');
        entityLabel.textContent = 'Structured entity sync (villages, buildings, …)';
        entityRow.appendChild(entityCb);
        entityRow.appendChild(entityLabel);
        cloudBody.appendChild(entityRow);

        const entityStatusEl = document.createElement('div');
        const cursors = Core.Storage.json('sync.entityCursors', {}) || {};
        const entityCount = Object.keys(cursors).length;
        entityStatusEl.id = 'seed-dm-entity-status';
        entityStatusEl.className = 'dm-note';
        entityStatusEl.style.margin = '10px 0 0 0';
        entityStatusEl.textContent = entityCount
            ? `${entityCount} entit${entityCount === 1 ? 'y' : 'ies'} tracking cursors`
            : 'No entities synced yet';
        cloudBody.appendChild(entityStatusEl);

        const resetLink = document.createElement('span');
        resetLink.style.cssText =
            "font:500 11px Inter,sans-serif; color:#7dd3fc;" +
            "text-decoration:underline;cursor:pointer;margin-left:8px;";
        resetLink.textContent = 'reset sync state';
        resetLink.title = 'Zero out the client version counter. Use if pushes fail with 409.';
        resetLink.addEventListener('click', () => {
            if (!confirm('Reset client sync version to 0? Only do this if push is failing with a version conflict.')) return;
            Core.Storage.setNum('sync.version', 0);
            Storage.setJson('sync.entityCursors', {});
            alert('Client version reset to 0. Try Push now.');
            this._refreshDataManagementList();
        });

        const resetRow = document.createElement('div');
        resetRow.style.cssText = 'text-align:right;margin-top:10px;';
        resetRow.appendChild(resetLink);
        cloudBody.appendChild(resetRow);

        cloudDetails.appendChild(cloudBody);
        body.appendChild(cloudDetails);

        // ═══════════════════════════════════════════════════════
        // Advanced section (search + key list + export + actions)
        // ═══════════════════════════════════════════════════════
        const advDetails = document.createElement('details');
        advDetails.className = 'dm-collapse';
        advDetails.open = false;

        const advSummary = document.createElement('summary');
        advSummary.innerHTML =
            '🔧 Advanced' +
            `<span class="dm-badge">${allKeys.length} key${allKeys.length !== 1 ? 's' : ''}</span>`;
        advDetails.appendChild(advSummary);

        const advBody = document.createElement('div');
        advBody.className = 'dm-collapse-body dm-advanced';
        advDetails.appendChild(advBody);

        // ─── Search / filter bar ────────────────────────────────
        const headerControls = document.createElement('div');
        headerControls.className = 'dm-header';

        const searchInput = document.createElement('input');
        searchInput.type = 'text';
        searchInput.className = 'dm-search';
        searchInput.placeholder = 'Search keys or values…';
        searchInput.value = this._dmSearch || '';
        searchInput.addEventListener('input', () => {
            this._dmSearch = searchInput.value.toLowerCase();
            this._refreshDataManagementList();
        });

        const filterSelect = document.createElement('select');
        filterSelect.className = 'dm-filter';
        const allOpt = document.createElement('option');
        allOpt.value = 'all';
        allOpt.textContent = 'All modules';
        filterSelect.appendChild(allOpt);
        sortedModules.forEach(mod => {
            const opt = document.createElement('option');
            opt.value = mod;
            opt.textContent = mod;
            filterSelect.appendChild(opt);
        });
        filterSelect.value = this._dmFilter || 'all';
        filterSelect.addEventListener('change', () => {
            this._dmFilter = filterSelect.value;
            this._refreshDataManagementList();
        });

        const stats = document.createElement('div');
        stats.className = 'dm-stats';
        stats.id = 'seed-dm-stats';
        const totalKeys = allKeys.length;
        stats.textContent = `${totalKeys} key${totalKeys !== 1 ? 's' : ''}`;

        headerControls.appendChild(searchInput);
        headerControls.appendChild(filterSelect);
        headerControls.appendChild(stats);
        advBody.appendChild(headerControls);

        // ─── Key list ──────────────────────────────────────────
        const groupsContainer = document.createElement('div');
        groupsContainer.id = 'seed-dm-groups';
        groupsContainer.style.cssText =
            'max-height:380px;overflow-y:auto;padding-right:4px;margin-top:4px;';
        advBody.appendChild(groupsContainer);
        this._renderDataManagementKeys(groupsContainer);

        // ─── Full state export ─────────────────────────────────
        const fullDetails = document.createElement('details');
        fullDetails.className = 'dm-collapse dm-subcollapse';
        fullDetails.open = false;

        const fullSummary = document.createElement('summary');
        fullSummary.textContent = '📦 Full Seed State';
        fullDetails.appendChild(fullSummary);

        const fullBody = document.createElement('div');
        fullBody.className = 'dm-collapse-body';

        const jsonPreview = document.createElement('div');
        jsonPreview.className = 'dm-full-json';
        jsonPreview.textContent = 'Click "Show Export" to preview.';

        const fullBtnRow = document.createElement('div');
        fullBtnRow.className = 'dm-btn-row';

        const showExportBtn = document.createElement('button');
        showExportBtn.className = 'sb-btn';
        showExportBtn.textContent = '📋 Show Export';
        showExportBtn.addEventListener('click', () => {
            const data = Storage.export();
            const jsonStr = JSON.stringify(data, null, 2);
            jsonPreview.textContent = jsonStr;
            jsonPreview.dataset.fullJson = jsonStr;
        });

        const copyFullBtn = document.createElement('button');
        copyFullBtn.className = 'sb-btn';
        copyFullBtn.textContent = '📋 Copy';
        copyFullBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please click "Show Export" first.'); return;
            }
            navigator.clipboard.writeText(text).then(() => alert('Copied to clipboard.'))
                .catch(() => alert('Failed to copy.'));
        });

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'sb-btn';
        downloadBtn.textContent = '⬇ Download';
        downloadBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please click "Show Export" first.'); return;
            }
            const blob = new Blob([text], { type: 'application/json' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = `seed-full-state-${Identity.syncNamespace().replace(/[^a-z0-9_-]/gi, '_')}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
        });

        const importFromTextBtn = document.createElement('button');
        importFromTextBtn.className = 'sb-btn';
        importFromTextBtn.textContent = '⬆ Import from text';
        importFromTextBtn.addEventListener('click', () => {
            const text = jsonPreview.dataset.fullJson || jsonPreview.textContent;
            if (!text || text === 'Click "Show Export" to preview.') {
                alert('Please paste or load JSON into the preview area first.'); return;
            }
            if (importData(text)) {
                alert('Import successful.');
                this._refreshDataManagementList();
            }
        });

        jsonPreview.contentEditable = true;
        jsonPreview.addEventListener('input', () => {
            jsonPreview.dataset.fullJson = jsonPreview.textContent;
        });

        fullBtnRow.appendChild(showExportBtn);
        fullBtnRow.appendChild(copyFullBtn);
        fullBtnRow.appendChild(downloadBtn);
        fullBtnRow.appendChild(importFromTextBtn);
        fullBody.appendChild(jsonPreview);
        fullBody.appendChild(fullBtnRow);
        fullDetails.appendChild(fullBody);
        advBody.appendChild(fullDetails);

        // ─── Bottom actions ────────────────────────────────────
        const actions = document.createElement('div');
        actions.className = 'dm-btn-row';
        actions.style.marginTop = '12px';

        const clearBtn = document.createElement('button');
        clearBtn.className = 'sb-btn is-danger';
        clearBtn.textContent = '🗑 Clear All';
        clearBtn.title = 'Delete all Seed data';
        clearBtn.addEventListener('click', clearAllData);
        actions.appendChild(clearBtn);

        const newProfileBtn = document.createElement('button');
        newProfileBtn.className = 'sb-btn';
        newProfileBtn.textContent = '➕ New Profile';
        newProfileBtn.title = 'Create a new profile (resets UID and clears data)';
        newProfileBtn.addEventListener('click', createNewProfile);
        actions.appendChild(newProfileBtn);

        advBody.appendChild(actions);

        // Add Advanced block to the DM scroll body
        body.appendChild(advDetails);

        // ── Assemble ────────────────────────────────────────────
        pages.appendChild(page);
        book.appendChild(pages);
        wrap.appendChild(book);

        wrap.appendChild(BookShell.nav({
            page: 'Chapter IV — Data Management',
            prev: BOB_CHAPTER,
            nextDisabled: true,
            data: false,
        }));

        this._dmInitialized = true;
        return wrap;
    },

    _renderDataManagementKeys(container) {
        const allKeys = Storage.keys();
        const groups = {};
        allKeys.forEach(k => {
            const mod = Storage.moduleOf(k);
            if (!groups[mod]) groups[mod] = [];
            groups[mod].push(k);
        });
        const sortedModules = Object.keys(groups).sort();

        container.innerHTML = '';

        const filterModule = this._dmFilter;
        const searchTerm = (this._dmSearch || '').toLowerCase();

        let visibleCount = 0;

        sortedModules.forEach(mod => {
            if (filterModule !== 'all' && filterModule !== mod) return;
            const keys = groups[mod];
            let filteredKeys = keys;
            if (searchTerm) {
                filteredKeys = keys.filter(k => {
                    const val = Storage.rawGet(k) || '';
                    return k.toLowerCase().includes(searchTerm) || val.toLowerCase().includes(searchTerm);
                });
            }
            if (filteredKeys.length === 0) return;
            visibleCount += filteredKeys.length;

            const accordion = document.createElement('details');
            accordion.className = 'dm-accordion';
            accordion.open = true;

            const summary = document.createElement('summary');
            summary.innerHTML = `${mod} <span>(${filteredKeys.length} key${filteredKeys.length !== 1 ? 's' : ''})</span>`;
            accordion.appendChild(summary);

            const list = document.createElement('div');
            list.className = 'dm-key-list';

            filteredKeys.forEach(key => {
                const raw = Storage.rawGet(key) || '';
                let type = 'string';
                let displayValue = raw;
                let isJson = false;
                try {
                    const parsed = JSON.parse(raw);
                    isJson = true;
                    type = Array.isArray(parsed) ? 'array' : (parsed === null ? 'null' : typeof parsed);
                    displayValue = JSON.stringify(parsed, null, 2);
                } catch (e) {
                    if (raw === 'null') type = 'null';
                    else if (raw === 'true' || raw === 'false') type = 'boolean';
                    else if (!isNaN(raw) && raw.trim() !== '') type = 'number';
                    else type = 'string';
                    displayValue = raw;
                }

                const row = document.createElement('div');
                row.className = 'dm-key-row';

                const nameSpan = document.createElement('span');
                nameSpan.className = 'dm-key-name';
                nameSpan.textContent = key;
                nameSpan.title = key;

                const valSpan = document.createElement('span');
                valSpan.className = 'dm-key-value';
                const badge = document.createElement('span');
                badge.className = 'dm-type-badge';
                badge.textContent = type;
                valSpan.appendChild(badge);

                let valueText = displayValue;
                if (valueText.length > 80) valueText = valueText.slice(0, 80) + '…';
                valSpan.appendChild(document.createTextNode(valueText));

                const actions = document.createElement('span');
                actions.className = 'dm-key-actions';

                const copyBtn = document.createElement('button');
                copyBtn.textContent = '📋';
                copyBtn.title = 'Copy value';
                copyBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    navigator.clipboard.writeText(raw).then(() => {
                        copyBtn.textContent = '✅';
                        setTimeout(() => copyBtn.textContent = '📋', 800);
                    }).catch(() => {
                        alert('Failed to copy');
                    });
                });

                const editBtn = document.createElement('button');
                editBtn.textContent = '✏️';
                editBtn.title = 'Edit value';
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const newVal = prompt('Edit value for key:', raw);
                    if (newVal === null) return;
                    try {
                        if (isJson) JSON.parse(newVal);
                        Storage.rawSet(key, newVal);
                        this._refreshDataManagementList();
                    } catch (err) {
                        alert('Invalid JSON. Please enter a valid JSON string.');
                    }
                });

                const delBtn = document.createElement('button');
                delBtn.className = 'dm-del';
                delBtn.textContent = '🗑️';
                delBtn.title = 'Delete this key';
                delBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    if (confirm(`Delete key "${key}"?`)) {
                        Storage.rawDel(key);
                        this._refreshDataManagementList();
                    }
                });

                actions.appendChild(copyBtn);
                actions.appendChild(editBtn);
                actions.appendChild(delBtn);

                row.appendChild(nameSpan);
                row.appendChild(valSpan);
                row.appendChild(actions);
                list.appendChild(row);
            });

            accordion.appendChild(list);
            container.appendChild(accordion);
        });

        if (visibleCount === 0) {
            const empty = document.createElement('div');
            empty.className = 'dm-empty';
            empty.textContent = 'No matching keys found.';
            container.appendChild(empty);
        }
    },

    _refreshDataManagementList() {
        // Cloud badge in collapsed summary
        const cloudBadge = document.querySelector('.dm-collapse .dm-badge');
        if (cloudBadge) {
            const st = SyncService.status();
            cloudBadge.textContent = st.text;
            cloudBadge.className = 'dm-badge ' + (st.state === 'ok' ? 'ok' : st.state === 'err' ? 'err' : '');
        }

        // Cloud status line (inside the open panel)
        const statusEl = document.getElementById('seed-dm-cloud-status');
        if (statusEl) {
            const st = SyncService.status();
            statusEl.textContent = st.text;
            statusEl.style.color =
                st.state === 'ok' ? '#4a7a2a'
                    : st.state === 'err' ? '#a04020'
                        : '#8a6030';
        }

        const entityStatusEl = document.getElementById('seed-dm-entity-status');
        if (entityStatusEl) {
            const cursors = Storage.json('sync.entityCursors', {}) || {};
            const n = Object.keys(cursors).length;
            entityStatusEl.textContent = n
                ? `${n} entit${n === 1 ? 'y' : 'ies'} tracking cursors`
                : 'No entities synced yet';
        }

        const container = document.getElementById('seed-dm-groups');
        if (!container) {
            this._dmInitialized = false;
            this.render();
            return;
        }
        this._renderDataManagementKeys(container);
    },
});

// When a sync brings fresh data down, refresh the key list if the user
// is looking at it.
window.addEventListener("seed:sync-pulled", () => {
    if (UI.currentChapter === DATA_CHAPTER && UI._dmInitialized) {
        UI._refreshDataManagementList();
    }
});