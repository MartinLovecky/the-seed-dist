// packages/quick-notes/quick-notes-adapter-village.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const NOTE_ID = "seed-note-village-box";
const PLAYER_LINK_EXCLUDED_ID = "185"; // 185 = "Robber Knights" / NPC player

// ── Public types ──────────────────────────────────────────────────
export interface VillageContext {
    villageId: string;
    playerId: string;
    playerName: string;
    anchorNode: HTMLAnchorElement;
}

export interface VillageMountData {
    villageNote: string;
    playerNote: string;
    onSaveVillage(villageId: string, value: string): void;
    onSavePlayer(playerId: string, value: string): void;
}

export interface QuickNotesVillageAdapter {
    extractContext(): VillageContext | null;
    mount(ctx: VillageContext, data: VillageMountData): () => void;
    unmount(): void;
    cleanup(): void;
}

// ── Context extraction ────────────────────────────────────────────
function extractContext(): VillageContext | null {
    const villageId = new URL(location.href).searchParams.get("id");
    if (!villageId) return null;

    const allPlayerLinks = document.querySelectorAll<HTMLAnchorElement>(
        "a[href*='info_player'][href*='id=']",
    );
    const playerLink = Array.from(allPlayerLinks).find((a) => {
        try {
            return new URL(a.href).searchParams.get("id") !== PLAYER_LINK_EXCLUDED_ID;
        } catch {
            return false;
        }
    });
    if (!playerLink) return null;

    const playerId = new URL(playerLink.href).searchParams.get("id");
    if (!playerId) return null;
    const playerName = (playerLink.textContent ?? "").trim();

    const attackLink = Array.from(document.querySelectorAll<HTMLAnchorElement>("a")).find(
        (a) => a.href && a.href.includes("attack_planer"),
    );
    if (!attackLink) return null;

    return { villageId, playerId, playerName, anchorNode: attackLink };
}

// ── Insertion point ───────────────────────────────────────────────
type InsertionPoint =
    | { kind: "contentpane"; node: HTMLElement }
    | { kind: "row"; row: HTMLTableRowElement }
    | { kind: "inline"; node: Node };

function findInsertionPoint(anchorNode: HTMLAnchorElement): InsertionPoint {
    let node: Node = anchorNode;
    while (node.nextSibling && node.nextSibling.nodeName === "BR") {
        node = node.nextSibling;
    }

    if (node instanceof HTMLElement) {
        const contentPane = node.closest<HTMLElement>(".contentpane");
        if (contentPane) return { kind: "contentpane", node: contentPane };

        const tr = node.closest<HTMLTableRowElement>("tr");
        if (tr && tr.parentNode) return { kind: "row", row: tr };
    }

    return { kind: "inline", node };
}

// ── Note block factory ────────────────────────────────────────────
interface NoteBlockOpts {
    icon: string;
    label: string;
    initialValue: string;
    maxLen: number;
    onSave(value: string): void;
}

function makeNoteBlock({ icon, label, initialValue, maxLen, onSave }: NoteBlockOpts): HTMLDivElement {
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

    let hideTimer: ReturnType<typeof setTimeout> | undefined;
    const save = (): void => {
        const val = ta.value.trim();
        onSave(val);
        savedIndicator.classList.add("show");
        if (hideTimer) clearTimeout(hideTimer);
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

// ── Mount ─────────────────────────────────────────────────────────
function mount(ctx: VillageContext, data: VillageMountData): () => void {
    if (document.getElementById(NOTE_ID)) return () => { /* noop */ };

    const { villageId, playerId, playerName, anchorNode } = ctx;
    const insertionPoint = findInsertionPoint(anchorNode);

    const container = document.createElement("div");
    container.id = NOTE_ID;

    const header = document.createElement("div");
    header.className = "seed-note-header";
    header.innerHTML = `<span>📝 Notes</span><span class="seed-note-chevron">▼</span>`;

    const chevron = header.querySelector<HTMLSpanElement>(".seed-note-chevron");

    const body = document.createElement("div");
    body.className = "seed-note-body";

    let expanded = !!(data.villageNote || data.playerNote);
    body.style.display = expanded ? "block" : "none";
    if (chevron) chevron.textContent = expanded ? "▲" : "▼";

    header.addEventListener("click", () => {
        expanded = !expanded;
        body.style.display = expanded ? "block" : "none";
        if (chevron) chevron.textContent = expanded ? "▲" : "▼";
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

    if (insertionPoint.kind === "contentpane") {
        insertionPoint.node.appendChild(container);
    } else if (insertionPoint.kind === "row") {
        const newTr = document.createElement("tr");
        const newTd = document.createElement("td");
        newTd.colSpan = 100;
        newTd.className = "seed-note-cell";
        newTd.appendChild(container);
        newTr.appendChild(newTd);
        insertionPoint.row.parentNode?.insertBefore(
            newTr,
            insertionPoint.row.nextSibling,
        );
    } else {
        const node = insertionPoint.node;
        if (node.parentNode) {
            node.parentNode.insertBefore(container, node.nextSibling);
        }
    }

    return function unmount(): void {
        container.remove();
    };
}

function unmount(): void {
    document.getElementById(NOTE_ID)?.remove();
}

function cleanup(): void {
    unmount();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: QuickNotesVillageAdapter = {
    extractContext,
    mount,
    unmount,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.quickNotesVillage = adapter;