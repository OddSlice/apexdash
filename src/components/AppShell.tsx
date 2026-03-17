"use client";

import { useState, useEffect, useCallback } from "react";
import { AlertCircle, Zap } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import type { Platform } from "@/components/SearchBar";
import PlayerDashboard from "@/components/PlayerDashboard";
import SkeletonCard from "@/components/SkeletonCard";
import MapRotation from "@/components/MapRotation";
import SeasonCountdown from "@/components/SeasonCountdown";
import SearchHistory, {
  type SearchEntry,
  getSearchHistory,
  addSearchEntry,
  removeSearchEntry,
} from "@/components/SearchHistory";

function getUrlParams(): { player: string | null; platform: Platform | null } {
  const params = new URLSearchParams(window.location.search);
  const player = params.get("player");
  const rawPlatform = params.get("platform");
  const platform =
    rawPlatform && ["PC", "PS4", "X1"].includes(rawPlatform)
      ? (rawPlatform as Platform)
      : null;
  return { player, platform };
}

export default function AppShell() {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const [playerData, setPlayerData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const [history, setHistory] = useState<SearchEntry[]>([]);
  const [initialQuery, setInitialQuery] = useState("");
  const [initialPlatform, setInitialPlatform] = useState<Platform>("PC");

  const handleSearch = useCallback(
    async (name: string, platform: Platform) => {
      setIsLoading(true);
      setError("");
      setPlayerData(null);
      setSearched(true);

      // Update URL
      const url = new URL(window.location.href);
      url.searchParams.set("player", name);
      url.searchParams.set("platform", platform);
      window.history.replaceState({}, "", url.toString());

      // Update search history
      const updated = addSearchEntry({ name, platform });
      setHistory(updated);

      try {
        const res = await fetch(
          `/api/player?name=${encodeURIComponent(name)}&platform=${platform}`
        );
        const data = await res.json();

        if (!res.ok) {
          setError(data.error ?? "Player not found");
          return;
        }

        setPlayerData(data);
      } catch {
        setError("Network error — please try again");
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  // Load history and check URL params on mount
  useEffect(() => {
    setHistory(getSearchHistory());

    const { player, platform } = getUrlParams();
    if (player) {
      const p = platform ?? "PC";
      setInitialQuery(player);
      setInitialPlatform(p);
      handleSearch(player, p);
    }
  }, [handleSearch]);

  function handleHistorySelect(entry: SearchEntry) {
    handleSearch(entry.name, entry.platform);
  }

  function handleHistoryRemove(index: number) {
    const updated = removeSearchEntry(index);
    setHistory(updated);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6 sm:py-10">
        <div className="text-center mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight flex items-center justify-center gap-2">
            <Zap size={28} className="text-accent" />
            ApexDash
          </h1>
          <p className="text-text-muted text-sm mt-1">
            Look up any player&apos;s Apex Legends stats
          </p>
        </div>

        <div className="max-w-2xl mx-auto mb-6 sm:mb-8">
          <SearchBar
            onSearch={handleSearch}
            isLoading={isLoading}
            initialQuery={initialQuery}
            initialPlatform={initialPlatform}
          />
          <SearchHistory
            history={history}
            onSelect={handleHistorySelect}
            onRemove={handleHistoryRemove}
          />
        </div>

        <div className="grid gap-4 grid-cols-1 md:grid-cols-2 mb-6 sm:mb-8">
          <MapRotation />
          <SeasonCountdown />
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 mb-6">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {isLoading && (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        )}

        {playerData && <PlayerDashboard data={playerData} />}

        {!searched && !isLoading && (
          <p className="text-center text-text-muted mt-8">
            Search for a player above to see their stats
          </p>
        )}
      </main>

      <footer className="text-center py-6 text-xs text-text-muted">
        Data provided by{" "}
        <a
          href="https://apexlegendsstatus.com"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline cursor-pointer transition-colors duration-200"
        >
          Apex Legends Status
        </a>
      </footer>
    </div>
  );
}
