// core/src/ui-types.ts
//
// The public shape of the settings panel. Lives here (not in
// core/ui/ui-core.ts) so that `types.ts` can reference it without
// creating a cycle, and so that chapter mixins can consume it.
//
// Only `UIApi` is public. Concrete implementation state (caches,
// DOM handler references, flip timer, …) lives on the object but is
// not part of this contract — see `UIState` inside `ui-core.ts`.

export interface UIToggleCb {
    (): void;
}

export interface UIApi {
    // ── Identity ────────────────────────────────────────────────
    rootId: string;
    cssId: string;

    // ── Runtime state ───────────────────────────────────────────
    isOpen: boolean;
    currentChapter: number;

    // Search / filter state used by chapters that expose a list.
    _dmSearch: string;
    _dmFilter: string;
    _dmInitialized: boolean;
    _scSearch: string;
    _scChip: string;

    // ── Lifecycle ───────────────────────────────────────────────
    ensureCSS(): void;
    mount(): void;
    open(): void;
    close(): void;
    render(): void;
    _flipTo(chapter: number): void;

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
}