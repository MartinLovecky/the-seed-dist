/* core/ui/context.js */
"use strict";

function buildContext() {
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