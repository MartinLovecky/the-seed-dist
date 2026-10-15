# The Seed — Architecture

The Seed is organized around a strict three-layer pattern. Every feature
in the codebase follows it, no exceptions.

```
┌──────────────────────────────────────────────────────────────┐
│  Module  — registration + wiring                            │
│    • Registers the module with the system                    │
│    • Wires adapter + feature together at runtime             │
│    • Declares the Tower button, sync hooks, lifecycle hooks  │
│    • No business logic, no DOM, no state                     │
└──────────────────────────────────────────────────────────────┘
                              │
                              │  instantiates
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  Feature  — state + orchestration                           │
│    • Owns all state (caches, timers, pending values)         │
│    • Orchestrates network calls, control flow, lifecycle     │
│    • Calls adapter methods to touch the DOM                  │
│    • Never touches the DOM directly                          │
└──────────────────────────────────────────────────────────────┘
                              │
                              │  calls methods on
                              ▼
┌──────────────────────────────────────────────────────────────┐
│  Adapter  — DOM scraping + UI construction                  │
│    • Reads from the DOM (query selectors, text scraping)     │
│    • Writes to the DOM (creates elements, attaches handlers) │
│    • Returns plain data, receives plain data                 │
│    • Stateless — no caches, no timers, no state machines     │
└──────────────────────────────────────────────────────────────┘
```

---

## The Three Layers

### 1. Adapter — the DOM boundary

**The adapter is the only thing that knows the host environment exists.**

An adapter is a stateless collection of functions. It:

- Scrapes data out of the DOM (query selectors, text parsing, attribute reading)
- Constructs DOM elements (buttons, panels, tables) and returns them
- Attaches event handlers that call back into the feature
- Never caches, never stores, never runs timers

```js
// packages/attack-planner/attack-planner-adapter.js
Core.Adapter.KingAge.attackPlanner = {
    readFormDefaults,        // scrapes the game form → plain object
    mountPanel,              // builds the panel DOM, returns handles
    parsePlannerRows,        // scrapes planner rows → array of plain objects
    applyHighlights,         // mutates rows to highlight matches
    cleanup,                 // removes all injected DOM
};
```

**Rules:**

| ✅ Do | ❌ Don't |
|-------|---------|
| Query DOM with `document.querySelector` | Store anything in a closure |
| Build elements and return them | Keep references across calls |
| Accept callbacks from the feature | Contain `if (isRunning)` state checks |
| Export pure functions | Know about the feature at all |

**Test:** Could you snapshot the adapter's output given a known DOM? If yes, it's pure.

---

### 2. Feature — the brain

**The feature owns everything the adapter doesn't: state, timers, network, orchestration.**

It receives an adapter (by DI) and uses it to touch the DOM. It never touches
the DOM itself.

```js
// packages/attack-planner/attack-planner-feature.js
function createAttackPlannerFeature({ adapter, storage, modules }) {
    // ── State ─────────────────────────────────────────────────────
    let started = false;
    let running = false;
    let stopRequested = false;
    let currentIndex = 0;
    const prefetchCache = new Map();
    let timerWorker = null;

    // ── Orchestration ─────────────────────────────────────────────
    function runPlan(onlyOne) {
        if (running) return;
        running = true;
        // ...
        const rows = adapter.parsePlannerRows(serverNow, lookupSendMode);
        // ...
    }

    function tick(ctx) {
        if (!started) {
            started = true;
            adapter.ensureStyles();
            adapter.mountPanel({ ... });
        }
        // ...
    }

    return { tick, destroy, togglePanel };
}
```

**Rules:**

| ✅ Do | ❌ Don't |
|-------|---------|
| Own all `let` / `const` state | Touch `document.*` directly |
| Call `adapter.readX()` for data | Query the DOM for state |
| Call `adapter.setX()` to render | Build elements |
| Manage timers, caches, queues | Attach event listeners directly |
| Return a `{ tick, destroy }` API | Expose internal state |

**Test:** Could you swap the adapter for a test double (or a headless renderer)
and still run the feature? If yes, it's properly decoupled.

---

### 3. Module — registration + wiring

**The module file is the only place where the two layers meet.**

It:

- Registers the module ID, title, group, description, default state
- Declares the Tower button (if any)
- Declares sync hooks (if any)
- Wires the adapter into the feature at `run()` time
- Tears everything down on `onDisable()`

