// core/src/ui-types.ts
export interface UIApi {
    // ── Identity ────────────────────────────────────────────────
    rootId: string;
    cssId: string;

    // ── Runtime state (read-only for external callers) ──────────
    readonly isOpen: boolean;
    readonly currentChapter: number;

    // ── Lifecycle ───────────────────────────────────────────────
    ensureCSS(): void;
    mount(): void;
    open(): void;
    close(): void;
    render(): void;
    _flipTo(chapter: number): void;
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
    darkPage(opts: { children: HTMLElement[]; nav: BookShellNavOpts }): HTMLElement;
}