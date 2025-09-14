"use client";
import { useEffect, useState } from "react";
import { useTrace } from "@/components/trace/trace-context";

type Hit = { id: string; source: string; content: string; score: number };

export default function RagTable({ query = "" }: { query?: string }) {
  const [rows, setRows] = useState<Hit[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const { add } = useTrace();

  useEffect(() => {
    if (!query.trim()) return;
    const start = Date.now();
    add({ type: "rag", title: "RAG Search", detail: `Query: ${query}` });
    fetch(`/api/rag?q=${encodeURIComponent(query)}`)
      .then(r => r.json())
      .then(j => {
        const duration = Date.now() - start;
        if (!j.ok) throw new Error(j.error || "RAG error");
        setRows(j.results);
        add({ 
          type: "rag", 
          title: "RAG Results", 
          detail: `Found ${j.results?.length || 0} results for "${query}"`,
          meta: { query, hits: j.results?.slice(0, 3), duration },
          durationMs: duration
        });
      })
      .catch(e => {
        const duration = Date.now() - start;
        add({ 
          type: "error", 
          title: "RAG Search Failed", 
          detail: e.message || "Unknown error",
          meta: { query, error: e },
          durationMs: duration
        });
        setErr(String(e));
      });
  }, [query, add]);

  if (!query.trim()) return <div className="p-3 border rounded">Provide a query.</div>;
  if (err) return <div className="p-3 border rounded text-red-600">Error: {err}</div>;
  if (!rows.length) return <div className="p-3 border rounded">No results.</div>;

  return (
    <div className="p-4 border rounded-2xl overflow-x-auto">
      <div className="font-semibold mb-2">Results for: “{query}”</div>
      <table className="text-sm min-w-[600px]">
        <thead>
          <tr className="text-left border-b">
            <th className="py-2 pr-4">Source</th>
            <th className="py-2 pr-4">Snippet</th>
            <th className="py-2 pr-4">Score</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => (
            <tr key={r.id} className="align-top border-b">
              <td className="py-2 pr-4 whitespace-nowrap">{r.source}</td>
              <td className="py-2 pr-4">{r.content}</td>
              <td className="py-2 pr-4">{r.score.toFixed(3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
