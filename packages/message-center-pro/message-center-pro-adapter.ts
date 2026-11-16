// packages/message-center-pro/message-center-pro-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const BAR_ID = "msg_pro_bar";
const SINGLE_BAR_ID = "msg_single_bar";
const STYLE_ID = "seed-msgpro-css";
const NAV_BTN_CLASS = "mc-nav-btn";

// ── Public types ──────────────────────────────────────────────────
export type MessageType =
    | "unread"
    | "mailRead"
    | "green"
    | "yellow"
    | "blue"
    | "red"
    | "trade"
    | "support"
    | "misc"
    | "other";

export interface BulkBarHandlers {
    onSelectByType(type: MessageType): void;
    onSelectAll(): void;
    onClearSelection(): void;
    onBulkDelete(): void;
}

export interface SingleBarHandlers {
    onSingleDelete(): void;
}

export interface MessageCenterProAdapter {
    findMessageForm(): HTMLFormElement | null;
    getRows(): NodeListOf<HTMLTableRowElement>;
    getId(row: HTMLTableRowElement): string | undefined;
    getCheckbox(row: HTMLTableRowElement): HTMLInputElement | null;
    setCheckbox(row: HTMLTableRowElement, checked: boolean): void;
    applyCheckboxes(selectedSet: ReadonlySet<string>): void;
    checkCheckboxForIds(ids: readonly string[]): void;
    detectType(row: HTMLTableRowElement): MessageType;
    mountBulkBar(handlers: BulkBarHandlers): HTMLElement | null;
    mountSingleBar(handlers: SingleBarHandlers): HTMLElement | null;
    addNavigationButtons(): void;
    clickDeleteInForm(): boolean;
    clickSingleDelete(): boolean;
    cleanup(): void;
}

