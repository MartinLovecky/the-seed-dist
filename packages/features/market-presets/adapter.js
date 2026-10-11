// packages/features/market-presets/adapter.js
//
// An "adapter" for the market-presets feature must implement the shape below.
// It is the *only* thing that knows about the host environment (KingAge DOM,
// or a future React client, or a test harness).
//
// The feature calls these methods; it never touches the DOM itself.
//
// @typedef {Object} MarketPresetsAdapter
//
// @property {Function} findResourceInputs
//   () => [HTMLInputElement, HTMLInputElement, HTMLInputElement] | []
//   Returns the three resource inputs (stone, wood, ore) in order.
//
// @property {Function} applyResources
//   (stone: number, wood: number, ore: number) => void
//   Writes the three values into the game inputs and dispatches
//   the appropriate events so the game notices.
//
// @property {Function} getAvailableResources
//   () => [stone: number, wood: number, ore: number]
//   Reads how much of each resource the player has right now.
//
// @property {Function} getDonkeyCapacity
//   () => number
//   Reads the maximum transport amount for the current village.
//
// @property {Function} mountButtonBar
//   (presets: Array<Preset>, onApply: (id: string) => void) => () => void
//   Injects the preset buttons into the market page and returns an
//   "unmount" function that removes them.
//
// @property {Function} [wireSettlementDropdown]
//   Optional. Wires the settlement `<select>` to auto-fill coordinates.
//
// @property {Function} [wireFavouritesDropdown]
//   Optional. Injects the favourites `<select>`.
//
// @property {Function} [getLastTarget / setLastTarget / getLastPreset / setLastPreset]
//   Optional. Adapter-local preference storage.

(function () {
    "use strict";
    // No runtime code — this file exists for documentation.
})();