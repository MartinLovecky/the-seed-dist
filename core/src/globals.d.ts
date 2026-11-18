// core/src/globals.d.ts
import type {
    SeedLogger,
    StorageApi,
    IdentityApi,
    CSSApi,
    RouterApi,
    TowerApi,
} from "./types";
import type { ModulesApi } from "./modules";
import type { AdapterNamespace, FeaturesNamespace } from "./adapters";
import type { UIApi, BookShellApi } from "./ui-types";
import type { LocalAliasesPublicApi } from "../../packages/local-aliases/local-aliases-adapter";

declare global {
    interface Window {
        __SEED_CORE__?: {
            VERSION?: string;
            SEED?: SeedLogger;
            Storage?: StorageApi;
            Identity?: IdentityApi;
            Semaphore?: new (max: number) => {
                acquire(): Promise<void>;
                release(): void;
            };
            Modules?: ModulesApi;
            Adapter?: AdapterNamespace;
            Features?: FeaturesNamespace;
            Tower?: TowerApi;
            CSS?: CSSApi;
            __CSS_RAW?: string;
            __SEED_LocalAliases?: LocalAliasesPublicApi;
            UI?: UIApi;
            BookShell?: BookShellApi;
            Router?: RouterApi;
        };
        KES?: { log?: (...args: unknown[]) => void };
        __SEED_LocalAliases?: LocalAliasesPublicApi;
        __SEED_DEBUG__?: boolean;
    }

    const GM_xmlhttpRequest: (details: {
        method: string;
        url: string;
        headers?: Record<string, string>;
        data?: string;
        timeout?: number;
        onload?: (res: { status: number; responseText: string }) => void;
        onerror?: () => void;
        ontimeout?: () => void;
    }) => void;
}

export {};