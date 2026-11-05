// core/src/index.ts
import "./seed";
import "./semaphore";
import "./identity";
import "./storage";
import "./modules";
import "./registry";

import { buildContext } from "./context";
import { adapterReg, featuresReg } from "./registry";

void adapterReg;
void featuresReg;

(window as any).buildContext = buildContext;