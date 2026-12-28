import { TrialLedger, type EvidenceV3, type Trial } from "./core.ts";

type ProviderTrialArtifact = Pick<EvidenceV3, "config" | "strategy" | "runs" | "generatedAt">;

export function recordProviderTrial(artifact: ProviderTrialArtifact, trials: Trial[]): Trial[] {
  const baseline = artifact.runs[0];
  if (!baseline || baseline.status !== "succeeded") return trials;

  const ledger = new TrialLedger(trials);
  ledger.record(
    artifact.config,
    artifact.strategy.id,
    baseline.sharpe / Math.sqrt(252),
    baseline.observations,
    artifact.generatedAt,
  );
  return ledger.toJSON();
}
