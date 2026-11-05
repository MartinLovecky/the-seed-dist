// core/ui/tower.ts
export { };

import type { TowerApi, ModuleTowerDef } from "../src/types";

interface TowerEntry {
    side: "left" | "right";
    label: string;
    icon: string;
    onClick: () => void;
}

interface TowerInternal extends TowerApi {
    LEFT_ID: string;
    RIGHT_ID: string;
    STYLE_ID: string;
    MAX_SLOTS: number;
    buttons: Map<string, TowerEntry>;
    _renderScheduled: boolean;
    _scheduleRender(): void;
    _key(entry: { label: string; side?: string }): string;
    entries(side: "left" | "right"): TowerEntry[];
    ensureCSS(): void;
    _archSVG(filled: boolean): string;
    _makeWindow(entry: TowerEntry): HTMLDivElement;
    _makeEmptyWindow(): HTMLDivElement;
    _makeSeedBadge(): HTMLDivElement;
    _renderSide(containerId: string, side: "left" | "right"): void;
    render(): void;
    mount(): void;
    destroy(): void;
}

(function () {
    "use strict";

    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const Tower: TowerInternal = {
        LEFT_ID: "seed-tw-left",
        RIGHT_ID: "seed-tw-right",
        STYLE_ID: "seed-tw-style",
        MAX_SLOTS: 6,
        buttons: new Map<string, TowerEntry>(),
        _renderScheduled: false,

        _key({ label, side = "left" }: { label: string; side?: string }): string {
            return `${side}:${label}`;
        },

        register(opts: ModuleTowerDef): void {
            if (!opts?.label || typeof opts.onClick !== "function") return;

            const entry: TowerEntry = {
                side: opts.side === "right" ? "right" : "left",
                label: opts.label,
                icon: opts.icon || "\u00B7",
                onClick: opts.onClick,
            };

            const key = this._key(entry);
            if (this.buttons.has(key)) return;

            this.buttons.set(key, entry);
            this._scheduleRender();
        },

        unregister(label: string, side: string = "left"): void {
            const normalised: "left" | "right" = side === "right" ? "right" : "left";
            const key = `${normalised}:${label}`;
            this.buttons.delete(key);
            this._scheduleRender();
        },

        entries(side: "left" | "right"): TowerEntry[] {
            return [...this.buttons.values()].filter((b) => b.side === side);
        },

        _scheduleRender(): void {
            if (!this._renderScheduled) {
                this._renderScheduled = true;
                requestAnimationFrame(() => {
                    this.render();
                    this._renderScheduled = false;
                });
            }
        },

        ensureCSS(): void {
            // No-op: CSS is injected by core/ui/inject.ts
        },

        _archSVG(filled: boolean): string {
            const s1 = "#908878";
            const s2 = "#706458";
            const s3 = "#585048"; // eslint-disable-line @typescript-eslint/no-unused-vars
            const hi = "#b0a898";
            const rc = filled ? "#0c0804" : "#0a0804";
            return `<svg class="tw-svg" viewBox="0 0 58 50" xmlns="http://www.w3.org/2000/svg">
        <path d="M6,49 L6,22 Q6,8 18,3 Q25,0 29,0 Q33,0 40,3 Q52,8 52,22 L52,49 Z" fill="${rc}"/>
        <path d="M4,49 L4,22 Q4,6 17,1.5 Q24,-1 29,-1 Q34,-1 41,1.5 Q54,6 54,22 L54,49 L52,49 L52,22 Q52,8 40,3 Q33,0 29,0 Q25,0 18,3 Q6,8 6,22 L6,49 Z" fill="${s2}"/>
        <path d="M3,49 L3,22 Q3,5 17,1 Q24,-2 29,-2 Q34,-2 41,1 Q55,5 55,22 L55,49 L54,49 L54,22 Q54,6 41,1.5 Q34,-1 29,-1 Q24,-1 17,1.5 Q4,6 4,22 L4,49 Z" fill="${s1}"/>
        <path d="M2.5,49 L2.5,22 Q2.5,4.5 17,.5 Q24,-2.5 29,-2.5 Q34,-2.5 41,.5 Q55.5,4.5 55.5,22 L55.5,49 L55,49 L55,22 Q55,5 41,1 Q34,-2 29,-2 Q24,-2 17,1 Q3,5 3,22 L3,49 Z" fill="${hi}" opacity=".25"/>
        <line x1="29" y1="0" x2="29" y2="-2" stroke="${s1}" stroke-width="3" stroke-linecap="round"/>
        <rect x="26.5" y="-3.5" width="5" height="2.5" rx="1" fill="${s2}"/>
        ${!filled
                    ? `<path d="M8,49 L8,22 Q8,10 19,5 Q25,2 29,2 Q33,2 39,5 Q50,10 50,22 L50,49 Z" fill="#14100a" opacity=".88"/>
        <line x1="20" y1="7" x2="20" y2="49" stroke="rgba(60,40,20,.18)" stroke-width=".5"/>
        <line x1="36" y1="5" x2="36" y2="49" stroke="rgba(60,40,20,.12)" stroke-width=".5"/>`
                    : ""
                }
      </svg>`;
        },

        _makeWindow(entry: TowerEntry): HTMLDivElement {
            const w = document.createElement("div");
            w.className = "tw-win tw-on";
            w.title = entry.label;
            w.addEventListener("click", (e) => {
                e.stopPropagation();
                try {
                    entry.onClick();
                } catch (err) {
                    console.warn("[Tower]", err);
                }
            });
            w.innerHTML = this._archSVG(true);
            const g = document.createElement("div");
            g.className = "tw-glow";
            w.appendChild(g);
            const i = document.createElement("div");
            i.className = "tw-ico";
            i.textContent = entry.icon;
            w.appendChild(i);
            const s = document.createElement("div");
            s.className = "tw-sill";
            w.appendChild(s);
            const l = document.createElement("div");
            l.className = "tw-lbl";
            l.textContent = entry.label;
            w.appendChild(l);
            return w;
        },

        _makeEmptyWindow(): HTMLDivElement {
            const w = document.createElement("div");
            w.className = "tw-win";
            w.innerHTML = this._archSVG(false);
            const s = document.createElement("div");
            s.className = "tw-sill";
            w.appendChild(s);
            return w;
        },

        _makeSeedBadge(): HTMLDivElement {
            const b = document.createElement("div");
            b.className = "tw-badge";
            b.title = "The Seed \u2014 Settings";
            b.addEventListener("click", (e) => {
                e.stopPropagation();
                const f = document.getElementById("kes-fab");
                if (f) (f as HTMLElement).click();
            });
            b.innerHTML =
                '<span class="tw-badge-i">\u{1F331}</span><span class="tw-badge-t">THE SEED</span>';
            return b;
        },

        _renderSide(containerId: string, side: "left" | "right"): void {
            const topCls =
                side === "left" ? "lay_tower_left_top" : "lay_tower_right_top";
            const atkCls =
                side === "left"
                    ? "lay_tower_left_top_attack"
                    : "lay_tower_right_top_attack";
            const td =
                document.querySelector<HTMLTableCellElement>("td." + topCls) ||
                document.querySelector<HTMLTableCellElement>("td." + atkCls);
            if (!td) return;
            if (getComputedStyle(td).position === "static") {
                td.style.position = "relative";
            }
            let container = document.getElementById(containerId);
            if (!container) {
                container = document.createElement("div");
                container.id = containerId;
                container.className = "tw-container";
                td.appendChild(container);
            } else {
                container.innerHTML = "";
            }

            const entries = this.entries(side);
            const count = Math.min(entries.length, this.MAX_SLOTS);
            const frag = document.createDocumentFragment();
            for (let i = 0; i < count; i++) {
                frag.appendChild(this._makeWindow(entries[i]));
            }
            for (let i = 0; i < this.MAX_SLOTS - count; i++) {
                frag.appendChild(this._makeEmptyWindow());
            }
            if (side === "left") frag.appendChild(this._makeSeedBadge());
            container.appendChild(frag);
        },

        render(): void {
            this.ensureCSS();
            this._renderSide(this.LEFT_ID, "left");
            this._renderSide(this.RIGHT_ID, "right");
        },

        mount(): void {
            this.ensureCSS();
            this.render();
        },

        destroy(): void {
            const l = document.getElementById(this.LEFT_ID);
            const r = document.getElementById(this.RIGHT_ID);
            const s = document.getElementById(this.STYLE_ID);
            if (l) l.remove();
            if (r) r.remove();
            if (s) s.remove();
            this.buttons.clear();
        },
    };

    // Publish to both the global window (legacy) and the typed Core namespace.
    (window as unknown as { Tower: TowerInternal }).Tower = Tower;
    Core.Tower = Tower;
})();