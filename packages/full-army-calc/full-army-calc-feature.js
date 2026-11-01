// packages/full-army-calc/full-army-calc-feature.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const MOD_ID = "fullArmyCalc";
    const SAVE_DEBOUNCE_MS = 250;

    /**
     * Full Army Calculator — single-adapter feature.
     *
     * Owns: unit data tables (points/cargo/attack), storage keys, debounced
     * save, panel open/close state. Adapter owns DOM.
     */
    function createFullArmyCalcFeature({ adapter, storage }) {
        // ── Data tables (feature-owned — these are the *business* numbers) ──
        const unitData = {
            "Templář": 0.22, "Zbrojnoš": 0.22, "Berserkr": 0.22, "Lučištník": 0.22, "Špión": 0.44,
            "Křižák": 0.90, "Černý rytíř": 1.33, "Beranidlo": 1.11, "Katapult": 1.76, "Hrabě": 22.00,
        };
        const cargoUnits = {
            "Berserkr": 10, "Křižák": 80, "Černý rytíř": 50,
        };
        const attackUnits = {
            "Farmářská domobrana": 20, "Templář": 100, "Zbrojnoš": 50, "Berserkr": 350,
            "Lučištník": 150, "Špión": 1, "Křižák": 900, "Černý rytíř": 600,
            "Beranidlo": 100, "Katapult": 500, "Hrabě": 100,
        };

        // ── Storage keys ───────────────────────────────────────────
        const K = (suffix) => `ka_full_${suffix}`;
        const KEYS = {
            COUNTS: K("army_counts"),
            CARGO: K("cargo_counts"),
            ATTACK: K("attack_counts"),
            DYN: K("dyn_counts"),
            UI_OPEN: K("ui_open"),
            WALL: K("wall_level"),
            MONUMENT: K("monument"),
            ACC_STATES: K("acc_states"),
        };

        let saveTimer = null;
        let panelHandles = null;

        // ── Save ───────────────────────────────────────────────────
        function collectCurrentState() {
            return adapter.recomputeAll({
                wallBonuses: adapter.WALL_BONUSES,
                dynamicUnits: adapter.DYNAMIC_UNITS,
            });
        }

        function persistState(state) {
            if (!state) return;
            storage.set(KEYS.COUNTS, state.bodyCounts);
            storage.set(KEYS.CARGO, state.cargoCounts);
            storage.set(KEYS.ATTACK, state.attackCounts);
            storage.set(KEYS.DYN, state.dynCounts);
            storage.set(KEYS.WALL, state.wall);
            storage.set(KEYS.MONUMENT, state.monument);
        }

        function handleInput() {
            const state = collectCurrentState();
            if (saveTimer) clearTimeout(saveTimer);
            saveTimer = setTimeout(() => {
                saveTimer = null;
                persistState(state);
            }, SAVE_DEBOUNCE_MS);
        }

        function handleReset() {
            [KEYS.COUNTS, KEYS.CARGO, KEYS.ATTACK, KEYS.DYN].forEach((k) => storage.del(k));
            handleInput();
        }

        function handleCopy() {
            const filled = adapter.scrapeAndFillDynCounts();
            if (!filled) {
                alert("Nebylo nalezeno vojsko ke zkopírování.");
                return;
            }
            handleInput();
        }

        function handleAccordionToggle() {
            // accordion state lives in the object we passed in
            storage.set(KEYS.ACC_STATES, accordionStates);
        }

        function handleClose() {
            storage.set(KEYS.UI_OPEN, "0");
        }

        // ── Panel ──────────────────────────────────────────────────
        let accordionStates = null;

        function ensurePanel() {
            if (panelHandles) return;

            accordionStates = storage.get(KEYS.ACC_STATES, {}) || {};
            const wasOpen = storage.get(KEYS.UI_OPEN, "0") === "1";

            panelHandles = adapter.mountPanel({
                unitData,
                cargoUnits,
                attackUnits,
                wallBonuses: adapter.WALL_BONUSES,
                dynamicUnits: adapter.DYNAMIC_UNITS,

                savedState: {
                    bodyCounts: storage.get(KEYS.COUNTS, {}),
                    cargoCounts: storage.get(KEYS.CARGO, {}),
                    attackCounts: storage.get(KEYS.ATTACK, {}),
                    dynCounts: storage.get(KEYS.DYN, {}),
                    wall: storage.get(KEYS.WALL, 0),
                    monument: storage.get(KEYS.MONUMENT, false),
                    accordionStates,
                },

                isOpenInitially: wasOpen,
                onAccordionToggle: handleAccordionToggle,
                onInput: handleInput,
                onReset: handleReset,
                onClose: handleClose,
                onCopy: handleCopy,
            });

            adapter.setActiveHandles(panelHandles);

            // Initial pass so totals render from saved state.
            adapter.recomputeAll({
                wallBonuses: adapter.WALL_BONUSES,
                dynamicUnits: adapter.DYNAMIC_UNITS,
            });
        }

        function toggle() {
            ensurePanel();
            if (!panelHandles) return;
            if (panelHandles.isVisible()) {
                panelHandles.hide();
                storage.set(KEYS.UI_OPEN, "0");
            } else {
                panelHandles.show();
                storage.set(KEYS.UI_OPEN, "1");
                // Recompute in case counts changed elsewhere.
                adapter.recomputeAll({
                    wallBonuses: adapter.WALL_BONUSES,
                    dynamicUnits: adapter.DYNAMIC_UNITS,
                });
            }
        }

        // ── Tick ───────────────────────────────────────────────────
        function tick() {
            const wasOpen = storage.get(KEYS.UI_OPEN, "0") === "1";
            if (wasOpen && !panelHandles) {
                ensurePanel();
                panelHandles.show();
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy() {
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

    Core.Features = Core.Features || {};
    Core.Features.createFullArmyCalcFeature = createFullArmyCalcFeature;
})();