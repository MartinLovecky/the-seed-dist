// core/ui/book/chapters/Chapter-5-data.ts
export { };

import type { StorageApi } from "../../../src/types";
import { LANGUAGE_CHAPTER } from "../constants";
import type { UIInternal, UIToggleCb } from "../../ui-internal";

interface BookShellRef {
    nav(opts: {
        page: string;
        prev?: number | null;
        next?: number;
        nextDisabled?: boolean;
        home?: boolean;
        data?: boolean;
    }): HTMLElement;
}

/**
 * Identity internals — these are exposed on Core.Identity but not
 * part of the public IdentityApi. The Data Management chapter pokes
 * them directly to fully reset the profile. If they ever become part
 * of IdentityApi (they should — see types.ts), drop this interface
 * and cast.
 */
interface IdentityWithInternals {
    storedPlayerId(): string | null;
    syncNamespace(): string;
    setPlayerId(id: string): { oldNs: string; newNs: string; migrated: number } | null;
    clearPlayerId(): void;
    _syncNamespace: string | null;
    _deviceUid: string | null;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const UI = Core.UI;
    const Storage: StorageApi | undefined = Core.Storage;
    const Identity = Core.Identity as unknown as IdentityWithInternals | undefined;
    const BookShell: BookShellRef | undefined = Core.BookShell;

    if (!UI || !Storage || !Identity || !BookShell) {
        console.error("[Chapter-5] missing Core deps — aborting");
        return;
    }

    const S = UI as UIInternal;

