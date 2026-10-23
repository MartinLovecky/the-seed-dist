/* core/ui/module-groups.js */
"use strict";

const MODULE_GROUPS = {
    standard: {
        id: 'standard',
        label: 'Standard',
        rune: '✦',
        cols: 3,
        note: 'Foundational rites — disabling may break other enchantments.',
        order: 1
    },
    combat: {
        id: 'combat',
        label: 'Combat',
        rune: '⚔',
        cols: 3,
        order: 2
    },
    map: {
        id: 'map',
        label: 'Map',
        rune: '✧',
        cols: 3,
        order: 3
    },
    premium: {
        id: 'premium',
        label: 'Premium',
        rune: '✪',
        cols: 3,
        note: 'Royal advisers must be active, change behaviour of overview_villages and attack_planer',
        order: 4
    },
    other: {
        id: 'other',
        label: 'Other',
        rune: '⚒',
        cols: 3,
        note: 'Miscellaneous enchantments',
        order: 99
    }
};