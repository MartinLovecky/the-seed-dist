// core/src/context.ts
export { };

export interface RouterContext {
    url: string;
    path: string;
    search: string;
    hash: string;
    s: string;
    m: string;
    inta: string;
    id: string;
}

export function buildContext(): RouterContext {
    const u = new URL(location.href);
    return {
        url: location.href,
        path: location.pathname,
        search: location.search,
        hash: location.hash,
        s: u.searchParams.get("s") || "",
        m: u.searchParams.get("m") || "",
        inta: u.searchParams.get("inta") || "",
        id: u.searchParams.get("id") || "",
    };
}

/**
 * The set of fields that define a "page". If this changes, the router
 * re-runs every module. Keep in sync with RouterContext if new route
 * params are added.
 */
export function ctxKey(ctx: RouterContext): string {
    return `${ctx.s || ""}|${ctx.m || ""}|${ctx.inta || ""}|${ctx.id || ""}`;
}