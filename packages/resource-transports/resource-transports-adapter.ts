// packages/resource-transports/resource-transports-adapter.ts
export { };

import { getAdapterReg } from "../../core/src/registry";
import type {
    ResourceTransportsAdapter, TransportRecord, TransportResources,
} from "./resource-transports-types";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

const STORAGE_PREFIX = "resourceTransports.item.";
const DEDUPE_TOLERANCE_MS = 5_000;

// ── Helpers ───────────────────────────────────────────────────────
function parseNumber(s: string | undefined | null): number {
    if (!s) return 0;
    const clean = s.replace(/[^\d]/g, "");
    return parseInt(clean, 10) || 0;
}

function parseDurationMs(s: string | undefined | null): number {
    if (!s) return 0;
    const m = s.match(/(\d+):(\d{2}):(\d{2})/);
    if (!m) return 0;
    const [, h, min, sec] = m;
    if (h === undefined || min === undefined || sec === undefined) return 0;
    return (parseInt(h, 10) * 3600 + parseInt(min, 10) * 60 + parseInt(sec, 10)) * 1000;
}

/**
 * Bezpečný výpočet času příjezdu bez použití Date() objektů.
 * Pracujeme pouze se sekundami od půlnoci a absolutním UNIX timestampem serveru.
 */
function parseArrival(text: string, serverTimestampSec: number): number {
    if (!text) return 0;
    const m = text.match(/(\d{1,2}):(\d{2}):(\d{2})/);
    if (!m) return 0;

    const [, h = '0', min = '0', sec = '0'] = m;
    const hours = parseInt(h, 10);
    const mins = parseInt(min, 10);
    const secs = parseInt(sec, 10);

    const arrivalSecondsOfDay = hours * 3600 + mins * 60 + secs;
    const serverSecondsOfDay = serverTimestampSec % 86400;

    let diffSeconds = arrivalSecondsOfDay - serverSecondsOfDay;

    // Pokud je čas příjezdu menší než čas serveru, dorazí to až zítra
    if (diffSeconds < 0) {
        diffSeconds += 86400;
    }

    return (serverTimestampSec + diffSeconds) * 1000;
}

function isValidRecord(v: unknown): v is TransportRecord {
    if (!v || typeof v !== "object") return false;
    const r = v as Record<string, unknown>;
    return (
        typeof r.id === "string" &&
        typeof r.targetVillageId === "string" &&
        typeof r.targetName === "string" &&
        typeof r.targetCoords === "string" &&
        typeof r.arrivalTimestamp === "number" &&
        typeof r.isDone === "boolean" &&
        r.resources != null && typeof r.resources === "object"
    );
}

function loadAll(): TransportRecord[] {
    const Storage = Core.Storage;
    if (!Storage) return [];

    const allKeys = Storage.keys();
    const itemKeys = allKeys.filter(k => k.includes(STORAGE_PREFIX));

    const records: TransportRecord[] = [];
    for (const fullKey of itemKeys) {
        const raw = localStorage.getItem(fullKey);
        if (!raw) continue;
        try {
            const parsed = JSON.parse(raw);
            if (isValidRecord(parsed)) {
                records.push(parsed);
            }
        } catch { /* ignore */ }
    }

    return records.sort((a, b) => a.arrivalTimestamp - b.arrivalTimestamp);
}

