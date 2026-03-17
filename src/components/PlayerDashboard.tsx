"use client";

import { Shield, Crosshair, Swords, Trophy } from "lucide-react";
import StatCard from "./StatCard";

/* eslint-disable @typescript-eslint/no-explicit-any */
interface Props {
  data: any;
}

const RANK_THRESHOLDS: Record<string, number> = {
  Rookie: 1000,
  Bronze: 2800,
  Silver: 4600,
  Gold: 6400,
  Platinum: 8200,
  Diamond: 10000,
  Master: 15000,
  Predator: Infinity,
};

function rpToNextDivision(rankName: string, currentRp: number): string {
  for (const [rank, threshold] of Object.entries(RANK_THRESHOLDS)) {
    if (rankName.toLowerCase().startsWith(rank.toLowerCase()) && threshold !== Infinity) {
      const needed = threshold - currentRp;
      return needed > 0 ? `${needed} RP to next rank` : "At threshold";
    }
  }
  return "";
}

export default function PlayerDashboard({ data }: Props) {
  const global = data.global ?? {};
  const rankData = global.rank ?? {};
  const rankName = rankData.rankName ?? "Unranked";
  const rankScore = rankData.rankScore ?? 0;
  const rankImg: string | undefined = rankData.rankImg;
  const rpNeeded = rpToNextDivision(rankName, rankScore);

  // Legend data — scan all legends for the one with most BR Kills
  const legends: any = data.legends?.all ?? {};
  const legendEntries = Object.entries(legends) as [string, any][];

  let bestLegend = {
    name: "Unknown",
    kills: 0,
    wins: 0,
    damage: 0,
    extras: [] as any[],
    icon: undefined as string | undefined,
  };
  for (const [name, info] of legendEntries) {
    if (name === "Global") continue;
    const legendData: any[] = info?.data ?? [];
    if (!legendData.length) continue;

    const killsStat = legendData.find(
      (d: any) =>
        d.name?.toLowerCase().includes("kills") &&
        !d.name?.toLowerCase().includes("season") &&
        !d.name?.toLowerCase().includes("soiree") &&
        !d.name?.toLowerCase().includes("event")
    );
    const kills = killsStat?.value ?? 0;

    if (kills > bestLegend.kills) {
      const winsStat = legendData.find((d: any) =>
        d.name?.toLowerCase().includes("wins")
      );
      const damageStat = legendData.find(
        (d: any) =>
          d.name?.toLowerCase().includes("damage") &&
          !d.name?.toLowerCase().includes("soiree") &&
          !d.name?.toLowerCase().includes("event")
      );
      const extras = legendData.filter(
        (d: any) =>
          d !== killsStat && d !== winsStat && d !== damageStat && d.value > 0
      );

      bestLegend = {
        name,
        kills,
        wins: winsStat?.value ?? 0,
        damage: damageStat?.value ?? 0,
        extras,
        icon: info?.ImgAssets?.icon,
      };
    }
  }

  // Selected legend as fallback
  const selectedLegend = data.legends?.selected?.LegendName ?? null;

  // Global stats from total object
  const totalKills = data.total?.kills?.value ?? null;
  const rawKd = data.total?.kd?.value;
  const kd = rawKd && rawKd !== "-1" ? rawKd : null;
  const level = global.level ?? "—";

  // Badges — filter out null-named ones
  const badges = (global.badges ?? []).filter(
    (b: any) => b.name && b.name !== "null"
  );

  return (
    <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
      {/* Rank Overview */}
      <StatCard title="Rank" icon={<Shield size={16} />}>
        <div className="flex items-center gap-3">
          {rankImg && (
            <img
              src={rankImg}
              alt={rankName}
              width={48}
              height={48}
              className="w-12 h-12 object-contain shrink-0"
            />
          )}
          <div>
            <p className="text-2xl font-bold text-accent">{rankName}</p>
            <p className="text-text-muted text-sm mt-1">
              {rankScore.toLocaleString()} RP
              {rpNeeded && <span className="ml-2">· {rpNeeded}</span>}
            </p>
            <p className="text-text-muted text-xs mt-1">Level {level}</p>
          </div>
        </div>
      </StatCard>

      {/* Key Stats */}
      <StatCard title="Key Stats" icon={<Crosshair size={16} />}>
        <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
          <div>
            <p className="text-lg sm:text-xl font-bold text-accent">
              {totalKills?.toLocaleString() ?? "—"}
            </p>
            <p className="text-text-muted text-xs">Total Kills</p>
          </div>
          <div>
            <p className="text-lg sm:text-xl font-bold text-accent">
              {kd ?? "—"}
            </p>
            <p className="text-text-muted text-xs">K/D Ratio</p>
          </div>
          <div>
            <p className="text-lg sm:text-xl font-bold text-accent">{level}</p>
            <p className="text-text-muted text-xs">Level</p>
          </div>
        </div>
      </StatCard>

      {/* Most Played Legend */}
      <StatCard title="Most Played Legend" icon={<Swords size={16} />}>
        {bestLegend.kills > 0 ? (
          <>
            <div className="flex items-center gap-3">
              {bestLegend.icon && (
                <img
                  src={bestLegend.icon}
                  alt={bestLegend.name}
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-lg object-cover shrink-0"
                />
              )}
              <div>
                <p className="text-2xl font-bold text-accent">
                  {bestLegend.name}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-sm text-text-muted">
                  <span>{bestLegend.kills.toLocaleString()} kills</span>
                  {bestLegend.damage > 0 && (
                    <span>{bestLegend.damage.toLocaleString()} damage</span>
                  )}
                  {bestLegend.wins > 0 && (
                    <span>{bestLegend.wins.toLocaleString()} wins</span>
                  )}
                </div>
              </div>
            </div>
            {bestLegend.extras.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {bestLegend.extras.slice(0, 3).map((d: any) => (
                  <span
                    key={d.name}
                    className="rounded-md bg-bg px-2 py-1 text-xs text-text-muted border border-border"
                  >
                    {d.name}: {d.value?.toLocaleString()}
                  </span>
                ))}
              </div>
            )}
          </>
        ) : (
          <p className="text-text-muted text-sm">
            {selectedLegend
              ? `Currently playing ${selectedLegend} — no tracker data public`
              : "No legend data available"}
          </p>
        )}
      </StatCard>

      {/* Player Badges */}
      <StatCard title="Achievements" icon={<Trophy size={16} />}>
        {badges.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {badges.slice(0, 6).map((badge: any, i: number) => (
              <span
                key={i}
                className="rounded-md bg-bg px-2 py-1 text-xs text-text-muted border border-border"
              >
                {badge.name}
                {badge.value != null && `: ${badge.value.toLocaleString()}`}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-text-muted text-sm">No badge data available</p>
        )}
      </StatCard>
    </div>
  );
}
