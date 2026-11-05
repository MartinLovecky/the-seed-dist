// core/src/i18n.ts
export { };

// ── Public types ──────────────────────────────────────────────────
export type Lang = "en" | "cs";

export type I18nValue = string | ((...args: never[]) => string);

/**
 * Constraint accepts both `interface` and `type` aliases.
 * (A plain `Record<string, I18nValue>` constraint rejects interfaces.)
 */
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
    const defaultLang: Lang = "en";

    function getLang(): Lang {
        const raw = Storage.get<string>(langKey, defaultLang);
        return raw === "cs" ? "cs" : "en";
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
        const dict = table[lang] ?? table[defaultLang];
        const val = dict[key];
        if (typeof val === "function") {
            return (val as (...a: unknown[]) => string)(...args);
        }
        if (val == null) return String(key);
        return val;
    }

    return { t, getLang, setLang, strings: table };
}