```js
// packages/attack-planner/attack-planner-module.js
let _attackPlannerFeature = null;

Modules.register({
    id: "attackPlanner",
    title: "Attack Planner",
    group: "premium",
    description: "Mass plan attacks/supports, auto-execute on schedule",
    defaultEnabled: false,

    tower: {
        side: "left",
        label: "Planner",
        icon: "⚔",
        onClick: () => _attackPlannerFeature?.togglePanel(),
    },

    when(ctx) {
        return ctx.s === "tools" && ctx.m === "attack_planer";
    },

    run(ctx) {
        if (!_attackPlannerFeature) {
            _attackPlannerFeature = Core.Features.createAttackPlannerFeature({
                adapter: Core.Adapter.KingAge.attackPlanner,
                storage: Storage,
                modules: Modules,
            });
        }
        _attackPlannerFeature.tick(ctx);
    },

    onDisable() {
        if (_attackPlannerFeature) {
            _attackPlannerFeature.destroy();
            _attackPlannerFeature = null;
        }
    },
});
```

**Rules:**

| ✅ Do | ❌ Don't |
|-------|---------|
| Register with a unique `id` | Contain logic that isn't wiring |
| Wire dependencies at `run()` time | Touch the DOM |
| Clean up in `onDisable()` | Own state beyond the feature handle |
| Fail loudly on missing adapter | Silently swallow errors |

**Test:** Is the module file under ~80 lines? If not, some of it belongs in the
feature.

---

## Why This Split Exists

### 1. Testability

- **Adapter** → can be tested against a JSDOM / mock page
- **Feature** → can be tested with a fake adapter (no DOM at all)
- **Module** → trivially correct if the wiring matches the constructor signature

### 2. Debuggability

When something breaks, you know where to look:

| Symptom | Layer to blame |
|---------|---------------|
| Element not found / wrong selector | **Adapter** |
| Wrong data scraped | **Adapter** |
| Timeout not firing | **Feature** |
| Race condition in async code | **Feature** |
| Feature never runs | **Module** (`when()` returns false) |
| Adapter not defined at runtime | **Manifest ordering** |

### 3. Reusability

The same adapter can back multiple features:

```js
// market.js is used by both:
Core.Features.createMarketPresetsFeature({ adapter: market, ... });
Core.Features.createMarketPresetsEditorFeature({ adapter: market, ... });
```

The same feature can use multiple adapters:

```js
// quick-notes uses two adapters, one per page context:
Core.Features.createQuickNotesFeature({
    villageAdapter: Core.Adapter.KingAge.quickNotesVillage,
    mapAdapter: Core.Adapter.KingAge.quickNotesMap,
    storage: Storage,
});
```

### 4. Cross-cutting concerns stay cross-cutting

- **Logging** — adapter uses `SEED.log`; feature uses `SEED.warn`
- **Storage** — feature receives `storage` (DI); adapter doesn't know it exists
- **Sync** — sync hooks live in the module, wired to `feature.sync.*`
- **Tower buttons** — declared in the module, call into feature methods

---

## The Contract

Every feature exports the same shape:

```js
return {
    tick(ctx),     // called by the router on every navigation + DOM mutation
    destroy(),     // called by onDisable() when the module is turned off
    // ... optional: togglePanel, openToolbox, sync, etc.
};
```

Every adapter exports **plain functions**. No classes, no state, no `this`.

Every module exports **one `Modules.register({...})` call**. Nothing else at
the top level.

---

## File Layout

Every package mirrors this shape:

```
packages/attack-planner/
├── attack-planner-adapter.js      # DOM
├── attack-planner-feature.js      # state + network
├── attack-planner-module.js       # registration
└── attack-planner.css             # styles (if any)
```

The `<name>-adapter.js` file declares:

```js
Core.Adapter.KingAge.attackPlanner = { ... };
```

The `<name>-feature.js` file declares:

```js
Core.Features.createAttackPlannerFeature = function ({ adapter, storage, modules }) { ... };
```

The `<name>-module.js` file calls `Modules.register({...})`.

---

## Anti-Patterns

### ❌ Adapter with state

```js
// BAD — this belongs in the feature
let cache = null;
function getX() {
    if (!cache) cache = scrapeX();
    return cache;
}
```

### ❌ Feature touching DOM

```js
// BAD — feature should call adapter.readX()
function tick() {
    const el = document.querySelector(".foo");
    state.value = el.textContent;
}
```

### ❌ Module with logic

