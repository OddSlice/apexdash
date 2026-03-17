"use client";

import { useEffect, useState, useCallback } from "react";
import { Map, ArrowRight } from "lucide-react";
import StatCard from "./StatCard";

interface MapInfo {
  map: string;
  end: number;
}

interface MapData {
  current: MapInfo;
  next: {
    map: string;
  };
}

interface RotationState {
  ranked: MapData | null;
  br: MapData | null;
}

function formatRemaining(endTimestamp: number): string {
  const diff = endTimestamp * 1000 - Date.now();
  if (diff <= 0) return "Rotating soon...";
  const h = Math.floor(diff / (1000 * 60 * 60));
  const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${h}h ${m}m`;
}

export default function MapRotation() {
  const [rotation, setRotation] = useState<RotationState>({
    ranked: null,
    br: null,
  });
  const [error, setError] = useState("");
  const [, setTick] = useState(0);

  const fetchMap = useCallback(async () => {
    try {
      const res = await fetch("/api/maprotation");
      if (!res.ok) throw new Error();
      const data = await res.json();
      setRotation({
        ranked: data.ranked ?? null,
        br: data.battle_royale ?? null,
      });
      setError("");
    } catch {
      setError("Could not load map rotation");
    }
  }, []);

  // Initial fetch + 60s auto-refresh
  useEffect(() => {
    fetchMap();
    const id = setInterval(fetchMap, 60_000);
    return () => clearInterval(id);
  }, [fetchMap]);

  // Timer tick every 30s to update countdown display
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30_000);
    return () => clearInterval(id);
  }, []);

  if (error) {
    return (
      <StatCard title="Map Rotation" icon={<Map size={16} />}>
        <p className="text-red-400 text-sm">{error}</p>
      </StatCard>
    );
  }

  const loading = !rotation.ranked && !rotation.br;

  return (
    <StatCard title="Map Rotation" icon={<Map size={16} />}>
      {loading ? (
        <div className="h-6 w-64 animate-pulse rounded bg-border" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Ranked */}
          {rotation.ranked && (
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                Ranked
              </p>
              <p className="text-base font-semibold text-text">
                <span className="text-accent">
                  {rotation.ranked.current.map}
                </span>
              </p>
              <p className="text-xs text-text-muted">
                {formatRemaining(rotation.ranked.current.end)}
              </p>
              {rotation.ranked.next && (
                <p className="flex items-center gap-1 text-xs text-text-muted">
                  <ArrowRight size={12} />
                  {rotation.ranked.next.map}
                </p>
              )}
            </div>
          )}

          {/* Battle Royale (Pubs) */}
          {rotation.br && (
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-text-muted">
                Pubs
              </p>
              <p className="text-base font-semibold text-text">
                <span className="text-accent">
                  {rotation.br.current.map}
                </span>
              </p>
              <p className="text-xs text-text-muted">
                {formatRemaining(rotation.br.current.end)}
              </p>
              {rotation.br.next && (
                <p className="flex items-center gap-1 text-xs text-text-muted">
                  <ArrowRight size={12} />
                  {rotation.br.next.map}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </StatCard>
  );
}
