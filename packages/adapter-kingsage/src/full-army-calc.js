// packages/adapter-kingsage/scr/full-army-calc.js.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    const WRAPPER_ID = "army-calculator-wrapper";
    const CONTAINER_ID = "army-points-calculator";

    // ── Pure data tables (presentation-adjacent, adapter-owned) ────
    const UNIT_IMAGE_FILES = {
        "Farmářská domobrana": "unit_farmer.png",
        "Templář": "unit_spear.png",
        "Zbrojnoš": "unit_sword.png",
        "Berserkr": "unit_axe.png",
        "Lučištník": "unit_bow.png",
        "Špión": "unit_spy.png",
        "Křižák": "unit_light.png",
        "Černý rytíř": "unit_heavy.png",
        "Beranidlo": "unit_ram.png",
        "Katapult": "unit_kata.png",
        "Hrabě": "unit_snob.png",
    };

    const DYNAMIC_UNITS = [
        { name: "Domobrana", file: "unit_farmer.png", baseDef: 40 },
        { name: "Templář", file: "unit_spear.png", baseDef: 300 },
        { name: "Zbrojnoš", file: "unit_sword.png", baseDef: 100 },
        { name: "Berserkr", file: "unit_axe.png", baseDef: 70 },
        { name: "Lučištník", file: "unit_bow.png", baseDef: 400 },
        { name: "Špión", file: "unit_spy.png", baseDef: 10 },
        { name: "Křižák", file: "unit_light.png", baseDef: 200 },
        { name: "Černý rytíř", file: "unit_heavy.png", baseDef: 1500 },
        { name: "Beranidlo", file: "unit_ram.png", baseDef: 100 },
        { name: "Katapult", file: "unit_kata.png", baseDef: 400 },
        { name: "Hrabě", file: "unit_snob.png", baseDef: 300 },
    ];

    const WALL_BONUSES = [
        100, 105, 109, 114, 118, 123, 128, 133, 138, 143,
        149, 155, 161, 168, 174, 181, 188, 196, 204, 212, 220,
    ];

    const UNIT_KEY_MAP = {
        farmer: "Domobrana",
        spear: "Templář",
        sword: "Zbrojnoš",
        axe: "Berserkr",
        bow: "Lučištník",
        spy: "Špión",
        light: "Křižák",
        heavy: "Černý rytíř",
        ram: "Beranidlo",
        kata: "Katapult",
        snob: "Hrabě",
    };

    function getBaseUrl() {
        return `${window.location.origin}/img/units/`;
    }


    /**
     * Create an accordion section.
     *
     * @param {string} title
     * @param {string} id       - stable ID for persisted open/closed state
     * @param {string} contentHTML
     * @param {boolean} defaultOpen
     * @param {Object} state    - mutable object the caller persists
     * @param {Function} onToggle - (id, isOpen) => void
     */
    function createAccordion(title, id, contentHTML, defaultOpen, state, onToggle) {
        const isOpen = state[id] !== undefined ? state[id] : defaultOpen;

        const wrapper = document.createElement("div");
        wrapper.className = "acc-section";

        const header = document.createElement("div");
        header.className = "acc-header";

        const body = document.createElement("div");
        body.className = "acc-body";
        body.innerHTML = contentHTML;

        header.innerHTML = `<span class="acc-icon">${isOpen ? "▼" : "►"}</span> <span>${title}</span>`;
        body.style.display = isOpen ? "block" : "none";

        header.addEventListener("click", () => {
            const isHidden = body.style.display === "none";
            body.style.display = isHidden ? "block" : "none";
            header.querySelector(".acc-icon").textContent = isHidden ? "▼" : "►";
            state[id] = isHidden;
            if (onToggle) onToggle(id, isHidden);
        });

        wrapper.appendChild(header);
        wrapper.appendChild(body);
        return wrapper;
    }

    // ── Table HTML builders ────────────────────────────────────────
    function buildBodyTableHTML(savedCounts, unitData) {
        let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Body/ks</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
        for (const unit in unitData) {
            const val = savedCounts[unit] !== undefined ? savedCounts[unit] : 0;
            html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td class="cell-right">${unitData[unit].toFixed(2)}</td>
            <td><input type="number" min="0" value="${val}" class="unit-count" data-points="${unitData[unit]}"></td>
            <td class="unit-total cell-right">0.00</td>
        </tr>`;
        }
        html += `</tbody><tfoot>
        <tr class="total-row">
            <td colspan="3" class="cell-right">CELKEM BODŮ:</td>
            <td id="grand-total" class="cell-right">0.00</td>
        </tr>
    </tfoot></table>`;
        return html;
    }

    function buildCargoTableHTML(savedCargo, cargoUnits) {
        let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Nosnost</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
        for (const unit in cargoUnits) {
            const val = savedCargo[unit] !== undefined ? savedCargo[unit] : 0;
            html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td class="cell-center">${cargoUnits[unit]}</td>
            <td><input type="number" min="0" value="${val}" class="cargo-count" data-capacity="${cargoUnits[unit]}"></td>
            <td class="cargo-total cell-right">0</td>
        </tr>`;
        }
        html += `</tbody><tfoot>
        <tr class="total-row">
            <td colspan="2" class="cell-right">CELKEM:</td>
            <td id="grand-cargo-count">0</td>
            <td id="grand-cargo-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
        return html;
    }

    function buildAttackTableHTML(savedAttack, attackUnits) {
        let html = `<table><thead><tr><th class="col-icon">Icon</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;
        for (const unit in attackUnits) {
            const val = savedAttack[unit] !== undefined ? savedAttack[unit] : 0;
            html += `<tr data-unit-name="${unit}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${UNIT_IMAGE_FILES[unit]}"></td>
            <td><input type="number" min="0" value="${val}" class="attack-count" data-attack="${attackUnits[unit]}"></td>
            <td class="attack-total cell-right">0</td>
        </tr>`;
        }
        html += `</tbody><tfoot>
        <tr class="total-row">
            <td class="cell-center">CEL:</td>
            <td id="grand-attack-count">0</td>
            <td id="grand-attack-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
        return html;
    }

    function buildDynTableHTML(savedDyn, savedWall, savedMon) {
        let html = `
        <div class="dyn-controls-row">
            <button id="dyn-copy-btn">COPY</button>
            <img src="${window.location.origin}/img/buildings/wall.png" class="dyn-wall-icon" alt="">
            <select id="dyn-wall-level">`;

        for (let i = 0; i <= 20; i++) {
            html += `<option value="${i}" ${i == savedWall ? "selected" : ""}>Lv ${i}</option>`;
        }

        html += `</select>
            <label class="dyn-monument-label">
                <input type="checkbox" id="dyn-monument-toggle" ${savedMon ? "checked" : ""}> +110%
            </label>
        </div>
        <div class="dyn-bonus-display">
            Celkový bonus: <span id="dyn-total-bonus-pct">100</span> %
        </div>
        <table><thead><tr><th class="col-icon">Icon</th><th>Počet</th><th>Celkem</th></tr></thead><tbody>`;

        DYNAMIC_UNITS.forEach((u, idx) => {
            const val = savedDyn[u.name] !== undefined ? savedDyn[u.name] : 0;
            html += `<tr data-idx="${idx}" data-unit-name="${u.name}">
            <td class="unit-icon-cell"><img src="${getBaseUrl()}${u.file}" alt=""></td>
            <td><input type="number" min="0" value="${val}" class="dyn-unit-count"></td>
            <td class="dyn-unit-total cell-right">0</td>
        </tr>`;
        });

        html += `</tbody><tfoot>
        <tr class="total-row">
            <td class="cell-center">CEL:</td>
            <td id="dyn-grand-count">0</td>
            <td id="dyn-grand-total" class="cell-right">0</td>
        </tr>
    </tfoot></table>`;
        return html;
    }

    /**
     * Read every input in the panel, compute totals, write outputs.
     * Returns the raw numeric state — the feature uses this to persist.
     */
    function recomputeAll({ wallBonuses, dynamicUnits }) {
        const container = document.getElementById(CONTAINER_ID);
        if (!container) return null;

        // ── Body ───────────────────────────────────────────────
        let tBody = 0;
        const bodyCounts = {};
        container.querySelectorAll(".unit-count").forEach((inp) => {
            const val = parseInt(inp.value) || 0;
            const pts = parseFloat(inp.dataset.points) || 0;
            const unitName = inp.closest("tr").dataset.unitName;
            bodyCounts[unitName] = inp.value;
            inp.closest("tr").querySelector(".unit-total").textContent = (pts * val).toFixed(2);
            tBody += pts * val;
        });
        const grandTotal = document.getElementById("grand-total");
        if (grandTotal) grandTotal.textContent = tBody.toFixed(2);

        // ── Cargo ──────────────────────────────────────────────
        let tCargoC = 0, tCargo = 0;
        const cargoCounts = {};
        container.querySelectorAll(".cargo-count").forEach((inp) => {
            const val = parseInt(inp.value) || 0;
            const cap = parseInt(inp.dataset.capacity) || 0;
            const unitName = inp.closest("tr").dataset.unitName;
            cargoCounts[unitName] = inp.value;
            inp.closest("tr").querySelector(".cargo-total").textContent = cap * val;
            tCargoC += val;
            tCargo += cap * val;
        });
        const grandCargoCount = document.getElementById("grand-cargo-count");
        const grandCargoTotal = document.getElementById("grand-cargo-total");
        if (grandCargoCount) grandCargoCount.textContent = tCargoC;
        if (grandCargoTotal) grandCargoTotal.textContent = tCargo;

        // ── Attack ─────────────────────────────────────────────
        let tAtkC = 0, tAtk = 0;
        const attackCounts = {};
        container.querySelectorAll(".attack-count").forEach((inp) => {
            const val = parseInt(inp.value) || 0;
            const atk = parseInt(inp.dataset.attack) || 0;
            const unitName = inp.closest("tr").dataset.unitName;
            attackCounts[unitName] = inp.value;
            inp.closest("tr").querySelector(".attack-total").textContent =
                (atk * val).toLocaleString("cs-CZ");
            tAtkC += val;
            tAtk += atk * val;
        });
        const grandAtkCount = document.getElementById("grand-attack-count");
        const grandAtkTotal = document.getElementById("grand-attack-total");
        if (grandAtkCount) grandAtkCount.textContent = tAtkC.toLocaleString("cs-CZ");
        if (grandAtkTotal) grandAtkTotal.textContent = tAtk.toLocaleString("cs-CZ");

        // ── Dynamic defense ────────────────────────────────────
        const wallSelect = document.getElementById("dyn-wall-level");
        const monToggle = document.getElementById("dyn-monument-toggle");
        const bonusEl = document.getElementById("dyn-total-bonus-pct");

        let wall = 0;
        let monument = false;
        const dynCounts = {};

        if (wallSelect && monToggle && bonusEl) {
            const lvl = parseInt(wallSelect.value) || 0;
            const bonus = wallBonuses[lvl] + (monToggle.checked ? 110 : 0);
            bonusEl.textContent = bonus;

            wall = lvl;
            monument = monToggle.checked;

            let tDynC = 0, tDyn = 0;
            container.querySelectorAll(".dyn-unit-count").forEach((inp) => {
                const val = parseInt(inp.value) || 0;
                const idx = parseInt(inp.closest("tr").dataset.idx);
                const name = inp.closest("tr").dataset.unitName;
                dynCounts[name] = val;
                const score = Math.round(val * dynamicUnits[idx].baseDef * (bonus / 100));
                inp.closest("tr").querySelector(".dyn-unit-total").textContent =
                    score.toLocaleString("cs-CZ");
                tDynC += val;
                tDyn += score;
            });
            const dynGrandCount = document.getElementById("dyn-grand-count");
            const dynGrandTotal = document.getElementById("dyn-grand-total");
            if (dynGrandCount) dynGrandCount.textContent = tDynC.toLocaleString("cs-CZ");
            if (dynGrandTotal) dynGrandTotal.textContent = tDyn.toLocaleString("cs-CZ");
        }

        return {
            bodyCounts,
            cargoCounts,
            attackCounts,
            dynCounts,
            wall,
            monument,
        };
    }

    // ── COPY scraper (reads game page DOM) ─────────────────────────
    /**
     * Scrape the current page for unit counts and fill the dynamic-defense inputs.
     * Returns true if it filled anything.
     */
    function scrapeAndFillDynCounts() {
        const unitLinks = document.querySelectorAll('table.noborder a[href*="unit="]');
        if (unitLinks.length === 0) return false;

        document.querySelectorAll(".dyn-unit-count").forEach((i) => { i.value = 0; });

        unitLinks.forEach((link) => {
            const m = link.href.match(/unit=([^&]+)/);
            if (!m) return;
            const mapped = UNIT_KEY_MAP[m[1]];
            if (!mapped) return;

            const val = parseInt(link.parentElement.textContent.replace(/\./g, "").trim()) || 0;
            const inp = document.querySelector(
                `.acc-body tr[data-unit-name="${mapped}"] input.dyn-unit-count`
            );
            if (inp) inp.value = val;
        });

        return true;
    }

    // ── Panel mount ────────────────────────────────────────────────
    /**
     * Build the full panel. Returns handles.
     *
     * @param {Object} opts
     *   {
     *     unitData, cargoUnits, attackUnits, wallBonuses, dynamicUnits,
     *     savedState: { bodyCounts, cargoCounts, attackCounts, dynCounts, wall, monument, accordionStates },
     *     onAccordionToggle: (id, isOpen) => void,
     *     onInput: () => void,       // debounced save + recompute
     *     onReset: () => void,
     *     onClose: () => void,
     *     onCopy: () => void,
     *     isOpenInitially: boolean,
     *   }
     * @returns {Object} handles
     */
    function mountPanel(opts) {

        // Remove any stale panel first.
        document.getElementById(WRAPPER_ID)?.remove();

        const wrapper = document.createElement("div");
        wrapper.id = WRAPPER_ID;

        const container = document.createElement("div");
        container.id = CONTAINER_ID;
        container.style.display = opts.isOpenInitially ? "flex" : "none";

        // ── Header ─────────────────────────────────────────────
        const headerBar = document.createElement("div");
        headerBar.className = "ka-header-bar";
        headerBar.innerHTML = `
            <button id="calc-reset-btn" class="ka-btn ka-btn-reset" title="Vynulovat čísla">C</button>
            <span class="ka-title">👑 KINGSAGE PANEL</span>
            <button id="calc-close-btn" class="ka-btn ka-btn-close" title="Schovat">Zavřít</button>
        `;
        container.appendChild(headerBar);

        // ── Drag ───────────────────────────────────────────────
        let isDragging = false, currentX, currentY, initialX, initialY, xOffset = 0, yOffset = 0;

        const onDown = (e) => {
            if (e.target.tagName === "BUTTON") return;
            initialX = e.clientX - xOffset;
            initialY = e.clientY - yOffset;
            isDragging = true;
        };
        const onUp = () => { isDragging = false; };
        const onMove = (e) => {
            if (!isDragging) return;
            e.preventDefault();
            currentX = e.clientX - initialX;
            currentY = e.clientY - initialY;
            xOffset = currentX;
            yOffset = currentY;
            wrapper.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        };
        headerBar.addEventListener("mousedown", onDown);
        document.addEventListener("mouseup", onUp);
        document.addEventListener("mousemove", onMove);

        // ── Close / Reset ──────────────────────────────────────
        headerBar.querySelector("#calc-close-btn").addEventListener("click", () => {
            container.style.display = "none";
            opts.onClose();
        });
        headerBar.querySelector("#calc-reset-btn").addEventListener("click", () => {
            container.querySelectorAll('input[type="number"]').forEach((i) => { i.value = "0"; });
            opts.onReset();
        });

        // ── Body / Cargo / Attack / Defense accordions ─────────
        const accState = opts.savedState.accordionStates || {};

        container.appendChild(createAccordion(
            "📊 KALKULAČKA: BODY", "body",
            buildBodyTableHTML(opts.savedState.bodyCounts, opts.unitData),
            false, accState, opts.onAccordionToggle,
        ));

        container.appendChild(createAccordion(
            "📦 KALKULAČKA: NOSNOST", "nosnost",
            buildCargoTableHTML(opts.savedState.cargoCounts, opts.cargoUnits),
            false, accState, opts.onAccordionToggle,
        ));

        container.appendChild(createAccordion(
            "⚔️ KALKULAČKA: ÚTOK", "utok",
            buildAttackTableHTML(opts.savedState.attackCounts, opts.attackUnits),
            false, accState, opts.onAccordionToggle,
        ));

        container.appendChild(createAccordion(
            "🏰 KALKULAČKA: OBRANA", "obrana",
            buildDynTableHTML(opts.savedState.dynCounts, opts.savedState.wall, opts.savedState.monument),
            false, accState, opts.onAccordionToggle,
        ));

        // ── Legend ─────────────────────────────────────────────
        const legendDiv = document.createElement("div");
        legendDiv.className = "custom-legend-box";
        legendDiv.innerHTML = `
            <div class="legend-item"><span>🟣</span> <span>vip, priority, high value</span></div>
            <div class="legend-item"><span>🟠</span> <span>incoming, scout, raid, attack</span></div>
            <div class="legend-item"><span>🔴</span> <span>enemy, hostile</span></div>
            <div class="legend-item"><span>🟢</span> <span>ally, alliance</span></div>
            <div class="legend-item"><span>⚪</span> <span>neutral, farm</span></div>
            <div class="legend-item"><span>🔵</span> <span>anything else</span></div>`;
        container.appendChild(legendDiv);

        wrapper.appendChild(container);
        document.body.appendChild(wrapper);

        // ── COPY button ────────────────────────────────────────
        const copyBtn = document.getElementById("dyn-copy-btn");
        if (copyBtn) {
            copyBtn.addEventListener("click", () => opts.onCopy());
        }

        // ── Wall + monument listeners ──────────────────────────
        const wallSel = document.getElementById("dyn-wall-level");
        const monChk = document.getElementById("dyn-monument-toggle");
        if (wallSel) wallSel.addEventListener("change", opts.onInput);
        if (monChk) monChk.addEventListener("change", opts.onInput);

        // ── Generic input listeners ────────────────────────────
        container.querySelectorAll('input[type="number"]').forEach((input) => {
            input.addEventListener("input", opts.onInput);
        });

        return {
            wrapper,
            container,

            isVisible() { return container.style.display !== "none"; },
            show() { container.style.display = "flex"; },
            hide() { container.style.display = "none"; },

            /** Wipe all input values to 0 (used by reset). */
            zeroInputs() {
                container.querySelectorAll('input[type="number"]').forEach((i) => { i.value = "0"; });
            },

            /** Update the wall-level select. */
            setWall(level) {
                const sel = document.getElementById("dyn-wall-level");
                if (sel) sel.value = String(level);
            },

            /** Update the monument checkbox. */
            setMonument(on) {
                const chk = document.getElementById("dyn-monument-toggle");
                if (chk) chk.checked = !!on;
            },

            _detachDrag() {
                headerBar.removeEventListener("mousedown", onDown);
                document.removeEventListener("mouseup", onUp);
                document.removeEventListener("mousemove", onMove);
            },
        };
    }

    // ── Cleanup ────────────────────────────────────────────────────
    let _activeHandles = null;

    function setActiveHandles(h) { _activeHandles = h; }
    function getActiveHandles() { return _activeHandles; }

    function cleanup() {
        if (_activeHandles) {
            try { _activeHandles._detachDrag(); } catch { }
            _activeHandles = null;
        }
        document.getElementById(WRAPPER_ID)?.remove();
        document.getElementById(STYLE_ID)?.remove();
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.fullArmyCalc = {
        WRAPPER_ID,
        CONTAINER_ID,

        // constants (feature reuses for table-building)
        DYNAMIC_UNITS,
        WALL_BONUSES,
        mountPanel,

        // computation
        recomputeAll,

        // scrape
        scrapeAndFillDynCounts,

        // lifecycle
        setActiveHandles,
        getActiveHandles,
        cleanup,
    };
})();