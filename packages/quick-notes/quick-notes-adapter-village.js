// packages/adapter-kingsage/scr/quick-notes-village.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const NOTE_ID = "seed-note-village-box";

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
        // Walk past any <br> siblings
        let node = anchorNode;
        while (node.nextSibling && node.nextSibling.nodeName === "BR") {
            node = node.nextSibling;
        }

        // Preferred: append to the content pane (holds all the actual village info)
        const contentPane = node.closest(".contentpane");
        if (contentPane) {
            return { kind: "contentpane", node: contentPane };
        }

        // Fallback 1: if we're inside a table row, insert after it as a sibling <tr>
        const tr = node.closest("tr");
        if (tr && tr.parentNode) {
            return { kind: "row", row: tr };
        }

        // Fallback 2: inline insert
        return { kind: "inline", node };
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
        if (document.getElementById(NOTE_ID)) return () => { };

        const { villageId, playerId, playerName, anchorNode } = ctx;

        const insertionPoint = findInsertionPoint(anchorNode);

        const container = document.createElement("div");
        container.id = NOTE_ID;

        const header = document.createElement("div");
        header.className = "seed-note-header";
        header.innerHTML = `<span>📝 Notes</span><span class="seed-note-chevron">▼</span>`;

        const body = document.createElement("div");
        body.className = "seed-note-body";
        body.style.display = "none";

        const hasAny = !!(data.villageNote || data.playerNote);
        let expanded = hasAny;
        body.style.display = expanded ? "block" : "none";
        header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";

        header.addEventListener("click", () => {
            expanded = !expanded;
            body.style.display = expanded ? "block" : "none";
            header.querySelector(".seed-note-chevron").textContent = expanded ? "▲" : "▼";
        });

        body.appendChild(makeNoteBlock({
            icon: "🏰",
            label: "Village note",
            initialValue: data.villageNote,
            maxLen: 500,
            onSave: (val) => data.onSaveVillage(villageId, val),
        }));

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

        // ── Insert properly into the DOM ──────────────────────────
        if (insertionPoint.kind === "contentpane") {
            // Append inside the content pane — same container as the game's
            // own village info table and action links.
            insertionPoint.node.appendChild(container);
        } else if (insertionPoint.kind === "row") {
            const newTr = document.createElement("tr");
            const newTd = document.createElement("td");
            newTd.colSpan = 100;
            newTd.className = "seed-note-cell";
            newTd.appendChild(container);
            newTr.appendChild(newTd);
            insertionPoint.row.parentNode.insertBefore(
                newTr,
                insertionPoint.row.nextSibling,
            );
        } else {
            insertionPoint.node.after(container);
        }

        return function unmount() {
            // Simple removal — no wrapper cleanup needed since the container
            // is now a direct child of `.contentpane`.
            container.remove();
        };
    }

    function unmount() {
        document.getElementById(NOTE_ID)?.remove();
    }

    function cleanup() {
        unmount();
    }

    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.quickNotesVillage = {
        extractContext,
        mount,
        unmount,
        cleanup,
    };
})();