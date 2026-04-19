import { supabase } from "@/lib/supabaseClient";

export type ReconcileStatus = "OK" | "THEFT_SUSPECTED";

export interface ReconcileResult {
  transformerId: string;
  suppliedKwh: number; // E_in
  meteredKwh: number; // sum(E_out)
  leakageKwh: number; // E_in - sum(E_out)
  leakageRatio: number; // (E_in - sum(E_out)) / E_in
  status: ReconcileStatus;
  computedAt: string;
}

/**
 * Fetches the transformer "Total Supplied" (E_in), sums all linked meters'
 * "Current Consumption" (E_out), and flags theft if leakage ratio > 5%.
 *
 * Assumed schema:
 * - transformers: { id, total_supplied }
 * - meters: { id, transformer_id, current_consumption }
 */
export async function reconcileGridData(transformerId: string): Promise<ReconcileResult> {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.",
    );
  }

  const { data: tx, error: txErr } = await supabase
    .from("transformers")
    .select("id,total_supplied")
    .eq("id", transformerId)
    .single();

  if (txErr) throw txErr;

  const suppliedKwh = Number(tx?.total_supplied ?? 0);

  const { data: meters, error: metersErr } = await supabase
    .from("meters")
    .select("id,current_consumption")
    .eq("transformer_id", transformerId);

  if (metersErr) throw metersErr;

  const meteredKwh: number = (meters ?? []).reduce((acc: number, m: unknown) => {
    const row = m as { current_consumption?: unknown } | null | undefined;
    return acc + Number(row?.current_consumption ?? 0);
  }, 0);

  const leakageKwh = suppliedKwh - meteredKwh;
  const leakageRatio = suppliedKwh > 0 ? leakageKwh / suppliedKwh : 0;
  const status: ReconcileStatus = leakageRatio > 0.05 ? "THEFT_SUSPECTED" : "OK";

  return {
    transformerId,
    suppliedKwh,
    meteredKwh,
    leakageKwh,
    leakageRatio,
    status,
    computedAt: new Date().toISOString(),
  };
}

