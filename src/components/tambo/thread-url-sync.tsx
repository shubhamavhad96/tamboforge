"use client";
import * as React from "react";
import { useEffect } from "react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTamboThread, useTamboThreadList } from "@tambo-ai/react";

interface ThreadUrlSyncProps {
  contextKey?: string;
}

export function ThreadUrlSync({ contextKey }: ThreadUrlSyncProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { thread, switchCurrentThread } = useTamboThread();
  const { data: threads, isPending } = useTamboThreadList({ contextKey });
  const localKey = React.useMemo(() => `tambo:lastThread:${contextKey ?? "default"}`, [contextKey]);

  // Ensure URL reflects active thread id
  useEffect(() => {
    const id = thread?.id;
    if (!id) return;
    const current = searchParams.get("thread");
    if (current === id) return;
    const params = new URLSearchParams(searchParams.toString());
    params.set("thread", id);
    router.replace(`${pathname}?${params.toString()}`);
    try { localStorage.setItem(localKey, id); } catch {}
  }, [thread?.id]);

  // On mount: if URL has thread, try to switch to it; otherwise use saved local
  useEffect(() => {
    if (isPending) return;
    const urlId = searchParams.get("thread");
    const savedId = (() => { try { return localStorage.getItem(localKey) || null; } catch { return null; } })();
    const target = urlId || savedId;
    const list = Array.isArray(threads) ? threads : threads ? (Object.values(threads as unknown as Record<string, unknown>)) : [];
    if (!target || !Array.isArray(list) || !list.some((t: unknown) => t && typeof t === 'object' && t !== null && 'id' in t && (t as { id: string }).id === target)) return;
    if (thread?.id === target) return;
    switchCurrentThread(target);
  }, [isPending, Array.isArray(threads) ? threads.length : 0]);

  return null;
}


