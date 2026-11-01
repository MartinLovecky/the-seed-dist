// packages/bob-the-builder/bob-the-builder-adapter.js
(function () {
    "use strict";
    const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

    // ── Building keys ──────────────────────────────────────────────
    const B = {
        castle: "main",
        quarry: "stone",
        sawmill: "wood",
        oreMine: "iron",
        warehouse: "storage",
        miller: "farm",
        hideout: "hide",
        barracks: "barracks",
        townWall: "wall",
        market: "market",
        donkeyStable: "stable",
        alchemist: "garage",
        residence: "snob",
        goldsmith: "smith",
        memorial: "statue",
    };

    const BUILDING_ORDER = [
        B.castle, B.quarry, B.sawmill, B.oreMine, B.warehouse,
        B.miller, B.hideout, B.barracks, B.townWall, B.market,
        B.donkeyStable, B.alchemist, B.residence, B.goldsmith, B.memorial,
    ];

    // ── Column indexes ─────────────────────────────────────────────
    const BT_BUILDINGS = 0, BT_LEVEL = 6;
    const CT_CONTRACT = 0, CT_PROGRESS = 1, CT_DURATION = 2;
    const CT_COMPLETION = 3, CT_ABORT = 4;

    // ── ID prefixes ────────────────────────────────────────────────
    const RxR = "RxR_", RxR_up = "RxRu_", RxR_down = "RxRd_";
    const RxR_del = "RxDelete_", RxR_overtake = "RxRo_", RxR_repeat = "RxRr_";

    // ── Resource metadata ──────────────────────────────────────────
    const RESOURCES = ["stone", "wood", "iron", "workers"];
    const RES_IMG = {
        stone: "/img/res2.png",
        wood: "/img/res1.png",
        iron: "/img/res3.png",
        workers: "/img/worker.png",
    };

    // ── Icons ──────────────────────────────────────────────────────
    const ICON_ARROW_DOWN = "⬇️";
    const ICON_ARROW_UP = "⬆️";
    const ICON_LOCK_ALL = "🔐";
    const ICON_LOCK = "🔒";
    const ICON_UNLOCK = "🔓";
    const ICON_MAN_AT_WORK = "👷";
    const ICON_REPEAT = "🔄";
    const ICON_DELETE = "❌";

    const EXCL = "!";
    const NO_EXCL = "";
    const SPRTR = "&";
    const ITEM_SPRTR = "=";
    const SETT_SPRTR = "|";
    const TIME_SEP = ":";
    const AT_END = -1;
    const NO_SETT = -1;
    const MS_OF_DAY = 86400000;
    const BUILD_PARAM = "BUILD";

    // ── XPath + tree-walk helpers ──────────────────────────────────
    function xpath(node, query) {
        return document.evaluate(
            query, node, null,
            XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null,
        );
    }

    function getFirstChildEl(node) {
        let n = node && node.firstChild;
        while (n && n.nodeType !== 1) n = n.nextSibling;
        return n;
    }

    function getNextSiblingEl(node) {
        let n = node;
        do { n = n.nextSibling; } while (n && n.nodeType !== 1);
        return n;
    }

    function getPreviousSiblingEl(node) {
        let n = node;
        do { n = n.previousSibling; } while (n && n.nodeType !== 1);
        return n;
    }

    function paramValueFromHref(name, urlStr) {
        const upper = urlStr.toUpperCase();
        const safeName = name.replace(/[\[]/g, "\\[").replace(/[\]]/g, "\\]").toUpperCase();
        const re = new RegExp("[\\?&]" + safeName + "=([^&#]*)");
        const m = re.exec(upper);
        return m ? m[1] : "";
    }

    function replaceUrlParam(url, name, newValue) {
        const arr = url.split("?");
        if (arr.length < 2) return url;
        const params = arr[1].split("&");
        let i = 0;
        while (i < params.length) {
            const kv = params[i].split("=");
            if (kv[0] === name) {
                if (newValue !== "") params[i] = kv[0] + "=" + newValue;
                else { params.splice(i, 1); continue; }
            }
            i++;
        }
        return arr[0] + "?" + params.join("&");
    }

    function removeMultipleBR(node) {
        const pNode = getPreviousSiblingEl(node);
        if (pNode && pNode.nodeName === "BR") {
            let pp = getPreviousSiblingEl(pNode);
            while (pp && pp.nodeName === "BR") {
                pp.parentNode.removeChild(pp);
                pp = getPreviousSiblingEl(pNode);
            }
        }
    }

    // ── Time formatting helpers ────────────────────────────────────
    function getMilliseconds(str) {
        const x = String(str || "0:0:0").split(TIME_SEP);
        return 1000 * (1 * x[2] + 60 * (1 * x[1] + 60 * 1 * x[0]));
    }

    function millisecondsToString(ms, add0) {
        const two = (x) => (x > 9 ? "" : "0") + x;
        let s = Math.round(ms / 1000);
        let txt = two(s % 60);
        s = Math.floor(s / 60);
        txt = two(s % 60) + TIME_SEP + txt;
        return (add0 && s < 600 ? "0" : "") + Math.floor(s / 60) + TIME_SEP + txt;
    }

    function getHMSString(d) {
        const two = (x) => (x < 10 ? "0" : "") + x;
        return two(d.getHours()) + TIME_SEP + two(d.getMinutes()) + TIME_SEP + two(d.getSeconds());
    }

    function getServerTime() {
        const ALLOWED_DIFF = 300000;
        const node = document.getElementById("servertime");
        const compTime = getHMSString(new Date());
        if (node) {
            const servTime = node.innerHTML;
            if (servTime.indexOf("NaN") >= 0) return compTime;
            return Math.abs(getMilliseconds(compTime) - getMilliseconds(servTime)) > ALLOWED_DIFF
                ? compTime
                : servTime;
        }
        return compTime;
    }

    function getNumberOfDays(_date) {
        const today = new Date();
        today.setHours(0); today.setMinutes(0); today.setSeconds(0);
        _date.setHours(0); _date.setMinutes(0); _date.setSeconds(0);
        return Math.round(Math.abs(today.getTime() - _date.getTime()) / MS_OF_DAY);
    }

    function extractTime(txt) {
        const m = txt.match(/(\d{1,2}\:\d{2}:\d{2})/);
        if (m) return m[0];
        return getServerTime();
    }

    function extractDate(txt, opts, caption) {
        if (txt && txt !== extractTime(txt)) {
            const tomorrowText = caption.getOriginalText("constructionTable.timeColumn.tomorrow");
            if (txt.indexOf(tomorrowText) >= 0) return tomorrowText;
            const re = opts.showNumberOfDays ? /(\+\d{1,})/ : /(\d{1,2}\.\d{1,2}\.)/;
            const m = txt.match(re);
            return m ? m[0] : "???";
        }
        return "";
    }

    /**
     * Given a string like "tomorrow 14:30:00", returns "tomorrow 15:00:00" given duration.
     */
    function getFinishTime(finish, duration, opts, caption) {
        const ERR = "???";
        const TOMORROW_SUB = "+1";
        finish = (finish || "").trim();
        if (!finish) return " ";
        let tFinish = getMilliseconds(extractTime(finish)) + duration;
        let dFinish = extractDate(finish, opts, caption);
        const numberOfDays = Math.floor(tFinish / MS_OF_DAY);
        const tomorrowText = caption.getOriginalText("constructionTable.timeColumn.tomorrow");

        if (numberOfDays > 0) {
            tFinish %= MS_OF_DAY;
            if (numberOfDays < 2 && !dFinish) dFinish = tomorrowText;
            else {
                const d = new Date();
                if (!dFinish || dFinish === tomorrowText) {
                    d.setDate(d.getDate() + numberOfDays + (dFinish ? 1 : 0));
                    dFinish = opts.showNumberOfDays
                        ? "+" + getNumberOfDays(d)
                        : d.getDate() + "." + (d.getMonth() + 1) + ".";
                } else if (opts.showNumberOfDays) {
                    const dd = parseInt(dFinish);
                    dFinish = "+" + (dd + 1 * numberOfDays);
                } else {
                    const dd = parseInt(dFinish);
                    if (!isNaN(dd)) {
                        const iDot = dFinish.indexOf(".");
                        if (iDot > 0) {
                            const mm = parseInt(dFinish.substr(iDot + 1));
                            if (!isNaN(mm)) {
                                d.setFullYear(d.getFullYear(), mm - 1, dd);
                                d.setDate(d.getDate() + numberOfDays);
                                dFinish = opts.showNumberOfDays
                                    ? "+" + getNumberOfDays(d)
                                    : d.getDate() + "." + (d.getMonth() + 1) + ".";
                            } else dFinish = ERR;
                        } else dFinish = ERR;
                    } else dFinish = ERR;
                }
            }
        }

        const displayNumNotTomorrow = opts.showNumberOfDays && opts.showNumberInsteadOfTomorrow;
        if (!displayNumNotTomorrow) {
            if (dFinish === TOMORROW_SUB) dFinish = tomorrowText;
        } else if (opts.showNumberOfDays) {
            dFinish = dFinish.replace(tomorrowText, TOMORROW_SUB);
        }

        return (dFinish ? dFinish + " " : "") + millisecondsToString(tFinish, true);
    }

    // ── Amount formatting ──────────────────────────────────────────
    function amountToString(needed, present) {
        let txt = String(needed);
        if (needed > 999999) txt = txt.slice(0, 1) + "." + txt.slice(1, 3) + " M";
        else if (needed > 999) txt = txt.slice(0, -3) + "." + txt.slice(-3);
        if (needed > present) txt = '<span style="color:#CC0000">' + txt + "</span>";
        return txt;
    }

    function amountToLesserString(needed, present, future) {
        const rest = needed - present;
        if (rest > 0) {
            if (future > present) {
                if (needed > future) {
                    return '<span class="text_info"> ' + amountToString(needed - future, 0) + "</span>";
                }
                return '<span class="notice_small"> ' + amountToString(rest, rest + 1) + "</span>";
            }
            return '<span class="text_info"> ' + amountToString(rest, 0) + "</span>";
        }
        return "";
    }

    // ── Page detection helpers ─────────────────────────────────────
    function isModernStyle(cls) {
        return xpath(document, '//div[contains(@class,"' + cls + '")]').snapshotLength > 0;
    }

    function getListOfBuildings(modern) {
        const q = modern
            ? '//div[contains(@class,"mainBuild")]'
            : '//table[@class="borderlist"]/tbody/tr/td[@class="shadow"]/../../..';
        const r = xpath(document, q);
        return r.snapshotLength === 1 ? r.snapshotItem(0) : null;
    }

    function getConstructionTable() {
        const r = xpath(document, '//table[@class="borderlist"]');
        for (let i = 0; i < r.snapshotLength; i++) {
            const t = r.snapshotItem(i);
            if (t.rows[0] && t.rows[0].cells.length === 5) return t;
        }
        return null;
    }

    function getBuildingsList(LoB, modern) {
        return modern
            ? xpath(LoB, 'child::div[(@class="box") or (@class="boxDone")]')
            : xpath(LoB.rows[1].cells[0], 'child::table[@class="noborder"]');
    }

    function getInnerTable(outer) {
        return getFirstChildEl(outer.rows[0].cells[1]);
    }

    function getBuildingTypeFromCell(cell) {
        const img = getFirstChildEl(cell);
        if (!img || !img.src) return null;
        let m = img.src.match(/\/([a-z]{1,})\.png$/i);
        if (m && STRUCTURE[m[1]] !== undefined) return m[1];
        m = img.src.match(/\/([a-z]{1,})(\d{1})\.png$/i);
        if (m && STRUCTURE[m[1]] !== undefined) return m[1];
        return null;
    }

    function getBuildingLevelFromCell(cell) {
        let m = cell.innerHTML.match(/\((\D{1,}) (\d{1,})\)/);
        if (m) return 1 * (m.length === 3 ? m[2] : 0);
        m = cell.innerHTML.match(/\((\D{1,}) (\d{1,}) \+ (\d{1,})\)/);
        return 1 * (m && m.length === 4 ? m[2] : 0);
    }

    function setCurrentLevels(LoB, modern, state) {
        const outer = getBuildingsList(LoB, modern);
        for (let i = 0; i < outer.snapshotLength; i++) {
            if (modern) {
                const xDiv = getFirstChildEl(outer.snapshotItem(i));
                const buildingType = getBuildingTypeFromCell(xDiv);
                const nameDiv = getNextSiblingEl(xDiv);
                if (buildingType && nameDiv) {
                    state.curLevels[buildingType] = getBuildingLevelFromCell(nameDiv);
                }
            } else {
                const inner = getInnerTable(outer.snapshotItem(i));
                if (inner) {
                    const bt = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                    if (bt) {
                        state.curLevels[bt] = getBuildingLevelFromCell(
                            inner.rows[0].cells[BT_BUILDINGS],
                        );
                    }
                }
            }
        }
    }

    function getAmountFromNode(node) {
        if (!node) return -1;
        const txt = node.innerHTML;
        const amount = txt.indexOf('class="zero"') < 0 ? txt.replace(/\./g, "") : 0;
        return 1 * amount;
    }

    function readSupplies(state, gameVer) {
        for (let i = 0; i < 3; i++) {
            state.resources[RESOURCES[i]].amount = getAmountFromNode(
                document.getElementById(RESOURCES[i]),
            );
        }
        state.resources.workers.amount = -1;
        const fnd = compareGameVersion(gameVer, "2.2.8") < 0
            ? '//table[@class="ressilist"]/tbody/tr/td[3]/span'
            : '//div[@class="villageInfobar"]/div[@class="freeSettlers"]/span';
        const nodes = xpath(document, fnd);
        if (nodes.snapshotLength === 1) {
            state.resources.workers.amount = getAmountFromNode(nodes.snapshotItem(0));
        }
    }

    function getGameVersion() {
        const r = xpath(document, '//div[(@class="status")]/a[contains(@href, "s=changelog")]');
        if (r.snapshotLength === 1) {
            const parts = r.snapshotItem(0).innerHTML.split(".");
            return {
                big: parseInt(parts[0]) || 0,
                mid: parseInt(parts[1]) || 0,
                low: parseInt(parts[2]) || 0,
            };
        }
        return { big: 0, mid: 0, low: 0 };
    }

    function compareGameVersion(v, str) {
        const a = str.split(".");
        const big = parseInt(a[0]) || 0;
        const mid = parseInt(a[1]) || 0;
        const low = parseInt(a[2]) || 0;
        if (v.big < big) return -1;
        if (v.big > big) return 1;
        if (v.mid < mid) return -1;
        if (v.mid > mid) return 1;
        if (v.low < low) return -1;
        if (v.low > low) return 1;
        return 0;
    }

    function isPremiumAccount(gameVer) {
        if (compareGameVersion(gameVer, "1.0.3") < 0) {
            return xpath(document, '//table[(@class="shortcut") and contains(@style, "sc_premium_middle.png")]').snapshotLength < 1;
        }
        return xpath(document, '//div[(@class="buff") and contains(@style, "premium-account.png")]').snapshotLength > 0;
    }

    function getVillageID() {
        let v = paramValueFromHref("VILLAGE", window.location.href);
        if (isNaN(parseInt(v)) || v === "") {
            const a = xpath(document, '//a[contains(@href,"a=logout")]');
            if (a.snapshotLength > 0) {
                v = paramValueFromHref("VILLAGE", a.snapshotItem(0).href);
                if (isNaN(parseInt(v))) v = NO_SETT;
            } else v = NO_SETT;
        }
        return v === NO_SETT ? NO_SETT : parseInt(v);
    }

    function getBuildMainLink(villageID) {
        try {
            const u = new URL(window.location.href);
            u.search = "?village=" + villageID + "&s=build_main";
            return u.toString();
        } catch {
            return window.location.origin + "/game.php?village=" + villageID + "&s=build_main";
        }
    }

    // ── I18n Caption class ─────────────────────────────────────────
    class Caption {
        constructor(domain, txt) {
            this.unknownLanguage = "unknownLanguage";
            this.unknownSomething = "???";
            this.languageIndex = {
                unknownLanguage: "en",
                org: "en",
                com: "en",
                sk: "cz",
                cs: "cs",
                cz: "cz",
            };
            this._txt = txt;
            const langID = this._detectLanguageID(domain);
            this.automaticLanguageID = langID;
            this.languageID = langID;
        }
        _detectLanguageID(domain) {
            const h = String(domain || "").toLowerCase();
            // KingsAge uses both *.kingsage.<ccTLD> and *.kingsage.gameforge.com.
            if (h.endsWith(".kingsage.cz") || h.endsWith(".cz")) return "cz";
            if (h.endsWith(".kingsage.sk") || h.endsWith(".sk")) return "sk";
            return this.unknownLanguage;
        }
        setLanguage(lang) {
            if (!lang || lang === "-") return;
            for (const key in this.languageIndex) {
                if (this.languageIndex[key] === lang) {
                    this.languageID = key;
                    break;
                }
            }
        }
        _byKey(txt, langID) {
            const lang = this.languageIndex[langID];
            let obj = this._txt[lang];
            const tokens = txt.split(".");
            for (let i = 0; i < tokens.length; i++) {
                if (obj && typeof obj[tokens[i]] !== "undefined") obj = obj[tokens[i]];
                else return langID === this.unknownLanguage
                    ? this.unknownSomething
                    : this._byKey(txt, this.unknownLanguage);
            }
            return obj;
        }
        getTranslation(txt) { return this._byKey(txt, this.languageID); }
        getOriginalText(txt) { return this._byKey(txt, this.automaticLanguageID); }
        getAutomaticLanguage() { return this._txt[this.languageIndex[this.automaticLanguageID]]; }
        getLanguageList() {
            const out = {};
            for (const key in this.languageIndex) {
                const acro = this.languageIndex[key];
                if (!(acro in out)) out[acro] = this._byKey("languageName", key);
            }
            return out;
        }
    }

    // ── DOM render: link builders ─────────────────────────────────
    function getTextPremiumAccount(caption) {
        return caption.getTranslation("constructionTable.forgetAboutPremium") +
            ' <img src="/img/forum/smilies/cool.png" alt="" />';
    }

    function createConstructionTableEl(p2i, caption) {
        if (!p2i) return null;
        const t = document.createElement("table");
        t.className = "borderlist";
        t.width = "820";

        const head = t.insertRow(0);
        for (let i = 0; i < 5; i++) head.appendChild(document.createElement("th"));

        head.cells[0].innerHTML = caption.getTranslation("constructionTable.buildingContract");
        head.cells[1].style.width = "205px";
        head.cells[1].innerHTML = caption.getTranslation("constructionTable.buildingProgress");
        head.cells[2].style.width = "100px";
        head.cells[2].style.textAlign = "center";
        head.cells[2].innerHTML = caption.getTranslation("constructionTable.duration");
        head.cells[3].style.width = "200px";
        head.cells[3].innerHTML = caption.getTranslation("constructionTable.completion");
        head.cells[4].innerHTML = caption.getTranslation("constructionTable.abort");

        p2i.parentNode.insertBefore(t, p2i);
        const br1 = document.createElement("br");
        p2i.parentNode.insertBefore(br1, p2i);
        const br2 = document.createElement("br");
        p2i.parentNode.insertBefore(br2, t);
        return t;
    }

    function thereIsSomethingToUpgrade(LoB, modern, waitingQueue, state) {
        const outer = getBuildingsList(LoB, modern);
        for (let i = 0; i < outer.snapshotLength; i++) {
            if (modern) {
                const xDiv = getFirstChildEl(outer.snapshotItem(i));
                const t = getBuildingTypeFromCell(xDiv);
                if (t && waitingQueue.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) return true;
            } else {
                const inner = getInnerTable(outer.snapshotItem(i));
                if (!inner) continue;
                const t = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                if (t && waitingQueue.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) return true;
            }
        }
        return false;
    }

    function createPlusLink(state, wq, buildingKey, helpers) {
        const { caption, villageID } = state;
        const xLevel = Math.max(1, wq.getMaxLevel(buildingKey, state) + 1);
        const realCastleLvl = wq.getMaxLevel(B.castle, state);
        const xTitle = caption.getTranslation("titleText.level") + ": " + xLevel + ", " +
            caption.getTranslation("titleText.duration") + ": " +
            millisecondsToString(helpers.getRealTime(buildingKey, xLevel, realCastleLvl, state), false);

        const a = document.createElement("a");
        a.href = getBuildMainLink(villageID);
        a.id = RxR + buildingKey;
        const im = document.createElement("span");
        im.textContent = ICON_MAN_AT_WORK;
        im.className = "bob-icon bob-icon-worker";
        im.title = xTitle;
        a.appendChild(im);
        a.addEventListener("click", function () {
            const buildKey = this.id.replace(RxR, "");
            wq.putBuilding(buildKey, false, false, AT_END, state);
            wq.saveQueue();
        }, true);
        return a;
    }

    // ── DOM render: header buttons ─────────────────────────────────
    function addShowAllButton(state) {
        const { caption, opts } = state;
        const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
        if (tabsDiv.snapshotLength !== 1) return;
        const myTable = tabsDiv.snapshotItem(0);
        const btn = document.createElement("div");
        btn.className = "smallButton";
        btn.title = caption.getTranslation(opts.showAllBuildings ? "doNotShowAllTitle" : "showAllTitle");
        btn.style.cssFloat = "right";
        btn.style.margin = "2px 0px 0px 0px";
        btn.style.padding = "3px 3px 0px 3px";
        btn.innerHTML = '<a href="' + getBuildMainLink(state.villageID) + '">' +
            caption.getTranslation(opts.showAllBuildings ? "doNotShowAll" : "showAll") + "</a>";
        btn.addEventListener("click", function () {
            state.opts.showAllBuildings = !state.opts.showAllBuildings;
            state.opts.save();
        }, true);
        myTable.parentNode.insertBefore(btn, myTable);
    }

    function addCancelAllButton(state, wq, helpers) {
        const { caption, villageID } = state;
        const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
        if (tabsDiv.snapshotLength !== 1) return;
        const myTable = tabsDiv.snapshotItem(0);
        const btn = document.createElement("div");
        btn.className = "smallButton";
        btn.title = caption.getTranslation("cancelAllTitle");
        btn.style.cssFloat = "right";
        btn.style.margin = "2px 5px 0px 0px";
        btn.style.padding = "3px 3px 0px 3px";
        btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
            caption.getTranslation("cancelAll") + "</a>";
        btn.addEventListener("click", function () {
            wq.removeAllBuildings();
            wq.saveQueue();
            helpers.removeFromUCS(villageID);
            location.reload();
        }, true);
        myTable.parentNode.insertBefore(btn, myTable);
    }

    function addLockAllButton(state, wq) {
        const { caption } = state;
        const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
        if (tabsDiv.snapshotLength !== 1) return;
        const myTable = tabsDiv.snapshotItem(0);

        function buildButton() {
            const allLocked =
                wq.Queue.length > 0 && wq.Queue.every((w) => !w.isOvertakeble());
            const labelKey = allLocked ? "unlockAll" : "lockAll";
            const titleKey = allLocked ? "unlockAllTitle" : "lockAllTitle";
            const label = caption.getTranslation(labelKey);
            const title = caption.getTranslation(titleKey);

            if (label === "???" || title === "???") {
                console.warn("[Bob] missing translation", {
                    labelKey, titleKey,
                    langID: caption.languageID,
                    automaticLanguageID: caption.automaticLanguageID,
                });
            }

            const btn = document.createElement("div");
            btn.className = "smallButton";
            btn.title = title;
            btn.style.cssFloat = "right";
            btn.style.margin = "2px 5px 0px 0px";
            btn.style.padding = "3px 3px 0px 3px";
            btn.innerHTML =
                '<a href="' + getBuildMainLink(state.villageID) + '">' +
                ICON_LOCK_ALL + " " + label + "</a>";

            btn.addEventListener("click", function (ev) {
                ev.preventDefault();
                const nowLocked = wq.Queue.length > 0 && wq.Queue.every((w) => !w.isOvertakeble());
                // If everything is locked → unlock all; otherwise → lock all.
                wq.setAllOvertaking(!nowLocked);
                wq.saveQueue();
                refreshLockPills(wq);   // repaint the per-row pills in place

                // Rebuild the header button with the flipped label.
                const fresh = buildButton();
                myTable.parentNode.replaceChild(fresh, btn);
            }, true);

            return btn;
        }

        const btn = buildButton();
        myTable.parentNode.insertBefore(btn, myTable);
    }
    function refreshLockPills(wq) {
        const rows = document.querySelectorAll(
            "a[id^='" + RxR_overtake + "'][data-bob-overtake-index]"
        );
        for (const a of rows) {
            const idx = 1 * a.dataset.bobOvertakeIndex;
            const wb = wq.Queue[idx];
            const pill = a.querySelector("[data-bob-overtake-pill]");
            if (!wb || !pill) continue;

            const unlocked = wb.isOvertakeble();
            pill.textContent = unlocked ? ICON_UNLOCK : ICON_LOCK;
            pill.title = unlocked ? "Unlocked – click to lock" : "Locked – click to unlock";
            pill.className = "bob-pill " + (unlocked ? "lock-off" : "lock-on");
        }
    }

    function addBuildAllButton(state, wq, LoB, modern, helpers) {
        const { caption, villageID } = state;
        const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
        if (tabsDiv.snapshotLength !== 1) return;
        const myTable = tabsDiv.snapshotItem(0);
        const btn = document.createElement("div");
        btn.className = "smallButton";
        btn.title = caption.getTranslation("buildAllTitle");
        btn.style.cssFloat = "right";
        btn.style.margin = "2px 5px 0px 0px";
        btn.style.padding = "3px 3px 0px 3px";
        btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
            caption.getTranslation("buildAll") + "</a>";
        btn.addEventListener("click", function () {
            const outer = getBuildingsList(LoB, modern);
            for (let i = 0; i < outer.snapshotLength; i++) {
                let t;
                if (modern) {
                    const xDiv = getFirstChildEl(outer.snapshotItem(i));
                    t = getBuildingTypeFromCell(xDiv);
                } else {
                    const inner = getInnerTable(outer.snapshotItem(i));
                    if (!inner) continue;
                    t = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                }
                if (t && wq.getMaxLevel(t, state) < STRUCTURE[t].maxLevel) {
                    wq.putBuilding(t, false, true, AT_END, state);
                }
            }
            wq.saveQueue();
            helpers.addToUCS(villageID, state);
            document.querySelector("[data-bob-rendered]")?.removeAttribute("data-bob-rendered");
            location.reload();
        }, true);
        myTable.parentNode.insertBefore(btn, myTable);
    }

    // ── DOM render: list links (+ buttons) ─────────────────────────
    function renderListLinks(state, wq, LoB, modern, helpers) {
        const { premium, opts } = state;
        if (!opts.showAllBuildings) {
            const outer = getBuildingsList(LoB, modern);
            for (let i = outer.snapshotLength - 1; i >= 0; i--) {
                const node = outer.snapshotItem(i);
                let t;
                if (modern) {
                    t = getBuildingTypeFromCell(getFirstChildEl(node));
                } else {
                    const inner = getInnerTable(node);
                    if (!inner) continue;
                    t = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                }
                if (!t) continue;
                // If nothing to upgrade AND requirements aren't even close, hide it
                const curLvl = state.curLevels[t] ?? 0;
                const maxLvl = STRUCTURE[t].maxLevel;
                if (curLvl >= maxLvl) {
                    // maxed-out building — hide it when "show all" is off
                    node.style.display = "none";
                } else if (STRUCTURE[t].requirements) {
                    // check if requirements are met for next level
                    const reqMet = STRUCTURE[t].requirements.every((req, j) =>
                        req === 0 || (state.curLevels[BUILDING_ORDER[j]] ?? 0) >= req
                    );
                    if (!reqMet) node.style.display = "none";
                }
            }
        }
        addShowAllButton(state);
        if (wq.isFilled()) addCancelAllButton(state, wq, helpers);
        if (wq.Queue.length > 1) addLockAllButton(state, wq);
        if (thereIsSomethingToUpgrade(LoB, modern, wq, state)) {
            addBuildAllButton(state, wq, LoB, modern, helpers);
        }

        const myLines = getBuildingsList(LoB, modern);
        if (modern) {
            for (let i = 0; i < myLines.snapshotLength; i++) {
                const btnDiv = xpath(myLines.snapshotItem(i), 'child::div[@class="button"]');
                if (btnDiv.snapshotLength !== 1) continue;
                const fc = getFirstChildEl(btnDiv.snapshotItem(0));
                const thereIsNoLink = !fc || fc.nodeName !== "A";
                const xDiv = getFirstChildEl(myLines.snapshotItem(i));
                const t = getBuildingTypeFromCell(xDiv);
                if (!t) continue;
                if (wq.getMaxLevel(t, state) >= STRUCTURE[t].maxLevel) continue;
                if (premium && !opts.showAllLinksInPA && !thereIsNoLink) continue;
                const inner = getFirstChildEl(btnDiv.snapshotItem(0));
                if (!inner) continue;
                if (inner.nodeName === "TABLE") {
                    const newCell = document.createElement("td");
                    newCell.style.textAlign = "right";
                    newCell.style.verticalAlign = "top";
                    newCell.appendChild(createPlusLink(state, wq, t, helpers));
                    inner.rows[0].appendChild(newCell);
                } else if (inner.nodeName === "A") {
                    const newTable = document.createElement("table");
                    newTable.insertRow(0);
                    newTable.className = "noborder";
                    newTable.cellSpacing = "0";
                    newTable.cellPadding = "0";
                    newTable.width = "100%";
                    newTable.rows[0].insertCell(0);
                    newTable.rows[0].insertCell(1);
                    newTable.rows[0].cells[0].style.textAlign = "center";
                    newTable.rows[0].cells[0].appendChild(inner.cloneNode(true));
                    newTable.rows[0].cells[1].style.textAlign = "right";
                    newTable.rows[0].cells[1].appendChild(createPlusLink(state, wq, t, helpers));
                    inner.parentNode.replaceChild(newTable, inner);
                }
            }
        } else {
            for (let i = 0; i < myLines.snapshotLength; i++) {
                const inner = getInnerTable(myLines.snapshotItem(i));
                if (!inner) continue;
                const myLine = inner.rows[0];
                const t = getBuildingTypeFromCell(myLine.cells[BT_BUILDINGS]);
                if (!t) continue;
                if (wq.getMaxLevel(t, state) >= STRUCTURE[t].maxLevel) continue;
                let thereIsNoLink = null;
                if (myLine.cells.length > BT_LEVEL) {
                    thereIsNoLink = getFirstChildEl(myLine.cells[BT_LEVEL]);
                }
                thereIsNoLink = !thereIsNoLink || thereIsNoLink.nodeName !== "A";
                if (premium && !opts.showAllLinksInPA && !thereIsNoLink) continue;
                const newCell = document.createElement("td");
                newCell.style.textAlign = "right";
                newCell.style.verticalAlign = "top";
                newCell.appendChild(createPlusLink(state, wq, t, helpers));
                myLine.appendChild(newCell);
            }
        }
    }

    // ── DOM render: tabs ───────────────────────────────────────────
    function renderTabs(state, LoB, winHost) {
        const { caption, villageID } = state;
        const myLines = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]/table');
        let myTable;
        if (myLines.snapshotLength === 1) {
            myTable = myLines.snapshotItem(0);
        } else {
            const divNode = document.createElement("div");
            LoB.parentNode.insertBefore(divNode, LoB);
            const br = document.createElement("br");
            divNode.parentNode.insertBefore(br, LoB);
            divNode.style.backgroundImage = "url(img/tabs/menue_back.png)";
            divNode.style.backgroundPosition = "left";
            divNode.style.backgroundRepeat = "repeat-x";
            divNode.width = "100%";

            myTable = document.createElement("table");
            divNode.appendChild(myTable);
            myTable.cellSpacing = "0";
            myTable.cellPadding = "0";
            myTable.insertRow(0);
            let cur = myTable.rows[0].insertCell(0);
            cur.innerHTML = '<img src="' + winHost + '/img/tabs/menue_s_left.png" >';
            cur = myTable.rows[0].insertCell(1);
            cur.style.backgroundImage = "url(img/tabs/menue_s_back.png)";
            cur.innerHTML = '<a href="' + winHost + "/game.php?village=" + villageID +
                '&s=build_main&m=build">' + caption.getTranslation("buildTab") + "</a>";
            cur = myTable.rows[0].insertCell(2);
            cur.innerHTML = '<img src="' + winHost + '/img/tabs/menue_s_right.png" >';
        }
    }

    // ── DOM render: UCS navigation arrows ──────────────────────────
    function renderUCSArrows(state, ucsList, winHost, helpers) {
        const { villageID, opts, caption } = state;
        if (!ucsList.isFilled()) return;

        const r = xpath(document, '//table[@class="ressilist"]/tbody/tr/td[1]');
        if (r.snapshotLength !== 1) return;
        const myCell = r.snapshotItem(0);
        const fChild = getFirstChildEl(myCell);
        if (myCell.querySelector("[data-bob-ucs]")) return;

        const myImg = document.createElement("span");
        myImg.textContent = ICON_MAN_AT_WORK;
        myImg.className = "bob-icon";
        myImg.setAttribute("data-bob-ucs", "1");
        if (opts.selectUCS) {
            myImg.title = caption.getTranslation("turnOffUCSBrowsingTitle");
        } else {
            myImg.title = caption.getTranslation("turnOnUCSBrowsingTitle");
            myImg.style.opacity = "0.3";
        }
        const aNode = document.createElement("a");
        aNode.appendChild(myImg);
        aNode.href = window.location.href;
        aNode.addEventListener("click", function () {
            opts.selectUCS = !opts.selectUCS;
            state.opts.save();
            if (opts.selectUCS && ucsList.getSettIndex(villageID) < 0) {
                this.href = "game.php?village=" + ucsList.Queue[0].ID + "&s=build_main&m=build";
            }
        }, true);
        myCell.insertBefore(aNode, myCell.firstChild);

        if (!opts.selectUCS) return;

        const sChild = getNextSiblingEl(fChild);
        if (!fChild || fChild.nodeName === "B") return;

        const ixPrev = ucsList.getPreviousSett(villageID);
        if (ixPrev < 0) {
            if (fChild.nodeName === "A") {
                const im = document.createElement("img");
                im.src = winHost + "/img/arrow_left_i.png";
                im.alt = "";
                fChild.parentNode.replaceChild(im, fChild);
            }
        } else {
            if (fChild.nodeName === "IMG") {
                const a = document.createElement("a");
                a.innerHTML = '<img src="' + winHost + '/img/arrow_left.png" alt="" />';
                a.href = window.location.href;
                fChild.parentNode.replaceChild(a, fChild);
            } else if (fChild.nodeName === "A") {
                fChild.href = "game.php?village=" + ucsList.Queue[ixPrev].ID + "&s=build_main&m=build";
            }
        }

        const ixNext = ucsList.getNextSett(villageID);
        if (ixNext < 0) {
            if (sChild && sChild.nodeName === "A") {
                const im = document.createElement("img");
                im.src = winHost + "/img/arrow_right_i.png";
                im.alt = "";
                sChild.parentNode.replaceChild(im, sChild);
            }
        } else {
            if (sChild && sChild.nodeName === "IMG") {
                const a = document.createElement("a");
                a.innerHTML = '<img src="' + winHost + '/img/arrow_right.png" alt="" />';
                a.href = window.location.href;
                sChild.parentNode.replaceChild(a, sChild);
            } else if (sChild && sChild.nodeName === "A") {
                sChild.href = "game.php?village=" + ucsList.Queue[ixNext].ID + "&s=build_main&m=build";
            }
        }
    }

    // ── Construction table renderer ────────────────────────────────
    function renderConstructionTable(
        state, ucsList, wq, cq, ctTable, p2i, winHost, LoB, helpers,
    ) {
        const { caption, opts, villageID } = state;

        if (!ctTable) {
            ctTable = createConstructionTableEl(p2i, caption);
            if (!ctTable) return null;
        }

        const ctSpace = cq.hasSpace();

        if (wq.isFilled()) {
            if (ctSpace) {
                const lastRow = ctTable.insertRow(-1);
                lastRow.insertCell(0);
                lastRow.cells[0].colSpan = ctTable.rows[0].cells.length;
                lastRow.cells[0].innerHTML =
                    caption.getTranslation("constructionTable.additionalCosts") +
                    '<b>0%</b><br><span class="text_info">' +
                    caption.getTranslation("constructionTable.willBeRefunded") +
                    "</span>";
            } else {
                let lastRow = ctTable.rows[ctTable.rows.length - 1];
                if (lastRow.cells.length > 1) {
                    lastRow = ctTable.insertRow(-1);
                    lastRow.insertCell(-1);
                    lastRow.cells[0].colSpan = ctTable.rows[0].cells.length;
                }
                lastRow.cells[0].innerHTML =
                    '<a href="' + window.location.href.replace(
                        window.location.search,
                        "?village=" + villageID + "&s=premium",
                    ) + '">' + getTextPremiumAccount(caption) + "</a>";
            }
        } else if (
            !state.premium && cq.thereIsCT &&
            (ctSpace || ctTable.rows[ctTable.rows.length - 1].cells.length > CT_ABORT)
        ) {
            const lastLine = ctTable.insertRow(-1);
            lastLine.insertCell(0);
            lastLine.cells[0].colSpan = CT_ABORT + 1;
            lastLine.cells[0].innerHTML =
                caption.getTranslation("constructionTable.additionalCosts") +
                '<b>0%</b><br><span class="text_info">' +
                caption.getTranslation("constructionTable.willBeRefunded") +
                "</span>";
        }

        const numCells = ctTable.rows[0].cells.length;
        let finishTime = "";
        let castleFutureLevel = state.curLevels[B.castle];
        const lng = caption.getAutomaticLanguage();

        for (let i = 0; i < ctTable.rows.length; i++) {
            for (let j = 0; j < ctTable.rows[i].cells.length; j++) {
                ctTable.rows[i].cells[j].style.width = "";
            }
            if (ctTable.rows[i].cells.length >= numCells) {
                ctTable.rows[i].cells[numCells - 1].style.textAlign = "center";
            }
            if (ctTable.rows[i].cells.length >= CT_COMPLETION) {
                const timeCell = ctTable.rows[i].cells[CT_COMPLETION];
                timeCell.style.textAlign = "center";
                if (i > 0) {
                    if (lng && lng.constructionTable && lng.constructionTable.timeColumn &&
                        lng.constructionTable.timeColumn.toDelete) {
                        for (const k in lng.constructionTable.timeColumn.toDelete) {
                            timeCell.innerHTML = timeCell.innerHTML.replace(
                                lng.constructionTable.timeColumn.toDelete[k], "");
                        }
                    }
                    if (i === 1) {
                        finishTime = timeCell.innerHTML = getFinishTime(
                            timeCell.innerHTML, 0, opts, caption);
                    } else {
                        const cqItem = cq.Queue[i - 1];
                        let tDuration;
                        if (cqItem.isDemolition()) {
                            tDuration = getMilliseconds(ctTable.rows[i].cells[CT_DURATION].innerHTML);
                        } else {
                            tDuration = cqItem.getDuration(castleFutureLevel, state);
                            ctTable.rows[i].cells[CT_DURATION].innerHTML = millisecondsToString(tDuration, true);
                        }
                        finishTime = timeCell.innerHTML = getFinishTime(
                            finishTime, tDuration, opts, caption);
                    }
                    const cqItem = cq.Queue[i - 1];
                    if (cqItem && cqItem.getType() === B.castle) {
                        if (cqItem.isDemolition()) --castleFutureLevel;
                        else ++castleFutureLevel;
                    }
                }
            }
        }

        ctTable.rows[0].cells[CT_CONTRACT].style.width = "190px";
        ctTable.rows[0].cells[CT_PROGRESS].style.width = "250px";
        ctTable.rows[0].cells[CT_DURATION].style.width = "100px";
        ctTable.rows[0].cells[CT_ABORT].style.width = "130px";

        if (wq.isFilled()) {
            const millerCur = STRUCTURE[B.miller].special.value[Math.max(0, state.curLevels[B.miller])];
            let workersFutureNumber = millerCur;

            for (let i = cq.Queue.length - 1; i >= 0; i--) {
                if (cq.Queue[i].getType() === B.miller) {
                    workersFutureNumber = STRUCTURE[B.miller].special.value[cq.Queue[i].getLevel() - 1];
                    break;
                }
            }

            let cFL = cq.getMaxLevel(B.castle, state.curLevels[B.castle]);

            for (let i = 0; i < wq.Queue.length; i++) {
                const lastRow = ctTable.insertRow(ctTable.rows.length);
                for (let j = 0; j < numCells; j++) {
                    const cell = lastRow.insertCell(j);
                    if (opts.highlightRow) {
                        cell.addEventListener("mouseover", function () {
                            const tr = this.parentNode;
                            for (let k = 0; k < tr.cells.length; k++) {
                                tr.cells[k].style.backgroundImage = "url(img/layout/bg_table_head.png)";
                            }
                        }, true);
                        cell.addEventListener("mouseout", function () {
                            const tr = this.parentNode;
                            for (let k = 0; k < tr.cells.length; k++) {
                                tr.cells[k].style.backgroundImage = "url(img/layout/bg_table_cell.jpg)";
                            }
                        }, true);
                    }
                }
                const wb = wq.Queue[i];
                lastRow.cells[CT_CONTRACT].innerHTML =
                    '<img src="' + wb.getImg() + '" /> ' +
                    caption.getTranslation(STRUCTURE[wb.getType()].indexToTexty) +
                    " (" + wq.levelTXT + " " + wb.getLevel() + ")";

                if (wb.requirementsMet(state)) {
                    let inner = '<table class="noborder" cellpadding="0" cellspacing="0" width="100%"><colgroup><col width="72" span="3" /><col /></colgroup><tbody><tr>';
                    for (const rsrc of RESOURCES) {
                        const needed = wb.getAmount(rsrc);
                        const present = state.resources[rsrc].amount;
                        if (opts.showMissingResourcesIncrementaly) {
                            state.resources[rsrc].missing += needed;
                        } else {
                            state.resources[rsrc].missing = needed;
                        }
                        const future = present + (rsrc === "workers" ? workersFutureNumber - millerCur : 0);
                        inner += '<td class="nowrap">' +
                            (state.resources[rsrc].missing > present
                                ? '<img src="' + winHost + state.resources[rsrc].img + '" />' +
                                amountToLesserString(state.resources[rsrc].missing, present, future)
                                : " ") + "</td>";
                    }
                    lastRow.cells[CT_PROGRESS].innerHTML = inner + "</tr></tbody></table>";
                } else {
                    lastRow.cells[CT_PROGRESS].className = "notice_small";
                    lastRow.cells[CT_PROGRESS].style.textAlign = "center";
                    lastRow.cells[CT_PROGRESS].style.verticalAlign = "middle";
                    lastRow.cells[CT_PROGRESS].innerHTML = caption.getTranslation("constructionTable.requirementsNotMet");
                }

                if (wb.getType() === B.miller) workersFutureNumber = wb.getWorkersFutureNumber();

                const tDuration = wb.getDuration(cFL, state);
                if (wb.getType() === B.castle) {
                    if (wb.buildAutomatically()) cFL = STRUCTURE[B.castle].maxLevel;
                    else cFL++;
                }
                lastRow.cells[CT_DURATION].innerHTML = millisecondsToString(tDuration, true);
                lastRow.cells[CT_DURATION].style.textAlign = "center";
                if (i > 0) {
                    finishTime = ctTable.rows[ctTable.rows.length - 2].cells[CT_COMPLETION].innerHTML;
                }
                lastRow.cells[CT_COMPLETION].innerHTML = getFinishTime(finishTime, tDuration, opts, caption);
                lastRow.cells[CT_COMPLETION].style.textAlign = "center";
                lastRow.cells[CT_ABORT].style.textAlign = "center";

                const aHref = window.location.href.replace(
                    window.location.search,
                    "?village=" + villageID + "&s=build_main",
                );

                const iconContainer = document.createElement("span");
                iconContainer.className = "bob-icon-group";

                // Down
                let aNode;
                if (i < wq.Queue.length - 1) {
                    aNode = document.createElement("a");
                    aNode.innerHTML = ICON_ARROW_DOWN;
                    aNode.href = aHref;
                    aNode.id = RxR_down + i;
                    aNode.className = "bob-icon-link";
                    aNode.addEventListener("click", function () {
                        const n = 1 * this.id.replace(RxR_down, "");
                        wq.moveBuildingDown(n, state);
                        wq.saveQueue();
                    }, true);
                    iconContainer.appendChild(aNode);
                } else {
                    aNode = document.createElement("span");
                    aNode.textContent = ICON_ARROW_DOWN;
                    aNode.style.visibility = "hidden";
                    iconContainer.appendChild(aNode);
                }

                // Delete
                aNode = document.createElement("a");
                aNode.innerHTML = ICON_DELETE;
                aNode.href = aHref;
                aNode.id = RxR_del + i;
                aNode.className = "bob-icon-link bob-icon-delete";
                aNode.addEventListener("click", function () {
                    const n = 1 * this.id.replace(RxR_del, "");
                    wq.removeBuilding(n, state);
                    wq.saveQueue();
                    if (!wq.isFilled()) helpers.removeFromUCS(villageID);
                }, true);
                iconContainer.appendChild(aNode);

                // Up
                if (i > 0) {
                    aNode = document.createElement("a");
                    aNode.innerHTML = ICON_ARROW_UP;
                    aNode.href = aHref;
                    aNode.id = RxR_up + i;
                    aNode.className = "bob-icon-link";
                    aNode.addEventListener("click", function () {
                        const n = 1 * this.id.replace(RxR_up, "");
                        wq.moveBuildingUp(n, state);
                        wq.saveQueue();
                    }, true);
                    iconContainer.appendChild(aNode);
                } else {
                    aNode = document.createElement("span");
                    aNode.textContent = ICON_ARROW_UP;
                    aNode.style.visibility = "hidden";
                    iconContainer.appendChild(aNode);
                }

                // Overtake toggle
                aNode = document.createElement("a");
                aNode.href = aHref;
                aNode.id = RxR_overtake + i;
                aNode.dataset.bobOvertakeIndex = String(i);
                const stopSpan = document.createElement("span");
                stopSpan.dataset.bobOvertakePill = "1";
                stopSpan.textContent = wb.isOvertakeble() ? ICON_UNLOCK : ICON_LOCK;
                stopSpan.title = wb.isOvertakeble()
                    ? "Unlocked – click to lock"
                    : "Locked – click to unlock";
                stopSpan.className = "bob-pill " + (wb.isOvertakeble() ? "lock-off" : "lock-on");
                aNode.appendChild(stopSpan);
                aNode.addEventListener("click", function (ev) {
                    ev.preventDefault();
                    const n = 1 * this.dataset.bobOvertakeIndex;
                    wq.changeOvertaking(n);
                    wq.saveQueue();
                    refreshLockPills(wq);
                });
                iconContainer.appendChild(aNode);

                // Repeat
                aNode = document.createElement("a");
                aNode.href = aHref;
                aNode.id = RxR_repeat + i;
                const repSpan = document.createElement("span");
                repSpan.textContent = ICON_REPEAT;
                repSpan.className = "bob-pill " + (wb.buildAutomatically() ? "repeat-on" : "repeat-off");
                repSpan.title = wb.buildAutomatically()
                    ? "Repeat active – click to disable"
                    : "Repeat inactive – click to enable";
                aNode.appendChild(repSpan);
                aNode.addEventListener("click", function () {
                    const n = 1 * this.id.replace(RxR_repeat, "");
                    wq.changeAutobuilding(n);
                    wq.saveQueue();
                });
                iconContainer.appendChild(aNode);
                lastRow.cells[4].appendChild(iconContainer);
            }
        }

        if (opts.changeNotification && ucsList.isChanged(villageID)) {
            const tabsDiv = xpath(document, '//div[contains(@style,"img/tabs/menue_back.png")]');
            if (tabsDiv.snapshotLength === 1) {
                const myTable = tabsDiv.snapshotItem(0);
                const btn = document.createElement("div");
                btn.className = "smallButton";
                btn.title = caption.getTranslation("acknowledgeChangesTitle");
                btn.style.cssFloat = "right";
                btn.style.margin = "2px 5px 0px 0px";
                btn.style.padding = "3px 3px 0px 3px";
                btn.innerHTML = '<a href="' + getBuildMainLink(villageID) + '">' +
                    caption.getTranslation("acknowledgeChanges") + "</a>";
                btn.addEventListener("click", function () {
                    ucsList.clearChange(villageID);
                    ucsList.saveQueue();
                }, true);
                myTable.parentNode.insertBefore(btn, myTable);
            }
        }

        return ctTable;
    }

    // ── Cleanup ────────────────────────────────────────────────────
    function cleanup() {
        document.querySelector('[data-bob-rendered]')?.removeAttribute('data-bob-rendered');
        document.getElementById("bob-icon-style")?.remove();
    }

    // ── STRUCTURE table ────────────────────────────────────────────
    // The STRUCTURE table is injected by the module file and assigned here.
    let STRUCTURE = {};

    function setStructure(table) {
        STRUCTURE = table;
    }

    function escapeHtml(s) {
        return String(s ?? "").replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
        }[c]));
    }

    function setCurrentLevelsFromDoc(doc, LoB, modern, state) {
        const outer = modern
            ? xpath(doc, 'child::div[(@class="box") or (@class="boxDone")]') // placeholder; fixed below
            : null;
        // We re-implement the walk using the doc-scoped xpath:
        const outerX = modern
            ? xpath(LoB, 'child::div[(@class="box") or (@class="boxDone")]')
            : xpath(LoB.rows[1].cells[0], 'child::table[@class="noborder"]');

        for (let i = 0; i < outerX.snapshotLength; i++) {
            if (modern) {
                const xDiv = getFirstChildEl(outerX.snapshotItem(i));
                const buildingType = getBuildingTypeFromCell(xDiv);
                const nameDiv = getNextSiblingEl(xDiv);
                if (buildingType && nameDiv) {
                    state.curLevels[buildingType] = getBuildingLevelFromCell(nameDiv);
                }
            } else {
                const inner = getInnerTable(outerX.snapshotItem(i));
                if (inner) {
                    const bt = getBuildingTypeFromCell(inner.rows[0].cells[BT_BUILDINGS]);
                    if (bt) {
                        state.curLevels[bt] = getBuildingLevelFromCell(
                            inner.rows[0].cells[BT_BUILDINGS],
                        );
                    }
                }
            }
        }
    }

    // ── Exports ────────────────────────────────────────────────────
    Core.Adapter = Core.Adapter || {};
    Core.Adapter.KingAge = Core.Adapter.KingAge || {};
    Core.Adapter.KingAge.bobTheBuilder = {
        // constants
        B, BUILDING_ORDER,
        BT_BUILDINGS, BT_LEVEL,
        CT_CONTRACT, CT_PROGRESS, CT_DURATION, CT_COMPLETION, CT_ABORT,
        RxR, RxR_up, RxR_down, RxR_del, RxR_overtake, RxR_repeat,
        RESOURCES, RES_IMG,
        ICON_ARROW_DOWN, ICON_ARROW_UP, ICON_LOCK, ICON_UNLOCK,
        ICON_MAN_AT_WORK, ICON_REPEAT, ICON_DELETE,
        EXCL, NO_EXCL, SPRTR, ITEM_SPRTR, SETT_SPRTR, TIME_SEP,
        AT_END, NO_SETT, MS_OF_DAY, BUILD_PARAM,

        cleanup,

        // xpath + tree
        xpath, getFirstChildEl, getNextSiblingEl, getPreviousSiblingEl,
        paramValueFromHref, replaceUrlParam, removeMultipleBR,

        // time
        getMilliseconds, millisecondsToString, getHMSString, getServerTime,
        getNumberOfDays, extractTime, extractDate, getFinishTime,

        // formatting
        amountToString, amountToLesserString,

        // page detection
        isModernStyle, getListOfBuildings, getConstructionTable,
        getBuildingsList, getInnerTable,
        getBuildingTypeFromCell, getBuildingLevelFromCell,
        setCurrentLevels, getAmountFromNode, readSupplies,
        getGameVersion, compareGameVersion, isPremiumAccount, getVillageID,
        getBuildMainLink,

        // i18n
        Caption,
        getTextPremiumAccount,

        // render helpers
        createConstructionTableEl,
        thereIsSomethingToUpgrade,
        createPlusLink,
        addShowAllButton,
        addCancelAllButton,
        addLockAllButton,
        addBuildAllButton,
        renderListLinks, renderTabs, renderUCSArrows,
        renderConstructionTable,

        // STRUCTURE injection (from feature/module)
        setStructure,
        getStructure: () => STRUCTURE,
        // Simple UI refresh for the queue table
        refreshQueueUI(state, wq) {
            const ctTable = document.querySelector("table.borderlist");
            if (ctTable && ctTable.rows[0] && ctTable.rows[0].cells.length === 5) {
            }
        },

        // ── NEW: parse levels from an already-parsed Document ─────
        parseLevelsFromDoc(doc) {
            const modernR = xpath(doc, '//div[contains(@class,"mainBuild")]');
            const modern = modernR.snapshotLength > 0;
            const LoB = modern
                ? modernR.snapshotItem(0)
                : (() => {
                    const r = xpath(doc, '//table[@class="borderlist"]/tbody/tr/td[@class="shadow"]/../../..');
                    return r.snapshotLength === 1 ? r.snapshotItem(0) : null;
                })();
            if (!LoB) return {};
            const state = { curLevels: {} };
            setCurrentLevelsFromDoc(doc, LoB, modern, state);
            return state.curLevels || {};
        },

        // ── NEW: parse levels from raw HTML string ───────────────
        parseLevelsFromHtml(html) {
            try {
                const doc = new DOMParser().parseFromString(html, "text/html");
                return this.parseLevelsFromDoc(doc);
            } catch {
                return {};
            }
        },

        // ── Floating "Bob's Queue" panel ───────────────────────────────
        QUEUE_PANEL_ID: "seed-bob-queue-panel",

        mountQueuePanel({ handlers, savedPos }) {
            const PANEL_ID = "seed-bob-queue-panel";
            if (document.getElementById(PANEL_ID)) return document.getElementById(PANEL_ID);

            const panel = document.createElement("div");
            panel.id = PANEL_ID;
            panel.style.cssText = `
        position: fixed;
        top: 120px;
        left: 120px;
        z-index: 999998;
        display: flex;
        flex-direction: column;
        width: 420px;
        max-height: 70vh;
        background: linear-gradient(180deg, #0f1624, #0a0f1a);
        border: 1px solid #3a4d66;
        border-radius: 14px;
        box-shadow: 0 24px 64px rgba(0,0,0,.55);
        font-family: 'Inter',ui-sans-serif,system-ui,sans-serif;
        font-size: 12px;
        color: #cbd5e1;
        overflow: hidden;
    `;

            if (savedPos && savedPos.left && savedPos.top) {
                panel.style.left = savedPos.left;
                panel.style.top = savedPos.top;
            }

            panel.innerHTML = `
        <div class="bq-hdr" style="
            display:flex;align-items:center;justify-content:space-between;
            padding:10px 16px;
            background:linear-gradient(180deg,#131c2e,#0f1624);
            border-bottom:1px solid #253347;
            cursor:move;user-select:none;flex-shrink:0;
        ">
            <span style="font-size:13px;font-weight:700;color:#f1f5f9;display:flex;align-items:center;gap:8px;">
                ⚒ Bob's Queue
            </span>
            <span class="bq-close" style="
                cursor:pointer;font-size:18px;line-height:1;color:#64748b;
            ">✕</span>
        </div>
        <div class="bq-body" style="
            padding:12px 16px;overflow-y:auto;flex:1;min-height:0;
            display:flex;flex-direction:column;gap:8px;
        "></div>
    `;

            document.body.appendChild(panel);

            // ── drag ──
            const hdr = panel.querySelector(".bq-hdr");
            let dragging = false, ox = 0, oy = 0;
            const onDown = (ev) => {
                if (ev.target.classList.contains("bq-close")) return;
                dragging = true;
                const r = panel.getBoundingClientRect();
                ox = ev.clientX - r.left;
                oy = ev.clientY - r.top;
                ev.preventDefault();
            };
            const onMove = (ev) => {
                if (!dragging) return;
                panel.style.left = (ev.clientX - ox) + "px";
                panel.style.top = (ev.clientY - oy) + "px";
            };
            const onUp = () => {
                if (!dragging) return;
                dragging = false;
                handlers.onSavePosition?.(panel.style.left, panel.style.top);
            };
            hdr.addEventListener("mousedown", onDown);
            document.addEventListener("mousemove", onMove);
            document.addEventListener("mouseup", onUp);

            panel._bqDetachDrag = () => {
                hdr.removeEventListener("mousedown", onDown);
                document.removeEventListener("mousemove", onMove);
                document.removeEventListener("mouseup", onUp);
            };

            panel.querySelector(".bq-close").addEventListener("click", () => {
                Core.Adapter.KingAge.bobTheBuilder.closeQueuePanel();
                handlers.onClose?.();
            });

            return panel;
        },

        renderQueuePanel() {
            const body = document.querySelector("#seed-bob-queue-panel .bq-body");
            if (!body) return;

            body.innerHTML = "";

            let ucsRecs = [];
            let stepCountByVid = new Map();
            try {
                const store = Core.Storage;
                const ucsMap = store.get("bobTheBuilder.ucs", {}) || {};
                const queueMap = store.get("bobTheBuilder.queues", {}) || {};
                const hostLabel = window.location.hostname.toUpperCase() + " UCS";
                const hostPrefix = window.location.hostname.toUpperCase() + " ";

                ucsRecs = (ucsMap[hostLabel] || "").split("&").filter(Boolean);

                for (const k of Object.keys(queueMap)) {
                    if (!k.startsWith(hostPrefix)) continue;
                    const vid = k.slice(hostPrefix.length);
                    const parts = String(queueMap[k] || "").split("&");
                    stepCountByVid.set(vid, Math.max(0, parts.length - 1));
                }
            } catch (e) {
                console.warn("[Bob Queue] read failed:", e);
            }

            if (!ucsRecs.length) {
                body.innerHTML = `
            <div style="
                padding:32px 16px;text-align:center;color:#64748b;
                font-size:12px;font-style:italic;line-height:1.5;
            ">
                Bob's queue is empty.<br>
                <span style="opacity:.7;font-size:11px;">
                    Apply a Blueprint from a build page, or click a 👷 button.
                </span>
            </div>
        `;
                return;
            }

            // Sort by name
            const rows = ucsRecs
                .map(rec => {
                    const [vid, name, x, y] = rec.split("=");
                    return { vid, name: name || "(unnamed)", x, y, steps: stepCountByVid.get(vid) ?? 0 };
                })
                .sort((a, b) => a.name.localeCompare(b.name));

            const currentVid = (() => {
                try { return new URL(location.href).searchParams.get("village") || ""; }
                catch { return ""; }
            })();

            for (const r of rows) {
                const isCurrent = r.vid === currentVid;
                const row = document.createElement("div");
                row.style.cssText = `
            display:flex;align-items:center;gap:10px;
            padding:8px 10px;border-radius:8px;
            background:${isCurrent ? "rgba(56,189,248,.08)" : "rgba(255,255,255,.02)"};
            border:1px solid ${isCurrent ? "rgba(56,189,248,.3)" : "#1a2332"};
            transition:background .12s;
        `;
                row.addEventListener("mouseenter", () => {
                    if (!isCurrent) row.style.background = "rgba(56,189,248,.06)";
                });
                row.addEventListener("mouseleave", () => {
                    if (!isCurrent) row.style.background = "rgba(255,255,255,.02)";
                });

                const info = document.createElement("div");
                info.style.cssText = "flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;";
                info.innerHTML = `
            <div style="
                font-weight:600;color:#f1f5f9;font-size:12px;
                overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
            ">
                ${escapeHtml(r.name)}${isCurrent ? ' <span style="color:#7dd3fc;font-size:10px;">⭐</span>' : ""}
            </div>
            <div style="font-size:11px;color:#64748b;">
                (${r.x}|${r.y}) · ${r.steps} step${r.steps === 1 ? "" : "s"}
            </div>
        `;

                const btn = document.createElement("button");
                btn.style.cssText = `
            padding:5px 10px;border-radius:6px;cursor:pointer;
            background:rgba(56,189,248,.14);border:1px solid rgba(56,189,248,.3);
            color:#7dd3fc;font-size:11px;font-weight:600;
            font-family:inherit;white-space:nowrap;
            transition:all .12s;
        `;
                btn.textContent = isCurrent ? "current" : "jump →";
                btn.disabled = isCurrent;
                if (isCurrent) {
                    btn.style.opacity = ".5";
                    btn.style.cursor = "default";
                } else {
                    btn.addEventListener("click", () => {
                        const u = new URL(location.href);
                        u.searchParams.set("village", r.vid);
                        u.searchParams.set("s", "build_main");
                        location.href = u.toString();
                    });
                }

                row.appendChild(info);
                row.appendChild(btn);
                body.appendChild(row);
            }

            // Footer
            const footer = document.createElement("div");
            footer.style.cssText = `
        margin-top:8px;padding-top:10px;
        border-top:1px solid #1a2332;
        font-size:10px;color:#475569;text-align:center;
        `;
            footer.textContent = `${rows.length} village${rows.length === 1 ? "" : "s"} in Bob's rotation`;
            body.appendChild(footer);
        },

        openQueuePanel() {
            const p = document.getElementById("seed-bob-queue-panel");
            if (!p) return;
            p.style.display = "flex";
            this.renderQueuePanel();
        },

        closeQueuePanel() {
            const p = document.getElementById("seed-bob-queue-panel");
            if (p) p.style.display = "none";
        },

        isQueuePanelOpen() {
            const p = document.getElementById("seed-bob-queue-panel");
            return !!p && p.style.display !== "none";
        },

        destroyQueuePanel() {
            const p = document.getElementById("seed-bob-queue-panel");
            if (!p) return;
            if (p._bqDetachDrag) { try { p._bqDetachDrag(); } catch { } }
            p.remove();
        },
    };
})();