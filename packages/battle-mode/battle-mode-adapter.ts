// packages/battle-mode/battle-mode-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Constants ─────────────────────────────────────────────────────
const PANEL_ID = "seed-bm-panel";

// ── Public types ──────────────────────────────────────────────────
export interface VillageEntry {
    vid: string;
    name: string;
}

export interface MountPanelOpts {
    isActive(): boolean;
    decoy: string;
    onActivate(decoyName: string): Promise<void>;
    onDeactivate(): Promise<void>;
    onClose(): void;
    loadPosition(): { left: string; top: string } | null;
    savePosition(left: string, top: string): void;
}

export interface PanelHandles {
    panel: HTMLDivElement;
    show(): void;
    hide(): void;
    isVisible(): boolean;
    updateToggle(active: boolean): void;
    setStatus(msg: string, err?: boolean): void;
    setProgress(done: number, total: number): void;
    appendLog(msg: string): void;
    detachDrag(): void;
}

export interface BattleModeAdapter {
    readonly PANEL_ID: string;
    discoverVillages(): VillageEntry[];
    mountPanel(opts: MountPanelOpts): PanelHandles | null;
    cleanup(): void;
}

// ── Helpers ───────────────────────────────────────────────────────
function elById(id: string): HTMLElement | null {
    return document.getElementById(id);
}

