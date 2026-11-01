// packages/blueprints/blueprint-schema.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});
    Core.Features = Core.Features || {};

    // ── Verze schématu ─────────────────────────────────────────
    // 1 = legacy (tuple/string steps, bez targetLevel)
    // 2 = kanonický objekt {build, level, targetLevel, repeat}
    const SCHEMA_VERSION = 2;

    // ── Pomocné ────────────────────────────────────────────────
    function isPlainObject(v) {
        return v != null && typeof v === "object" && !Array.isArray(v);
    }

    function clampInt(v, min, max, fallback) {
        let n = parseInt(v, 10);
        if (isNaN(n)) n = fallback;
        if (n < min) n = min;
        if (n > max) n = max;
        return n;
    }

    // ── Krok: validace ─────────────────────────────────────────
    function isStep(v) {
        return isPlainObject(v)
            && typeof v.build === "string"
            && v.build.length > 0
            && Number.isInteger(v.level)
            && v.level >= 1
            && Number.isInteger(v.targetLevel)
            && v.targetLevel >= v.level
            && typeof v.repeat === "boolean";
    }

    // ── Krok: normalizace z jakéhokoli tvaru ───────────────────
    // Přijímá: tuple [build, level, repeat, targetLevel?],
    //          objekt {build, level, targetLevel?, repeat?},
    //          string "build"
    // Vrací: kanonický objekt nebo null (nevalidní).
    function normalizeStep(raw, adapter) {
        if (raw == null) return null;

        let build, level, targetLevel, repeat = false;

        if (Array.isArray(raw)) {
            build = raw[0];
            level = raw[1];
            repeat = !!raw[2];
            targetLevel = raw[3];
        } else if (isPlainObject(raw)) {
            build = raw.build;
            level = raw.level;
            targetLevel = raw.targetLevel;
            repeat = !!raw.repeat;
        } else if (typeof raw === "string") {
            build = raw;
            level = 1;
        } else {
            return null;
        }

        build = String(build || "").trim();
        if (!build) return null;

        const max = adapter.getBuildingMaxLevel(build);
        if (!max || max < 1) return null; // neznámá budova

        const lvl = clampInt(level, 1, max, 1);
        let tgt = clampInt(targetLevel, 1, max, lvl);
        if (tgt < lvl) tgt = lvl;

        return { build, level: lvl, targetLevel: tgt, repeat };
    }

    // ── Kroky: normalizace pole ────────────────────────────────
    // Přijímá: string (JSON), array (čehokoli), null
    // Vrací: VŽDY array validních kroků (možná prázdný).
    function normalizeSteps(raw, adapter) {
        if (typeof raw === "string") {
            try { raw = JSON.parse(raw); }
            catch (e) {
                console.warn("[BlueprintSchema] steps string is not JSON:", e.message);
                return [];
            }
        }
        if (!Array.isArray(raw)) {
            if (raw != null) {
                console.warn("[BlueprintSchema] steps is not an array:", typeof raw);
            }
            return [];
        }
        return raw.map(s => normalizeStep(s, adapter)).filter(Boolean);
    }

    // ── Blueprint: validace ────────────────────────────────────
    function isBlueprint(v) {
        return isPlainObject(v)
            && typeof v.id === "string" && v.id.length > 0
            && typeof v.name === "string"
            && typeof v.notes === "string"
            && Array.isArray(v.steps)
            && v.steps.every(isStep);
    }

    // ── Blueprint: normalizace ─────────────────────────────────
    function normalizeBlueprint(raw, adapter) {
        if (!isPlainObject(raw)) return null;
        const id = typeof raw.id === "string" && raw.id ? raw.id : null;
        if (!id) return null;

        const now = Date.now();
        return {
            id,
            name: typeof raw.name === "string" && raw.name ? raw.name : "Blueprint",
            notes: typeof raw.notes === "string" ? raw.notes : "",
            steps: normalizeSteps(raw.steps, adapter),
            createdAt: Number.isFinite(raw.createdAt) ? raw.createdAt : now,
            updatedAt: Number.isFinite(raw.updatedAt) ? raw.updatedAt : now,
        };
    }

    // ── Mapa blueprintů: normalizace ───────────────────────────
    function normalizeBlueprintMap(raw, adapter) {
        if (!isPlainObject(raw)) return {};
        const out = {};
        for (const id of Object.keys(raw)) {
            const bp = normalizeBlueprint({ ...raw[id], id }, adapter);
            if (bp) out[id] = bp;
        }
        return out;
    }

    // ── Serializace pro disk/sync ──────────────────────────────
    // Kanonický objekt → to, co jde do storage.
    function serializeBlueprint(bp) {
        return {
            id: bp.id,
            name: bp.name,
            notes: bp.notes,
            steps: bp.steps.map(s => ({
                build: s.build,
                level: s.level,
                targetLevel: s.targetLevel,
                repeat: !!s.repeat,
            })),
            createdAt: bp.createdAt,
            updatedAt: bp.updatedAt,
        };
    }

    // ── Kompaktní export (BP1.<base64url>) ─────────────────────
    function toBase64Url(str) {
        const bytes = new TextEncoder().encode(str);
        let bin = "";
        for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function fromBase64Url(b64) {
        let s = b64.replace(/-/g, "+").replace(/_/g, "/");
        while (s.length % 4) s += "=";
        const bin = atob(s);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new TextDecoder().decode(bytes);
    }

    function encodeBlueprint(bp) {
        const payload = {
            n: String(bp.name || "Blueprint"),
            s: bp.steps.map(s => ({
                build: s.build,
                level: s.level,
                targetLevel: s.targetLevel,
                repeat: s.repeat ? 1 : 0,
            })),
        };
        return "BP1." + toBase64Url(JSON.stringify(payload));
    }

    // Vrací { ok, name, steps } nebo { ok:false, error }
    function decodeBlueprint(text, adapter) {
        const trimmed = String(text || "").trim();
        if (!trimmed) return { ok: false, error: "Empty input." };

        let raw = null;
        if (trimmed.startsWith("BP1.")) {
            try { raw = JSON.parse(fromBase64Url(trimmed.slice(4))); }
            catch (e) { return { ok: false, error: "Invalid compact string: " + e.message }; }
        } else {
            try { raw = JSON.parse(trimmed); }
            catch { return { ok: false, error: "Not a BP1 string and not valid JSON." }; }
        }

        if (raw == null) return { ok: false, error: "Empty payload." };

        let name = "Imported";
        let stepsRaw = null;

        if (Array.isArray(raw)) {
            stepsRaw = raw;
        } else if (isPlainObject(raw)) {
            if (typeof raw.n === "string" && raw.n) name = raw.n;
            else if (typeof raw.name === "string" && raw.name) name = raw.name;
            stepsRaw = raw.s != null ? raw.s : raw.steps;
        } else {
            return { ok: false, error: "Unsupported payload shape." };
        }

        const steps = normalizeSteps(stepsRaw, adapter);
        if (!steps.length) {
            return { ok: false, error: "No valid steps in payload." };
        }
        return { ok: true, name, steps };
    }

    // ── Migrace ────────────────────────────────────────────────
    // Přijímá cokoli z disku/syncu, vrací { version, blueprints }.
    function migrate(rawMap, adapter, storedVersion) {
        const version = Number.isInteger(storedVersion) ? storedVersion : 1;
        const map = isPlainObject(rawMap) ? rawMap : {};
        const blueprints = normalizeBlueprintMap(map, adapter);

        // Zde bys v budoucnu přidal migrateV1toV2 atd.
        // Pro v2 je normalizace sama migrací z v1.
        return { version: SCHEMA_VERSION, blueprints };
    }

    // ── Dev fixtures ───────────────────────────────────────────
    function runSelfCheck(adapter) {
        const fixtures = [
            null, undefined, 0, false, "",
            "garbage", "[]", "{}", "null",
            [], {},
            [["main", 5, 0]],
            [{ build: "main", level: 1 }],
            [{ build: "main", level: 1, targetLevel: 3, repeat: false }],
            [{ build: "unknown_building_xyz", level: 1 }],
            [null, undefined, "main", ["main", 2, 0]],
        ];
        let failed = 0;
        for (const f of fixtures) {
            let out;
            try { out = normalizeSteps(f, adapter); }
            catch (e) {
                console.error("[BlueprintSchema] normalizeSteps threw:", f, e);
                failed++;
                continue;
            }
            if (!Array.isArray(out)) {
                console.error("[BlueprintSchema] normalizeSteps did not return array:", f, out);
                failed++;
                continue;
            }
            for (const s of out) {
                if (!isStep(s)) {
                    console.error("[BlueprintSchema] invalid normalized step:", f, s);
                    failed++;
                }
            }
            // Idempotence
            const out2 = normalizeSteps(out, adapter);
            if (JSON.stringify(out) !== JSON.stringify(out2)) {
                console.error("[BlueprintSchema] not idempotent:", f, out, out2);
                failed++;
            }
        }
        if (failed === 0) {
            console.log("[BlueprintSchema] self-check passed ✓");
        } else {
            console.error(`[BlueprintSchema] self-check FAILED (${failed} errors)`);
        }
        return failed === 0;
    }

    // ── Export ─────────────────────────────────────────────────
    Core.Features.BlueprintSchema = {
        SCHEMA_VERSION,
        isStep,
        normalizeStep,
        normalizeSteps,
        isBlueprint,
        normalizeBlueprint,
        normalizeBlueprintMap,
        serializeBlueprint,
        encodeBlueprint,
        decodeBlueprint,
        migrate,
        runSelfCheck,
    };
})();