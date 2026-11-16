// packages/full-army-calc/full-army-calc-feature.ts
export { };

import type {
    AccordionStates,
    CountsMap,
    FullArmyCalcAdapter,
    PanelHandles,
    RecomputedState,
} from "./full-army-calc-adapter";
import { createI18n } from "../../core/src/i18n";
import { i18nTable } from "./full-army-calc-i18n";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: FullArmyCalcAdapter;
}

export interface FullArmyCalcFeature {
    tick(ctx?: unknown): void;
    toggle(): void;
    destroy(): void;
}

// ── Constants ─────────────────────────────────────────────────────
const SAVE_DEBOUNCE_MS = 250;
const STORAGE_PREFIX = "fullArmyCalc.";

// ── Data tables (feature-owned: business numbers) ────────────────
const UNIT_DATA: Readonly<Record<string, number>> = {
    "Templář": 0.22,
    "Zbrojnoš": 0.22,
    "Berserkr": 0.22,
    "Lučištník": 0.22,
    "Špión": 0.44,
    "Křižák": 0.90,
    "Černý rytíř": 1.33,
    "Beranidlo": 1.11,
    "Katapult": 1.76,
    "Hrabě": 22.00,
};

const CARGO_UNITS: Readonly<Record<string, number>> = {
    "Berserkr": 10,
    "Křižák": 80,
    "Černý rytíř": 50,
};

const ATTACK_UNITS: Readonly<Record<string, number>> = {
    "Farmářská domobrana": 20,
    "Templář": 100,
    "Zbrojnoš": 50,
    "Berserkr": 350,
    "Lučištník": 150,
    "Špión": 1,
    "Křižák": 900,
    "Černý rytíř": 600,
    "Beranidlo": 100,
    "Katapult": 500,
    "Hrabě": 100,
};

// ── Factory ───────────────────────────────────────────────────────
export function createFullArmyCalcFeature(
    { adapter }: FeatureDeps,
): FullArmyCalcFeature {
    const Storage = Core.Storage!;

    // i18n — single instance for this module; auto-detected language on first
    // visit, user override persists via Core.Storage under "fullArmyCalc.lang".
    const i18n = createI18n("fullArmyCalc", i18nTable);
    const t = i18n.t.bind(i18n);

    // Expose i18n for UI / future consumers
    getFeaturesReg().fullArmyCalcI18n = i18n;

    let saveTimer: ReturnType<typeof setTimeout> | null = null;
    let panelHandles: PanelHandles | null = null;
    let accordionStates: AccordionStates | null = null;

    // ── Storage keys ──────────────────────────────────────────
    const KEY_COUNTS = STORAGE_PREFIX + "armyCounts";
    const KEY_CARGO = STORAGE_PREFIX + "cargoCounts";
    const KEY_ATTACK = STORAGE_PREFIX + "attackCounts";
    const KEY_DYN = STORAGE_PREFIX + "dynCounts";
    const KEY_UI_OPEN = STORAGE_PREFIX + "uiOpen";
    const KEY_WALL = STORAGE_PREFIX + "wallLevel";
    const KEY_MONUMENT = STORAGE_PREFIX + "monument";
    const KEY_ACC_STATES = STORAGE_PREFIX + "accStates";

    // ── Save ──────────────────────────────────────────────────
    function collectCurrentState(): RecomputedState | null {
        return adapter.recomputeAll({
            wallBonuses: adapter.WALL_BONUSES,
            dynamicUnits: adapter.DYNAMIC_UNITS,
        });
    }

    function persistState(state: RecomputedState | null): void {
        if (!state) return;
        Storage.set(KEY_COUNTS, state.bodyCounts);
        Storage.set(KEY_CARGO, state.cargoCounts);
        Storage.set(KEY_ATTACK, state.attackCounts);
        Storage.set(KEY_DYN, state.dynCounts);
        Storage.set(KEY_WALL, state.wall);
        Storage.set(KEY_MONUMENT, state.monument);
    }

    function handleInput(): void {
        const state = collectCurrentState();
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
            saveTimer = null;
            persistState(state);
        }, SAVE_DEBOUNCE_MS);
    }

    function handleReset(): void {
        [KEY_COUNTS, KEY_CARGO, KEY_ATTACK, KEY_DYN].forEach((k) => {
            Storage.del(k);
        });
        handleInput();
    }

    function handleCopy(): void {
        const filled = adapter.scrapeAndFillDynCounts();
        if (!filled) {
            alert(t("copyNoTroops"));
            return;
        }
        handleInput();
    }

    function handleAccordionToggle(): void {
        if (accordionStates) {
            Storage.set(KEY_ACC_STATES, accordionStates);
        }
    }

    function handleClose(): void {
        Storage.set(KEY_UI_OPEN, false);
    }

    // ── Panel ─────────────────────────────────────────────────
    function ensurePanel(): void {
        if (panelHandles) return;

        accordionStates = Storage.get<AccordionStates>(KEY_ACC_STATES, {});
        const wasOpen = Storage.get<boolean>(KEY_UI_OPEN, false);

        panelHandles = adapter.mountPanel({
            unitData: { ...UNIT_DATA },
            cargoUnits: { ...CARGO_UNITS },
            attackUnits: { ...ATTACK_UNITS },
            wallBonuses: adapter.WALL_BONUSES,
            dynamicUnits: adapter.DYNAMIC_UNITS,

            savedState: {
                bodyCounts: Storage.get<CountsMap>(KEY_COUNTS, {}),
                cargoCounts: Storage.get<CountsMap>(KEY_CARGO, {}),
                attackCounts: Storage.get<CountsMap>(KEY_ATTACK, {}),
                dynCounts: Storage.get<CountsMap>(KEY_DYN, {}),
                wall: Storage.get<number>(KEY_WALL, 0),
                monument: Storage.get<boolean>(KEY_MONUMENT, false),
                accordionStates,
            },

            t,

            isOpenInitially: wasOpen,
            onAccordionToggle: handleAccordionToggle,
            onInput: handleInput,
            onReset: handleReset,
            onClose: handleClose,
            onCopy: handleCopy,
        });

        // Initial pass so totals render from saved state.
        adapter.recomputeAll({
            wallBonuses: adapter.WALL_BONUSES,
            dynamicUnits: adapter.DYNAMIC_UNITS,
        });
    }

    function toggle(): void {
        ensurePanel();
        if (!panelHandles) return;
        if (panelHandles.isVisible()) {
            panelHandles.hide();
            Storage.set(KEY_UI_OPEN, false);
        } else {
            panelHandles.show();
            Storage.set(KEY_UI_OPEN, true);
            adapter.recomputeAll({
                wallBonuses: adapter.WALL_BONUSES,
                dynamicUnits: adapter.DYNAMIC_UNITS,
            });
        }
    }

    // ── Tick ──────────────────────────────────────────────────
    function tick(_ctx?: unknown): void {
        const wasOpen = Storage.get<boolean>(KEY_UI_OPEN, false);
        if (!wasOpen) return;
        ensurePanel();
        panelHandles?.show();
    }

    // ── Destroy ───────────────────────────────────────────────
    function destroy(): void {
        if (saveTimer) {
            clearTimeout(saveTimer);
            saveTimer = null;
        }
        adapter.cleanup();
        panelHandles = null;
        accordionStates = null;
    }

    return { tick, toggle, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createFullArmyCalcFeature = createFullArmyCalcFeature;