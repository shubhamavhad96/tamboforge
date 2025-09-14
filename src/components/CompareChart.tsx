"use client";
// import { withComponentRegistry } from "./component-registry/component-wrapper";

function CompareChart({
  title = "A vs B Comparison",
  x = [] as string[],
  a = { name: "A", values: [10, 15, 8, 12] },
  b = { name: "B", values: [8, 12, 10, 14] },
  showDelta = true,
  description = "",
  componentId,
}: {
  title?: string;
  x?: string[];
  a?: { name: string; values: number[] };
  b?: { name: string; values: number[] };
  showDelta?: boolean;
  description?: string;
  componentId?: string;
}) {
  const w = 560, h = 200, pad = 28;
  const aValues = a?.values || [];
  const bValues = b?.values || [];
  const n = Math.max(aValues.length, bValues.length);
  const dataMax = Math.max(...aValues, ...bValues);
  const xStep = (w - 2 * pad) / Math.max(n - 1, 1);
  const yScale = (v: number) => h - pad - (v / Math.max(dataMax, 1)) * (h - 2 * pad);

  const makePolyline = (vals: number[]) =>
    vals.map((v, i) => {
      const xPos = pad + i * xStep;
      const yPos = yScale(v);
      return `${xPos},${yPos}`;
    }).join(" ");

  // Calculate deltas
  const deltas = aValues.map((val, i) => val - (bValues[i] || 0));
  const avgA = aValues.length > 0 ? aValues.reduce((sum, val) => sum + val, 0) / aValues.length : 0;
  const avgB = bValues.length > 0 ? bValues.reduce((sum, val) => sum + val, 0) / bValues.length : 0;
  const totalA = aValues.reduce((sum, val) => sum + val, 0);
  const totalB = bValues.reduce((sum, val) => sum + val, 0);
  const pctDiff = avgB ? ((avgA - avgB) / avgB) * 100 : 0;

  return (
    <div className="p-4 rounded-2xl border shadow-sm space-y-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{title}</h3>
        <div className="flex gap-4 text-xs">
          <span className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-blue-500"></div>
            {a.name}
          </span>
          <span className="flex items-center gap-1">
            <div className="w-3 h-0.5 bg-orange-500"></div>
            {b.name}
          </span>
        </div>
      </div>

      <svg width={w} height={h} role="img" aria-label={`${title} comparison chart`}>
        {/* axis lines */}
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="currentColor" opacity={0.2} />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="currentColor" opacity={0.2} />

        {/* A series */}
        <polyline fill="none" stroke="#3b82f6" strokeWidth={3} points={makePolyline(aValues)} />
        {aValues.map((v, i) => (
          <circle key={i} cx={pad + i * xStep} cy={yScale(v)} r={3} fill="#3b82f6" />
        ))}

        {/* B series */}
        <polyline fill="none" stroke="#f97316" strokeWidth={3} points={makePolyline(bValues)} />
        {bValues.map((v, i) => (
          <circle key={i} cx={pad + i * xStep} cy={yScale(v)} r={3} fill="#f97316" />
        ))}

        {/* Delta line (if enabled) */}
        {showDelta && (
          <polyline fill="none" stroke="#10b981" strokeWidth={2} strokeDasharray="2 2" 
            points={deltas.map((delta, i) => {
              const xPos = pad + i * xStep;
              const yPos = yScale(Math.max(0, delta + dataMax * 0.1)); // Offset slightly
              return `${xPos},${yPos}`;
            }).join(" ")} />
        )}
      </svg>

      {/* x labels */}
      {x.length > 0 && (
        <div className="flex text-[11px] opacity-70 justify-between select-none">
          {x.map((label, i) => <span key={i} style={{ width: 40, textAlign: "center" }}>{label}</span>)}
        </div>
      )}

      {/* Delta table */}
      {showDelta && (
        <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <div className="text-xs font-medium mb-2 text-gray-600 dark:text-gray-400">Comparison Summary</div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="font-medium text-blue-600">{a.name}</div>
              <div>Avg: {avgA.toFixed(1)}</div>
              <div>Total: {totalA.toFixed(0)}</div>
            </div>
            <div>
              <div className="font-medium text-orange-600">{b.name}</div>
              <div>Avg: {avgB.toFixed(1)}</div>
              <div>Total: {totalB.toFixed(0)}</div>
            </div>
          </div>
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
            <div className="text-sm">
              <span className="font-medium">Difference: </span>
              <span className={pctDiff >= 0 ? "text-green-600" : "text-red-600"}>
                {pctDiff >= 0 ? "+" : ""}{pctDiff.toFixed(1)}%
              </span>
              <span className="text-gray-500 ml-2">
                ({avgA.toFixed(1)} vs {avgB.toFixed(1)})
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Description Section */}
      {description && (
        <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-1">
              <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-medium text-blue-900 dark:text-blue-100 mb-1">
                About this Comparison
              </h4>
              <p className="text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
                {description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CompareChart;
