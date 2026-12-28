import assert from "node:assert/strict";
import test from "node:test";
import type { EvidenceV3, Trial } from "../lib/core.ts";
import { recordProviderTrial } from "../lib/provider-trial.ts";

function artifact(strategy: string, start: string, status: "succeeded" | "failed" = "succeeded") {
  return {
    config: { strategy, start, end: "2026-12-31", universe: ["TEST"] },
    strategy: { id: strategy },
    generatedAt: "2026-12-28T00:00:00.000Z",
    runs: [{ status, sharpe: 2, observations: 252 }],
  } as unknown as Pick<EvidenceV3, "config" | "strategy" | "runs" | "generatedAt">;
}

void test("provider runs append distinct trials and deduplicate repeated configurations", () => {
  const first = recordProviderTrial(artifact("sma", "2025-01-01"), []);
  const second = recordProviderTrial(artifact("sma", "2025-02-01"), first);
  const repeated = recordProviderTrial(artifact("sma", "2025-02-01"), second);

  assert.equal(first.length, 1);
  assert.equal(second.length, 2);
  assert.deepEqual(repeated, second);
  assert.equal(second[0].sharpePerPeriod, 2 / Math.sqrt(252));
  assert.equal(second[0].observations, 252);
});

void test("failed provider baseline does not add a trial", () => {
  const existing: Trial[] = [{ id: "t1", configHash: "existing", strategyId: "sma", sharpePerPeriod: 0, observations: 1, at: "2026-01-01" }];
  assert.deepEqual(recordProviderTrial(artifact("ema", "2025-01-01", "failed"), existing), existing);
});
