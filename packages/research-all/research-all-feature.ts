// packages/research-all/research-all-feature.ts
export { };

import type {
    ButtonState,
    ResearchAllAdapter,
} from "./research-all-adapter";
import { getFeaturesReg } from "../../core/src/registry";

const Core: NonNullable<Window["__SEED_CORE__"]> =
    (window.__SEED_CORE__ ??= {});

// ── Public types ──────────────────────────────────────────────────
export interface FeatureDeps {
    adapter: ResearchAllAdapter;
}

export interface ResearchAllFeature {
    tick(): void;
    destroy(): void;
}

// ── Factory ───────────────────────────────────────────────────────
export function createResearchAllFeature(
    { adapter }: FeatureDeps,
): ResearchAllFeature {
    let mounted = false;
    let running = false;

    async function handleClick(btn: HTMLButtonElement): Promise<void> {
        if (running) return;

        const links = adapter.getLinks();
        if (!links.length) {
            adapter.setButtonState(btn, "done");
            return;
        }

        if (!confirm(`Queue ${links.length} research item(s)?`)) return;

        running = true;
        adapter.setButtonState(btn, "running", 0, links.length);

        let done = 0;
        for (const href of links) {
            try {
                await fetch(href, { method: "GET", credentials: "same-origin" });
            } catch {
                /* keep going; some items fail harmlessly */
            }
            done++;
            adapter.setButtonState(btn, "running", done, links.length);
        }

        running = false;
        const finalState: ButtonState = done === links.length ? "done" : "partial";
        adapter.setButtonState(btn, finalState, done, links.length);
        setTimeout(() => location.reload(), 1000);
    }

    function tick(): void {
        if (mounted) return;
        const ok = adapter.mountButton(handleClick);
        mounted = ok;
    }

    function destroy(): void {
        adapter.unmountButton();
        mounted = false;
        running = false;
    }

    return { tick, destroy };
}

// ── Publish ───────────────────────────────────────────────────────
const reg = getFeaturesReg();
reg.createResearchAllFeature = createResearchAllFeature;