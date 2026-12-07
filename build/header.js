// build/header.js
"use strict";

module.exports = function header(version) {
    return `// ==UserScript==
// @name         The Seed ${version}
// @namespace    seed-modern
// @version      ${version}
// @description  The Seed: modern modular enhancement suite
// @match        https://s*.kingsage.*/game.php*
// @match        https://*.kingsage.gameforge.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_xmlhttpRequest
// @updateURL    https://raw.githubusercontent.com/MartinLovecky/the-seed-dist/main/the-seed.user.js
// @downloadURL  https://raw.githubusercontent.com/MartinLovecky/the-seed-dist/main/the-seed.user.js
// ==/UserScript==
`;
};