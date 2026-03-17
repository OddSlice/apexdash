"use client";

import { X, History } from "lucide-react";
import type { Platform } from "./SearchBar";

const STORAGE_KEY = "apexdash_search_history";
const MAX_HISTORY = 5;

export interface SearchEntry {
  name: string;
  platform: Platform;
}

export function getSearchHistory(): SearchEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as SearchEntry[];
  } catch {
    return [];
  }
}

export function addSearchEntry(entry: SearchEntry): SearchEntry[] {
  const history = getSearchHistory().filter(
    (e) =>
      !(
        e.name.toLowerCase() === entry.name.toLowerCase() &&
        e.platform === entry.platform
      )
  );
  history.unshift(entry);
  const trimmed = history.slice(0, MAX_HISTORY);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  return trimmed;
}

export function removeSearchEntry(index: number): SearchEntry[] {
  const history = getSearchHistory();
  history.splice(index, 1);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  return [...history];
}

export default function SearchHistory({
  history,
  onSelect,
  onRemove,
}: {
  history: SearchEntry[];
  onSelect: (entry: SearchEntry) => void;
  onRemove: (index: number) => void;
}) {
  if (history.length === 0) return null;

  return (
    <div className="flex items-center gap-2 flex-wrap mt-3">
      <History size={14} className="text-text-muted shrink-0" />
      {history.map((entry, i) => (
        <button
          key={`${entry.name}-${entry.platform}-${i}`}
          type="button"
          onClick={() => onSelect(entry)}
          className="group flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs text-text-muted transition-colors duration-200 hover:border-accent/40 hover:text-text cursor-pointer"
        >
          <span>{entry.name}</span>
          <span className="text-text-muted/60">{entry.platform}</span>
          <span
            role="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(i);
            }}
            className="ml-0.5 rounded-full p-0.5 transition-colors duration-200 hover:bg-accent/20 hover:text-accent cursor-pointer"
          >
            <X size={10} />
          </span>
        </button>
      ))}
    </div>
  );
}
