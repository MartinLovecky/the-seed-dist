// packages/adapter-kingsage/scr/quick-notes-village.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const NOTE_ID = "seed-note-village-box";
    const STYLE_ID = "seed-note-village-style";

    // ── Styles ─────────────────────────────────────────────────────
    function ensureStyles() {
        if (document.getElementById(STYLE_ID)) return;
        const st = document.createElement("style");
        st.id = STYLE_ID;
        st.textContent = `
            #seed-note-village-box {
                margin-top: 10px;
                width: 420px;
                clear: both;
                font-family: serif;
            }
            .seed-note-header {
                background: #b8893a;
                border: 1px solid #7a5a1a;
                border-bottom: none;
                padding: 3px 8px;
                font-size: 11px;
                font-weight: bold;
                color: #1a0a00;
                cursor: pointer;
                user-select: none;
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-radius: 2px 2px 0 0;
            }
            .seed-note-header:hover { background: #c8993a; }
            .seed-note-body {
                border: 1px solid #7a5a1a;
                border-top: none;
                background: #f5e9c8;
                padding: 6px 8px 8px 8px;
                border-radius: 0 0 2px 2px;
            }
            .seed-note-block { margin-bottom: 8px; }
            .seed-note-block:last-child { margin-bottom: 0; }
            .seed-note-label {
                font-size: 10px;
                font-weight: bold;
                color: #5a3a00;
                margin-bottom: 3px;
                display: flex;
                align-items: center;
                gap: 4px;
            }
            .seed-note-wrap { position: relative; }
            .seed-note-ta {
                width: 100%;
                box-sizing: border-box;
                background: #fdf5e0;
                border: 1px solid #c8a030;
                border-radius: 2px;
                color: #2a1a00;
                font-family: serif;
                font-size: 12px;
                padding: 5px 7px 16px 7px;
                resize: vertical;
                outline: none;
                display: block;
                box-shadow: inset 0 1px 3px rgba(0,0,0,0.12);
                transition: border-color 0.2s;
                line-height: 1.4;
            }
            .seed-note-ta:focus {
                border-color: #8a6a10;
                background: #fffbf0;
            }
            .seed-note-counter {
                position: absolute;
                bottom: 4px;
                right: 6px;
                font-size: 9px;
                color: #b09040;
                pointer-events: none;
                font-family: serif;
            }
            .seed-note-saved {
                position: absolute;
                bottom: 4px;
                left: 6px;
                font-size: 9px;
                color: #4a8a4a;
                pointer-events: none;
                font-family: serif;
                opacity: 0;
                transition: opacity 0.3s;
            }
            .seed-note-saved.show { opacity: 1; }
            .seed-note-divider {
                border: none;
                border-top: 1px solid #d8c070;
                margin: 6px 0;
            }
        `;
        document.head.appendChild(st);
    }

    // ── Village context extraction ─────────────────────────────────
    /**
     * Extract village & player identity from the info_village page.
     * Returns null if the DOM isn't ready yet.
     */
    function extractContext() {
        const villageId = new URL(location.href).searchParams.get("id");
        if (!villageId) return null;

        const allPlayerLinks = document.querySelectorAll(
            "a[href*='info_player'][href*='id=']",
        );
        const playerLink = [...allPlayerLinks].find((a) => {
            try {
                return new URL(a.href).searchParams.get("id") !== "185";
            } catch {
                return false;
            }
        });
        if (!playerLink) return null;

        const playerId = new URL(playerLink.href).searchParams.get("id");
        const playerName = playerLink.textContent.trim();

        const attackLink = [...document.querySelectorAll("a")].find(
            (a) => a.href && a.href.includes("attack_planer"),
        );
        if (!attackLink) return null;

        return { villageId, playerId, playerName, anchorNode: attackLink };
    }

    // ── Find insertion point ───────────────────────────────────────
    function findInsertionPoint(anchorNode) {
        let node = anchorNode;
        while (node.nextSibling && node.nextSibling.nodeName === "BR") {
            node = node.nextSibling;
        }
        if (node.closest("table")) {
            const tr = node.closest("tr");
            if (tr) node = tr;
        }
        return node;
    }

    // ── Note block factory ─────────────────────────────────────────
    function makeNoteBlock({ icon, label, initialValue, maxLen, onSave }) {
        const block = document.createElement("div");
        block.className = "seed-note-block";

        const lbl = document.createElement("div");
        lbl.className = "seed-note-label";
        lbl.innerHTML = `<span>${icon}</span><span>${label}</span>`;

        const wrap = document.createElement("div");
        wrap.className = "seed-note-wrap";

        const ta = document.createElement("textarea");
        ta.className = "seed-note-ta";
        ta.value = initialValue || "";
        ta.rows = 3;
        ta.maxLength = maxLen;
        ta.placeholder = `${label}…`;

        const counter = document.createElement("div");
        counter.className = "seed-note-counter";
        counter.textContent = `${(initialValue || "").length}/${maxLen}`;

        const savedIndicator = document.createElement("div");
        savedIndicator.className = "seed-note-saved";
        savedIndicator.textContent = "✓ saved";

        let hideTimer;
        const save = () => {
            const val = ta.value.trim();
            onSave(val);
            savedIndicator.classList.add("show");
            clearTimeout(hideTimer);
            hideTimer = setTimeout(
                () => savedIndicator.classList.remove("show"),
                1500,
            );
        };

        ta.addEventListener("input", () => {
            counter.textContent = `${ta.value.length}/${maxLen}`;
        });
        ta.addEventListener("blur", save);
        ta.addEventListener("keydown", (e) => {
            if (e.key === "Enter" && e.ctrlKey) {
                save();
                ta.blur();
            }
        });

        wrap.appendChild(ta);
        wrap.appendChild(counter);
        wrap.appendChild(savedIndicator);
        block.appendChild(lbl);
        block.appendChild(wrap);
        return block;
    }

    // ── Mount ──────────────────────────────────────────────────────
    /**
     * Mount the village note box.
     *
     * @param {Object} ctx
     *        { villageId, playerId, playerName, anchorNode }
     * @param {Object} data
     *        { villageNote, playerNote, onSaveVillage, onSavePlayer }
     * @returns {Function} unmount
     */
    function mount(ctx, data) {
        ensureStyles();
        if (document.getElementById(NOTE_ID)) return () => { };

        const { villageId, playerId, playerName, anchorNode } = ctx;

        const insertionPoint = findInsertionPoint(anchorNode);

        const container = document.createElement("div");
        container.id = NOTE_ID;

        const header = document.createElement("div");
        header.className = "seed-note-header";
        header.innerHTML = `<span>📝 Notes</span><span class="seed-note-chevron" style="font-size:9px;">▼</span>`;

        const body = document.createElement("div");
        body.className = "seed-note-body";
        body.style.display = "none";

        // Auto-expand if either note already has content
        const hasAny = !!(data.villageNote || data.playerNote);
        let expanded = hasAny;
        body.style.display = expanded ? "block" : "none";
        header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";

        header.addEventListener("click", () => {
            expanded = !expanded;
            body.style.display = expanded ? "block" : "none";
            header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";
        });

        // Village note
        body.appendChild(makeNoteBlock({
            icon: "🏰",
            label: "Village note",
            initialValue: data.villageNote,
            maxLen: 500,
            onSave: (val) => data.onSaveVillage(villageId, val),
        }));

        // Player note (only if we have a valid player ID)
        if (playerId) {
            const divider = document.createElement("hr");
            divider.className = "seed-note-divider";
            body.appendChild(divider);

            body.appendChild(makeNoteBlock({
                icon: "👤",
                label: playerName,
                initialValue: data.playerNote,
                maxLen: 500,
                onSave: (val) => data.onSavePlayer(playerId, val),
            }));
        }

        container.appendChild(header);
        container.appendChild(body);
        insertionPoint.after(container);

        return function unmount() {
            container.remove();
        };
    }

    function unmount() {
        document.getElementById(NOTE_ID)?.remove();
    }

    function cleanup() {
        unmount();
        document.getElementById(STYLE_ID)?.remove();
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.quickNotesVillage = {
        extractContext,
        mount,
        unmount,
        cleanup,
        ensureStyles,
    };
})();