    Object.assign(UI, {
        _renderDataManagement(
            _chapter: number,
            _updateCbs: UIToggleCb[],
            _totalEl: HTMLElement,
        ): HTMLElement {
            const importData = (json: string | object): boolean => {
                try {
                    const data = typeof json === "string" ? JSON.parse(json) : json;
                    if (typeof data !== "object" || data === null) throw new Error("Invalid data");
                    Storage.import(data as Record<string, unknown>);
                    return true;
                } catch (e) {
                    alert("Import failed: " + (e as Error).message);
                    return false;
                }
            };

            const clearAllData = (): void => {
                if (!confirm("Delete ALL Seed data? This cannot be undone.")) return;
                Storage.clear();
                alert("All Seed data cleared. The page will reload.");
                setTimeout(() => location.reload(), 100);
            };

            const createNewProfile = (): void => {
                if (!confirm("Create a new profile? All current data will be lost (unless exported first).")) return;
                Storage.clear();
                localStorage.removeItem("SEED:gamePlayerId");
                localStorage.removeItem("SEED:deviceSecret");
                Identity._syncNamespace = null;
                Identity._deviceUid = null;
                alert("New profile created. The page will reload.");
                location.reload();
            };

            const allKeys = Storage.keys();
            const groups: Record<string, string[]> = {};
            allKeys.forEach((k) => {
                const mod = Storage.moduleOf(k);
                if (!groups[mod]) groups[mod] = [];
                groups[mod].push(k);
            });
            const sortedModules = Object.keys(groups).sort();

            const wrap = document.createElement("div");
            wrap.style.cssText = "width:100%;min-width:0;display:flex;flex-direction:column;";

            const book = document.createElement("div");
            book.className = "sb-book";
            const pages = document.createElement("div");
            pages.className = "sb-pages";
            pages.style.background = "#0b1220";
            pages.style.border = "0";

            const page = document.createElement("div");
            page.className = "sb-page sb-page-l";
            page.style.cssText =
                "display:flex;flex-direction:column;" +
                "background:linear-gradient(180deg,#0b1220 0%,#0a101c 100%);" +
                "padding:24px 28px 32px;border:0;color:#e5edf8;";

            const topbar = document.createElement("div");
            topbar.className = "dm-topbar";
            topbar.innerHTML = `
                <div class="dm-logo">🗄</div>
                <div class="dm-title-block">
                    <div class="dm-title">Data Management</div>
                    <div class="dm-subtitle">Inspect · Export</div>
                </div>
            `;
            page.appendChild(topbar);

            const body = document.createElement("div");
            body.className = "dm-scroll";
            body.style.flex = "1";
            body.style.minHeight = "0";
            page.appendChild(body);

            // ── Player Identity ────────────────────────────────
            const idDetails = document.createElement("details");
            idDetails.className = "dm-collapse";
            idDetails.open = !Identity.storedPlayerId();

            const ns = Identity.syncNamespace();
            const isAnon = ns.endsWith(":anon");

            const idSummary = document.createElement("summary");
            idSummary.innerHTML =
                "🪪 Player Identity" +
                `<span class="dm-badge ${isAnon ? "err" : "ok"}">${isAnon ? "anon — not set" : ns.split(":")[1]}</span>`;
            idDetails.appendChild(idSummary);

            const idBody = document.createElement("div");
            idBody.className = "dm-collapse-body";

            const idNote = document.createElement("div");
            idNote.className = "dm-note";
            idNote.textContent =
                "Set your in-game player ID to namespace your data correctly. " +
                "You can find it on your profile page in the URL (id=123456).";
            idBody.appendChild(idNote);

            const idRow = document.createElement("div");
            idRow.className = "dm-field";

            const idLbl = document.createElement("span");
            idLbl.className = "dm-field-lbl";
            idLbl.textContent = "Player ID";
            idRow.appendChild(idLbl);

            const idInput = document.createElement("input");
            idInput.type = "text";
            idInput.inputMode = "numeric";
            idInput.pattern = "\\d*";
            idInput.placeholder = "e.g. 123456";
            const stored = Identity.storedPlayerId();
            if (stored) idInput.value = stored;
            idRow.appendChild(idInput);
            idBody.appendChild(idRow);

            const idBtnRow = document.createElement("div");
            idBtnRow.className = "dm-btn-row";

            const idSaveBtn = document.createElement("button");
            idSaveBtn.className = "sb-btn is-primary";
            idSaveBtn.textContent = "💾 Save & Reload";
            idSaveBtn.addEventListener("click", () => {
                const raw = idInput.value.trim();
                if (!/^\d+$/.test(raw)) { alert("Player ID must be a positive integer (digits only)."); return; }
                if (raw.length < 3 || raw.length > 12) { alert("Player ID should be between 3 and 12 digits."); return; }
                const result = Identity.setPlayerId(raw);
                if (!result) { alert("Failed to set player ID."); return; }
                alert(
                    `Player ID set to ${raw}.\n` +
                    `Migrated ${result.migrated} keys from "${result.oldNs}" to "${result.newNs}".\n\n` +
                    "The page will now reload.",
                );
                setTimeout(() => location.reload(), 150);
            });

            const idClearBtn = document.createElement("button");
            idClearBtn.className = "sb-btn";
            idClearBtn.textContent = "✖ Clear";
            idClearBtn.title = 'Remove the manual player ID and fall back to "anon"';
            idClearBtn.addEventListener("click", () => {
                if (!confirm(
                    "Clear the manual player ID?\n\n" +
                    "Your current data will stay under its current namespace, but new " +
                    'writes will go to the "anon" namespace until you set an ID again.',
                )) return;
                Identity.clearPlayerId();
                idInput.value = "";
                idNote.textContent = "Manual player ID cleared. Reloading…";
                setTimeout(() => location.reload(), 150);
            });

            idBtnRow.appendChild(idSaveBtn);
            idBtnRow.appendChild(idClearBtn);
            idBody.appendChild(idBtnRow);
            idDetails.appendChild(idBody);
            body.appendChild(idDetails);

            // ── Advanced (search + key list) ───────────────────
            const advDetails = document.createElement("details");
            advDetails.className = "dm-collapse";
            advDetails.open = false;

            const advSummary = document.createElement("summary");
            advSummary.innerHTML =
                "🔧 Advanced" +
                `<span class="dm-badge">${allKeys.length} key${allKeys.length !== 1 ? "s" : ""}</span>`;
            advDetails.appendChild(advSummary);

            const advBody = document.createElement("div");
            advBody.className = "dm-collapse-body dm-advanced";
            advDetails.appendChild(advBody);

            const headerControls = document.createElement("div");
            headerControls.className = "dm-header";

            const searchInput = document.createElement("input");
            searchInput.type = "text";
            searchInput.className = "dm-search";
            searchInput.placeholder = "Search keys or values…";
            searchInput.value = S._dmSearch || "";
            searchInput.addEventListener("input", () => {
                S._dmSearch = searchInput.value.toLowerCase();
                S._refreshDataManagementList();
            });

            const filterSelect = document.createElement("select");
            filterSelect.className = "dm-filter";
            const allOpt = document.createElement("option");
            allOpt.value = "all";
            allOpt.textContent = "All modules";
            filterSelect.appendChild(allOpt);
            sortedModules.forEach((mod) => {
                const opt = document.createElement("option");
                opt.value = mod;
                opt.textContent = mod;
                filterSelect.appendChild(opt);
            });
            filterSelect.value = S._dmFilter || "all";
            filterSelect.addEventListener("change", () => {
                S._dmFilter = filterSelect.value;
                S._refreshDataManagementList();
            });

            const stats = document.createElement("div");
            stats.className = "dm-stats";
            stats.id = "seed-dm-stats";
            const totalKeys = allKeys.length;
            stats.textContent = `${totalKeys} key${totalKeys !== 1 ? "s" : ""}`;

            headerControls.appendChild(searchInput);
            headerControls.appendChild(filterSelect);
            headerControls.appendChild(stats);
            advBody.appendChild(headerControls);

            const groupsContainer = document.createElement("div");
            groupsContainer.id = "seed-dm-groups";
            groupsContainer.style.cssText = "max-height:380px;overflow-y:auto;padding-right:4px;margin-top:4px;";
            advBody.appendChild(groupsContainer);
            S._renderDataManagementKeys(groupsContainer);

            // ── Storage (Backup & Reset) ───────────────────────
            const storeDetails = document.createElement("details");
            storeDetails.className = "dm-collapse";
            storeDetails.open = false;

            const storeSummary = document.createElement("summary");
            storeSummary.innerHTML = "💾 Storage";
            storeDetails.appendChild(storeSummary);

            const storeBody = document.createElement("div");
            storeBody.className = "dm-collapse-body";
            storeDetails.appendChild(storeBody);

            // ── Full state export ──────────────────────────────
            const fullDetails = document.createElement("details");
            fullDetails.className = "dm-collapse dm-subcollapse";
            fullDetails.open = false;

            const fullSummary = document.createElement("summary");
            fullSummary.textContent = "📦 Full Seed State";
            fullDetails.appendChild(fullSummary);

            const fullBody = document.createElement("div");
            fullBody.className = "dm-collapse-body";

            const jsonPreview = document.createElement("div");
            jsonPreview.className = "dm-full-json";
            jsonPreview.textContent = 'Click "Show Export" to preview.';
            jsonPreview.contentEditable = "true";

            const fullBtnRow = document.createElement("div");
            fullBtnRow.className = "dm-btn-row";

            const showExportBtn = document.createElement("button");
            showExportBtn.className = "sb-btn";
            showExportBtn.textContent = "📋 Show Export";
            showExportBtn.addEventListener("click", () => {
                const data = Storage.export();
                const jsonStr = JSON.stringify(data, null, 2);
                jsonPreview.textContent = jsonStr;
                jsonPreview.dataset.fullJson = jsonStr;
            });

            const copyFullBtn = document.createElement("button");
            copyFullBtn.className = "sb-btn";
            copyFullBtn.textContent = "📋 Copy";
            copyFullBtn.addEventListener("click", () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent || "";
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert('Please click "Show Export" first.'); return;
                }
                navigator.clipboard.writeText(text)
                    .then(() => alert("Copied to clipboard."))
                    .catch(() => alert("Failed to copy."));
            });

            const downloadBtn = document.createElement("button");
            downloadBtn.className = "sb-btn";
            downloadBtn.textContent = "⬇ Download";
            downloadBtn.addEventListener("click", () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent || "";
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert('Please click "Show Export" first.'); return;
                }
                const blob = new Blob([text], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = `seed-full-state-${Identity.syncNamespace().replace(/[^a-z0-9_-]/gi, "_")}.json`;
                a.click();
                URL.revokeObjectURL(a.href);
            });

