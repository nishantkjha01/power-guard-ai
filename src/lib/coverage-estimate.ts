/**
 * Heuristic transformer count for demo / hackathon display.
 * Real deployments use DISCOM asset registers + load studies.
 */
export function estimateTransformers(
  population: number,
  kind: "city" | "village",
): number {
  if (!Number.isFinite(population) || population <= 0) return 1;
  const households = Math.max(1, population / 4.2);
  const customersPerTx = kind === "city" ? 320 : 110;
  return Math.max(1, Math.round(households / customersPerTx));
}
