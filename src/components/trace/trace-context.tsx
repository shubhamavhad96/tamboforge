"use client";
import * as React from "react";

export type TraceEvent = {
  id: string;
  type: "rag" | "tool" | "render" | "error" | "info";
  title: string;
  detail?: string;
  meta?: Record<string, unknown>;
  at: number;
  durationMs?: number;
};

type TraceContextValue = {
  events: TraceEvent[];
  add: (e: Omit<TraceEvent, "id" | "at"> & { id?: string; at?: number }) => void;
  clear: () => void;
};

const TraceContext = React.createContext<TraceContextValue | null>(null);

export function useTrace() {
  const ctx = React.useContext(TraceContext);
  if (!ctx) throw new Error("useTrace must be used within TraceProvider");
  return ctx;
}

export function TraceProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = React.useState<TraceEvent[]>([]);
  const add: TraceContextValue["add"] = React.useCallback((e) => {
    const id = e.id || (globalThis.crypto?.randomUUID?.() ?? String(Date.now() + Math.random()));
    const at = e.at ?? Date.now();
    setEvents((prev) => [{ id, at, type: e.type, title: e.title, detail: e.detail, meta: e.meta, durationMs: e.durationMs }, ...prev].slice(0, 200));
  }, []);
  const clear = React.useCallback(() => setEvents([]), []);
  const value = React.useMemo(() => ({ events, add, clear }), [events, add, clear]);
  return <TraceContext.Provider value={value}>{children}</TraceContext.Provider>;
}


