// packages/group-membership/group-membership-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const WIDGET_ID = "seed-group-membership-widget";
const STATUS_ID = "seed-group-status";

// ── Public types ──────────────────────────────────────────────────
export interface GroupEntry {
    id: string;
    name: string;
    checked: boolean;
}

export type GroupToggleHandler = (checkedIds: string[]) => Promise<void>;

export interface GroupMembershipAdapter {
    readonly WIDGET_ID: string;

    findAnchor(): HTMLElement | null;
    getVillageId(): string | null;
    parseGroups(html: string): GroupEntry[];
    popupUrl(villageId: string): string;
    saveUrl(villageId: string): string;
    getSessionToken(): string | null;
    mount(anchor: HTMLElement, groups: GroupEntry[], onToggle: GroupToggleHandler): () => void;
    flashSaved(): void;
    isMounted(): boolean;
    cleanup(): void;
}

// ── Session / URL helpers ─────────────────────────────────────────
function getAv(): string {
    const m = location.href.match(/[?&]av=([^&]+)/);
    return m ? "&av=" + m[1] : "";
}

function getSessionToken(): string | null {
    try {
        const w = window as unknown as { csrf_token?: string };
        if (w.csrf_token) return w.csrf_token;
    } catch { /* ignore */ }

    const h = document.querySelector<HTMLInputElement>('input[name="h"]');
    if (h?.value) return h.value;

    for (const form of Array.from(document.querySelectorAll<HTMLFormElement>("form"))) {
        const input = form.querySelector<HTMLInputElement>('input[name="h"]');
        if (input?.value) return input.value;
    }
    return null;
}

// ── Anchor detection ──────────────────────────────────────────────
function findAnchor(): HTMLElement | null {
    return Array.from(document.querySelectorAll<HTMLElement>("span.click")).find(
        (el) => el.getAttribute("onclick")?.includes("s=groups"),
    ) ?? null;
}

function getVillageId(): string | null {
    return new URL(location.href).searchParams.get("village") || null;
}

// ── Popup parsing ─────────────────────────────────────────────────
function parseGroups(html: string): GroupEntry[] {
    const doc = new DOMParser().parseFromString(html, "text/html");
    const tds = doc.querySelectorAll<HTMLTableCellElement>("table.borderlist tr > td");
    const groups: GroupEntry[] = [];
    tds.forEach((td) => {
        const input = td.querySelector<HTMLInputElement>("input");
        const name = (td.textContent ?? "").trim();
        if (!input || !name) return;
        groups.push({ id: input.value, name, checked: input.checked });
    });
    return groups;
}

// ── URLs ──────────────────────────────────────────────────────────
function popupUrl(villageId: string): string {
    return `/popup.php?s=groups&m=village&village_id=${villageId}${getAv()}`;
}

function saveUrl(villageId: string): string {
    return `/popup.php?s=groups&m=village&inta=modifyVillageGroups&village_id=${villageId}${getAv()}`;
}

// ── Mount ─────────────────────────────────────────────────────────
function mount(
    anchor: HTMLElement,
    groups: GroupEntry[],
    onToggle: GroupToggleHandler,
): () => void {
    if (document.getElementById(WIDGET_ID)) return () => { /* noop */ };

    const wrapper = document.createElement("span");
    wrapper.id = WIDGET_ID;
    wrapper.style.cssText = "margin-left: 6px;";

    groups.forEach((g) => {
        const label = document.createElement("label");
        label.style.cssText = "margin-right: 10px; cursor: pointer; font-weight: normal;";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = g.id;
        cb.checked = g.checked;
        cb.style.cssText = "margin-right: 3px; cursor: pointer;";

        cb.addEventListener("change", () => {
            const checked = Array.from(wrapper.querySelectorAll<HTMLInputElement>("input:checked"))
                .map((c) => c.value);
            void onToggle(checked);
        });

        label.appendChild(cb);
        label.appendChild(document.createTextNode(g.name));
        wrapper.appendChild(label);
    });

    const status = document.createElement("span");
    status.id = STATUS_ID;
    status.textContent = "✓ saved";
    status.style.cssText =
        "color: #4a9; font-size: 11px; opacity: 0; transition: opacity 0.3s; margin-left: 4px;";
    wrapper.appendChild(status);

    const cell = anchor.closest<HTMLTableCellElement>("td");
    if (!cell) return () => { /* noop */ };

    const originalHTML = cell.innerHTML;

    cell.innerHTML = "";
    const labelSpan = document.createElement("span");
    labelSpan.textContent = (anchor.textContent ?? "").trim() + ": ";
    cell.appendChild(labelSpan);
    cell.appendChild(wrapper);

    return function unmount(): void {
        if (cell) cell.innerHTML = originalHTML;
    };
}

function flashSaved(): void {
    const status = document.getElementById(STATUS_ID);
    if (!status) return;
    status.style.opacity = "1";
    setTimeout(() => {
        status.style.opacity = "0";
    }, 1500);
}

function isMounted(): boolean {
    return !!document.getElementById(WIDGET_ID);
}

function cleanup(): void {
    document.getElementById(WIDGET_ID)?.remove();
    document.getElementById(STATUS_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: GroupMembershipAdapter = {
    WIDGET_ID,
    findAnchor,
    getVillageId,
    parseGroups,
    popupUrl,
    saveUrl,
    getSessionToken,
    mount,
    flashSaved,
    isMounted,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.groupMembership = adapter;