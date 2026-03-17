"use client";

import { Search, ChevronDown } from "lucide-react";
import { useState } from "react";

export type Platform = "PC" | "PS4" | "X1";

const PLATFORM_LABELS: Record<Platform, string> = {
  PC: "PC",
  PS4: "PS4",
  X1: "Xbox",
};

export default function SearchBar({
  onSearch,
  isLoading,
  initialQuery,
  initialPlatform,
}: {
  onSearch: (name: string, platform: Platform) => void;
  isLoading: boolean;
  initialQuery?: string;
  initialPlatform?: Platform;
}) {
  const [query, setQuery] = useState(initialQuery ?? "");
  const [platform, setPlatform] = useState<Platform>(initialPlatform ?? "PC");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) onSearch(trimmed, platform);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 flex items-center">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter player username..."
            className="w-full rounded-lg border border-border bg-card px-4 py-3 pr-12 text-text placeholder:text-text-muted outline-none transition-colors duration-200 focus:border-accent"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className="absolute right-1.5 rounded-md bg-accent p-2 text-bg transition-opacity duration-200 hover:opacity-80 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Search size={18} />
          </button>
        </div>
        <div className="relative">
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform)}
            disabled={isLoading}
            className="appearance-none w-full sm:w-auto rounded-lg border border-border bg-card px-4 py-3 pr-10 text-text outline-none transition-colors duration-200 focus:border-accent cursor-pointer hover:border-accent/40"
          >
            {(Object.entries(PLATFORM_LABELS) as [Platform, string][]).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
          <ChevronDown
            size={16}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted pointer-events-none"
          />
        </div>
      </div>
    </form>
  );
}
