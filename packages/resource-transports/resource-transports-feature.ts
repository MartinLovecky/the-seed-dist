// packages/resource-transports/resource-transports-feature.ts
export { };

import { getFeaturesReg } from "../../core/src/registry";
import type { I18n } from "../../core/src/i18n";
import type { ResourceTransportsStrings } from "./resource-transports-i18n";
import type { ResourceTransportsAdapter, TransportRecord } from "./resource-transports-types";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

export interface ResourceTransportsFeatureDeps {
    adapter: ResourceTransportsAdapter;
    i18n: I18n<ResourceTransportsStrings>;
}

export interface ResourceTransportsFeature {
    tick(ctx: { s?: string; m?: string; inta?: string }): void;
    destroy(): void;
    togglePanel(): void;
    openPanel(): void;
    closePanel(): void;
}

const PANEL_ID = "seed-resource-transports-panel";
const REFRESH_MS = 5_000;

function getServerNow(): number {
    const el = document.getElementById("servertime");
    if (!el) return Date.now();
    const timeAttr = el.getAttribute("time");
    if (!timeAttr) return Date.now();
    const serverTsSec = parseInt(timeAttr, 10);
    if (!serverTsSec) return Date.now();
    return (serverTsSec * 1000) + performance.now();
}

function parseDurationMs(s: string): number {
    if (!s) return 0;
    const m = s.match(/(\d+):(\d{2}):(\d{2})/);
    if (!m) return 0;
    return (parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10)) * 1000;
}

function formatRemaining(ms: number): string {
    if (ms <= 0) return "arriving";
    const totalSec = Math.floor(ms / 1000);
    const hours = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;

    if (hours > 0) return `${hours}h ${mins}m`;
    if (mins > 0) return `${mins}m ${secs}s`;
    return `${secs}s`;
}

