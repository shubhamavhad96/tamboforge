"use client";
import { useEffect, useRef, useState } from "react";

export default function MetricsBadge() {
  const start = useRef<number>(performance.now());
  const [ttfr, setTtfr] = useState<number | null>(null);

  useEffect(() => {
    const t = performance.now() - start.current;
    setTtfr(t);
    fetch("/api/metrics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "component_render", value: t, meta: { route: window.location.pathname } })
    }).catch(()=>{});
  }, []);

  return (
    <div className="fixed bottom-4 right-4 px-3 py-2 rounded-full border shadow-sm text-sm bg-white/80 dark:bg-black/40 backdrop-blur">
      TTFR: {ttfr?.toFixed(0)}ms
    </div>
  );
}
