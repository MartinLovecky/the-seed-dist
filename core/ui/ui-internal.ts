// core/ui/ui-internal.ts
import type { UIApi } from "../src/ui-types";
import type { ModuleDefinition } from "../src/modules";

export interface UIToggleCb {
    (): void;
}

export interface UIInternal extends UIApi {
    // ── Mutable runtime state ───────────────────────────────────
    isOpen: boolean;
    currentChapter: number;

    // Search / filter state used by chapters that expose a list.
    _dmSearch: string;
    _dmFilter: string;
    _dmInitialized: boolean;
    _scSearch: string;
    _scChip: string;
    _scStatus: "all" | "enabled" | "disabled";
    _scKeyHandler?: ((e: KeyboardEvent) => void) | null;

    // ── SVG helpers (consumed by chapters) ──────────────────────
    _cornerSVG(): string;
    _runeSVG(size?: number, opacity?: number): string;
    _ornamentSVG(): string;
    _shieldSVG(): string;

    // ── Chapter hooks (overridden by the chapters mixin) ────────
    _renderChapter(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderModulesSpread(
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderComingSoon(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _refreshDataManagementList(): void;
    _updateModuleToggles(container: HTMLElement): void;
    _updateIdWarning(): void;

    // ── Per-chapter renderers (installed by Chapter-1..5) ──────
    _renderMarketPresets(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderBobBuilder(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderLanguage(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderDataManagement(
        chapter: number,
        updateCbs: UIToggleCb[],
        totalEl: HTMLElement,
    ): HTMLElement;
    _renderDataManagementKeys(container: HTMLElement): void;

    // ── Chapter I helpers ───────────────────────────────────────
    _makeModItem(
        m: ModuleDefinition,
        updateCbs: UIToggleCb[],
    ): HTMLElement;
    _makeGroup(
        grp: {
            ids: string[];
            label: string;
            rune?: string;
            cols?: number;
            note?: string;
        },
        updateCbs: UIToggleCb[],
    ): HTMLElement | null;
    _renderModuleList(container: HTMLElement): void;
}