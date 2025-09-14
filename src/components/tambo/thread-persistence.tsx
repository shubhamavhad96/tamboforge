"use client";
import * as React from "react";
import { useEffect } from "react";
import { useTamboThread, useTamboThreadList } from "@tambo-ai/react";

interface ThreadPersistenceProps {
  contextKey?: string;
}

export function ThreadPersistence({ contextKey }: ThreadPersistenceProps) {
  const storageKey = React.useMemo(
    () => `tambo:lastThread:${contextKey ?? "default"}`,
    [contextKey]
  );

  const { data: threads, isPending, isError } = useTamboThreadList({ contextKey });
  const { thread, switchCurrentThread } = useTamboThread();

  // Restore previously active thread when arriving to the page
  useEffect(() => {
    if (isPending || isError) return;
    if (!threads || !Array.isArray(threads) || threads.length === 0) return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return;
      const exists = threads.some(t => t.id === saved);
      if (!exists) return;
      if (!thread || thread.id !== saved) {
        switchCurrentThread(saved);
      }
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPending, isError, Array.isArray(threads) ? threads.length : 0]);

  // Persist current thread id whenever it changes
  useEffect(() => {
    try {
      if (thread?.id) {
        localStorage.setItem(storageKey, thread.id);
      }
    } catch {}
  }, [thread?.id, storageKey]);

  return null;
}


