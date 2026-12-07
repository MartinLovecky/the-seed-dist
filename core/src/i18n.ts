// core/src/i18n.ts
export { };
import type { StorageApi } from "./types";
// ── Public types ──────────────────────────────────────────────────
export type Lang = "en" | "cs";
export type LangSetting = Lang | "auto";
export type I18nValue = string | ((...args: never[]) => string);

type I18nShape<T> = { [K in keyof T]: I18nValue };

export interface I18nTable<T extends I18nShape<T>> {
    en: T;
    cs: T;
}

export interface I18n<T extends I18nShape<T>> {
    t<K extends keyof T>(
        key: K,
        ...args: T[K] extends (...a: infer A) => string ? A : never[]
    ): string;
    getLang(): Lang;
    setLang(lang: Lang): void;
    readonly strings: I18nTable<T>;
}

// ── Global default + registry ─────────────────────────────────────
const DEFAULT_KEY = "i18n.default";

interface RegistryEntry {
    moduleId: string;
    languages: Lang[];
    setLang(lang: Lang): void;
}

const registry = new Map<string, RegistryEntry>();

function storage(): StorageApi | undefined {
    return window.__SEED_CORE__?.Storage;
}

export function detectGameLang(): Lang {
    const htmlLang = document.documentElement.lang?.toLowerCase();
    if (htmlLang) {
        const primary = htmlLang.split("-")[0];
        if (primary === "cs" || primary === "en") return primary;
    }
    const h1 = document.querySelector("h1")?.textContent?.trim() ?? "";
    if (/^Player\b/i.test(h1)) return "en";
    if (/^Hráč(?!\p{L})/iu.test(h1)) return "cs";
    const host = location.hostname.toLowerCase();
    if (host.endsWith(".cz")) return "cs";
    if (host.endsWith(".com") || host.endsWith(".net")) return "en";
    return "en";
}

export function getGlobalDefaultLang(): LangSetting {
    const S = storage();
    if (!S) return "auto";
    const raw = S.get<string>(DEFAULT_KEY, "auto");
    return raw === "en" || raw === "cs" ? raw : "auto";
}

export function setGlobalDefault(lang: LangSetting): void {
    storage()?.set(DEFAULT_KEY, lang);
}

export function getRegisteredI18nModules(): string[] {
    return Array.from(registry.keys());
}

export function setModuleLangExternally(moduleId: string, lang: LangSetting): void {
    const entry = registry.get(moduleId);
    if (!entry) return;
    if (lang === "auto") {
        storage()?.del(`${moduleId}.lang`);
    } else {
        entry.setLang(lang);
    }
}

export function getModuleLangSetting(moduleId: string): LangSetting {
    const S = storage();
    if (!S) return "auto";
    const raw = S.get<string>(`${moduleId}.lang`, "");
    return raw === "en" || raw === "cs" ? raw : "auto";
}

export function effectiveModuleLang(moduleId: string): Lang {
    const override = getModuleLangSetting(moduleId);
    if (override !== "auto") return override;
    const global = getGlobalDefaultLang();
    if (global !== "auto") return global;
    return detectGameLang();
}

// ── Factory ───────────────────────────────────────────────────────
export function createI18n<T extends I18nShape<T>>(
    moduleId: string,
    table: I18nTable<T>,
): I18n<T> {
    const Core = window.__SEED_CORE__;
    if (!Core?.Storage) {
        throw new Error(`[i18n] Storage not loaded; cannot create i18n for "${moduleId}"`);
    }
    const Storage = Core.Storage;
    const langKey = `${moduleId}.lang`;

    function getLang(): Lang {
        const raw = Storage.get<string>(langKey, "");
        if (raw === "en" || raw === "cs") return raw;

        const global = getGlobalDefaultLang();
        if (global === "en" || global === "cs") return global;

        return detectGameLang();
    }

    function setLang(lang: Lang): void {
        if (lang === "cs" || lang === "en") {
            Storage.set(langKey, lang);
        }
    }

    function t<K extends keyof T>(
        key: K,
        ...args: T[K] extends (...a: infer A) => string ? A : never[]
    ): string {
        const lang = getLang();
        const dict = table[lang] ?? table.en;
        const val = dict[key];
        if (typeof val === "function") {
            return (val as (...a: unknown[]) => string)(...args);
        }
        if (val == null) return String(key);
        return val;
    }

    // Register once (idempotent — re-registration just overwrites)
    registry.set(moduleId, {
        moduleId,
        languages: ["cs", "en"],
        setLang,
    });

    return { t, getLang, setLang, strings: table };
}