```js
// BAD — this belongs in the feature
run(ctx) {
    if (ctx.s === "map" && new Date().getHours() > 6) {
        // 30 lines of logic
    }
}
```

### ❌ Adapter importing feature

```js
// BAD — adapter must not know the feature exists
import { createFooFeature } from "./foo-feature";
```

### ❌ Feature importing adapter directly

```js
// BAD — adapter is passed in, not required
const adapter = require("../foo-adapter");
```

---

## The Router Loop

Every page change or DOM mutation triggers the router:

```
┌─────────────────────────────────────────────────────────────┐
│  Router (core/ui/router.js)                                 │
│    • MutationObserver on content root                       │
│    • On change: rebuild context, call Modules.runAll(ctx)   │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  Modules.runAll(ctx)  (core/ui/modules-override.js)         │
│    • For each registered module:                            │
│      - if enabled && module.when(ctx) → module.run(ctx)     │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  module.run(ctx)                                            │
│    • If feature not instantiated:                           │
│      - Instantiate feature with adapter + storage + modules │
│    • feature.tick(ctx)                                      │
└─────────────────────────────────────────────────────────────┘
```

**Consequences:**

- `run()` is called **every time** the router re-fires.
- `tick()` must be **idempotent** — calling it twice with the same context
  should do nothing harmful.
- Heavy initialization must guard with `if (!started)`.

---

## Checklist for New Modules

When you add a new feature, follow this checklist:

1. **Create the folder:** `packages/<name>/`
2. **Write the adapter** — pure functions, all DOM
3. **Write the feature** — state + orchestration, takes adapter by DI
4. **Write the module** — `Modules.register({...})`, wire adapter → feature
5. **Write the CSS** (if any) — `packages/<name>/<name>.css`
6. **Register in `build/manifest.js`:**
   - `adapters[]` — the `-adapter.js` file
   - `features[]` — the `-feature.js` file
   - `modules[]` — the `-module.js` file
7. **Register in `build/css-bundle.js`** — if CSS exists
8. **Rebuild** — `node build/build.js`
9. **Test** — enable the module, navigate to trigger `when()`, verify

---

## Examples

### Reference implementations

| Pattern | Example package |
|---------|----------------|
| Simplest — pure adapter + feature | `packages/troop-points/` |
| Panel with drag + tabs | `packages/attack-planner/` |
| Multi-adapter feature | `packages/quick-notes/` |
| Sync-enabled feature | `packages/intel-system/` |
| Feature with Tower button | `packages/battle-mode/` |
| In-page widget (no panel) | `packages/alliance-coordinates/` |

### The simplest complete example

**`packages/market-accept-total/market-accept-adapter.js`:**

```js
Core.Adapter.KingAge.marketAccept = {
    augmentTables() { /* ... */ },
    cleanup() { /* ... */ },
};
```

**`packages/market-accept-total/market-accept-total-feature.js`:**

```js
Core.Features.createMarketAcceptTotalFeature = function ({ adapter }) {
    let started = false;

    function tick() {
        if (started) return;
        started = true;
        adapter.augmentTables();
    }

    function destroy() {
        adapter.cleanup();
        started = false;
    }

    return { tick, destroy };
};
```

**`packages/market-accept-total/market-accept-total-module.js`:**

```js
let _feature = null;

Modules.register({
    id: "marketAcceptTotal",
    title: "Market Accept Totals",
    group: "other",
    description: "Displays totals on the market accept page.",
    defaultEnabled: false,

    when(ctx) {
        return ctx.s === "build_market" && ctx.m === "accept";
    },

    run() {
        if (!_feature) {
            _feature = Core.Features.createMarketAcceptTotalFeature({
                adapter: Core.Adapter.KingAge.marketAccept,
            });
        }
        _feature.tick();
    },

    onDisable() {
        if (_feature) {
            _feature.destroy();
            _feature = null;
        }
    },
});
```

That's it. Three files. No state in the adapter. No DOM in the feature. No
logic in the module.

---

## Summary

| Layer | Owns | Doesn't touch |
|-------|------|---------------|
| **Adapter** | DOM reads, DOM writes | State, network, timers |
| **Feature** | State, network, orchestration | DOM directly |
| **Module** | Registration, wiring | Business logic |

**The rule:** if you're not sure which layer something belongs to, ask:
*"Does it need to survive between calls?"* → Feature. *"Does it touch the
DOM?"* → Adapter. *"Is it just wiring the two?"* → Module.
