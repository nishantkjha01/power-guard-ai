"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Medal, Radio, Trash2, Volume2 } from "lucide-react";

import Sidebar from "@/components/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { playAlarmOnce } from "@/lib/alarm-sound";
import {
  clearLeaderboardData,
  getSortedLeaderboard,
  loadRecentAlarms,
  seedDemoLeaderboard,
  type LeaderboardRow,
  type RecentAlarm,
} from "@/lib/leaderboard";

function formatTime(ts: number) {
  return new Date(ts).toLocaleString();
}

function rankStyle(i: number) {
  if (i === 0) return "from-amber-500/20 to-transparent border-amber-500/30";
  if (i === 1) return "from-slate-400/15 to-transparent border-slate-400/25";
  if (i === 2) return "from-amber-800/20 to-transparent border-amber-800/30";
  return "border-border";
}

export default function LeaderboardPage() {
  const [rows, setRows] = React.useState<LeaderboardRow[]>([]);
  const [recent, setRecent] = React.useState<RecentAlarm[]>([]);

  const refresh = React.useCallback(() => {
    setRows(getSortedLeaderboard());
    setRecent(loadRecentAlarms());
  }, []);

  React.useEffect(() => {
    seedDemoLeaderboard();
    refresh();
  }, [refresh]);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />

      <main className="flex-1 ml-64 p-8 overflow-y-auto">
        <header className="flex flex-col gap-4 mb-8 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Alarm &amp; theft leaderboard</h1>
            <p className="text-muted-foreground mt-1 max-w-2xl">
              Rankings by highest recorded loss % per zone. Strikes increment when Grid Health flags a
              new theft edge or you log a theft from Comparison. Use the buttons for judge demos.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              onClick={() => {
                playAlarmOnce("chime");
              }}
            >
              <Volume2 className="w-4 h-4" />
              Test chime
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                playAlarmOnce("siren");
              }}
            >
              <Radio className="w-4 h-4" />
              Test siren
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                clearLeaderboardData();
                seedDemoLeaderboard();
                refresh();
              }}
            >
              <Trash2 className="w-4 h-4" />
              Reset demo data
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-8 xl:grid-cols-3">
          <Card className="xl:col-span-2 bg-card/60 glass">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Medal className="h-5 w-5 text-amber-400" />
                Top zones (max loss %)
              </CardTitle>
              <CardDescription>Sorted descending. Ties broken by strike count.</CardDescription>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              {rows.length === 0 ? (
                <p className="text-sm text-muted-foreground">No data yet. Trigger an alarm in Grid Health.</p>
              ) : (
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                    <tr>
                      <th className="pb-3 pr-3">#</th>
                      <th className="pb-3 pr-3">Zone</th>
                      <th className="pb-3 pr-3">Max loss</th>
                      <th className="pb-3 pr-3">Strikes</th>
                      <th className="pb-3 pr-3">Source</th>
                      <th className="pb-3">Last seen</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <motion.tr
                        key={r.zoneKey}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className={`border-b border-border/60 bg-gradient-to-r ${rankStyle(i)}`}
                      >
                        <td className="py-3 pr-3 font-mono text-muted-foreground">{i + 1}</td>
                        <td className="py-3 pr-3">
                          <div className="font-medium">{r.zoneLabel}</div>
                          <div className="text-[11px] font-mono text-muted-foreground">{r.zoneKey}</div>
                        </td>
                        <td className="py-3 pr-3">
                          <span className="font-semibold text-destructive">{r.maxLossPct.toFixed(1)}%</span>
                        </td>
                        <td className="py-3 pr-3 font-mono">{r.strikes}</td>
                        <td className="py-3 pr-3">
                          <Badge variant="outline" className="text-[10px] uppercase">
                            {r.lastSource}
                          </Badge>
                        </td>
                        <td className="py-3 text-xs text-muted-foreground">{formatTime(r.lastAt)}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card/60 glass">
            <CardHeader>
              <CardTitle>Recent alarms</CardTitle>
              <CardDescription>Latest events (newest first)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
              {recent.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent alarms.</p>
              ) : (
                recent.map((e) => (
                  <div
                    key={e.id}
                    className="rounded-lg border border-border p-3 text-sm bg-muted/20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-medium">{e.zoneLabel}</div>
                      <Badge variant="destructive">{e.lossPct.toFixed(1)}%</Badge>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <span>{formatTime(e.at)}</span>
                      <Badge variant="secondary" className="text-[10px]">
                        {e.source}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="mt-8 bg-card/60 glass">
          <CardHeader>
            <CardTitle>How scoring works</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2 max-w-3xl">
            <p>
              <strong className="text-foreground">Grid Health:</strong> when a zone crosses into theft
              (&gt;5% leakage), we record one strike and update max loss % for that transformer.
            </p>
            <p>
              <strong className="text-foreground">Comparison:</strong> when you click &quot;Log
              Result&quot; and loss is above the threshold, we log a strike for that transformer
              selection.
            </p>
            <p>
              <strong className="text-foreground">Sounds:</strong> Grid Health uses repeating beeps
              while alarms are active; Comparison plays a one-shot tone when crossing the threshold.
              Use Test chime / Test siren here for demos.
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
