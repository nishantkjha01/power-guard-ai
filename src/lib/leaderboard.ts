export type AlarmSource = "grid-health" | "comparison" | "demo";

export interface LeaderboardRow {
  zoneKey: string;
  zoneLabel: string;
  maxLossPct: number;
  strikes: number;
  lastAt: number;
  lastSource: AlarmSource;
}

export interface RecentAlarm {
  id: string;
  at: number;
  zoneLabel: string;
  lossPct: number;
  source: AlarmSource;
}

const LB_KEY = "vidyut-guard-leaderboard-v1";
const RECENT_KEY = "vidyut-guard-recent-alarms-v1";
const MAX_RECENT = 40;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadLeaderboard(): Record<string, LeaderboardRow> {
  if (typeof window === "undefined") return {};
  return safeParse<Record<string, LeaderboardRow>>(localStorage.getItem(LB_KEY), {});
}

export function saveLeaderboard(rows: Record<string, LeaderboardRow>) {
  if (typeof window === "undefined") return;
  localStorage.setItem(LB_KEY, JSON.stringify(rows));
}

export function loadRecentAlarms(): RecentAlarm[] {
  if (typeof window === "undefined") return [];
  return safeParse<RecentAlarm[]>(localStorage.getItem(RECENT_KEY), []);
}

export function saveRecentAlarms(events: RecentAlarm[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(RECENT_KEY, JSON.stringify(events.slice(0, MAX_RECENT)));
}

export function recordAlarmStrike(input: {
  zoneKey: string;
  zoneLabel: string;
  lossPct: number;
  source: AlarmSource;
}) {
  if (typeof window === "undefined") return;
  const rows = loadLeaderboard();
  const prev = rows[input.zoneKey];
  const next: LeaderboardRow = {
    zoneKey: input.zoneKey,
    zoneLabel: input.zoneLabel,
    maxLossPct: prev ? Math.max(prev.maxLossPct, input.lossPct) : input.lossPct,
    strikes: (prev?.strikes ?? 0) + 1,
    lastAt: Date.now(),
    lastSource: input.source,
  };
  rows[input.zoneKey] = next;
  saveLeaderboard(rows);

  const recent = loadRecentAlarms();
  recent.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    at: Date.now(),
    zoneLabel: input.zoneLabel,
    lossPct: input.lossPct,
    source: input.source,
  });
  saveRecentAlarms(recent);
}

export function getSortedLeaderboard(): LeaderboardRow[] {
  return Object.values(loadLeaderboard()).sort(
    (a, b) => b.maxLossPct - a.maxLossPct || b.strikes - a.strikes,
  );
}

export function clearLeaderboardData() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(LB_KEY);
  localStorage.removeItem(RECENT_KEY);
}

export function seedDemoLeaderboard() {
  if (typeof window === "undefined") return;
  const existing = loadLeaderboard();
  if (Object.keys(existing).length > 0) return;

  const demo: Record<string, LeaderboardRow> = {
    "demo-north": {
      zoneKey: "demo-north",
      zoneLabel: "North Cluster (demo)",
      maxLossPct: 18.4,
      strikes: 6,
      lastAt: Date.now() - 3600_000,
      lastSource: "demo",
    },
    "demo-coast": {
      zoneKey: "demo-coast",
      zoneLabel: "Coastal Ring (demo)",
      maxLossPct: 12.1,
      strikes: 3,
      lastAt: Date.now() - 7200_000,
      lastSource: "demo",
    },
    "demo-rural": {
      zoneKey: "demo-rural",
      zoneLabel: "Rural feeder (demo)",
      maxLossPct: 7.8,
      strikes: 2,
      lastAt: Date.now() - 86_400_000,
      lastSource: "demo",
    },
  };
  saveLeaderboard(demo);
}
