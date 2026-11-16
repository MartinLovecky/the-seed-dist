// core/src/index.ts
import "./seed";
import "./semaphore";
import "./identity";
import "./storage";
import "./modules";
import "./registry";

import { buildContext } from "./context";
import { getAdapterReg, getFeaturesReg } from "./registry";

const Core = (window.__SEED_CORE__ = window.__SEED_CORE__ || {});

// Bind the publisher dictionaries onto the public namespace exactly once.
Core.Adapter = getAdapterReg() as unknown as typeof Core.Adapter;
Core.Features = getFeaturesReg() as unknown as typeof Core.Features;

(window as unknown as { buildContext: typeof buildContext }).buildContext = buildContext;