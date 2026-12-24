"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MotionConfig } from "framer-motion";
import SmoothScrollProvider from "./SmoothScrollProvider";

const LS_SAVED = "rw_motion_saved_v1";
const LS_SESSION = "rw_motion_session_v1";
const LS_MOTION_PREF = "rw_motion_reduce_pref";

function getSessionId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem(LS_SESSION);
  if (!id) {
    id = (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `sess-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    localStorage.setItem(LS_SESSION, id);
  }
  return id;
}

interface AppContextValue {
  savedSlugs: string[];
  isSaved: (slug: string) => boolean;
  toggleSaved: (slug: string) => void;
  reduceMotion: boolean;
  toggleReduceMotion: () => void;
  quickViewSlug: string | null;
  openQuickView: (slug: string) => void;
  closeQuickView: () => void;
  searchOpen: boolean;
  searchInitialQuery: string;
  openSearch: (initialQuery?: string) => void;
  closeSearch: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.dispatchEvent(new CustomEvent("rw-scroll-lock", { detail: true }));
    return () => {
      document.body.style.overflow = prevOverflow;
      window.dispatchEvent(new CustomEvent("rw-scroll-lock", { detail: false }));
    };
  }, [locked]);
}

export default function AppProviders({ children }: { children: React.ReactNode }) {
  const [savedSlugs, setSavedSlugs] = useState<string[]>([]);
  const [osReduced, setOsReduced] = useState(false);
  const [manualReduced, setManualReduced] = useState<boolean | null>(null);
  const [quickViewSlug, setQuickViewSlug] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState("");
  const savedRef = useRef<string[]>([]);
  savedRef.current = savedSlugs;

  const reduceMotion = manualReduced !== null ? manualReduced : osReduced;

  useEffect(() => {
    // Saved items from localStorage first, then merge with server-side Postgres store
    let localSaved: string[] = [];
    try {
      localSaved = JSON.parse(localStorage.getItem(LS_SAVED) || "[]");
      if (!Array.isArray(localSaved)) localSaved = [];
    } catch { localSaved = []; }
    setSavedSlugs(localSaved);

    const sid = getSessionId();
    fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-motion-session": sid },
      body: JSON.stringify({ mergeSlugs: localSaved }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data?.ok && Array.isArray(data.slugs)) {
          setSavedSlugs(data.slugs);
          localStorage.setItem(LS_SAVED, JSON.stringify(data.slugs));
        }
      })
      .catch(() => {});

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setOsReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setOsReduced(e.matches);
    mq.addEventListener("change", onChange);

    const storedPref = localStorage.getItem(LS_MOTION_PREF);
    if (storedPref === "true") setManualReduced(true);
    else if (storedPref === "false") setManualReduced(false);

    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion-user", reduceMotion);
  }, [reduceMotion]);

  const toggleReduceMotion = useCallback(() => {
    setManualReduced((prev) => {
      const current = prev !== null ? prev : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const next = !current;
      localStorage.setItem(LS_MOTION_PREF, String(next));
      return next;
    });
  }, []);

  const toggleSaved = useCallback((slug: string) => {
    const exists = savedRef.current.includes(slug);
    const next = exists ? savedRef.current.filter((s) => s !== slug) : [...savedRef.current, slug];
    savedRef.current = next;
    setSavedSlugs(next);
    try { localStorage.setItem(LS_SAVED, JSON.stringify(next)); } catch {}

    const sid = getSessionId();
    fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-motion-session": sid },
      body: JSON.stringify({ slug }),
    }).catch(() => {});
  }, []);

  const isSaved = useCallback((slug: string) => savedSlugs.includes(slug), [savedSlugs]);
  const openQuickView = useCallback((slug: string) => setQuickViewSlug(slug), []);
  const closeQuickView = useCallback(() => setQuickViewSlug(null), []);
  const openSearch = useCallback((initialQuery = "") => {
    setSearchInitialQuery(initialQuery);
    setSearchOpen(true);
  }, []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // Global Cmd+K / Ctrl+K shortcut for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    savedSlugs, isSaved, toggleSaved,
    reduceMotion, toggleReduceMotion,
    quickViewSlug, openQuickView, closeQuickView,
    searchOpen, searchInitialQuery, openSearch, closeSearch,
  }), [savedSlugs, isSaved, toggleSaved, reduceMotion, toggleReduceMotion, quickViewSlug, openQuickView, closeQuickView, searchOpen, searchInitialQuery, openSearch, closeSearch]);

  return (
    <AppContext.Provider value={value}>
      <MotionConfig reducedMotion={reduceMotion ? "always" : "user"}>
        <SmoothScrollProvider disabled={reduceMotion}>{children}</SmoothScrollProvider>
      </MotionConfig>
    </AppContext.Provider>
  );
}
