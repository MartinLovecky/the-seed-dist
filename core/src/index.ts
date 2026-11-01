import "./seed";
import "./semaphore";
import "./identity";
import "./storage";
import "./entity-sync";
import "./sync-service";
import "./sync-scheduler";
import "./context";
import "./modules";

import { buildContext } from "./context";
(window as any).buildContext = buildContext;