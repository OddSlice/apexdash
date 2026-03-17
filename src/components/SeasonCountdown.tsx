"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import StatCard from "./StatCard";

const SPLIT_END = new Date("2026-04-08T17:00:00Z");
const SEASON_END = new Date("2026-05-12T17:00:00Z");

function calcRemaining(target: Date) {
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return { days: 0, hours: 0 };
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
  };
}

export default function SeasonCountdown() {
  const [split, setSplit] = useState<{ days: number; hours: number } | null>(
    null
  );
  const [season, setSeason] = useState<{ days: number; hours: number } | null>(
    null
  );

  useEffect(() => {
    function calc() {
      setSplit(calcRemaining(SPLIT_END));
      setSeason(calcRemaining(SEASON_END));
    }
    calc();
    const id = setInterval(calc, 60_000);
    return () => clearInterval(id);
  }, []);

  const splitOver = split && split.days === 0 && split.hours === 0;

  return (
    <StatCard title="Season Countdown" icon={<Clock size={16} />}>
      {season ? (
        <div className="space-y-2">
          {!splitOver && split && (
            <p className="text-sm text-text">
              Split 1 ends in{" "}
              <span className="text-accent font-semibold">
                {split.days}d {split.hours}h
              </span>
            </p>
          )}
          <p className="text-base sm:text-lg font-semibold text-text">
            Season 28 ends in{" "}
            <span className="text-accent">
              {season.days}d {season.hours}h
            </span>
          </p>
        </div>
      ) : (
        <div className="h-6 w-48 animate-pulse rounded bg-border" />
      )}
    </StatCard>
  );
}
