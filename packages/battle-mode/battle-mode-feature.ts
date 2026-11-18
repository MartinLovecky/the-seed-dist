// packages/battle-mode/battle-mode-feature.ts
export { };

import type {
    BattleModeAdapter,
    PanelHandles,
    VillageEntry,
} from "./battle-mode-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: BattleModeAdapter;
    fetchImpl: typeof fetch;
}

export interface BattleModeFeature {
    tick(ctx?: unknown): void;
    destroy(): void;
    togglePanel(): void;
}

interface RealNamesMap {
    [vid: string]: string;
}

// ── Constants ─────────────────────────────────────────────────────
const MOD_ID = "battleMode";
const STORAGE_PREFIX = "battleMode.";
const AUTO_CHECK_INTERVAL_MS = 30_000;
const RENAME_DELAY_MS = 150;

// ── Factory ───────────────────────────────────────────────────────
export function createBattleModeFeature(
    { adapter, fetchImpl }: FeatureDeps,
): BattleModeFeature {
    const Storage = Core.Storage!;

    let autoCheckTimer: ReturnType<typeof setInterval> | null = null;

    // ── Module data helpers (migrated to Core.Storage) ─────────
    function isBattleActive(): boolean {
        return Storage.get<boolean>(STORAGE_PREFIX + "active", false);
    }
    function setActive(flag: boolean): void {
        Storage.set(STORAGE_PREFIX + "active", !!flag);
    }
    function getDecoy(): string {
        return Storage.get<string>(STORAGE_PREFIX + "decoy", "");
    }
    function setDecoy(v: string): void {
        Storage.set(STORAGE_PREFIX + "decoy", v);
    }
    function loadRealNames(): RealNamesMap {
        const r = Storage.get<RealNamesMap>(STORAGE_PREFIX + "realNames", {});
        return r && typeof r === "object" && !Array.isArray(r) ? r : {};
    }
    function saveRealNames(map: RealNamesMap): void {
        Storage.set(STORAGE_PREFIX + "realNames", map);
    }

    // ── Alias engine access ────────────────────────────────────
    function getAliasAPI(): NonNullable<Window["__SEED_LocalAliases"]> | null {
        const api = window.__SEED_LocalAliases;
        if (!api) {
            Core.SEED?.warn(
                "[BattleMode] Local Aliases module is not loaded. " +
                "Battle Mode cannot function.",
            );
            return null;
        }
        return api;
    }

    // ── Server rename ──────────────────────────────────────────
    async function renameVillage(vid: string, newName: string): Promise<void> {
        const url = `/zjax.php?func=renamevillage&fclass=game&id=${vid}`;
        const body = new URLSearchParams({ name: newName }).toString();

        const response = await fetchImpl(url, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
        });

        if (!response.ok) {
            return renameVillageFallback(vid, newName);
        }

        const text = await response.text();
        try {
            const xml = new DOMParser().parseFromString(text, "text/xml");

            const errorNode = xml.querySelector("error");
            if (errorNode) {
                const errorMsg = errorNode.textContent;
                if (errorMsg && /premium/i.test(errorMsg)) {
                    return renameVillageFallback(vid, newName);
                }
                throw new Error(errorMsg ?? "unknown error");
            }

            const resultNode = xml.querySelector("result");
            if (resultNode) {
                const result = resultNode.textContent;
                if (result && /only_pa|premium/i.test(result)) {
                    return renameVillageFallback(vid, newName);
                }
            }

            return;
        } catch (e) {
            if (e instanceof Error && e.message && !/premium/i.test(e.message)) {
                throw e;
            }
            return renameVillageFallback(vid, newName);
        }
    }

    async function renameVillageFallback(vid: string, newName: string): Promise<void> {
        let body = new URLSearchParams({
            name: newName,
            _method: "PATCH",
        }).toString();
        let r = await fetchImpl(`/game/village/${vid}/changeName`, {
            method: "POST",
            credentials: "same-origin",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body,
        });
        if (!r.ok) {
            body = new URLSearchParams({ name: newName }).toString();
            r = await fetchImpl(`/game/village/${vid}/changeName`, {
                method: "PATCH",
                credentials: "same-origin",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body,
            });
            if (!r.ok) {
                let msg = `HTTP ${r.status}`;
                try {
                    const j = (await r.json()) as { error?: string };
                    msg = j.error ?? msg;
                } catch { /* ignore */ }
                throw new Error(msg);
            }
        }
    }

    // ── Activate / deactivate ──────────────────────────────────
    async function activate(decoyName: string, handles: PanelHandles | null): Promise<void> {
        if (!decoyName.trim()) return;

        const api = getAliasAPI();
        if (!api) {
            handles?.setStatus("Local Aliases module not active.", true);
            return;
        }

        handles?.setStatus("Fetching all villages from server...");

        const currentVid = new URLSearchParams(location.search).get("village");
        if (!currentVid) {
            handles?.setStatus("Cannot determine current village ID.", true);
            return;
        }

        let villages: VillageEntry[] = [];
        try {
            const res = await fetchImpl(`/?village=${currentVid}&s=info_player`, {
                credentials: "same-origin",
            });
            const html = await res.text();
            const settlementNav = Core.Adapter?.KingAge?.settlementNavigator;
            if (settlementNav) {
                villages = settlementNav.parsePlayerVillagesFromHtml(html);
            } else {
                const doc = new DOMParser().parseFromString(html, "text/html");
                doc.querySelectorAll<HTMLAnchorElement>('a[href*="s=info_village"][href*="id="]')
                    .forEach((a) => {
                        const vid = (a.getAttribute("href") ?? "").match(/[?&]id=(\d+)/)?.[1];
                        if (vid) villages.push({ vid, name: (a.textContent ?? "").trim() });
                    });
            }
        } catch {
            handles?.setStatus("Failed to fetch village list.", true);
            return;
        }

        if (!villages.length) {
            handles?.setStatus("No villages found on server.", true);
            return;
        }

        setDecoy(decoyName.trim());

        const realNames: RealNamesMap = {};
        for (const v of villages) {
            realNames[v.vid] = v.name;
            api.setAlias(v.vid, v.name);
        }
        saveRealNames(realNames);

        let done = 0;
        let errors = 0;
        const total = villages.length;

        for (const v of villages) {
            try {
                handles?.setStatus(`Renaming ${done + 1}/${total}…`);
                handles?.setProgress(done, total);
                await renameVillage(v.vid, decoyName.trim());
                done++;
            } catch (e) {
                errors++;
                done++;
                handles?.appendLog(`❌ ${v.name}: ${(e as Error).message}`);
            }

            if (done < total) {
                await new Promise<void>((r) => setTimeout(r, 350));
            }
        }

        setActive(true);
        handles?.setProgress(total, total);
        handles?.setStatus(
            `Battle Mode ON — ${total - errors} renamed${errors ? `, ${errors} failed` : ""}!`,
        );
        handles?.updateToggle(true);
        handles?.appendLog(
            `✅ Activated — ${total - errors}/${total} renamed to "${decoyName.trim()}"`,
        );
        setTimeout(() => location.reload(), 1200);
    }

    async function deactivate(handles: PanelHandles | null): Promise<void> {
        const api = getAliasAPI();
        if (!api) return;

        const realNames = loadRealNames();
        const vids = Object.keys(realNames);

        if (!vids.length) {
            setActive(false);
            handles?.setStatus("No saved names.");
            handles?.updateToggle(false);
            return;
        }

        let done = 0;
        let errors = 0;
        const total = vids.length;

        for (const vid of vids) {
            try {
                handles?.setStatus(`Restoring ${done + 1}/${total}…`);
                handles?.setProgress(done, total);
                await renameVillage(vid, realNames[vid]!);
                done++;
            } catch (e) {
                errors++;
                done++;
                handles?.appendLog(`❌ vid ${vid}: ${(e as Error).message}`);
            }
            if (done < total) {
                await new Promise<void>((r) => setTimeout(r, RENAME_DELAY_MS));
            }
        }

        for (const vid of vids) {
            api.removeAlias(vid);
        }

        setActive(false);
        saveRealNames({});
        handles?.setProgress(total, total);
        handles?.setStatus(
            `Battle Mode OFF — ${total - errors} restored${errors ? `, ${errors} failed` : ""}!`,
        );
        handles?.updateToggle(false);
        handles?.appendLog(`✅ Deactivated — ${total - errors}/${total} restored`);
        setTimeout(() => location.reload(), 1200);
    }

    // ── Auto-rename new villages ───────────────────────────────
    function checkForNewVillages(): void {
        if (!Core.Modules!.isEnabled(MOD_ID)) return;
        if (!isBattleActive()) return;

        const decoy = getDecoy();
        if (!decoy) return;

        const api = getAliasAPI();
        if (!api) return;

        const handles = panelHandles;
        const realNames = loadRealNames();
        const knownVids = new Set(Object.keys(realNames));

        for (const v of adapter.discoverVillages()) {
            if (knownVids.has(v.vid) || v.name === decoy) continue;

            realNames[v.vid] = v.name;
            saveRealNames(realNames);
            api.setAlias(v.vid, v.name);
            handles?.appendLog(`🆕 New "${v.name}" → "${decoy}"…`);
            void renameVillage(v.vid, decoy)
                .then(() => handles?.appendLog(`✅ Renamed`))
                .catch((e: Error) => handles?.appendLog(`❌ ${e.message}`));
        }
    }

    // ── Panel lifecycle ────────────────────────────────────────
    let panelHandles: PanelHandles | null = null;

    function ensurePanel(): void {
        if (panelHandles) return;

        panelHandles = adapter.mountPanel({
            isActive: isBattleActive,
            decoy: getDecoy(),

            onActivate: (decoyName) => activate(decoyName, panelHandles),
            onDeactivate: () => deactivate(panelHandles),
            onClose: () => { /* UI hides itself */ },

            loadPosition: () => {
                const pos = Storage.get<{ left?: string; top?: string } | null>(
                    STORAGE_PREFIX + "panelPos",
                    null,
                );
                if (!pos) return null;
                return { left: pos.left ?? "", top: pos.top ?? "" };
            },
            savePosition: (left, top) => {
                Storage.set(STORAGE_PREFIX + "panelPos", { left, top });
            },
        });
    }

    function togglePanel(): void {
        ensurePanel();
        if (!panelHandles) return;
        if (panelHandles.isVisible()) panelHandles.hide();
        else panelHandles.show();
    }

    // ── Tick ───────────────────────────────────────────────────
    let started = false;

    function tick(_ctx?: unknown): void {
        if (!started) {
            started = true;
            ensurePanel();

            autoCheckTimer = setInterval(
                checkForNewVillages,
                AUTO_CHECK_INTERVAL_MS,
            );
        }

        panelHandles?.updateToggle(isBattleActive());
    }

    // ── Destroy ────────────────────────────────────────────────
    function destroy(): void {
        if (autoCheckTimer) {
            clearInterval(autoCheckTimer);
            autoCheckTimer = null;
        }
        adapter.cleanup();
        panelHandles = null;
        started = false;
    }

    return { tick, destroy, togglePanel };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createBattleModeFeature = createBattleModeFeature;