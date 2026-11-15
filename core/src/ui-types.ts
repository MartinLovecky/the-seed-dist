// core/src/ui-types.ts
//
// The public shape of the settings panel. Lives here (not in
// core/ui/ui-core.ts) so that `types.ts` can reference it without
// creating a cycle, and so that chapter mixins can consume it.
//
// Only `UIApi` is public. Concrete implementation state (caches,
// DOM handler references, flip timer, …) lives on the object but is
// not part of this contract — see `UIInternal` inside `ui-core.ts`.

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
    _scStatus: "all" | "enabled" | "disabled";
    _scKeyHandler?: ((e: KeyboardEvent) => void) | null;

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
        m: import("./modules").ModuleDefinition,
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

// ── BookShell (internal helper, published on Core.BookShell) ─────
export interface BookShellNavOpts {
    page: string;
    prev?: number | null;
    next?: number;
    nextDisabled?: boolean;
    home?: boolean;
    data?: boolean;
}

export interface BookShellBuildOpts {
    page: string;
    pageNum: number;
    title?: string;
    subtitle?: string;
    body(content: HTMLElement): void;
    prev?: number | null;
    next?: number;
    nextDisabled?: boolean;
    home?: boolean;
    data?: boolean;
}

export interface BookShellApi {
    _cornerInner: string | null;
    cornerInner(): string;
    decoratePage(page: HTMLElement, opts?: { rune?: boolean }): HTMLElement;
    page(side?: "l" | "r", opts?: { rune?: boolean }): HTMLElement;
    build(opts: BookShellBuildOpts): HTMLElement;
    nav(opts: BookShellNavOpts): HTMLElement;
    sizeBtn(): HTMLButtonElement;
    dataBtn(): HTMLButtonElement;
}