// ── DOM helpers ───────────────────────────────────────────────────
function el(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function findMessageForm(): HTMLFormElement | null {
    const all = document.querySelectorAll<HTMLFormElement>("form");
    for (const f of Array.from(all)) {
        if (f.querySelector('input[name="mid[]"]')) return f;
    }
    return document.querySelector<HTMLFormElement>('form[name="kingsage"]') ?? all[0] ?? null;
}

function getRows(): NodeListOf<HTMLTableRowElement> {
    const form = findMessageForm();
    return form
        ? form.querySelectorAll<HTMLTableRowElement>("tr")
        : (document.querySelectorAll<HTMLTableRowElement>("__none__"));
}

function getId(row: HTMLTableRowElement): string | undefined {
    return row.querySelector<HTMLInputElement>('input[name="mid[]"]')?.value;
}

// ── Type detection ────────────────────────────────────────────────
const TYPE_MAP: ReadonlyArray<readonly [string, MessageType]> = [
    ["mail_unread", "unread"],
    ["mail_read", "mailRead"],
    ["mailRead", "mailRead"],
    ["dots/green", "green"],
    ["dots/yellow", "yellow"],
    ["dots/blue", "blue"],
    ["dots/red", "red"],
    ["trade", "trade"],
    ["support", "support"],
    ["misc", "misc"],
];

function detectType(row: HTMLTableRowElement): MessageType {
    const imgs = row.querySelectorAll<HTMLImageElement>("img");
    for (const img of Array.from(imgs)) {
        const src = img.getAttribute("src") ?? "";
        for (const [key, type] of TYPE_MAP) {
            if (src.includes(key)) return type;
        }
    }
    return "other";
}

// ── Checkbox sync ─────────────────────────────────────────────────
function getCheckbox(row: HTMLTableRowElement): HTMLInputElement | null {
    return row.querySelector<HTMLInputElement>('input[name="mid[]"]');
}

function setCheckbox(row: HTMLTableRowElement, checked: boolean): void {
    const cb = getCheckbox(row);
    if (cb) cb.checked = !!checked;
}

function applyCheckboxes(selectedSet: ReadonlySet<string>): void {
    getRows().forEach((row) => {
        const id = getId(row);
        if (!id) return;
        setCheckbox(row, selectedSet.has(id));
    });
}

function checkCheckboxForIds(ids: readonly string[]): void {
    document.querySelectorAll<HTMLInputElement>('input[name="mid[]"]').forEach((cb) => {
        cb.checked = ids.includes(cb.value);
    });
}

// ── UI construction ───────────────────────────────────────────────
type ButtonDef = readonly [text: string, fn: () => void, theme?: string];

function createRow(buttons: readonly ButtonDef[]): HTMLDivElement {
    const row = document.createElement("div");
    row.className = "mc-row";
    buttons.forEach(([text, fn, theme]) => {
        const b = document.createElement("button");
        b.className = "mc-btn";
        b.textContent = text;
        b.onclick = fn;
        if (theme) b.classList.add(`mc-${theme}`);
        if (theme === "danger") b.classList.add("mc-danger");
        row.appendChild(b);
    });
    return row;
}

function mountBulkBar(handlers: BulkBarHandlers): HTMLElement | null {
    const form = findMessageForm();
    if (!form) return null;
    if (el(BAR_ID)) return el(BAR_ID);

    const ROW_COLORS: readonly ButtonDef[] = [
        ["🟢 Green", () => handlers.onSelectByType("green"), "green"],
        ["🟡 Yellow", () => handlers.onSelectByType("yellow"), "yellow"],
        ["🔵 Blue", () => handlers.onSelectByType("blue"), "blue"],
        ["🔴 Red", () => handlers.onSelectByType("red"), "red"],
    ];
    const ROW_TYPES: readonly ButtonDef[] = [
        ["⚠️ Warning", () => handlers.onSelectByType("misc"), "orange"],
        ["📨 Read", () => handlers.onSelectByType("mailRead"), "purple"],
        ["📩 Unread", () => handlers.onSelectByType("unread"), "blue"],
        ["💰 Trade", () => handlers.onSelectByType("trade"), "gold"],
        ["⚔ Support", () => handlers.onSelectByType("support"), "gray"],
    ];
    const ROW_ACTIONS: readonly ButtonDef[] = [
        ["📥 All", () => handlers.onSelectAll(), "all"],
        ["🧹 Clear", () => handlers.onClearSelection(), "clear"],
        ["💀 DELETE", () => handlers.onBulkDelete(), "danger"],
    ];

    const bar = document.createElement("div");
    bar.id = BAR_ID;
    bar.appendChild(createRow(ROW_COLORS));
    bar.appendChild(createRow(ROW_TYPES));
    bar.appendChild(createRow(ROW_ACTIONS));
    form.parentNode?.insertBefore(bar, form);

    return bar;
}

function mountSingleBar(handlers: SingleBarHandlers): HTMLElement | null {
    const deleteLink = document.querySelector<HTMLAnchorElement>(
        'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]',
    );
    if (!deleteLink) return null;
    if (el(SINGLE_BAR_ID)) return el(SINGLE_BAR_ID);

    const deleteWrapper = deleteLink.closest("div.smallButton");
    if (!deleteWrapper) return null;
    const actionRow = deleteWrapper.parentNode;
    if (!actionRow) return null;

    const bar = document.createElement("div");
    bar.id = SINGLE_BAR_ID;
    bar.appendChild(createRow([
        ["🗑️ Delete msg", () => handlers.onSingleDelete(), "danger"],
    ]));
    actionRow.parentNode?.insertBefore(bar, actionRow);
    return bar;
}

function addNavigationButtons(): void {
    const params = new URLSearchParams(location.search);
    if (params.get("s") !== "messages") return;
    if (document.querySelector("." + NAV_BTN_CLASS)) return;

    const leftImg = document.querySelector<HTMLImageElement>('td.left img[src*="arrow_left"]');
    const rightImg = document.querySelector<HTMLImageElement>('td.right img[src*="arrow_right"]');
    if (!rightImg) return;

    const rightTd = rightImg.closest("td.right");
    const rightLink = rightTd ? rightTd.querySelector<HTMLAnchorElement>("a[href]") : null;
    const nextHref = rightLink ? rightLink.getAttribute("href") : null;

    let prevHref: string | null = null;
    if (leftImg) {
        const leftTd = leftImg.closest("td.left");
        const leftLink = leftTd ? leftTd.querySelector<HTMLAnchorElement>("a[href]") : null;
        prevHref = leftLink ? leftLink.getAttribute("href") : null;
    }

    const predatBtn = document.querySelector<HTMLAnchorElement>('div.smallButton a[href*="forward_report"]');
    if (!predatBtn) return;
    const predatWrapper = predatBtn.closest("div.smallButton");
    const buttonRow = predatWrapper?.parentNode;
    if (!buttonRow || !predatWrapper) return;

    const saveBtn = document.getElementById("seed-spy-save-btn")?.closest("div.smallButton");

    function makeNavButton(label: string, href: string | null): HTMLDivElement {
        const container = document.createElement("div");
        container.className = "smallButton " + NAV_BTN_CLASS;
        const a = document.createElement("a");
        a.href = href ?? "#";
        a.style.cursor = href ? "pointer" : "default";
        const span = document.createElement("span");
        span.textContent = label;
        a.appendChild(span);
        container.appendChild(a);
        if (!href) {
            a.classList.add("mc-nav-disabled");
            a.addEventListener("click", (e) => e.preventDefault());
        }
        return container;
    }

    const prevBtn = makeNavButton("◀ Previous", prevHref);
    predatWrapper.before(prevBtn);

    const nextBtn = makeNavButton("Next ▶", nextHref);
    if (saveBtn) saveBtn.after(nextBtn);
    else buttonRow.appendChild(nextBtn);
}

// ── Delete ────────────────────────────────────────────────────────
function clickDeleteInForm(): boolean {
    const form = findMessageForm();
    if (!form) return false;
    const btn = form.querySelector<HTMLInputElement>('input[name="delete"]');
    if (!btn) return false;
    btn.click();
    return true;
}

function clickSingleDelete(): boolean {
    const deleteLink = document.querySelector<HTMLAnchorElement>(
        'div.smallButton a[href*="delete=1"], div.smallButton a[href*="delete="]',
    );
    if (!deleteLink) return false;
    deleteLink.click();
    return true;
}

// ── Cleanup ───────────────────────────────────────────────────────
function cleanup(): void {
    el(BAR_ID)?.remove();
    el(SINGLE_BAR_ID)?.remove();
    document.querySelectorAll("." + NAV_BTN_CLASS).forEach((e) => e.remove());
    el(STYLE_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: MessageCenterProAdapter = {
    findMessageForm,
    getRows,
    getId,
    getCheckbox,
    setCheckbox,
    applyCheckboxes,
    checkCheckboxForIds,
    detectType,
    mountBulkBar,
    mountSingleBar,
    addNavigationButtons,
    clickDeleteInForm,
    clickSingleDelete,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.messageCenterPro = adapter;