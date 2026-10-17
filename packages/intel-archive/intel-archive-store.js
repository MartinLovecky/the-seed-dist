// packages/intel-archive/intel-archive-store.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    /**
     * Shared intel storage.
     *
     * Owns the persisted shape of `intelSystem.intel` and `intelSystem.tags`,
     * including the v2 schema upgrade and the one-shot legacy migration from
     * pre-namespace raw keys.
     *
     * Both intel-system (map overlay) and intel-archive (browser) call
     * Core.Features.createIntelStore({ storage }) to get a store instance.
     * The instance is stateless — every call re-reads from storage — so it's
     * safe to create as many instances as you want.
     */

    const KEYS = Object.freeze({
        INTEL: "intelSystem.intel",
        TAGS: "intelSystem.tags",
        MIGRATED: "intelSystem.migrated",
        MIGRATED_V2: "intelSystem.migratedV2",
    });

    const SCHEMA_VERSION = 2;

    // ── Pure helpers ─────────────────────────────────────────

    /**
     * Parse "Barbar (523|411)" → [523, 411]. Returns [0, 0] on failure.
     */
    function parseCoord(name) {
        if (typeof name !== "string") return [0, 0];
        const m = name.match(/\((\d+)\|(\d+)\)/);
        if (!m) return [0, 0];
        return [parseInt(m[1], 10), parseInt(m[2], 10)];
    }

    /**
     * Coerce an incoming (possibly partial) intel record to schema v2.
     * Idempotent: a v2 record passes through unchanged (except for the
     * derived `totalUnits` being recomputed — cheap and safer than trusting
     * a stale value from storage).
     *
     * @param {string} vid
     * @param {object} raw
     * @param {string} fallbackTag - tag from the tag map, used when raw.tag is missing
     * @returns {object} v2 record
     */
    function upgradeRecord(vid, raw, fallbackTag = "") {
        if (!raw || typeof raw !== "object") raw = {};

        const units = Array.isArray(raw.units)
            ? raw.units.slice()
            : (typeof raw.units === "string"
                ? (() => { try { return JSON.parse(raw.units); } catch { return []; } })()
                : []);

        const totalUnits = units.reduce((a, b) => a + (Number(b) || 0), 0);

        return {
            v: SCHEMA_VERSION,

            villageId: String(raw.villageId || vid || ""),
            villageName: String(raw.villageName || ""),
            coord: Array.isArray(raw.coord) ? raw.coord.slice(0, 2) : parseCoord(raw.villageName),
            tag: String(raw.tag || fallbackTag || ""),

            reportedAt: raw.reportedAt || raw.timestamp || "",
            savedAt: Number(raw.savedAt) || 0,
            updatedAt: Number(raw.updatedAt) || Number(raw.savedAt) || 0,

            units,
            wallLevel: Number(raw.wallLevel) || 0,
            hasMemorial: Boolean(raw.hasMemorial),
            totalUnits,

            resources: {
                stone: Number(raw.resources?.stone) || 0,
                wood: Number(raw.resources?.wood) || 0,
                ore: Number(raw.resources?.ore) || 0,
                warehouse: Number(raw.resources?.warehouse) || 0,
            },

            buildings: Array.isArray(raw.buildings) ? raw.buildings.slice() : [],

            exportedAt: raw.exportedAt ? Number(raw.exportedAt) : undefined,
            notes: typeof raw.notes === "string" ? raw.notes : "",

            sourcePage: raw.sourcePage || "messages",
        };
    }

    // ── Factory ───────────────────────────────────────────────

    function createIntelStore({ storage } = {}) {
        if (!storage) throw new Error("createIntelStore: storage is required");

        // ── Raw map access ────────────────────────────────────
        function loadIntelMap() { return storage.get(KEYS.INTEL, {}) || {}; }
        function saveIntelMap(m) { storage.set(KEYS.INTEL, m); }
        function loadTagMap() { return storage.get(KEYS.TAGS, {}) || {}; }
        function saveTagMap(m) { storage.set(KEYS.TAGS, m); }

        // ── Per-record access ─────────────────────────────────
        function getIntel(vid) {
            const m = loadIntelMap();
            const raw = m[vid];
            if (!raw) return null;
            const fallbackTag = loadTagMap()[vid] || "";
            return upgradeRecord(vid, raw, fallbackTag);
        }

        function setIntel(vid, data) {
            const m = loadIntelMap();
            const fallbackTag = loadTagMap()[vid] || "";
            const normalized = upgradeRecord(vid, data, fallbackTag);

            // Keep tag map in sync — the map overlay reads from it directly.
            if (normalized.tag) {
                const tags = loadTagMap();
                tags[vid] = normalized.tag;
                saveTagMap(tags);
            }

            m[vid] = normalized;
            saveIntelMap(m);
        }

        function deleteIntel(vid) {
            const m = loadIntelMap();
            delete m[vid];
            saveIntelMap(m);
        }

        function getTag(vid) {
            return loadTagMap()[vid] || "";
        }

        function setTag(vid, tag) {
            const tags = loadTagMap();
            if (tag) tags[vid] = tag;
            else delete tags[vid];
            saveTagMap(tags);

            // Mirror into the intel record if one exists, so archive
            // filters see the fresh tag immediately.
            const m = loadIntelMap();
            if (m[vid]) {
                m[vid].tag = tag || "";
                m[vid].updatedAt = Date.now();
                saveIntelMap(m);
            }
        }

        function removeFromMap(vid) {
            deleteIntel(vid);
            setTag(vid, "");
        }

        // ── Aggregate helpers ─────────────────────────────────

        /**
         * Every record as a v2 object, sorted by savedAt desc (newest first).
         * Records are upgraded on read, so an older partial record from
         * mid-migration still renders correctly.
         */
        function allRecords() {
            const intel = loadIntelMap();
            const tags = loadTagMap();
            const out = [];
            for (const vid of Object.keys(intel)) {
                out.push(upgradeRecord(vid, intel[vid], tags[vid] || ""));
            }
            out.sort((a, b) => b.savedAt - a.savedAt);
            return out;
        }

        function countExported() {
            return allRecords().filter(r => !!r.exportedAt).length;
        }

        function countNew() {
            return allRecords().filter(r => !r.exportedAt).length;
        }

        // ── Migration ─────────────────────────────────────────

        /**
         * One-shot legacy migration from raw `intel_<vid>` / `tag_<vid>`
         * keys that predate the namespace system. Safe to call repeatedly
         * — the `intelSystem.migrated` flag gates the actual work.
         */
        function migrateLegacyRawKeys() {
            if (storage.get(KEYS.MIGRATED, false)) return 0;

            let moved = 0;
            try {
                const intel = loadIntelMap();
                const tags = loadTagMap();

                for (let i = localStorage.length - 1; i >= 0; i--) {
                    const k = localStorage.key(i);
                    if (!k) continue;
                    const m = k.match(/^(intel|tag)_(\d+)$/);
                    if (!m) continue;

                    const [, kind, vid] = m;
                    const v = localStorage.getItem(k);

                    if (kind === "intel" && v) {
                        try {
                            const parsed = JSON.parse(v);
                            if (!intel[vid]) intel[vid] = parsed;
                            moved++;
                        } catch { /* corrupt, skip */ }
                        localStorage.removeItem(k);
                    } else if (kind === "tag" && v) {
                        if (!tags[vid]) tags[vid] = v;
                        moved++;
                        localStorage.removeItem(k);
                    }
                }

                if (moved) {
                    saveIntelMap(intel);
                    saveTagMap(tags);
                    Core.SEED?.log?.(`[IntelStore] migrated ${moved} legacy raw keys`);
                }
                storage.set(KEYS.MIGRATED, true);
            } catch (e) {
                Core.SEED?.warn?.("[IntelStore] legacy migration failed:", e);
            }
            return moved;
        }

        /**
         * One-shot v1→v2 schema upgrade. Walks every record, runs it
         * through upgradeRecord, saves if anything changed. Idempotent —
         * gated by the `intelSystem.migratedV2` flag.
         */
        function migrateSchemaV2() {
            if (storage.get(KEYS.MIGRATED_V2, false)) return 0;

            let upgraded = 0;
            try {
                const intel = loadIntelMap();
                const tags = loadTagMap();
                const next = {};

                for (const vid of Object.keys(intel)) {
                    const before = intel[vid];
                    next[vid] = upgradeRecord(vid, before, tags[vid] || "");
                    if (!before || before.v !== SCHEMA_VERSION) upgraded++;
                }

                if (upgraded) {
                    saveIntelMap(next);
                    Core.SEED?.log?.(`[IntelStore] upgraded ${upgraded} records to v${SCHEMA_VERSION}`);
                }
                storage.set(KEYS.MIGRATED_V2, true);
            } catch (e) {
                Core.SEED?.warn?.("[IntelStore] v2 migration failed:", e);
            }
            return upgraded;
        }

        /**
         * Run both migrations. Each is a no-op after its flag is set, so
         * this is safe to call on every tick / every archive open.
         */
        function migrate() {
            migrateLegacyRawKeys();
            migrateSchemaV2();
        }

        // ── Public surface ────────────────────────────────────
        return {
            KEYS,
            SCHEMA_VERSION,

            // raw map access
            loadIntelMap,
            saveIntelMap,
            loadTagMap,
            saveTagMap,

            // per-record
            getIntel,
            setIntel,
            deleteIntel,
            getTag,
            setTag,
            removeFromMap,

            // aggregates
            allRecords,
            countExported,
            countNew,

            // migration
            migrate,
            migrateLegacyRawKeys,
            migrateSchemaV2,

            // pure helpers exposed on the instance too
            upgradeRecord,
            parseCoord,
        };
    }

    Core.Features = Core.Features || {};
    Core.Features.createIntelStore = createIntelStore;

    // Pure helpers, available without spinning up a store instance.
    // Adapters use these for on-the-fly normalization before render.
    Core.Features.intelStoreUtils = {
        parseCoord,
        upgradeRecord,
        SCHEMA_VERSION,
    };
})();