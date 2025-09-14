"use client";
import * as React from "react";
import { useTrace } from "./trace-context";

export default function TracePanel() {
  const { events, clear } = useTrace();
  const [open, setOpen] = React.useState(false);
  const grouped = React.useMemo(() => ({
    rag: events.filter(e => e.type === "rag"),
    tool: events.filter(e => e.type === "tool"),
    render: events.filter(e => e.type === "render"),
    error: events.filter(e => e.type === "error"),
    info: events.filter(e => e.type === "info"),
  }), [events]);

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <button onClick={() => setOpen(o=>!o)} className="px-3 py-2 border rounded bg-white/90 dark:bg-black/70 backdrop-blur shadow">{open ? "Hide Trace" : "View Trace"}</button>
      {open && (
        <div className="mt-2 w-[420px] max-h-[60vh] overflow-auto rounded-xl border bg-white/95 dark:bg-black/80 backdrop-blur shadow-lg">
          <div className="flex items-center justify-between px-3 py-2 border-b">
            <div className="font-medium">Trace & Evidence</div>
            <button onClick={clear} className="text-sm opacity-70 hover:opacity-100">Clear</button>
          </div>
          {(["error","rag","tool","render","info"] as const).map(section => (
            <details key={section} open className="border-b last:border-0">
              <summary className="px-3 py-2 cursor-pointer select-none capitalize">{section} ({grouped[section].length})</summary>
              <ul className="divide-y">
                {grouped[section].map(e => (
                  <li key={e.id} className="px-3 py-2 text-sm">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{e.title}</div>
                      <div className="text-xs opacity-60">{new Date(e.at).toLocaleTimeString()} {e.durationMs ? `· ${e.durationMs}ms` : ""}</div>
                    </div>
                    {e.detail && <pre className="mt-1 whitespace-pre-wrap text-xs opacity-80">{e.detail}</pre>}
                    {e.meta && (
                      <pre className="mt-1 whitespace-pre-wrap text-xs bg-black/5 dark:bg-white/10 p-2 rounded">{JSON.stringify(e.meta, null, 2)}</pre>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}


