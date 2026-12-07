// packages/bob-the-builder/bob-the-builder-feature.ts
export { };

import { getFeaturesReg } from "../../core/src/registry";
import type {
    BobFeature, BobFeatureDeps, BobOptions, BobState,
    BobBuilderStructure, BobContext, ResourceKey
} from "./bob-the-builder-types";

(function () {
    "use strict";
    window.__SEED_CORE__ ??= {};
    const SPEED_KEY = "bobTheBuilder.worldSpeed";
    const SPEED_FETCHED_KEY = "bobTheBuilder.speedFetched";
    const OPTS_KEY = "bobTheBuilder.opts";
    const UCS_KEY = "bobTheBuilder.ucs";
    const QUEUES_KEY = "bobTheBuilder.queues";
    const PANEL_POS_KEY = "bobTheBuilder.panelPos";
    const PANEL_OPEN_KEY = "bobTheBuilder.panelOpen";       // true = user last had it open
    const PANEL_CLOSED_KEY = "bobTheBuilder.panelUserClosed"; // true = user explicitly closed it

    const DEFAULT_OPTS: BobOptions = {
        showAllLinksInPA: true,
        showAllBuildings: false,
        showNumberOfDays: true,
        showMissingResourcesIncrementaly: true,
        showNumberInsteadOfTomorrow: false,
        removeAwesomePremiumButtons: false,
        highlightRow: true,
        automaticallyAddMiller: false,
        selectUCS: false,
        changeNotification: false,
        hideMaxLevelBuilding: false,
        dontRefreshOnFullQueue: false,
        shiftWindow: true,
        delayForRefresh: 5,
        forcedLanguage: "-",
        limitPremiumQueue: 0,
    };

    function createBobTheBuilderFeature({ adapter, storage, translations }: BobFeatureDeps): BobFeature {
        const {
            B, BUILDING_ORDER, SPRTR, ITEM_SPRTR, SETT_SPRTR,
            EXCL, NO_EXCL, AT_END, NO_SETT,
        } = adapter;

        const TRANSLATIONS = translations || {};
        let STRUCTURE: BobBuilderStructure = adapter.getStructure();

        // ── Options ────────────────────────────────────────────────
        function loadOptions(): BobOptions {
            const saved = storage.get<Partial<BobOptions>>(OPTS_KEY, {});
            return Object.assign({}, DEFAULT_OPTS, saved || {});
        }
        function saveOptions(opts: BobOptions): void {
            storage.set(OPTS_KEY, opts);
        }

        function loadPanelPos(): { left: string; top: string } | null {
            return storage.get<{ left: string; top: string } | null>(PANEL_POS_KEY, null);
        }
        function savePanelPos(left: string, top: string): void {
            storage.set(PANEL_POS_KEY, { left, top });
        }
        let _panelUserClosed = false;
        function isPanelWanted(): boolean {
            // Only reopen automatically if the user hasn't explicitly closed it.
            if (_panelUserClosed) return false;
            if (storage.get<boolean>(PANEL_CLOSED_KEY, false) === true) return false;
            return true;
        }

        function ensureQueuePanelMounted(): void {
            if (!isPanelWanted()) {
                const existing = document.getElementById("seed-bob-queue-panel");
                if (existing) existing.style.display = "none";
                return;
            }
            const existing = document.getElementById("seed-bob-queue-panel");
            if (existing) {
                if (existing.style.display === "none") existing.style.display = "flex";
                return;
            }
            adapter.mountQueuePanel?.({
                handlers: {
                    onSavePosition: (left, top) => savePanelPos(left, top),
                    onClose: () => {
                        _panelUserClosed = true;
                        storage.set(PANEL_CLOSED_KEY, true);
                        storage.set(PANEL_OPEN_KEY, false);
                    },
                },
                savedPos: loadPanelPos(),
            });
            storage.set(PANEL_OPEN_KEY, true);
        }

        function getDelayForRefreshMs(opts: BobOptions): number {
            const mins = Math.max(1, parseInt(String(opts.delayForRefresh), 10) || 5);
            return mins * 60 * 1000 + Math.round(30 * 1000 * (2 * Math.random() - 1));
        }

        // ── World speed cache ──────────────────────────────────────
        function getCachedWorldSpeed(): number {
            const cache = storage.get<Record<string, number>>(SPEED_KEY, {});
            const host = window.location.hostname;
            return typeof cache[host] === "number" && cache[host] > 0 ? cache[host] : 1;
        }
        function setCachedWorldSpeed(speed: number): void {
            const cache = storage.get<Record<string, number>>(SPEED_KEY, {});
            cache[window.location.hostname] = speed;
            storage.set(SPEED_KEY, cache);
        }

        let _speedFetchInFlight: Promise<number> | null = null;
        function fetchWorldSpeedAsync(): Promise<number> {
            if (_speedFetchInFlight) return _speedFetchInFlight;
            _speedFetchInFlight = fetch("/help.php?m=worldinfo", { credentials: "same-origin" })
                .then((r) => (r.ok ? r.text() : null))
                .then((html) => {
                    if (!html) return 0;
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    const rows = doc.querySelectorAll("table tr");
                    let speed = 0;
                    for (const row of Array.from(rows)) {
                        const cells = row.querySelectorAll("td");
                        if (cells.length < 2) continue;
                        const k = (cells[0]!.textContent || "").trim().toLowerCase();
                        const v = parseFloat((cells[1]!.textContent || "").trim());
                        if (!isNaN(v) && v > 0 && v < 100 &&
                            (k === "speed" || k === "geschwindigkeit" ||
                                k === "rychlost" || k === "prędkość" ||
                                k === "velocidad" || k === "viteza" ||
                                k === "snelheid" || k === "sebesség" ||
                                k === "vitesse" || k === "velocità" ||
                                k === "скорость")) {
                            speed = v;
                            break;
                        }
                    }
                    if (!speed) {
                        for (const row of Array.from(rows)) {
                            const cells = row.querySelectorAll("td");
                            if (cells.length < 2) continue;
                            const v = parseFloat((cells[1]!.textContent || "").trim());
                            if (!isNaN(v) && v > 0 && v <= 50 && Number.isInteger(v)) {
                                speed = v;
                                break;
                            }
                        }
                    }
                    if (speed > 0) setCachedWorldSpeed(speed);
                    return speed;
                })
                .catch(() => 0)
                .finally(() => { _speedFetchInFlight = null; });
            return _speedFetchInFlight;
        }

        // ── getRealTime (uses castle bonus + world speed) ──────────
        function getRealTime(_B: string, _L: number, _C: number, state: BobState): number {
            const bDef = STRUCTURE[_B];
            if (!bDef || _L < 1 || _L - 1 >= bDef.maxLevel) return 0;
            _L--;
            const castle = STRUCTURE[B.castle]!;
            const curLevel = (state ? state.curLevels[B.castle]! : -1) - 1;
            const maxLevel = castle.maxLevel - 1;
            let cIdx = _C - 1;
            if (cIdx < curLevel || cIdx > maxLevel) cIdx = curLevel;
            if (cIdx < 0) cIdx = 0;
            const timeStr = bDef.buildTime?.[_L];
            if (!timeStr) return 0;
            const ms = (adapter.getMilliseconds(timeStr) * castle.special!.value[cIdx]!) / castle.special!.value[maxLevel]!;
            const speed = state && state.worldSpeed > 0 ? state.worldSpeed : 1;
            return ms / speed;
        }

        // ── Centralised UCS & Queue storage ────────────────────────
        // new
        function loadUCSMap(): Record<string, string> { return storage.get<Record<string, string>>(UCS_KEY, {}); }
        function saveUCSMap(map: Record<string, string>): void { storage.set(UCS_KEY, map); }
        function loadQueueMap(): Record<string, string> { return storage.get<Record<string, string>>(QUEUES_KEY, {}); }
        function saveQueueMap(map: Record<string, string>): void { storage.set(QUEUES_KEY, map); }

        // ── Settlement class ───────────────────────────────────────
        class Settlement {
            ID: number;
            name: string;
            x: number;
            y: number;
            changed: boolean;
            wLevel: number;

            constructor(id: string | number, name: string, x: string | number, y: string | number, changed: boolean, wLevel: string | number) {
                this.ID = parseInt(String(id));
                this.name = (name || "").trim();
                this.x = parseInt(String(x)) || 0;
                this.y = parseInt(String(y)) || 0;
                this.changed = changed === true;
                this.wLevel = parseInt(String(wLevel)) || 0;
            }
            getRec(IS: string): string {
                return [
                    this.ID, this.name, this.x, this.y,
                    this.changed ? EXCL : NO_EXCL,
                    this.wLevel,
                ].join(IS);
            }
            setName(name: string): void { this.name = (name || "").trim(); }
            readFromPage(): void {
                const div = document.getElementById("settlement");
                if (div) {
                    const parts = div.innerHTML.split(SETT_SPRTR);
                    this.x = parseInt(parts[0]!) || this.x;
                    this.y = parseInt(parts[1]!) || this.y;
                    this.name = (parts[2] || "").trim() || this.name;
                }
            }
        }

        // ── UCSList ────────────────────────────────────────────────
        class UCSList {
            Queue: Settlement[];
            label: string;
            _map: Record<string, string>;

            constructor(label: string, map?: Record<string, string>) {
                this.Queue = [];
                this.label = label;
                this._map = map || loadUCSMap();
            }
            _sortByName(a: Settlement, b: Settlement): number {
                return a.name > b.name ? 1 : a.name < b.name ? -1 : 0;
            }
            putSett(id: string | number, name: string, x: number, y: number, ch: boolean, wl: number): void {
                const ix = this.getSettIndex(id);
                if (ix !== NO_SETT) {
                    this.Queue[ix]!.setName(name);
                    if (this.Queue[ix]!.wLevel !== wl) {
                        if (this.Queue[ix]!.wLevel !== 0) this.Queue[ix]!.changed = true;
                        this.Queue[ix]!.wLevel = parseInt(String(wl)) || 0;
                    }
                } else {
                    this.Queue.push(new Settlement(id, name, x, y, ch, wl));
                    this.Queue.sort(this._sortByName);
                }
            }
            putSettStr(str: string): void {
                const a = str.split(ITEM_SPRTR);
                this.putSett(
                    a[0]!, a[1]!, parseInt(a[2]!), parseInt(a[3]!),
                    a.length > 4 ? a[4] === EXCL : false,
                    a.length > 5 ? parseInt(a[5]!) : 0,
                );
            }
            removeSett(id: string | number): void {
                const ix = this.getSettIndex(id);
                if (ix !== NO_SETT) this.Queue.splice(ix, 1);
            }
            readQueue(): void {
                this.Queue.length = 0;
                const raw = (this._map[this.label] || "").trim();
                if (!raw) return;
                const parts = raw.split(SPRTR);
                for (const p of parts) if (p) this.putSettStr(p);
            }
            saveQueue(): void {
                if (this.isFilled()) {
                    this._map[this.label] = this.Queue
                        .map((s) => s.getRec(ITEM_SPRTR))
                        .join(SPRTR);
                } else {
                    delete this._map[this.label];
                }
                saveUCSMap(this._map);
            }
            isFilled(): boolean { return this.Queue.length > 0; }
            getSettIndex(id: string | number): number {
                const idN = parseInt(String(id));
                for (let i = 0; i < this.Queue.length; i++) {
                    if (this.Queue[i]!.ID === idN) return i;
                }
                return NO_SETT;
            }
            getPreviousSett(id: string | number): number {
                const ix = this.getSettIndex(id);
                return ix !== NO_SETT && ix > 0 ? ix - 1 : NO_SETT;
            }
            getNextSett(id: string | number): number {
                const ix = this.getSettIndex(id);
                return ix !== NO_SETT && ix < this.Queue.length - 1 ? ix + 1 : NO_SETT;
            }
            setChange(id: string | number): void {
                const ix = this.getSettIndex(id);
                if (ix !== NO_SETT) {
                    this.readQueue();
                    const ix2 = this.getSettIndex(id);
                    if (ix2 !== NO_SETT) this.Queue[ix2]!.changed = true;
                }
            }
            clearChange(id: string | number): void {
                const ix = this.getSettIndex(id);
                if (ix !== NO_SETT) {
                    this.readQueue();
                    const ix2 = this.getSettIndex(id);
                    if (ix2 !== NO_SETT) this.Queue[ix2]!.changed = false;
                }
            }
            isChanged(id: string | number): boolean {
                const ix = this.getSettIndex(id);
                return ix !== NO_SETT && this.Queue[ix]!.changed === true;
            }
        }

        // ── WaitingBuilding ────────────────────────────────────────
        class WaitingBuilding {
            build: string;
            level: number;
            doNotOvertake: boolean;
            autoBuild: boolean;

            constructor(build: string, doNotOvertake: boolean, autoBuild: boolean) {
                this.build = build;
                this.level = 0;
                this.doNotOvertake = !!doNotOvertake;
                this.autoBuild = !!autoBuild;
            }
            getRec(IS: string): string {
                return [
                    this.build,
                    this.isOvertakeble() ? "O" : "N",
                    this.buildAutomatically() ? "B" : "N",
                ].join(IS);
            }
            fromRec(rec: string, IS: string): void {
                const a = rec.split(IS);
                this.build = a[0]!;
                if (a.length > 1) this.doNotOvertake = a[1] === "N";
                if (a.length > 2) this.autoBuild = a[2] === "B";
            }
            legal(): boolean { return STRUCTURE[this.build] !== undefined; }
            getLevel(): number { return this.level; }
            isOvertakeble(): boolean { return this.doNotOvertake === false; }
            changeOvertaking(): void { this.doNotOvertake = !this.doNotOvertake; }
            buildAutomatically(): boolean { return this.autoBuild === true; }
            changeAutobuilding(): void { this.autoBuild = !this.autoBuild; }
            getName(): string { return STRUCTURE[this.build]!.name; }
            getType(): string { return this.build; }
            getImg(): string { return STRUCTURE[this.build]!.littleImg; }
            getDuration(_C: number, state: BobState): number {
                let lvl = this.getLevel();
                const s = STRUCTURE[this.build]!;
                if (this.buildAutomatically()) {
                    let ms = 0;
                    let castle = _C;
                    const inc = this.build !== B.castle ? 0 : 1;
                    while (lvl <= s.maxLevel) {
                        ms += getRealTime(this.build, lvl++, castle, state);
                        castle += inc;
                    }
                    return ms;
                }
                return getRealTime(this.build, lvl, _C, state);
            }
            getDurationTxt(_C: number, state: BobState): string {
                return adapter.millisecondsToString(this.getDuration(_C, state), true);
            }
            getAmount(resource: ResourceKey): number {
                let lvl = this.getLevel() - 1;
                const s = STRUCTURE[this.build]!;
                const arr = s.limit && s.limit[resource];
                if (!arr) return 0;
                if (this.buildAutomatically()) {
                    let x = 0;
                    while (lvl < s.maxLevel && lvl < arr.length) x += arr[lvl++]!;
                    return x;
                }
                return arr[lvl] ?? 0;
            }
            setMinLevel(state: BobState): void {
                if (this.getLevel() <= state.curLevels[this.build]!) {
                    this.level = state.curLevels[this.build]! + 1;
                }
            }
            settlersNeeded(state: BobState): boolean {
                const lvl = this.getLevel() - 1;
                const struct = STRUCTURE[this.build];
                if (!struct?.limit?.workers) return false;
                return struct.limit.workers[lvl]! > state.resources.workers.amount;
            }
            resourcesNeeded(state: BobState): boolean {
                const lvl = this.getLevel() - 1;
                const s = STRUCTURE[this.build]!;
                return (s.limit!.stone!)[lvl]! > state.resources.stone.amount ||
                    (s.limit!.wood!)[lvl]! > state.resources.wood.amount ||
                    (s.limit!.iron!)[lvl]! > state.resources.iron.amount;
            }
            readyForBuilding(state: BobState): boolean {
                return !this.resourcesNeeded(state) && this.requirementsMet(state);
            }
            requirementsMet(state: BobState): boolean {
                const s = STRUCTURE[this.build]!;
                if (!s.requirements) return true;
                const cl = state?.curLevels || {};
                for (let i = 0; i < BUILDING_ORDER.length; i++) {
                    const req = s.requirements[i]!;
                    if (req > 0 && (cl[BUILDING_ORDER[i]!] ?? -1) < req) return false;
                }
                return true;
            }
            getWorkersFutureNumber(): number {
                const millerMax = STRUCTURE[B.miller]!.maxLevel;
                const lvl = this.buildAutomatically() ? millerMax : this.getLevel();
                return STRUCTURE[B.miller]!.special!.value[lvl - 1]!;
            }
        }

        // ── WaitingQueue ───────────────────────────────────────────
        class WaitingQueue {
            Queue: WaitingBuilding[];
            label: string;
            levelTXT: string;
            cq: any;
            _map: Record<string, string>;

            constructor(label: string, constructionQueue: any, map?: Record<string, string>) {
                this.Queue = [];
                this.label = label;
                this.levelTXT = "";
                this.cq = constructionQueue;
                this._map = map || loadQueueMap();
            }
            _checkLevel(state: BobState): void {
                if (!this.isFilled()) return;
                const curLevels = state.curLevels || {};
                for (let i = 0; i < this.Queue.length; i++) {
                    const build = this.Queue[i]!.build;
                    const definition = STRUCTURE[build];
                    if (!definition) continue;

                    // A missing/negative level means the building list has not
                    // supplied a trustworthy level yet. Never discard a saved
                    // virtual-queue entry based on an incomplete page scrape.
                    const rawLevel = curLevels[build];
                    const levelKnown = typeof rawLevel === "number" && rawLevel >= 0;
                    const cur = levelKnown ? rawLevel : 0;
                    let maxL = this.cq.getMaxLevel(build, cur);
                    if (maxL < 0) maxL = 0;

                    if (levelKnown && maxL >= definition.maxLevel) {
                        this.Queue.splice(i, 1);
                        i--;
                    } else {
                        this.Queue[i]!.level = maxL + 1;
                    }
                }
                if (this.Queue.length > 1) {
                    for (let i = 1; i < this.Queue.length; i++) {
                        for (let j = 0; j < i; j++) {
                            if (this.Queue[i]!.build === this.Queue[j]!.build) {
                                ++this.Queue[i]!.level;
                            }
                        }
                        if (this.Queue[i]!.level > STRUCTURE[this.Queue[i]!.build]!.maxLevel) {
                            this.Queue.splice(i, 1);
                            i--;
                        }
                    }
                }
            }
            putBuilding(buildKey: string, doNotOvertake: boolean, autoBuild: boolean, num: number, state: BobState): void {
                const c = new WaitingBuilding(buildKey, doNotOvertake, autoBuild);
                if (!c.legal()) return;
                c.setMinLevel(state);
                if (num < 0) this.Queue.push(c);
                else if (num === 0) this.Queue.unshift(c);
                else if (num < this.Queue.length) this.Queue.splice(num, 0, c);
                else this.Queue.push(c);
                this._checkLevel(state);
            }
            putBuildingStr(str: string, state: BobState): void {
                const c = new WaitingBuilding("", false, false);
                c.fromRec(str, ITEM_SPRTR);
                if (c.legal()) {
                    c.setMinLevel(state);
                    this.Queue.push(c);
                    this._checkLevel(state);
                }
            }
            removeBuilding(num: number, state: BobState): void {
                if (num > -1 && num < this.Queue.length) {
                    this.Queue.splice(num, 1);
                    this._checkLevel(state);
                }
            }
            removeAllBuildings(): void { this.Queue.length = 0; }
            moveBuildingUp(num: number, state: BobState): void {
                if (num > 0 && num < this.Queue.length) {
                    const o = new WaitingBuilding(
                        this.Queue[num]!.build,
                        !this.Queue[num]!.isOvertakeble(),
                        this.Queue[num]!.buildAutomatically(),
                    );
                    this.Queue.splice(num, 1);
                    this.Queue.splice(num - 1, 0, o);
                    this._checkLevel(state);
                }
            }
            moveBuildingDown(num: number, state: BobState): void {
                if (num > -1 && num < this.Queue.length - 1) {
                    const o = new WaitingBuilding(
                        this.Queue[num]!.build,
                        !this.Queue[num]!.isOvertakeble(),
                        this.Queue[num]!.buildAutomatically(),
                    );
                    this.Queue.splice(num, 1);
                    this.Queue.splice(num + 1, 0, o);
                    this._checkLevel(state);
                }
            }
            changeOvertaking(num: number): void {
                if (num > -1 && num < this.Queue.length) this.Queue[num]!.changeOvertaking();
            }
            setAllOvertaking(doNotOvertake: boolean): void {
                for (const wb of this.Queue) {
                    wb.doNotOvertake = !!doNotOvertake;
                }
            }
            changeAutobuilding(num: number): void {
                if (num > -1 && num < this.Queue.length) this.Queue[num]!.changeAutobuilding();
            }
            canOvertake(num: number): boolean {
                if (num > -1 && num < this.Queue.length) {
                    for (let i = 0; i < num; i++) {
                        if (!this.Queue[i]!.isOvertakeble()) return false;
                    }
                    return true;
                }
                return false;
            }
            readQueue(state: BobState): void {
                this.Queue.length = 0;
                const raw = (this._map[this.label] || "").trim();
                if (!raw) return;
                const parts = raw.split(SPRTR);
                this.levelTXT = parts[0]!;
                for (let i = 1; i < parts.length; i++) {
                    this.putBuildingStr(parts[i]!, state);
                }
                this._checkLevel(state);
            }
            saveQueue(): void {
                // Merge into the latest stored map so saving this village cannot
                // overwrite queue updates made for another village in another tab.
                this._map = loadQueueMap();
                if (this.isFilled()) {
                    let txt = this.levelTXT;
                    for (const wb of this.Queue) txt += SPRTR + wb.getRec(ITEM_SPRTR);
                    this._map[this.label] = txt;
                } else {
                    delete this._map[this.label];
                }
                saveQueueMap(this._map);
            }
            isFilled(): boolean { return this.Queue.length > 0; }
            getMaxLevel(BT: string, state: BobState): number {
                let maxLevel = this.cq.getMaxLevel(BT, state.curLevels[BT]);
                for (let i = this.Queue.length - 1; i >= 0; i--) {
                    if (this.Queue[i]!.build === BT) {
                        if (this.Queue[i]!.buildAutomatically()) {
                            maxLevel = STRUCTURE[BT]!.maxLevel;
                        } else {
                            maxLevel = this.Queue[i]!.getLevel();
                        }
                        break;
                    }
                }
                return maxLevel;
            }
            getActLevel(BT: string, state: BobState): number { return state.curLevels[BT]!; }
            findLevelTXT(): void {
                const nodes = adapter.xpath(document, "//table/tbody/tr/td/h1");
                if (nodes.snapshotLength === 1) {
                    const m = (nodes.snapshotItem(0) as Element).innerHTML.match(/\((\D{1,}) (\d{1,})\)/);
                    if (m && m.length === 3) this.levelTXT = m[1]!;
                }
            }
        }

        // ── ConstructionQueue ──────────────────────────────────────
        class ConstructionQueue {
            Queue: any[];
            premiumAccount: boolean;
            premiumLimit: number;
            thereIsCT: boolean;
            demolitionsNumber: number;

            constructor(ctTable: HTMLTableElement | null, isPremium: boolean, premiumLimit: number) {
                this.Queue = [];
                this.premiumAccount = !!isPremium;
                this.premiumLimit = premiumLimit || 0;
                this.thereIsCT = !!ctTable;
                this.demolitionsNumber = 0;

                if (this.thereIsCT) {
                    for (let i = 1; i < ctTable!.rows.length; i++) {
                        const row = ctTable!.rows[i]!;
                        if (row.cells.length >= adapter.CT_COMPLETION) {
                            const build = adapter.getBuildingTypeFromCell(row.cells[adapter.CT_CONTRACT]!);
                            const level = adapter.getBuildingLevelFromCell(row.cells[adapter.CT_CONTRACT]!);
                            const c: any = {
                                build,
                                completion: row.cells[adapter.CT_COMPLETION]!.innerHTML,
                                level,
                            };
                            c.isDemolition = function (this: any): boolean { return this.level === 0; };
                            c.getType = function (this: any): string { return this.build; };
                            c.getLevel = function (this: any): number { return this.level; };
                            c.getDuration = function (this: any, _C: number, state: BobState): number {
                                return getRealTime(this.build, this.getLevel(), _C, state);
                            };
                            this.Queue.push(c);
                            if (c.isDemolition()) this.demolitionsNumber++;
                        }
                    }
                }
            }
            hasSpace(): boolean {
                if (this.premiumAccount) {
                    return this.premiumLimit === 0 || this.Queue.length < this.premiumLimit;
                }
                return this.Queue.length - this.demolitionsNumber < 3;
            }
            getMaxLevel(BT: string, curLevel: number): number {
                let maxLevel = curLevel;
                for (let i = this.Queue.length - 1; i >= 0; i--) {
                    if (this.Queue[i].build === BT) {
                        maxLevel = this.Queue[i].getLevel();
                        break;
                    }
                }
                return maxLevel;
            }
        }

        // ── Helpers exposed to the adapter ─────────────────────────
        function removeFromUCS(villageID: number): void {
            const u = new UCSList(window.location.hostname.toUpperCase() + " UCS");
            u.readQueue();
            u.removeSett(villageID);
            u.saveQueue();
        }

        function addToUCS(villageID: number, state: BobState): void {
            const u = new UCSList(window.location.hostname.toUpperCase() + " UCS");
            u.readQueue();
            const cs = new Settlement(
                villageID, "", 0, 0, false,
                state.curLevels[B.warehouse]!,
            );
            cs.readFromPage();
            u.putSett(villageID, cs.name, cs.x, cs.y, false, cs.wLevel);
            u.saveQueue();
        }

        // ── Tick ───────────────────────────────────────────────────
        let _lastRunHref: string | null = null;
        let destroyed = false;
        let _userNavigating = false;
        let _redirectedHref: string | null = null;
        let _navGuardInstalled = false;
        let _refreshTimer: ReturnType<typeof setTimeout> | null = null;
        let _refreshDeadline = 0;

        function _armRefresh(wq: WaitingQueue, opts: BobOptions): void {
            if (_refreshTimer) return;
            const ms = getDelayForRefreshMs(opts);
            _refreshDeadline = Date.now() + ms;

            const check = () => {
                _refreshTimer = null;
                if (destroyed) return;
                const remaining = _refreshDeadline - Date.now();
                if (remaining > 0) {
                    // re-arm with a short tick — works even when throttled,
                    // because each tick re-evaluates wall-clock time
                    _refreshTimer = setTimeout(check, Math.min(remaining, 15000));
                    return;
                }
                try { wq.saveQueue(); } catch { /* ignore */ }
                location.reload();
            };
            _refreshTimer = setTimeout(check, Math.min(ms, 15000));
        }

        function _disarmRefresh(): void {
            if (_refreshTimer) { clearTimeout(_refreshTimer); _refreshTimer = null; }
            _refreshDeadline = 0;
        }

        function _onBeforeUnload(): void { _userNavigating = true; }

        function _installNavGuard(): void {
            if (_navGuardInstalled) return;
            _navGuardInstalled = true;
            const mark = (): void => { _userNavigating = true; };
            window.addEventListener("pagehide", mark, { capture: true });
            window.addEventListener("beforeunload", mark, { capture: true });
            document.addEventListener("visibilitychange", () => {
                if (document.visibilityState === "hidden") mark();
            }, { capture: true });
            document.addEventListener("visibilitychange", () => {
                if (document.visibilityState === "visible" && !destroyed) {
                    const onBuild = window.location.href.includes("s=build_main");
                    if (onBuild) {
                        document.querySelector("[data-bob-rendered]")?.removeAttribute("data-bob-rendered");
                        _lastRunHref = null;
                        setTimeout(() => { if (!destroyed) tick({ s: "build_main" } as any); }, 50);
                    }
                }
            });
        }

        function _isNavigating(): boolean {
            return _userNavigating;
        }

        function tick(ctx: BobContext): void {
            _installNavGuard();
            try { ensureQueuePanelMounted(); } catch { /* ignore */ }
            try { adapter.renderQueuePanel?.(); } catch { /* ignore */ }
            if (ctx.s !== "build_main") return;
            if (destroyed) return;
            const alreadyRendered =
                document.querySelector("[data-bob-rendered]") !== null;
            if (alreadyRendered && _lastRunHref === window.location.href) {
                return;
            }
            const villageID = adapter.getVillageID();
            if (villageID === NO_SETT) return;
            const opts = loadOptions();

            const caption = new adapter.Caption(window.location.hostname, TRANSLATIONS);
            caption.setLanguage(opts.forcedLanguage);

            const gameVer = adapter.getGameVersion();
            const modern = adapter.isModernStyle("mainBuild");
            const premium = adapter.isPremiumAccount(gameVer);
            const LoB = adapter.getListOfBuildings(modern);
            let _lobRetryCount = 0;
            if (!LoB) {
                if (_lobRetryCount++ < 10) {
                    setTimeout(() => { if (!destroyed) tick(ctx); }, 500);
                }
                return;
            }
            _lobRetryCount = 0;

            const mParam = adapter.paramValueFromHref("M", window.location.href);
            if (mParam && mParam !== adapter.BUILD_PARAM) return;

            const worldSpeed = getCachedWorldSpeed();
            if (worldSpeed === 1 && !storage.get<boolean>(SPEED_FETCHED_KEY, false)) {
                fetchWorldSpeedAsync().then((speed) => {
                    if (destroyed) return;
                    if (speed && speed !== 1) {
                        storage.set(SPEED_FETCHED_KEY, true);
                        _lastRunHref = null;
                        document.querySelector("[data-bob-rendered]")?.removeAttribute("data-bob-rendered");
                        tick(ctx);
                    }
                });
            }

            const state: BobState = {
                villageID,
                modern,
                premium,
                opts: Object.assign({}, opts, {
                    save(): void { saveOptions(opts); },
                }),
                caption,
                gameVer,
                worldSpeed,
                curLevels: {},
                resources: {
                    stone: { amount: 0, img: adapter.RES_IMG.stone!, missing: 0 },
                    wood: { amount: 0, img: adapter.RES_IMG.wood!, missing: 0 },
                    iron: { amount: 0, img: adapter.RES_IMG.iron!, missing: 0 },
                    workers: { amount: 0, img: adapter.RES_IMG.workers!, missing: -1 },
                },
            };

            for (const k of BUILDING_ORDER) {
                state.curLevels[k] = STRUCTURE[k]!.startsAtZero ? 0 : -1;
            }
            const winHost = window.location.protocol + "//" + window.location.host;
            // Legacy fallback only — the primary path derives the URL from buildParam.
            const linkXp = modern
                ? '//div[@class="button"]/a[contains(@href,"a=buildBuilding")]'
                : 'descendant::td/a[contains(@href,"a=buildBuilding")]';
            const linkNodes = modern ? adapter.xpath(document, linkXp) : adapter.xpath(LoB, linkXp);
            const upgradeLinkFallback = linkNodes.snapshotLength > 0
                ? (linkNodes.snapshotItem(0) as HTMLAnchorElement).href
                : "";

            function makeBuildUrl(buildKey: string): string {
                // Preferred: rewrite the game's own upgrade link. This preserves
                // village=, h= (CSRF hash), and any other params the server requires.
                if (upgradeLinkFallback) {
                    return adapter.replaceUrlParam(upgradeLinkFallback, "build", buildKey);
                }
                // Last resort: build from scratch. Will only work on game versions
                // that don't require h= and that embed village= in the URL.
                const def = STRUCTURE[buildKey];
                if (def?.buildParam && villageID !== NO_SETT) {
                    return winHost + "/game.php?village=" + villageID +
                        "&s=build_main&a=buildBuilding&build=" +
                        encodeURIComponent(def.buildParam) + "&m=build";
                }
                return "";
            }

            const masonLabel = window.location.hostname.toUpperCase() + " " + villageID;
            const settsLabel = window.location.hostname.toUpperCase() + " UCS";

            const ctTable = adapter.getConstructionTable();
            const cq = new ConstructionQueue(ctTable, premium, opts.limitPremiumQueue);

            if (ctTable) {
                const span = adapter.xpath(ctTable, 'descendant::span[@class="countdown"]');
                if (span.snapshotLength === 1) {
                    const s = span.snapshotItem(0) as Element;
                    if (s.hasAttribute("time") && parseInt(s.getAttribute("time")!) < 1) {
                        window.location.href = window.location.href;
                        return;
                    }
                }
            }
            // Refuse to navigate without a valid village id or a scraped upgrade link.
            if (villageID === NO_SETT && !upgradeLinkFallback) {
                return;
            }
            adapter.setCurrentLevels(LoB, modern, state);
            adapter.readSupplies(state, gameVer);

            const currSett = new Settlement(
                villageID, "", 0, 0, false,
                state.curLevels[B.warehouse]!,
            );
            currSett.readFromPage();

            const ucsList = new UCSList(settsLabel, loadUCSMap());
            ucsList.readQueue();
            const wq = new WaitingQueue(masonLabel, cq, loadQueueMap());
            wq.readQueue(state);

            if (wq.isFilled()) {
                wq.saveQueue();
            }

            if (wq.isFilled()) {
                _armRefresh(wq, opts);
            } else {
                _disarmRefresh();
            }

            (window as any).__SEED_BobBuilderBridge = {
                state,
                wq,
                addBuilding: (buildKey: string, repeat: boolean): boolean => {
                    wq.putBuilding(buildKey, false, repeat, AT_END, state);
                    wq.saveQueue();
                    return true;
                },
                clearQueue: (): void => {
                    wq.removeAllBuildings();
                    wq.saveQueue();
                },
                addAllBuildings: (includeMaxed: boolean): number => {
                    let added = 0;
                    for (const key of BUILDING_ORDER) {
                        const cur = state.curLevels[key];
                        const max = STRUCTURE[key]!.maxLevel;
                        if (cur == null || cur < 0) continue;
                        if (!includeMaxed && cur >= max) continue;
                        if (wq.Queue.some(wb => wb.build === key)) continue;
                        wq.putBuilding(key, false, false, AT_END, state);
                        added++;
                    }
                    if (added > 0) wq.saveQueue();
                    return added;
                },
            };

            wq.findLevelTXT();
            if (wq.isFilled()) {
                ucsList.putSett(
                    villageID, currSett.name, currSett.x, currSett.y,
                    false, currSett.wLevel,
                );
            } else {
                ucsList.removeSett(villageID);
            }
            ucsList.saveQueue();

            const placeForCT = adapter.xpath(
                document, '//div[contains(@style,"img/tabs/menue_back.png")]');
            let p2i: Element | null = placeForCT.snapshotLength === 1
                ? placeForCT.snapshotItem(0) as Element
                : LoB;
            while (p2i && p2i.nodeName !== "BR") p2i = adapter.getPreviousSiblingEl(p2i);
            if (!p2i && !ctTable) return;

            LoB.setAttribute("data-bob-rendered", "1");
            _lastRunHref = window.location.href;
            _redirectedHref = null;

            const helpers = {
                getRealTime,
                removeFromUCS,
                addToUCS,
            };

            adapter.renderUCSArrows(state, ucsList, winHost, helpers);
            adapter.renderConstructionTable(
                state, ucsList, wq, cq, ctTable, p2i!, winHost, LoB, helpers,
            );
            adapter.renderTabs(state, LoB, winHost);
            adapter.renderListLinks(state, wq, LoB, modern, helpers);

            if (opts.hideMaxLevelBuilding) {
                const outer = adapter.getBuildingsList(LoB, modern);
                for (let i = 0; i < outer.snapshotLength; i++) {
                    if (modern) {
                        const xDiv = outer.snapshotItem(i) as Element;
                        const t = adapter.getBuildingTypeFromCell(
                            adapter.getFirstChildEl(xDiv)!);
                        if (t && wq.getActLevel(t, state) >= STRUCTURE[t]!.maxLevel) {
                            xDiv.parentNode!.removeChild(xDiv);
                        } else {
                            adapter.removeMultipleBR(xDiv);
                        }
                    } else {
                        const oTable = outer.snapshotItem(i) as Element;
                        const inner = adapter.getInnerTable(oTable as HTMLTableElement);
                        if (!inner) continue;
                        const t = adapter.getBuildingTypeFromCell(
                            (inner as HTMLTableElement).rows[0]!.cells[adapter.BT_BUILDINGS]!);
                        if (t && wq.getActLevel(t, state) >= STRUCTURE[t]!.maxLevel) {
                            oTable.parentNode!.removeChild(oTable);
                        }
                    }
                }
            }

            if (opts.removeAwesomePremiumButtons) {
                const btns = adapter.xpath(
                    document,
                    '//a[contains(@class,"awesome-button") and contains(@class,"premium-button")]');
                for (let i = 0; i < btns.snapshotLength; i++) {
                    const btn = btns.snapshotItem(i) as Element;
                    btn.parentNode!.removeChild(btn);
                }
            }

            {
                const TITLE_MARK = EXCL + " ";
                const marked = document.title.startsWith(TITLE_MARK);
                const shouldMark = opts.changeNotification && ucsList.isChanged(villageID);

                if (shouldMark && !marked) {
                    document.title = TITLE_MARK + document.title;
                } else if (!shouldMark && marked) {
                    document.title = document.title.slice(TITLE_MARK.length);
                }
            }

            if (opts.shiftWindow) window.scrollTo(0, 153);

            if (wq.isFilled()) {
                const ctSpace = cq.hasSpace();
                const hidden = document.visibilityState === "hidden";
                if (ctSpace) {
                    for (let i = 0; i < wq.Queue.length; i++) {
                        if (i !== 0 && !wq.canOvertake(i)) continue;

                        const item = wq.Queue[i]!;
                        if (opts.automaticallyAddMiller &&
                            item.settlersNeeded(state) &&
                            !item.resourcesNeeded(state) &&
                            item.requirementsMet(state)) {
                            wq.putBuilding(B.miller!, false, false, i, state);
                            i++;
                            continue;
                        }

                        const item2 = wq.Queue[i]!;
                        if (item2.readyForBuilding(state)) {
                            if (hidden) continue;
                            if (_isNavigating()) return;
                            if (_redirectedHref === window.location.href) return;

                            const targetUrl = makeBuildUrl(item2.build);
                            if (!targetUrl) continue;
                            if (targetUrl === window.location.href) return;

                            if (!item2.buildAutomatically() ||
                                item2.getLevel() >= STRUCTURE[item2.build]!.maxLevel) {
                                wq.removeBuilding(i, state);
                                wq.saveQueue();
                                if (!wq.isFilled()) ucsList.removeSett(villageID);
                            }
                            ucsList.setChange(villageID);
                            ucsList.saveQueue();
                            _redirectedHref = window.location.href;
                            window.location.href = targetUrl;
                            return;
                        }
                    }
                    if (wq.Queue.length === 1 && wq.Queue[0]!.build === B.memorial) {
                        if (_refreshTimer) clearTimeout(_refreshTimer);
                    }
                } else {
                    if (opts.dontRefreshOnFullQueue && _refreshTimer) {
                        clearTimeout(_refreshTimer);
                    }
                }
            }
        }

        // ── Destroy ────────────────────────────────────────────────
        function destroy(): void {
            destroyed = true;
            _disarmRefresh();
            _lastRunHref = null;
            _redirectedHref = null;
            _userNavigating = false;
            window.removeEventListener("beforeunload", _onBeforeUnload);
            window.removeEventListener("pagehide", _onBeforeUnload);
            adapter.cleanup();
        }

        // ── Public ─────────────────────────────────────────────────
        return {
            tick,
            destroy,
            loadOptions,
            saveOptions,
            getLanguageList(domain?: string): Record<string, string> {
                const c = new adapter.Caption(domain || window.location.hostname, TRANSLATIONS);
                return c.getLanguageList();
            },
            setStructure(table: BobBuilderStructure): void {
                STRUCTURE = table;
                adapter.setStructure(table);
            },
            openQueuePanel(): void {
                _panelUserClosed = false;
                storage.set(PANEL_CLOSED_KEY, false);
                storage.set(PANEL_OPEN_KEY, true);
                ensureQueuePanelMounted();
                adapter.openQueuePanel?.();
            },
            closeQueuePanel(): void {
                _panelUserClosed = true;
                storage.set(PANEL_CLOSED_KEY, true);
                storage.set(PANEL_OPEN_KEY, false);
                adapter.closeQueuePanel?.();
            },
        };
    }

    const reg = getFeaturesReg();
    reg.createBobTheBuilderFeature = createBobTheBuilderFeature;
})();

export const createBobTheBuilderFeature:
    (deps: import("./bob-the-builder-types").BobFeatureDeps) =>
        import("./bob-the-builder-types").BobFeature =
    (window.__SEED_CORE__?.Features?.createBobTheBuilderFeature as
        ((deps: import("./bob-the-builder-types").BobFeatureDeps) =>
            import("./bob-the-builder-types").BobFeature));