export function createResourceTransportsFeature(
    { adapter, i18n }: ResourceTransportsFeatureDeps,
): ResourceTransportsFeature {
    let _panelMounted = false;
    let _destroyed = false;
    let _refreshTimer: ReturnType<typeof setInterval> | null = null;
    let _lastProcessedUrl = "";

    function ensurePanel(): HTMLElement | null {
        let panel = document.getElementById(PANEL_ID);
        if (panel) {
            _panelMounted = true;
            return panel;
        }

        panel = document.createElement("div");
        panel.id = PANEL_ID;
        panel.className = "seed-panel";
        panel.style.width = "560px";
        panel.style.display = "none";

        const saved = Core.Modules?.getModuleData<{ left: string; top: string } | null>(
            "resource-transports", "panelPos", null,
        );
        if (saved && typeof saved === "object" && saved.left && saved.top) {
            panel.style.left = saved.left;
            panel.style.top = saved.top;
        } else {
            panel.style.left = "120px";
            panel.style.top = "120px";
        }

        panel.innerHTML = `
            <div class="seed-panel__header" id="rt-hdr">
                <div class="seed-panel__title">${i18n.t("panelTitle")}</div>
                <div style="display: flex; align-items: center; gap: 8px;">
                    <button id="rt-purge" class="rt-btn rt-btn-header" title="${i18n.t("btnPurgeTitle")}">
                        🧹 ${i18n.t("btnPurge")}
                    </button>
                    <div class="seed-panel__close" id="rt-close">✕</div>
                </div>
            </div>
            <div class="seed-panel__body" id="rt-body"></div>
        `;

        document.body.appendChild(panel);

        const hdr = panel.querySelector("#rt-hdr") as HTMLElement;
        let drag = false, ox = 0, oy = 0;
        const onDown = (e: MouseEvent) => {
            if ((e.target as HTMLElement).id === "rt-close") return;
            drag = true;
            requestAnimationFrame(() => {
                const r = panel!.getBoundingClientRect();
                ox = e.clientX - r.left;
                oy = e.clientY - r.top;
            });
            e.preventDefault();
        };
        const onMove = (e: MouseEvent) => {
            if (!drag) return;
            panel!.style.left = (e.clientX - ox) + "px";
            panel!.style.top = (e.clientY - oy) + "px";
        };
        const onUp = () => {
            if (!drag) return;
            drag = false;
            Core.Modules?.setModuleData("resource-transports", "panelPos", {
                left: panel!.style.left,
                top: panel!.style.top,
            });
        };
        hdr.addEventListener("mousedown", onDown);
        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
        (panel as any)._rtDetachDrag = () => {
            hdr.removeEventListener("mousedown", onDown);
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        };

        panel.querySelector("#rt-close")?.addEventListener("click", closePanel);

        // Tlačítko Purge
        panel.querySelector("#rt-purge")?.addEventListener("click", () => {
            const count = adapter.load().filter(t => t.isDone || t.arrivalTimestamp < Date.now()).length;
            if (count === 0) {
                toast(i18n.t("nothingToPurge"));
                return;
            }
            const n = adapter.purgeOld();
            render();
            toast(i18n.t("purgeDone", n));
        });

        _panelMounted = true;
        return panel;
    }

    function render(): void {
        const body = document.getElementById("rt-body");
        if (!body) return;

        adapter.autoComplete();
        const transports = adapter.load();

        if (!transports.length) {
            body.innerHTML = `<div class="rt-empty">${i18n.t("empty")}</div>`;
            return;
        }

        const now = getServerNow();

        const RES_ICONS = {
            stone: "/img/res2.png",
            wood: "/img/res1.png",
            ore: "/img/res3.png",
            donkey: "/img/buildings/stable.png",
        };

        const rows = transports.map(t => {
            const isPast = t.arrivalTimestamp < now;
            const isDone = t.isDone || isPast;
            const arrivalDate = new Date(t.arrivalTimestamp);
            const arrivalStr = arrivalDate.toLocaleString(
                i18n.getLang() === "cs" ? "cs-CZ" : "en-US",
                { hour: "2-digit", minute: "2-digit" },
            );
            const agoMins = isPast ? Math.floor((now - t.arrivalTimestamp) / 60_000) : 0;

            const sentAt = t.sentAt ?? (t.arrivalTimestamp - parseDurationMs(t.duration));
            const totalMs = t.arrivalTimestamp - sentAt;
            const elapsedMs = now - sentAt;
            const progress = totalMs > 0
                ? Math.max(0, Math.min(100, (elapsedMs / totalMs) * 100))
                : 100;

            const remainingMs = Math.max(0, t.arrivalTimestamp - now);
            const remainingStr = formatRemaining(remainingMs);

            let progressClass = "";
            if (isDone || isPast) progressClass = "is-done";
            else if (progress > 80) progressClass = "is-imminent";

            let statusClass = "is-active";
            let statusText = "";
            if (t.isDone) {
                statusClass = "is-done";
                statusText = i18n.t("done");
            } else if (isPast) {
                statusClass = "is-arrived";
                statusText = i18n.t("statusArrived") + " · " + i18n.t("arrivedAgo", agoMins);
            } else {
                statusClass = "is-active";
                statusText = "⏳ " + remainingStr;
            }

            return `
                <tr class="rt-row ${isDone ? "is-done" : ""}">
                    <td>
                        <div class="rt-target-name">${esc(t.targetName)}</div>
                        <div class="rt-target-sub">${esc(t.targetCoords)} · ${esc(t.targetPlayer)}</div>
                        <div class="rt-progress ${progressClass}">
                            <div class="rt-progress-bar" style="width: ${progress.toFixed(1)}%"></div>
                        </div>
                    </td>
                    <td>
                        <div class="rt-res">
                            <span class="rt-res-item">
                                <img src="${RES_ICONS.stone}" alt="">
                                ${fmt(t.resources.stone)}
                            </span>
                            <span class="rt-res-item">
                                <img src="${RES_ICONS.wood}" alt="">
                                ${fmt(t.resources.wood)}
                            </span>
                            <span class="rt-res-item">
                                <img src="${RES_ICONS.ore}" alt="">
                                ${fmt(t.resources.ore)}
                            </span>
                        </div>
                        <div class="rt-donkeys">
                            <img src="${RES_ICONS.donkey}" alt="">
                            ${t.donkeys}
                        </div>
                    </td>
                    <td class="rt-arrival">${arrivalStr}</td>
                    <td>
                        <span class="rt-status ${statusClass}">${statusText}</span>
                    </td>
                    <td>
                        <div class="rt-actions">
                            ${!isDone ? `<button class="rt-btn-action rt-btn-done" data-id="${t.id}" title="${i18n.t("markDone")}">✓</button>` : ""}
                            <button class="rt-btn-action rt-btn-del" data-id="${t.id}" title="${i18n.t("remove")}">✕</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        const totals = adapter.totals();

        body.innerHTML = `
            <div class="rt-table-wrap">
                <table class="rt-table">
                    <thead>
                        <tr>
                            <th>${i18n.t("colTarget")}</th>
                            <th>${i18n.t("colResources")}</th>
                            <th>${i18n.t("colArrival")}</th>
                            <th>${i18n.t("colStatus")}</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                    <tfoot>
                        <tr class="rt-total-row">
                            <td colspan="1">
                                <span class="rt-total-label">
                                    ${i18n.t("totalRow")}
                                    <small>(${i18n.t("active")})</small>
                                </span>
                            </td>
                            <td colspan="4">
                                <div class="rt-total-res">
                                    <span class="rt-res-item">
                                        <img src="${RES_ICONS.stone}" alt="">
                                        ${fmt(totals.stone)}
                                    </span>
                                    <span class="rt-res-item">
                                        <img src="${RES_ICONS.wood}" alt="">
                                        ${fmt(totals.wood)}
                                    </span>
                                    <span class="rt-res-item">
                                        <img src="${RES_ICONS.ore}" alt="">
                                        ${fmt(totals.ore)}
                                    </span>
                                </div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;

        body.querySelectorAll(".rt-btn-done").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = (btn as HTMLElement).dataset.id;
                if (id) {
                    adapter.markDone(id);
                    render();
                }
            });
        });
        body.querySelectorAll(".rt-btn-del").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = (btn as HTMLElement).dataset.id;
                if (!id) return;
                const rec = adapter.load().find(t => t.id === id);
                if (!rec) return;
                if (!confirm(i18n.t("confirmRemove", rec.targetName))) return;
                adapter.remove(id);
                render();
            });
        });
    }

    function fmt(n: number): string {
        return n.toLocaleString(i18n.getLang() === "cs" ? "cs-CZ" : "en-US");
    }

    function esc(s: unknown): string {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c] as string));
    }

    function toast(msg: string): void {
        const body = document.getElementById("rt-body");
        if (!body) return;
        let t = body.querySelector(".rt-toast") as HTMLElement | null;
        if (!t) {
            t = document.createElement("div");
            t.className = "rt-toast";
            body.appendChild(t);
        }
        t.textContent = msg;
        t.classList.add("is-visible");
        setTimeout(() => t?.classList.remove("is-visible"), 1800);
    }

    function openPanel(): void {
        const p = ensurePanel();
        if (!p) return;
        p.style.display = "flex";
        render();
    }

    function closePanel(): void {
        const p = document.getElementById(PANEL_ID);
        if (p) p.style.display = "none";
    }

    function togglePanel(): void {
        const p = ensurePanel();
        if (!p) return;
        if (p.style.display === "none") openPanel();
        else closePanel();
    }

    function captureWhenReady(): void {
        const ctx = (window as any).buildContext?.();
        if (!ctx) return;
        if (ctx.s !== "build_market" || ctx.m !== "send" || ctx.inta !== "send") return;
        if (_lastProcessedUrl === ctx.url) return;

        const tryParse = (): boolean => {
            const form = document.querySelector('form[name="kingsage"]') as HTMLFormElement | null;
            if (!form) return false;

            const table = form.querySelector("table.borderlist");
            if (!table) return false;

            const text = table.textContent || "";
            if (!text.includes("Arrival") && !text.includes("Příjezd") && !text.includes("Príchod")) {
                return false;
            }

            const res1 = form.querySelector('input[name="send_res1"]') as HTMLInputElement | null;
            if (!res1 || !res1.value) return false;

            const result = adapter.parseTransportPage(document.documentElement.outerHTML, ctx.url);

            if (result.ok) {
                if (adapter.add(result.record)) {
                    Core.SEED?.log("[ResourceTransports] captured", result.record.targetName);
                    if (document.getElementById(PANEL_ID)?.style.display !== "none") {
                        render();
                    }
                }
                _lastProcessedUrl = ctx.url;
                return true;
            } else {
                Core.SEED?.warn("[ResourceTransports] parse failed:", result.error);
                _lastProcessedUrl = ctx.url;
                return true;
            }
        };

        if (tryParse()) return;

        const observer = new MutationObserver(() => {
            if (tryParse()) observer.disconnect();
        });
        observer.observe(document.body, { childList: true, subtree: true });

        setTimeout(() => observer.disconnect(), 15_000);
    }

    return {
        tick(ctx) {
            if (_destroyed) return;

            if (ctx.s === "build_market" && ctx.m === "send" && ctx.inta === "send") {
                requestAnimationFrame(() => setTimeout(captureWhenReady, 50));
            }

            if (!_refreshTimer) {
                _refreshTimer = setInterval(() => {
                    if (_destroyed) return;
                    adapter.autoComplete();
                    if (document.getElementById(PANEL_ID)?.style.display !== "none") {
                        render();
                    }
                }, REFRESH_MS);
            }
        },

        togglePanel,
        openPanel,
        closePanel,

        destroy() {
            _destroyed = true;
            if (_refreshTimer) { clearInterval(_refreshTimer); _refreshTimer = null; }
            const p = document.getElementById(PANEL_ID);
            if (p) {
                const detach = (p as any)._rtDetachDrag;
                if (detach) try { detach(); } catch { /* ignore */ }
                p.remove();
            }
            _panelMounted = false;
        },
    };
}

getFeaturesReg().createResourceTransportsFeature = createResourceTransportsFeature;