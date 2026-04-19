"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Volume2, VolumeX, Beaker } from "lucide-react";

import Sidebar from "@/components/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useRepeatingAlarm } from "@/hooks/useAlarmSound";
import { recordAlarmStrike } from "@/lib/leaderboard";
import { reconcileGridData, type ReconcileResult } from "@/lib/reconcile";
import { hasSupabaseEnv, supabase } from "@/lib/supabaseClient";

type TransformerRow = {
  id: string;
  zone_name?: string | null;
  total_supplied?: number | null;
};

function formatPct(value: number) {
  if (!Number.isFinite(value)) return "0.0%";
  return `${(value * 100).toFixed(1)}%`;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function GridHealthDashboardPage() {
  const [transformers, setTransformers] = React.useState<TransformerRow[]>([]);
  const [results, setResults] = React.useState<Record<string, ReconcileResult>>({});
  const [loading, setLoading] = React.useState(true);

  // Hackathon controls
  const [testTheft, setTestTheft] = React.useState(false);
  const [muted, setMuted] = React.useState(false);

  const demandMultiplier = testTheft ? 0.8 : 1.0;

  const alarmZones = React.useMemo(() => {
    return Object.values(results).filter((r) => {
      const adjustedLeakageRatio =
        r.suppliedKwh > 0 ? (r.suppliedKwh - r.meteredKwh * demandMultiplier) / r.suppliedKwh : 0;
      return adjustedLeakageRatio > 0.05;
    });
  }, [results, demandMultiplier]);

  const isAlarmActive = alarmZones.length > 0;
  const worstZone = React.useMemo(() => {
    if (!isAlarmActive) return null;
    return alarmZones
      .map((r) => {
        const adjustedLeakageRatio =
          r.suppliedKwh > 0 ? (r.suppliedKwh - r.meteredKwh * demandMultiplier) / r.suppliedKwh : 0;
        return { r, adjustedLeakageRatio };
      })
      .sort((a, b) => b.adjustedLeakageRatio - a.adjustedLeakageRatio)[0];
  }, [alarmZones, isAlarmActive, demandMultiplier]);

  const { stop: stopBeep } = useRepeatingAlarm(isAlarmActive, muted);

  const prevTheftByZoneRef = React.useRef<Record<string, boolean>>({});
  React.useEffect(() => {
    if (!hasSupabaseEnv) return;
    transformers.forEach((t) => {
      const r = results[t.id];
      const supplied = Number(r?.suppliedKwh ?? t.total_supplied ?? 0);
      const meteredAdjusted = Number(r?.meteredKwh ?? 0) * demandMultiplier;
      const leakageRatio = supplied > 0 ? (supplied - meteredAdjusted) / supplied : 0;
      const theft = leakageRatio > 0.05;
      const wasTheft = prevTheftByZoneRef.current[t.id] ?? false;
      if (theft && !wasTheft) {
        recordAlarmStrike({
          zoneKey: `tx:${t.id}`,
          zoneLabel: t.zone_name ?? t.id,
          lossPct: leakageRatio * 100,
          source: "grid-health",
        });
      }
      prevTheftByZoneRef.current[t.id] = theft;
    });
  }, [hasSupabaseEnv, transformers, results, demandMultiplier]);

  const refresh = React.useCallback(
    async (txIds?: string[]) => {
      if (!hasSupabaseEnv) return;
      const ids = txIds ?? transformers.map((t) => t.id);
      if (ids.length === 0) return;

      const next: Record<string, ReconcileResult> = { ...results };
      await Promise.all(
        ids.map(async (id) => {
          try {
            next[id] = await reconcileGridData(id);
          } catch {
            // Keep previous if fetch fails transiently.
          }
        }),
      );
      setResults(next);
    },
    [results, transformers],
  );

  React.useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);

      if (!hasSupabaseEnv || !supabase) {
        setTransformers([]);
        setResults({});
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("transformers")
        .select("id,zone_name,total_supplied")
        .order("id", { ascending: true });

      if (!cancelled) {
        if (error) {
          setTransformers([]);
          setResults({});
        } else {
          setTransformers((data ?? []) as TransformerRow[]);
        }
        setLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (!hasSupabaseEnv || !supabase) return;
    const client = supabase;
    if (transformers.length === 0) return;

    refresh(transformers.map((t) => t.id));

    const poll = window.setInterval(() => refresh(), 5000);

    const channel = client
      .channel("grid-health-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "transformers" },
        () => refresh(),
      )
      .on("postgres_changes", { event: "*", schema: "public", table: "meters" }, () => refresh())
      .subscribe();

    return () => {
      window.clearInterval(poll);
      client.removeChannel(channel);
    };
  }, [transformers, refresh]);

  const handleMuteToggle = () => {
    const next = !muted;
    setMuted(next);
    if (next) stopBeep();
  };

  const handleStopAlarmVisual = () => {
    setMuted(true);
    stopBeep();
  };

  return (
    <motion.div
      animate={
        isAlarmActive && !muted
          ? {
              boxShadow: [
                "inset 0 0 0 0px rgba(239,68,68,0.0)",
                "inset 0 0 0 8px rgba(239,68,68,0.55)",
                "inset 0 0 0 0px rgba(239,68,68,0.0)",
              ],
            }
          : { boxShadow: "inset 0 0 0 0px rgba(239,68,68,0.0)" }
      }
      transition={isAlarmActive && !muted ? { duration: 1.1, repeat: Infinity } : { duration: 0.2 }}
      className="min-h-screen bg-background text-foreground"
    >
      <div className="flex min-h-screen">
        <Sidebar />

        <main className="flex-1 ml-64 p-8 overflow-y-auto">
          <header className="flex flex-col gap-4 mb-8">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h1 className="text-3xl font-bold tracking-tight">Grid Health</h1>
                <p className="text-muted-foreground mt-1">
                  Real-time reconciliation of transformer supply vs. household consumption.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Button
                  variant={testTheft ? "destructive" : "outline"}
                  onClick={() => setTestTheft((v) => !v)}
                  title="Drops demand by 20% to trigger alarm"
                >
                  <Beaker className="w-4 h-4" />
                  Test Theft
                </Button>
                <Button variant="outline" onClick={handleMuteToggle}>
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {muted ? "Muted" : "Mute Alarm"}
                </Button>
              </div>
            </div>

            <AnimatePresence>
              {isAlarmActive && (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                >
                  <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-4 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-destructive/15 p-2 text-destructive">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-semibold">High Anomaly Alert</div>
                        <div className="text-sm text-muted-foreground">
                          Worst leakage:{" "}
                          <span className="font-mono text-foreground">
                            {worstZone ? formatPct(worstZone.adjustedLeakageRatio) : "—"}
                          </span>{" "}
                          (threshold 5%). Review the flagged zone card below.
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" onClick={handleStopAlarmVisual}>
                      Stop pulse & sound
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {!hasSupabaseEnv ? (
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>Supabase not configured</CardTitle>
                <CardDescription>
                  Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to enable live
                  reconciliation.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground">
                  Once env vars are present, this page will query:
                  <div className="mt-2 font-mono text-xs">
                    transformers(id, total_supplied, zone_name) + meters(transformer_id,
                    current_consumption)
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : loading ? (
            <div className="text-sm text-muted-foreground">Loading zones…</div>
          ) : transformers.length === 0 ? (
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>No transformers found</CardTitle>
                <CardDescription>
                  Add rows to your `transformers` table to populate the live status cards.
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {transformers.map((t) => {
                const r = results[t.id];
                const supplied = Number(r?.suppliedKwh ?? t.total_supplied ?? 0);
                const meteredRaw = Number(r?.meteredKwh ?? 0);
                const meteredAdjusted = meteredRaw * demandMultiplier;
                const leakageRatio = supplied > 0 ? (supplied - meteredAdjusted) / supplied : 0;
                const theft = leakageRatio > 0.05;

                const supplyPct = 100;
                const demandPct = clamp((meteredAdjusted / Math.max(supplied, 0.0001)) * 100, 0, 100);

                return (
                  <Card
                    key={t.id}
                    className={theft ? "border-destructive/40 shadow-[0_0_0_1px_rgba(239,68,68,0.35)]" : ""}
                  >
                    <CardHeader className="flex-row items-start justify-between gap-4">
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          <span>{t.zone_name ?? t.id}</span>
                          <span className="text-xs font-mono text-muted-foreground">{t.id}</span>
                        </CardTitle>
                        <CardDescription>Live Status • Updated {r ? "just now" : "—"}</CardDescription>
                      </div>
                      <div className="flex items-center gap-2">
                        {theft ? (
                          <Badge variant="destructive">THEFT_SUSPECTED</Badge>
                        ) : (
                          <Badge variant="secondary">OK</Badge>
                        )}
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-3 gap-3">
                        <div className="rounded-lg border border-border p-3">
                          <div className="text-xs text-muted-foreground">Supply (E_in)</div>
                          <div className="text-lg font-semibold">{supplied.toFixed(2)} kWh</div>
                        </div>
                        <div className="rounded-lg border border-border p-3">
                          <div className="text-xs text-muted-foreground">Demand (ΣE_out)</div>
                          <div className="text-lg font-semibold">{meteredAdjusted.toFixed(2)} kWh</div>
                          {testTheft && (
                            <div className="text-[11px] text-muted-foreground mt-1">
                              Test mode: -20%
                            </div>
                          )}
                        </div>
                        <div className="rounded-lg border border-border p-3">
                          <div className="text-xs text-muted-foreground">Leakage</div>
                          <div className={theft ? "text-lg font-semibold text-destructive" : "text-lg font-semibold"}>
                            {formatPct(leakageRatio)}
                          </div>
                        </div>
                      </div>

                      {/* Comparison bar chart (Supply vs Demand) */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Supply vs Demand</span>
                          <span className="font-mono">{formatPct(demandPct / 100)}</span>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <div className="w-20 text-xs text-muted-foreground">Supply</div>
                            <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                              <div
                                className="h-full bg-blue-500"
                                style={{ width: `${supplyPct}%` }}
                                aria-label="Supply bar"
                              />
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="w-20 text-xs text-muted-foreground">Demand</div>
                            <div className="flex-1 h-3 rounded-full bg-muted overflow-hidden">
                              <div
                                className={theft ? "h-full bg-destructive" : "h-full bg-emerald-500"}
                                style={{ width: `${demandPct}%` }}
                                aria-label="Demand bar"
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      {theft && (
                        <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm">
                          <span className="font-semibold text-destructive">Action:</span>{" "}
                          Dispatch field audit for the meters linked to{" "}
                          <span className="font-mono">{t.id}</span>. Leakage exceeds 5% threshold.
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </motion.div>
  );
}