            const importFromTextBtn = document.createElement("button");
            importFromTextBtn.className = "sb-btn";
            importFromTextBtn.textContent = "⬆ Import from text";
            importFromTextBtn.addEventListener("click", () => {
                const text = jsonPreview.dataset.fullJson || jsonPreview.textContent || "";
                if (!text || text === 'Click "Show Export" to preview.') {
                    alert("Please paste or load JSON into the preview area first."); return;
                }
                if (importData(text)) {
                    alert("Import successful.");
                    S._refreshDataManagementList();
                }
            });

            jsonPreview.addEventListener("input", () => {
                jsonPreview.dataset.fullJson = jsonPreview.textContent || "";
            });

            fullBtnRow.appendChild(showExportBtn);
            fullBtnRow.appendChild(copyFullBtn);
            fullBtnRow.appendChild(downloadBtn);
            fullBtnRow.appendChild(importFromTextBtn);
            fullBody.appendChild(jsonPreview);
            fullBody.appendChild(fullBtnRow);
            fullDetails.appendChild(fullBody);
            storeBody.appendChild(fullDetails);

            // ── Danger zone: Clear All + New Profile ───────────
            const actions = document.createElement("div");
            actions.className = "dm-btn-row";
            actions.style.marginTop = "12px";

            const clearBtn = document.createElement("button");
            clearBtn.className = "sb-btn is-danger";
            clearBtn.textContent = "🗑 Clear All";
            clearBtn.title = "Delete all Seed data";
            clearBtn.addEventListener("click", clearAllData);
            actions.appendChild(clearBtn);