// ── Adapter ───────────────────────────────────────────────────────
const adapter: ResourceTransportsAdapter = {
    parseTransportPage(html, currentUrl) {
        try {
            const doc = new DOMParser().parseFromString(html, "text/html");

            const form = doc.querySelector('form[name="kingsage"]');
            if (!form) {
                return { ok: false, error: "No form[name='kingsage'] on page." };
            }

            const table = form.querySelector("table.borderlist");
            if (!table) {
                return { ok: false, error: "No table.borderlist inside form." };
            }

            // Defaultně 0
            let stone = 0, wood = 0, ore = 0;
            let targetX = 0, targetY = 0;

            // Získáme cílové souřadnice ze skrytých inputů (ty jsou spolehlivé)
            const sendX = form.querySelector('input[name="send_x"]') as HTMLInputElement | null;
            const sendY = form.querySelector('input[name="send_y"]') as HTMLInputElement | null;
            if (sendX) targetX = parseInt(sendX.value, 10) || 0;
            if (sendY) targetY = parseInt(sendY.value, 10) || 0;

            const rows = table.querySelectorAll("tr");
            const data: Record<string, string> = {};

            rows.forEach(row => {
                const th = row.querySelector("th");
                if (th) return;
                const tds = row.querySelectorAll("td");
                if (tds.length < 2) return;

                const td0 = tds[0];
                const td1 = tds[1];
                if (!td0 || !td1) return;
                const key = (td0.textContent || "").trim().replace(/:$/, "");
                const val = (td1.textContent || "").trim();
                if (key) data[key] = val;
                if (key === "Resources" || key === "Suroviny") {
                    const imgs = tds[1]?.querySelectorAll("img");
                    if (!imgs) return;
                    imgs.forEach(img => {
                        const title = img.getAttribute("title") || "";
                        // Projdeme textové uzly, které následují hned za obrázkem
                        let nextNode = img.nextSibling;
                        while (nextNode) {
                            if (nextNode.nodeType === Node.TEXT_NODE) {
                                // Odstraníme tečky a mezery (např. "5.000" -> "5000")
                                const numStr = (nextNode.textContent || "").replace(/[^\d]/g, "");
                                if (numStr) {
                                    const amount = parseInt(numStr, 10) || 0;

                                    // Přiřazení podle title atributu obrázku
                                    if (title === "Stone" || title === "Kámen") stone = amount;
                                    else if (title === "Wood" || title === "Dřevo") wood = amount;
                                    else if (title === "Ore" || title === "Železo") ore = amount;

                                    break; // Našli jsme číslo pro tento obrázek, jdeme na další
                                }
                            }
                            // Pokud narazíme na další obrázek a nenašli jsme číslo, končíme
                            if (nextNode.nodeType === Node.ELEMENT_NODE && (nextNode as Element).tagName === 'IMG') {
                                break;
                            }
                            nextNode = nextNode.nextSibling;
                        }
                    });
                }
                // ─────────────────────────────────────────────────────────
            });

            const pick = (...keys: string[]): string => {
                for (const k of keys) {
                    if (data[k] !== undefined) return data[k];
                }
                return "";
            };

            const destText = pick("Destination", "Cíl");
            const destMatch = destText.match(/(.+?)\s*\((\d+)\|(\d+)\)/);

            let targetName: string;
            let targetCoords: string;
            if (destMatch) {
                const [, name = "", x = "", y = ""] = destMatch;
                targetName = name.trim();
                targetCoords = `${x}|${y}`;
            } else {
                targetName = "(unknown)";
                targetCoords = `${targetX}|${targetY}`;
            }

            const donkeys = parseNumber(pick("Required donkeys", "Potřební osli", "Potrební osli"));
            const durationText = pick(
                "Duration of time (way there and way back)",
                "Doba trvání (cesta tam i zpět)",
                "Trvanie (cesta tam aj späť)",
            ) || "0:00:00";

            const arrivalText = pick("Arrival", "Příjezd", "Príchod");
            if (!arrivalText) {
                return {
                    ok: false,
                    error: `Missing "Arrival" key. Found keys: ${Object.keys(data).join(", ")}`,
                };
            }

            // ── Získání serverového času ──────────────
            let serverTimestamp = 0;
            const serverTimeEl = doc.querySelector("#servertime");
            if (serverTimeEl) {
                const timeAttr = serverTimeEl.getAttribute("time");
                if (timeAttr) serverTimestamp = parseInt(timeAttr, 10);
            }
            if (!serverTimestamp) {
                const liveEl = document.getElementById("servertime");
                if (liveEl) {
                    const timeAttr = liveEl.getAttribute("time");
                    if (timeAttr) serverTimestamp = parseInt(timeAttr, 10);
                }
            }
            if (!serverTimestamp) {
                serverTimestamp = Math.floor(Date.now() / 1000);
            }

            const arrivalTimestamp = parseArrival(arrivalText, serverTimestamp);
            if (!arrivalTimestamp) {
                return { ok: false, error: `Could not parse arrival time from "${arrivalText}"` };
            }

            // Zjistíme world speed pro reálný výpočet sentAt
            let worldSpeed = 1;
            try {
                const speedCache = Core.Storage?.get<Record<string, number>>("attacksFlagBanner.worldSpeed", {}) ?? {};
                const host = window.location.hostname;
                if (typeof speedCache[host] === "number" && speedCache[host] > 0) {
                    worldSpeed = speedCache[host];
                }
            } catch { /* ignore */ }

            const durationMs = parseDurationMs(durationText);
            const realDurationMs = durationMs / worldSpeed;
            const sentAt = arrivalTimestamp - realDurationMs;

            const playerText = pick("Player", "Hráč");

            let targetVillageId = "";
            try {
                const u = new URL(currentUrl);
                targetVillageId = u.searchParams.get("village") || "";
            } catch { /* ignore */ }

            const rec: TransportRecord = {
                id: `tr_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
                targetVillageId,
                targetName,
                targetCoords,
                targetPlayer: playerText,
                resources: { stone, wood, ore },
                donkeys,
                duration: durationText,
                arrivalTimestamp,
                savedAt: Date.now(),
                isDone: false,
                sentAt,
            };


            return { ok: true, record: rec };
        } catch (e) {
            console.error("[RT-ADAPTER] parseTransportPage() → EXCEPTION", e);
            return { ok: false, error: (e as Error).message || String(e) };
        }
    },

    load(): TransportRecord[] {
        return loadAll();
    },

    add(rec): boolean {
        const Storage = Core.Storage;
        if (!Storage) {
            console.warn("[RT-ADAPTER] add() → FAILED (no Storage)");
            return false;
        }

        const existing = loadAll();
        const dup = existing.some(t =>
            t.targetVillageId === rec.targetVillageId &&
            Math.abs(t.arrivalTimestamp - rec.arrivalTimestamp) <= DEDUPE_TOLERANCE_MS,
        );
        if (dup) {
            return false;
        }

        try {
            Storage.set(STORAGE_PREFIX + rec.id, rec);
            return true;
        } catch (e) {
            console.error("[RT-ADAPTER] add() → FAILED (Storage.set error)", e, rec);
            return false;
        }
    },

    remove(id): void {
        const Storage = Core.Storage;
        if (!Storage) return;
        Storage.del(STORAGE_PREFIX + id);
    },

    markDone(id): void {
        const Storage = Core.Storage;
        if (!Storage) return;
        const rec = loadAll().find(t => t.id === id);
        if (!rec) {
            console.warn("[RT-ADAPTER] markDone() → NOT FOUND", id);
            return;
        }
        Storage.set(STORAGE_PREFIX + id, { ...rec, isDone: true });
    },

    autoComplete(): number {
        const Storage = Core.Storage;
        if (!Storage) return 0;
        const records = loadAll();
        const now = Date.now();
        let n = 0;
        for (const t of records) {
            if (!t.isDone && t.arrivalTimestamp > 0 && t.arrivalTimestamp < now) {
                Storage.set(STORAGE_PREFIX + t.id, { ...t, isDone: true });
                n++;
            }
        }
        if (n > 0) {
            console.log("[RT-ADAPTER] autoComplete() → marked", n, "records as done");
        }
        return n;
    },

    purgeOld(): number {
        const Storage = Core.Storage;
        if (!Storage) return 0;
        const records = loadAll();
        const now = Date.now();
        let n = 0;
        for (const t of records) {
            // Smaž VŠECHNO, co je hotové, nebo už dorazilo
            if (t.isDone || t.arrivalTimestamp < now) {
                Storage.del(STORAGE_PREFIX + t.id);
                n++;
            }
        }
        if (n > 0) {
        }
        return n;
    },

    totals(): TransportResources {
        const out: TransportResources = { stone: 0, wood: 0, ore: 0 };
        for (const t of loadAll()) {
            if (t.isDone) continue;
            out.stone += t.resources.stone;
            out.wood += t.resources.wood;
            out.ore += t.resources.ore;
        }
        return out;
    },
};

// ── Publish ───────────────────────────────────────────────────────
const reg = getAdapterReg();
reg.KingAge ??= {};
reg.KingAge.resourceTransports = adapter;

export type { ResourceTransportsAdapter } from "./resource-transports-types";