"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { MapPin, Navigation, Radio } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { COVERAGE_WITH_ESTIMATES } from "@/lib/coverage-locations";

const CoverageMap = dynamic(() => import("@/components/CoverageMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[420px] w-full items-center justify-center rounded-lg border border-border bg-muted/20 text-sm text-muted-foreground">
      Loading map…
    </div>
  ),
});

export default function CoverageLocationsPanel() {
  const [query, setQuery] = React.useState("");
  const [kindFilter, setKindFilter] = React.useState<"all" | "city" | "village">("all");
  const [highlightId, setHighlightId] = React.useState<string | null>(null);

  const [userLat, setUserLat] = React.useState<number | null>(null);
  const [userLng, setUserLng] = React.useState<number | null>(null);
  const [geoError, setGeoError] = React.useState<string | null>(null);
  const [tick, setTick] = React.useState(() => Date.now());

  React.useEffect(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocation not supported in this browser.");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLat(pos.coords.latitude);
        setUserLng(pos.coords.longitude);
        setGeoError(null);
        setTick(Date.now());
      },
      (err) => {
        setGeoError(err.message || "Location permission denied");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, []);

  React.useEffect(() => {
    const id = window.setInterval(() => setTick(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return COVERAGE_WITH_ESTIMATES.filter((s) => {
      if (kindFilter !== "all" && s.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.state.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [query, kindFilter]);

  const totals = React.useMemo(() => {
    const tx = filtered.reduce((a, s) => a + s.transformersEstimated, 0);
    const cities = filtered.filter((s) => s.kind === "city").length;
    const villages = filtered.filter((s) => s.kind === "village").length;
    return { tx, cities, villages, count: filtered.length };
  }, [filtered]);

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-bold tracking-tight">Coverage &amp; live locations</h2>
        <p className="text-muted-foreground mt-1 max-w-3xl text-sm">
          Live browser position plus a representative city/village grid with estimated LV/MV transformer
          counts (heuristic). Extend with your DISCOM / census API for production.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1">
            <Radio className="h-3.5 w-3.5 text-emerald-400" />
            Telemetry clock: {new Date(tick).toLocaleTimeString()}
          </span>
          {userLat != null && userLng != null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-1 font-mono">
              <Navigation className="h-3.5 w-3.5 text-red-400" />
              You: {userLat.toFixed(5)}, {userLng.toFixed(5)}
            </span>
          )}
          {geoError && (
            <Badge variant="destructive" className="text-xs">
              {geoError}
            </Badge>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2 bg-card/60 glass">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Live map
            </CardTitle>
            <CardDescription>
              Blue markers: cities • Green: villages • Red pulse: your live GPS (when permitted)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CoverageMap
              settlements={filtered}
              userLat={userLat}
              userLng={userLng}
              highlightId={highlightId}
            />
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-card/60 glass">
            <CardHeader>
              <CardTitle>Grid snapshot</CardTitle>
              <CardDescription>Filtered settlements in view</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Settlements listed</span>
                <span className="font-mono">{totals.count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cities / Villages</span>
                <span className="font-mono">
                  {totals.cities} / {totals.villages}
                </span>
              </div>
              <div className="flex justify-between border-t border-border pt-3">
                <span className="text-muted-foreground">Est. transformers (sum)</span>
                <span className="font-mono font-semibold text-primary">{totals.tx.toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card/60 glass">
            <CardHeader>
              <CardTitle>Search &amp; filter</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name or state…"
                className="w-full rounded-md border border-border bg-background/40 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <select
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value as typeof kindFilter)}
                className="w-full rounded-md border border-border bg-background/40 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <option value="all">All settlements</option>
                <option value="city">Cities only</option>
                <option value="village">Villages only</option>
              </select>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="bg-card/60 glass">
        <CardHeader>
          <CardTitle>Locations &amp; transformer estimates</CardTitle>
          <CardDescription>Click a row to highlight on the map</CardDescription>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-border text-xs uppercase text-muted-foreground">
              <tr>
                <th className="pb-3 pr-4">Name</th>
                <th className="pb-3 pr-4">Type</th>
                <th className="pb-3 pr-4">State</th>
                <th className="pb-3 pr-4 font-mono">Lat</th>
                <th className="pb-3 pr-4 font-mono">Lng</th>
                <th className="pb-3 pr-4">Pop. (approx)</th>
                <th className="pb-3">Est. transformers</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  onClick={() => setHighlightId(s.id === highlightId ? null : s.id)}
                  className={`cursor-pointer border-b border-border/60 hover:bg-muted/40 ${
                    highlightId === s.id ? "bg-primary/10" : ""
                  }`}
                >
                  <td className="py-2 pr-4 font-medium">{s.name}</td>
                  <td className="py-2 pr-4">
                    <Badge variant={s.kind === "city" ? "secondary" : "outline"}>{s.kind}</Badge>
                  </td>
                  <td className="py-2 pr-4 text-muted-foreground">{s.state}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{s.lat.toFixed(4)}</td>
                  <td className="py-2 pr-4 font-mono text-xs">{s.lng.toFixed(4)}</td>
                  <td className="py-2 pr-4">{s.population.toLocaleString()}</td>
                  <td className="py-2 font-semibold">{s.transformersEstimated}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
