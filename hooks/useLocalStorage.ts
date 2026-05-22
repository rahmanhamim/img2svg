"use client";

import { useCallback, useState } from "react";
import type { SavedSvg } from "@/types";
import { generateThumbnailSvg } from "@/lib/svgPostProcess";

const STORAGE_KEY = "vidrush-saved-svgs";
const MAX_SAVED = 20;

function loadFromStorage(): SavedSvg[] {
  try {
    if (typeof window === "undefined") return [];
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch {
    // corrupted storage
  }
  return [];
}

export function useLocalStorage() {
  const [savedItems, setSavedItems] = useState<SavedSvg[]>(loadFromStorage);

  const persist = useCallback((items: SavedSvg[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
      setSavedItems(items);
    } catch {
      // storage full
    }
  }, []);

  const saveSvg = useCallback(
    (name: string, svg: string) => {
      const thumbnail = generateThumbnailSvg(svg);
      const newItem: SavedSvg = {
        id: crypto.randomUUID(),
        name,
        svg,
        timestamp: Date.now(),
        thumbnail,
      };
      const updated = [newItem, ...savedItems].slice(0, MAX_SAVED);
      persist(updated);
    },
    [savedItems, persist]
  );

  const deleteSvg = useCallback(
    (id: string) => {
      const updated = savedItems.filter((item) => item.id !== id);
      persist(updated);
    },
    [savedItems, persist]
  );

  const clearAll = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSavedItems([]);
  }, []);

  return { savedItems, saveSvg, deleteSvg, clearAll };
}
