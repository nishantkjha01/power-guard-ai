"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, ClipboardList, MapPin, Scale, ShieldCheck, Volume2, VolumeX } from "lucide-react";

import CoverageLocationsPanel from "@/components/CoverageLocationsPanel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheftSiren } from "@/hooks/useAlarmSound";
import {
  findMeterAreaById,
  getMeterAreasByState,
  INDIA_METER_AREAS,
} from "@/lib/india-meter-areas";
import { recordAlarmStrike } from "@/lib/leaderboard";

const THRESHOLD_PCT = 5;

/** Single feeder transformer: default supplied energy (kWh) for reconciliation */
const DEFAULT_SUPPLY_KWH = "150";

function toNumberOrZero(value: string) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function formatPct(n: number) {
  if (!Number.isFinite(n)) return "0.0%";
  return `${n.toFixed(1)}%`;
}

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function ComparisonModuleClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "coverage" ? "coverage" : "reconcile";

  const setTab = React.useCallback(
    (next: "reconcile" | "coverage") => {
      router.replace(next === "coverage" ? "/comparison?tab=coverage" : "/comparison", {
        scroll: false,
      });
    },
    [router],
  );

  const [areaId, setAreaId] = React.useState<string>(INDIA_METER_AREAS[0].id);

  const areasByState = React.useMemo(() => getMeterAreasByState(), []);
  const [meters, setMeters] = React.useState<string[]>(Array.from({ length: 10 }, () => ""));
  const [transformerSupplyKwh, setTransformerSupplyKwh] = React.useState(DEFAULT_SUPPLY_KWH);

  const [isTheftDetected, setIsTheftDetected] = React.useState(false);
  const [sirenMuted, setSirenMuted] = React.useState(false);
  const [history, setHistory] = React.useState<
    Array<{
      at: string;
      areaLabel: string;
      supplyKwh: number;
      lossPct: number;
      consumed: number;
    }>
  >([]);

  const selectedArea = React.useMemo(
    () => findMeterAreaById(areaId) ?? INDIA_METER_AREAS[0],
    [areaId],
  );

  const suppliedUnits = React.useMemo(
    () => Math.max(0.0001, toNumberOrZero(transformerSupplyKwh)),
    [transformerSupplyKwh],
  );

  const reconciliation = React.useMemo(() => {
    const consumed = meters.reduce((acc, v) => acc + toNumberOrZero(v), 0);
    const supplied = suppliedUnits;
    const lossPct = supplied > 0 ? ((supplied - consumed) / supplied) * 100 : 0;
    const lossClamped = Number.isFinite(lossPct) ? lossPct : 0;
    const demandPct = supplied > 0 ? (consumed / supplied) * 100 : 0;

    return {
      consumed,
      supplied,
      lossPct: lossClamped,
      demandPct: clamp(demandPct, 0, 200),
    };
  }, [meters, suppliedUnits]);

  React.useEffect(() => {
    const nextIsTheft = reconciliation.lossPct > THRESHOLD_PCT;
    setIsTheftDetected(nextIsTheft);
  }, [reconciliation.lossPct]);

  const { stop: stopSiren } = useTheftSiren(isTheftDetected && tab === "reconcile", sirenMuted);

  function performReconciliation() {
    return reconciliation;
  }

  function logResult() {
    const r = performReconciliation();
    if (r.lossPct > THRESHOLD_PCT) {
      recordAlarmStrike({
        zoneKey: `cmp:${selectedArea.id}`,
        zoneLabel: `${selectedArea.label}, ${selectedArea.state} (${selectedArea.kind}) • ${r.supplied.toFixed(0)} kWh supply`,
        lossPct: r.lossPct,
        source: "comparison",
      });
    }
    setHistory((prev) => [
      {
        at: new Date().toLocaleString(),
        areaLabel: `${selectedArea.label} (${selectedArea.state})`,
        supplyKwh: r.supplied,
        lossPct: r.lossPct,
        consumed: r.consumed,
      },
      ...prev,
    ]);
  }

  const handleMuteSiren = () => {
    const next = !sirenMuted;
    setSirenMuted(next);
    if (next) stopSiren();
  };

  return (
    <main className="flex-1 ml-64 p-8 overflow-y-auto">
      <header className="flex flex-col gap-4 mb-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Comparison Module</h1>
            <p className="text-muted-foreground mt-1">
              Command Center • Reconciliation and national coverage in one place.
            </p>
          </div>
          {tab === "reconcile" && (
            <div className="flex flex-wrap items-center gap-2">
              {isTheftDetected && (
                <Button type="button" variant="outline" size="sm" onClick={handleMuteSiren}>
                  {sirenMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {sirenMuted ? "Siren off" : "Mute siren"}
                </Button>
              )}
              <Button onClick={logResult} variant={isTheftDetected ? "destructive" : "outline"}>
                <ClipboardList className="w-4 h-4" />
                Log Result
              </Button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant={tab === "reconcile" ? "default" : "outline"}
            size="sm"
            onClick={() => setTab("reconcile")}
            className="gap-2"
          >
            <Scale className="h-4 w-4" />
            Reconciliation
          </Button>
          <Button
            type="button"
            variant={tab === "coverage" ? "default" : "outline"}
            size="sm"
            onClick={() => setTab("coverage")}
            className="gap-2"
          >
            <MapPin className="h-4 w-4" />
            Coverage &amp; Locations
          </Button>
        </div>
      </header>

      {tab === "coverage" ? (
        <CoverageLocationsPanel />
      ) : (
        <>
          <div className="grid grid-cols-12 gap-8">
            <Card className="col-span-12 lg:col-span-7 bg-card/60 glass">
              <CardHeader>
                <CardTitle>Meter Inputs (kWh)</CardTitle>
                <CardDescription>
                  Choose the area for these meters, then enter consumption for Meter 1 to Meter 10.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Area / location (meter group)
                  </label>
                  <select
                    value={areaId}
                    onChange={(e) => setAreaId(e.target.value)}
                    className="w-full rounded-md border border-border bg-background/40 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {areasByState.map(({ state, areas }) => (
                      <optgroup key={state} label={state}>
                        {areas.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.label} ({a.kind === "city" ? "City" : "Village"})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">
                    Cities and villages across states &amp; UTs — extend `india-meter-areas.ts` with your
                    full DISCOM list.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-muted-foreground">
                    Transformer supply (kWh)
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Single feeder transformer: total supplied energy ({`E_supplied`}) for this reconciliation.
                  </p>
                  <input
                    inputMode="decimal"
                    value={transformerSupplyKwh}
                    onChange={(e) => setTransformerSupplyKwh(e.target.value)}
                    placeholder={DEFAULT_SUPPLY_KWH}
                    className="w-full rounded-md border border-border bg-background/40 px-3 py-2 text-sm font-mono outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {meters.map((value, idx) => (
                    <div key={idx} className="space-y-2">
                      <label className="text-sm font-medium text-muted-foreground">
                        Meter {idx + 1}
                      </label>
                      <input
                        inputMode="decimal"
                        value={value}
                        onChange={(e) => {
                          const next = [...meters];
                          next[idx] = e.target.value;
                          setMeters(next);
                        }}
                        placeholder="0"
                        className="w-full rounded-md border border-border bg-background/40 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <motion.div
              className="col-span-12 lg:col-span-5"
              animate={
                isTheftDetected
                  ? {
                      boxShadow: [
                        "0 0 0 0 rgba(239,68,68,0.0)",
                        "0 0 0 10px rgba(239,68,68,0.25)",
                        "0 0 0 0 rgba(239,68,68,0.0)",
                      ],
                    }
                  : { boxShadow: "0 0 0 0 rgba(239,68,68,0.0)" }
              }
              transition={isTheftDetected ? { duration: 1.1, repeat: Infinity } : { duration: 0.2 }}
            >
              <Card
                className={
                  isTheftDetected
                    ? "border-destructive/40 bg-destructive/10"
                    : "bg-card/60 glass"
                }
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <CardTitle>Real-time Comparison</CardTitle>
                      <CardDescription className="space-y-1">
                        <span className="block text-foreground/90">
                          {selectedArea.label}{" "}
                          <span className="text-muted-foreground font-normal">
                            — {selectedArea.state} ({selectedArea.kind})
                          </span>
                        </span>
                        <span className="block">
                          Supply: <span className="font-mono">{reconciliation.supplied.toFixed(1)}</span> kWh
                          (one transformer)
                        </span>
                      </CardDescription>
                    </div>
                    {isTheftDetected ? (
                      <Badge variant="destructive">THEFT • SIREN</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-emerald-500/15 text-emerald-400">
                        <ShieldCheck className="w-3.5 h-3.5 mr-1" />
                        System Secure
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-5">
                  <AnimatePresence>
                    {isTheftDetected && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="rounded-lg border border-destructive/30 bg-destructive/10 p-3"
                      >
                        <div className="flex items-start gap-2 text-destructive font-bold">
                          <AlertTriangle className="w-5 h-5 mt-0.5" />
                          <div>
                            THEFT ALERT: {formatPct(reconciliation.lossPct)} gap • Siren active
                            <div className="text-xs font-normal text-muted-foreground mt-1">
                              Threshold: {THRESHOLD_PCT.toFixed(0)}% • Mute if needed for the demo.
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-border p-3">
                      <div className="text-xs text-muted-foreground">Supplied (E_supplied)</div>
                      <div className="text-lg font-semibold">
                        {reconciliation.supplied.toFixed(1)} kWh
                      </div>
                    </div>
                    <div className="rounded-lg border border-border p-3">
                      <div className="text-xs text-muted-foreground">Consumed (E_consumed)</div>
                      <div className="text-lg font-semibold">
                        {reconciliation.consumed.toFixed(1)} kWh
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Consumption vs Supply</span>
                      <span className="font-mono">{clamp(reconciliation.demandPct, 0, 999).toFixed(0)}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-muted overflow-hidden border border-border">
                      <div
                        className={isTheftDetected ? "h-full bg-destructive" : "h-full bg-emerald-500"}
                        style={{ width: `${clamp(reconciliation.demandPct, 0, 100)}%` }}
                        aria-label="Demand progress"
                      />
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Loss:{" "}
                      <span className={isTheftDetected ? "text-destructive font-mono" : "font-mono"}>
                        {formatPct(reconciliation.lossPct)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <Card className="mt-8 bg-card/60 glass">
            <CardHeader>
              <CardTitle>History (Local)</CardTitle>
              <CardDescription>Logged results for judge demos. Refresh clears this list.</CardDescription>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <div className="text-sm text-muted-foreground">No logs yet. Click “Log Result”.</div>
              ) : (
                <div className="space-y-3">
                  {history.slice(0, 12).map((h, i) => (
                    <div
                      key={`${h.at}-${i}`}
                      className="rounded-lg border border-border p-3 flex items-start justify-between gap-4"
                    >
                      <div>
                        <div className="text-sm font-semibold">{h.at}</div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Area: <span className="text-foreground">{h.areaLabel}</span>
                          {" • "}
                          Supply: <span className="font-mono text-foreground">{h.supplyKwh.toFixed(1)}</span> kWh
                          {" • "}
                          Consumed:{" "}
                          <span className="font-mono text-foreground">{h.consumed.toFixed(1)}</span> kWh
                        </div>
                      </div>
                      <Badge variant={h.lossPct > THRESHOLD_PCT ? "destructive" : "secondary"}>
                        Loss {formatPct(h.lossPct)}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}