            const newProfileBtn = document.createElement("button");
            newProfileBtn.className = "sb-btn";
            newProfileBtn.textContent = "➕ New Profile";
            newProfileBtn.title = "Create a new profile (resets UID and clears data)";
            newProfileBtn.addEventListener("click", createNewProfile);
            actions.appendChild(newProfileBtn);

            storeBody.appendChild(actions);

            // ── Assemble: Identity / Advanced / Storage ────────
            body.appendChild(advDetails);
            body.appendChild(storeDetails);

            pages.appendChild(page);
            book.appendChild(pages);
            wrap.appendChild(book);

            wrap.appendChild(BookShell.nav({
                page: "Chapter V — Data Management",
                prev: LANGUAGE_CHAPTER,
                nextDisabled: true,
                data: false,
            }));

            S._dmInitialized = true;
            return wrap;
        },

        _renderDataManagementKeys(container: HTMLElement): void {
            const allKeys = Storage.keys();
            const groups: Record<string, string[]> = {};
            allKeys.forEach((k) => {
                const mod = Storage.moduleOf(k);
                if (!groups[mod]) groups[mod] = [];
                groups[mod].push(k);
            });
            const sortedModules = Object.keys(groups).sort();

            container.innerHTML = "";

            const filterModule = S._dmFilter;
            const searchTerm = (S._dmSearch || "").toLowerCase();

            let visibleCount = 0;

            sortedModules.forEach((mod) => {
                if (filterModule !== "all" && filterModule !== mod) return;
                const keys = groups[mod];
                let filteredKeys = keys;
                if (searchTerm) {
                    filteredKeys = keys.filter((k) => {
                        const val = Storage.rawGet(k) || "";
                        return k.toLowerCase().includes(searchTerm) || val.toLowerCase().includes(searchTerm);
                    });
                }
                if (filteredKeys.length === 0) return;
                visibleCount += filteredKeys.length;

                const accordion = document.createElement("details");
                accordion.className = "dm-accordion";
                accordion.open = true;

                const summary = document.createElement("summary");
                summary.innerHTML = `${mod} <span>(${filteredKeys.length} key${filteredKeys.length !== 1 ? "s" : ""})</span>`;
                accordion.appendChild(summary);

                const list = document.createElement("div");
                list.className = "dm-key-list";

                filteredKeys.forEach((key) => {
                    const raw = Storage.rawGet(key) || "";
                    let type = "string";
                    let displayValue = raw;
                    let isJson = false;
                    try {
                        const parsed = JSON.parse(raw);
                        isJson = true;
                        type = Array.isArray(parsed) ? "array" : (parsed === null ? "null" : typeof parsed);
                        displayValue = JSON.stringify(parsed, null, 2);
                    } catch {
                        if (raw === "null") type = "null";
                        else if (raw === "true" || raw === "false") type = "boolean";
                        else if (!isNaN(Number(raw)) && raw.trim() !== "") type = "number";
                        else type = "string";
                        displayValue = raw;
                    }

                    const row = document.createElement("div");
                    row.className = "dm-key-row";

                    const nameSpan = document.createElement("span");
                    nameSpan.className = "dm-key-name";
                    nameSpan.textContent = key;
                    nameSpan.title = key;

                    const valSpan = document.createElement("span");
                    valSpan.className = "dm-key-value";
                    const badge = document.createElement("span");
                    badge.className = "dm-type-badge";
                    badge.textContent = type;
                    valSpan.appendChild(badge);

                    let valueText = displayValue;
                    if (valueText.length > 80) valueText = valueText.slice(0, 80) + "…";
                    valSpan.appendChild(document.createTextNode(valueText));

                    const actions = document.createElement("span");
                    actions.className = "dm-key-actions";

                    const copyBtn = document.createElement("button");
                    copyBtn.textContent = "📋";
                    copyBtn.title = "Copy value";
                    copyBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        navigator.clipboard.writeText(raw).then(() => {
                            copyBtn.textContent = "✅";
                            setTimeout(() => (copyBtn.textContent = "📋"), 800);
                        }).catch(() => alert("Failed to copy"));
                    });

                    const editBtn = document.createElement("button");
                    editBtn.textContent = "✏️";
                    editBtn.title = "Edit value";
                    editBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        const newVal = prompt("Edit value for key:", raw);
                        if (newVal === null) return;
                        try {
                            if (isJson) JSON.parse(newVal);
                            Storage.rawSet(key, newVal);
                            S._refreshDataManagementList();
                        } catch {
                            alert("Invalid JSON. Please enter a valid JSON string.");
                        }
                    });

                    const delBtn = document.createElement("button");
                    delBtn.className = "dm-del";
                    delBtn.textContent = "🗑️";
                    delBtn.title = "Delete this key";
                    delBtn.addEventListener("click", (e) => {
                        e.stopPropagation();
                        if (confirm(`Delete key "${key}"?`)) {
                            Storage.rawDel(key);
                            S._refreshDataManagementList();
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
                const empty = document.createElement("div");
                empty.className = "dm-empty";
                empty.textContent = "No matching keys found.";
                container.appendChild(empty);
            }
        },

        _refreshDataManagementList(): void {
            const container = document.getElementById("seed-dm-groups");
            if (!container) {
                S._dmInitialized = false;
                S.render();
                return;
            }
            S._renderDataManagementKeys(container);
        },
    } as Partial<UIInternal>);
})();