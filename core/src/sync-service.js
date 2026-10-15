// packages/core/src/sync-service.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    const { Storage, Identity } = Core;

    Core.SyncService = {
        cfg() {
            return {
                server: Storage.get("sync.server", ""),
                token: Storage.get("sync.token", ""),
                deviceUid: Identity.deviceUid(),
                world: Storage.get("sync.world", location.hostname),
                serverAccountId: Storage.get("sync.serverAccountId", null),
                version: Storage.get("sync.version", 0),
                enabled: Storage.get("sync.enabled", false),
                lastPush: Storage.get("sync.lastPush", 0),
                lastPull: Storage.get("sync.lastPull", 0),
            };
        },

        setCfg(patch) {
            for (const [k, v] of Object.entries(patch)) {
                Storage.set("sync." + k, v);
            }
        },

        isConfigured() {
            const c = this.cfg();
            return c.enabled && c.server && c.token;
        },

        _req(method, path, body) {
            const c = this.cfg();
            return new Promise((resolve, reject) => {
                GM_xmlhttpRequest({
                    method,
                    url: c.server.replace(/\/$/, "") + path,
                    headers: {
                        "Content-Type": "application/json",
                        ...(c.token ? { Authorization: "Bearer " + c.token } : {}),
                    },
                    data: body ? JSON.stringify(body) : undefined,
                    timeout: 15000,
                    onload: (res) => {
                        let parsed = null;
                        try { parsed = JSON.parse(res.responseText); } catch { }
                        if (res.status >= 200 && res.status < 300) resolve(parsed);
                        else reject(Object.assign(new Error("HTTP " + res.status), {
                            body: parsed,
                            status: res.status,
                        }));
                    },
                    onerror: () => reject(new Error("network error")),
                    ontimeout: () => reject(new Error("timeout")),
                });
            });
        },

        async register() {
            const c = this.cfg();
            if (!c.server) throw new Error("Set server URL first");
            const res = await this._req("POST", "/api/device/register", {
                uid: c.deviceUid,
                world: c.world,
                label: navigator.userAgent.slice(0, 60),
            });
            this.setCfg({
                token: res.token,
                serverAccountId: res.account_id,
                enabled: true,
            });
            return res;
        },

        async createLinkCode() {
            const res = await this._req("POST", "/api/link/create", {});
            return res.code;
        },

        async claimLinkCode(code) {
            const c = this.cfg();
            const res = await this._req("POST", "/api/link/claim", {
                code,
                uid: c.deviceUid,
                world: c.world,
                label: navigator.userAgent.slice(0, 60),
            });
            this.setCfg({
                token: res.token,
                serverAccountId: res.account_id,
                enabled: true,
            });
            return res;
        },

        async push() {
            if (!this.isConfigured()) throw new Error("Sync not configured");
            const c = this.cfg();
            const data = this._collect();
            const res = await this._req("POST", "/api/sync/push", {
                base_version: c.version,
                data,
            });
            this.setCfg({ version: res.version, lastPush: Date.now() });
            return res;
        },

        async pull() {
            if (!this.isConfigured()) throw new Error("Sync not configured");
            const c = this.cfg();
            const res = await this._req("GET", "/api/sync/pull?since=" + c.version);
            if (res.changed) {
                this._apply(res.data);
                this.setCfg({ version: res.version, lastPull: Date.now() });
            } else {
                this.setCfg({ lastPull: Date.now() });
            }
            return res;
        },

        async pushEntity(entity, items, since) {
            if (!this.isConfigured()) throw new Error("Sync not configured");
            return await this._req("POST", `/api/data/${entity}/push`, { since, items });
        },

        async pullEntity(entity, since) {
            if (!this.isConfigured()) throw new Error("Sync not configured");
            return await this._req("GET", `/api/data/${entity}/pull?since=${since}`);
        },

        _isExcludedKey(shortKey, prefixes) {
            for (const p of prefixes) {
                if (shortKey === p) return true;
                if (shortKey.startsWith(p + ".")) return true;
            }
            return false;
        },

        _collect() {
            const out = {};
            const currentPrefix = `${Core.SEED.prefix}${Identity.syncNamespace()}:`;
            const excluded = Core.EntitySync.ownedKeys();

            for (let i = 0; i < localStorage.length; i++) {
                const k = localStorage.key(i);
                if (!k) continue;
                if (!k.startsWith(currentPrefix)) continue;

                const shortKey = k.slice(currentPrefix.length);
                if (shortKey.startsWith("sync.")) continue;
                if (this._isExcludedKey(shortKey, excluded)) continue;
                out[k] = localStorage.getItem(k);
            }

            return out;
        },

        _apply(data) {
            const currentPrefix = `${Core.SEED.prefix}${Identity.syncNamespace()}:`;
            const excluded = Core.EntitySync.ownedKeys();

            for (const [k, v] of Object.entries(data)) {
                if (typeof v !== "string") continue;
                if (!k.startsWith(currentPrefix)) continue;

                const shortKey = k.slice(currentPrefix.length);
                if (this._isExcludedKey(shortKey, excluded)) continue;
                if (shortKey.startsWith("sync.")) continue;

                localStorage.setItem(k, v);
            }

            // Tell the host something changed on disk. main.js will decide what to
            // do (reload the page, invalidate caches, refresh UI, etc.).
            window.dispatchEvent(new CustomEvent("seed:sync-applied"));

            setTimeout(() => location.reload(), 200);
        },

        status() {
            const c = this.cfg();
            const auto = Storage.get("sync.auto", true);
            if (!c.enabled) return { state: "off", text: "Cloud sync disabled" };
            if (!c.server) return { state: "err", text: "No server URL" };
            if (!c.token) return { state: "err", text: "Device not registered" };
            const now = Date.now();
            const pushAgo = c.lastPush ? Math.round((now - c.lastPush) / 1000) + "s" : "never";
            const pullAgo = c.lastPull ? Math.round((now - c.lastPull) / 1000) + "s" : "never";
            const tag = auto ? "" : " · auto off";
            return {
                state: "ok",
                text: `v${c.version} · push ${pushAgo} · pull ${pullAgo}${tag}`,
            };
        },
    };
})();