function esc(s: unknown): string {
    return String(s ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

// ── Village discovery ─────────────────────────────────────────────
function discoverVillages(): VillageEntry[] {
    const villages: VillageEntry[] = [];
    const seen = new Set<string>();

    function addVillage(vid: string | number, name: string): void {
        const id = String(vid);
        if (!/^\d+$/.test(id)) return;
        if (parseInt(id, 10) <= 0) return;
        if (/prémium|premium|rozbalovací/i.test(name)) return;
        if (seen.has(id)) return;
        seen.add(id);
        villages.push({ vid: id, name: (name || "").trim() });
    }

    // 1) Dropdown (native <select> or custom container)
    const dropdown =
        document.getElementById("village_drop_down") ??
        document.getElementById("container_village_drop_down");

    if (dropdown) {
        if (dropdown.tagName === "SELECT") {
            const sel = dropdown as HTMLSelectElement;
            for (const opt of Array.from(sel.options)) {
                if (opt.disabled) continue;
                addVillage(opt.value, opt.textContent ?? "");
            }
        } else {
            dropdown
                .querySelectorAll<HTMLAnchorElement>("a[href*='village=']")
                .forEach((a) => {
                    const vid = (a.getAttribute("href") ?? "").match(/[?&]village=(\d+)/)?.[1];
                    if (vid) addVillage(vid, a.textContent ?? "");
                });
        }
    }

    // 2) Fallback: overview table
    if (villages.length === 0) {
        const table = document.querySelector<HTMLTableElement>("table.borderlist");
        if (table) {
            table.querySelectorAll<HTMLTableRowElement>("tr").forEach((tr) => {
                const link = tr.querySelector<HTMLAnchorElement>("td:first-child a[href*='village=']");
                if (!link) return;
                const vid = (link.getAttribute("href") ?? "").match(/[?&]village=(\d+)/)?.[1];
                if (vid) addVillage(vid, link.textContent ?? "");
            });
        }
    }

    // 3) Last resort: any link with village= in href
    if (villages.length === 0) {
        document.querySelectorAll<HTMLAnchorElement>("a[href*='village=']").forEach((a) => {
            const href = a.getAttribute("href") ?? "";
            const vid = href.match(/[?&]village=(\d+)/)?.[1];
            if (vid) addVillage(vid, a.textContent ?? "");
        });
    }

    return villages;
}

// ── Panel mount ───────────────────────────────────────────────────
function mountPanel(opts: MountPanelOpts): PanelHandles | null {
    if (elById(PANEL_ID)) return null;

    const active = opts.isActive();
    const decoy = opts.decoy || "";

    const panel = document.createElement("div");
    panel.id = PANEL_ID;
    panel.style.display = "none";
    panel.innerHTML = `
        <div class="bm-hdr">
            <span class="bm-title">⚔ Battle Mode</span>
            <span class="bm-close" id="bm_close">✕</span>
        </div>
        <div class="bm-body">
            <div id="bm_toggle_wrap" class="bm-toggle-wrap ${active ? "on" : "off"}">
                <span id="bm_toggle_label" class="bm-toggle-label ${active ? "on" : "off"}">
                    ${active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off"}
                </span>
            </div>
            <div class="bm-row">
                <span class="bm-lbl">Decoy</span>
                <input id="bm_decoy" class="bm-input" value="${esc(decoy)}" placeholder="Enter fake name…" maxlength="25" ${active ? "disabled" : ""}>
            </div>
            <div class="bm-row is-actions">
                <button class="bm-btn ${active ? "" : "armed"}" id="bm_activate" ${active ? "disabled" : ""}>⚔ Activate</button>
                <button class="bm-btn ${active ? "danger" : ""}" id="bm_deactivate" ${active ? "" : "disabled"}>🛡 Deactivate</button>
            </div>
            <div class="bm-progress"><div id="bm_progbar" class="bm-progress-bar"></div></div>
            <div id="bm_status" class="bm-status"></div>
            <div id="bm_log" class="bm-log"></div>
            <div class="bm-hint">
                Activate: renames all settlements to the decoy. Your real names become local aliases.<br>
                Deactivate: restores all original names and clears aliases.
            </div>
        </div>`;
    document.body.appendChild(panel);

    const pos = opts.loadPosition();
    if (pos && pos.left && pos.top) {
        panel.style.left = pos.left;
        panel.style.top = pos.top;
        panel.style.right = "auto";
        panel.style.bottom = "auto";
    }

    // ── Dragging ──────────────────────────────────────────────
    const hdr = panel.querySelector<HTMLElement>(".bm-hdr");
    let dragging = false;
    let ox = 0;
    let oy = 0;

    const onDown = (e: MouseEvent): void => {
        if ((e.target as HTMLElement).id === "bm_close") return;
        dragging = true;
        const r = panel.getBoundingClientRect();
        ox = e.clientX - r.left;
        oy = e.clientY - r.top;
        e.preventDefault();
    };
    const onMove = (e: MouseEvent): void => {
        if (!dragging) return;
        panel.style.left = e.clientX - ox + "px";
        panel.style.top = e.clientY - oy + "px";
        panel.style.right = "auto";
    };
    const onUp = (): void => {
        if (!dragging) return;
        dragging = false;
        opts.savePosition(panel.style.left, panel.style.top);
    };
    hdr?.addEventListener("mousedown", onDown);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);

    // ── Close ─────────────────────────────────────────────────
    const closeBtn = panel.querySelector("#bm_close");
    closeBtn?.addEventListener("click", () => {
        panel.style.display = "none";
        opts.onClose();
    });

    // ── Action buttons ────────────────────────────────────────
    const activateBtn = panel.querySelector<HTMLButtonElement>("#bm_activate");
    const deactivateBtn = panel.querySelector<HTMLButtonElement>("#bm_deactivate");
    const decoyInput = panel.querySelector<HTMLInputElement>("#bm_decoy");
    if (!activateBtn || !deactivateBtn || !decoyInput) {
        throw new Error("[battleMode] panel is missing action buttons");
    }

    activateBtn.addEventListener("click", () => {
        void (async () => {
            const d = decoyInput.value.trim();
            if (!d) {
                setStatus("Enter a decoy name first.", true);
                return;
            }
            activateBtn.disabled = true;
            deactivateBtn.disabled = true;
            decoyInput.disabled = true;
            await opts.onActivate(d);
        })();
    });

    deactivateBtn.addEventListener("click", () => {
        void (async () => {
            if (!confirm(
                "Deactivate Battle Mode?\n\n" +
                "All settlements will be renamed back to their original names.",
            )) return;
            activateBtn.disabled = true;
            deactivateBtn.disabled = true;
            await opts.onDeactivate();
        })();
    });

    function setStatus(msg: string, err = false): void {
        const s = panel.querySelector("#bm_status");
        if (!s) return;
        s.textContent = msg;
        s.className = "bm-status" + (err ? " err" : "");
    }

    const handles: PanelHandles = {
        panel,
        show() { panel.style.display = "block"; },
        hide() { panel.style.display = "none"; },
        isVisible() { return panel.style.display !== "none"; },

        updateToggle(active: boolean) {
            const wrap = panel.querySelector("#bm_toggle_wrap");
            const lbl = panel.querySelector("#bm_toggle_label");
            if (wrap) wrap.className = "bm-toggle-wrap " + (active ? "on" : "off");
            if (lbl) {
                lbl.className = "bm-toggle-label " + (active ? "on" : "off");
                lbl.textContent = active ? "⚔ BATTLE MODE ACTIVE" : "🛡 Battle Mode Off";
            }
            activateBtn.disabled = active;
            activateBtn.className = "bm-btn " + (active ? "" : "armed");
            deactivateBtn.disabled = !active;
            deactivateBtn.className = "bm-btn " + (active ? "danger" : "");
            decoyInput.disabled = active;
        },

        setStatus,

        setProgress(done: number, total: number) {
            const b = panel.querySelector<HTMLElement>("#bm_progbar");
            if (b) b.style.width = (total ? (done / total) * 100 : 0) + "%";
        },

        appendLog(msg: string) {
            const log = panel.querySelector<HTMLElement>("#bm_log");
            if (!log) return;
            const d = document.createElement("div");
            d.className = "bm-log-line";
            d.textContent = msg;
            log.insertBefore(d, log.firstChild);
            while (log.children.length > 30 && log.lastChild) {
                log.removeChild(log.lastChild);
            }
        },

        detachDrag() {
            hdr?.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        },
    };

    _activeHandles = handles;
    return handles;
}

// ── Active handles + cleanup ──────────────────────────────────────
let _activeHandles: PanelHandles | null = null;

function cleanup(): void {
    if (_activeHandles) {
        try { _activeHandles.detachDrag(); } catch { /* ignore */ }
        _activeHandles = null;
    }
    elById(PANEL_ID)?.remove();
}

// ── Adapter object ────────────────────────────────────────────────
const adapter: BattleModeAdapter = {
    PANEL_ID,
    discoverVillages,
    mountPanel,
    cleanup,
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.battleMode = adapter;