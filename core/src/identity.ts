// core/src/identity.ts
export { };

import type { IdentityApi } from "./types";

/**
 * Keys that belong to device/player identity and must NEVER be
 * namespaced, migrated, imported, or cleared by the Storage API.
 * Single source of truth for `storage.ts` import/clear skips.
 */
export const IDENTITY_KEYS: ReadonlySet<string> = new Set([
  "SEED:deviceSecret",
  "SEED:gamePlayerId",
]);

(function () {
  "use strict";
  const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
  const { SEED } = Core;
  if (!SEED) {
    console.error("[Identity] SEED not loaded — aborting");
    return;
  }

  /**
   * Move every key from `oldNs` to `newNs`.
   *
   * Collision policy: if the target key already exists, we keep the
   * TARGET value and drop the source. This is intentional — the
   * caller (setPlayerId) only triggers this on an anon→real-id
   * transition, where the real-id bucket is authoritative.
   */
  function _migrateNamespace(oldNs: string, newNs: string): number {
    if (oldNs === newNs) return 0;

    const oldPrefix = `${SEED!.prefix}${oldNs}:`;
    const newPrefix = `${SEED!.prefix}${newNs}:`;

    const moves: Array<[string, string]> = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(oldPrefix)) {
        moves.push([k, newPrefix + k.slice(oldPrefix.length)]);
      }
    }

    for (const [from, to] of moves) {
      if (localStorage.getItem(to) == null) {
        localStorage.setItem(to, localStorage.getItem(from) ?? "");
      }
      localStorage.removeItem(from);
    }

    SEED!.log(`Migrated ${moves.length} keys ${oldNs} → ${newNs}`);
    return moves.length;
  }

  function emitIdentityChanged(): void {
    window.dispatchEvent(new CustomEvent("seed:identity-changed"));
  }

  const Identity: IdentityApi & {
    _deviceUid: string | null;
    _syncNamespace: string | null;
  } = {
    _deviceUid: null,
    _syncNamespace: null,

    reset(): void {
      localStorage.removeItem("SEED:gamePlayerId");
      localStorage.removeItem("SEED:deviceSecret");
      this._syncNamespace = null;
      this._deviceUid = null;
      emitIdentityChanged();
    },

    deviceUid(): string {
      if (this._deviceUid) return this._deviceUid;

      let secret = localStorage.getItem("SEED:deviceSecret");
      if (!secret) {
        secret = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        localStorage.setItem("SEED:deviceSecret", secret);
      }
      this._deviceUid = `dev:${secret}`;
      return this._deviceUid;
    },

    storedPlayerId(): string | null {
      const raw = localStorage.getItem("SEED:gamePlayerId");
      if (!raw) return null;
      // Only accept digits — rejects stale "anon" values
      return /^\d+$/.test(raw) ? raw : null;
    },

    syncNamespace(): string {
      if (this._syncNamespace) return this._syncNamespace;

      const world = location.hostname;
      const playerId = this.storedPlayerId();
      this._syncNamespace = `${world}:${playerId || "anon"}`;
      return this._syncNamespace;
    },

    setPlayerId(id: string): { oldNs: string; newNs: string; migrated: number } | null {
      const clean = String(id || "").trim();
      if (!/^\d+$/.test(clean)) return null;

      const world = location.hostname;
      const oldNs = this.syncNamespace();
      const newNs = `${world}:${clean}`;
      if (oldNs === newNs) return { oldNs, newNs, migrated: 0 };

      localStorage.setItem("SEED:gamePlayerId", clean);
      this._syncNamespace = null;

      const migrated = _migrateNamespace(oldNs, newNs);
      SEED!.log(`Player ID set to ${clean}, migrated ${migrated} keys`);
      emitIdentityChanged();
      return { oldNs, newNs, migrated };
    },

    clearPlayerId(): void {
      localStorage.removeItem("SEED:gamePlayerId");
      this._syncNamespace = null;
      emitIdentityChanged();
    },
  };

  Core.Identity = Identity;
})();