"use client";
import { useState } from "react";
// import { withComponentRegistry } from "./component-registry/component-wrapper";

function WhatIfSlider({
  title = "What-If Analysis",
  base = [100, 120, 110, 130, 125],
  factorStart = 1.0,
  min = 0.8,
  max = 1.2,
  step = 0.05,
  affectedPoints = 3,
  unit = "",
}: {
  title?: string;
  base: number[];
  factorStart?: number;
  min?: number;
  max?: number;
  step?: number;
  affectedPoints?: number;
  unit?: string;
}) {
  const [factor, setFactor] = useState(factorStart);
  
  // Apply factor to the last affectedPoints
  const safeAffectedPoints = affectedPoints || 3; // Fallback to 3 if undefined
  const modified = base.map((value, index) => {
    // Calculate which points should be affected
    const startIndex = Math.max(0, base.length - safeAffectedPoints);
    const isAffected = index >= startIndex;
    const newValue = isAffected ? value * factor : value;
    
    
    return newValue;
  });


  const w = 560, h = 200, pad = 28;
  const dataMax = Math.max(...modified, ...base);
  const xStep = (w - 2 * pad) / Math.max(base.length - 1, 1);
  const yScale = (v: number) => h - pad - (v / Math.max(dataMax, 1)) * (h - 2 * pad);

  const makePolyline = (vals: number[]) =>
    vals.map((v, i) => {
      const xPos = pad + i * xStep;
      const yPos = yScale(v);
      return `${xPos},${yPos}`;
    }).join(" ");

  // Calculate impact
  const originalTotal = base.reduce((sum, val) => sum + val, 0);
  const modifiedTotal = modified.reduce((sum, val) => sum + val, 0);
  const impact = modifiedTotal - originalTotal;
  const impactPct = originalTotal ? (impact / originalTotal) * 100 : 0;

  return (
    <div className="p-4 rounded-2xl border shadow-sm space-y-4">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{title}</h3>
        {unit && <span className="text-xs opacity-70">Unit: {unit}</span>}
      </div>

      {/* Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span>Multiplier: {factor.toFixed(2)}x</span>
          <span className="text-gray-500">
            {min}x - {max}x
          </span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={factor}
          onChange={(e) => setFactor(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${((factor - min) / (max - min)) * 100}%, #e5e7eb ${((factor - min) / (max - min)) * 100}%, #e5e7eb 100%)`
          }}
        />
      </div>

      {/* Chart */}
      <svg width={w} height={h} role="img" aria-label={`${title} what-if chart`}>
        {/* axis lines */}
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="currentColor" opacity={0.2} />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="currentColor" opacity={0.2} />

        {/* Original data (dashed) */}
        <polyline fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="4 4" 
          opacity={0.6} points={makePolyline(base)} />

        {/* Modified data (solid) */}
        <polyline fill="none" stroke="#3b82f6" strokeWidth={3} points={makePolyline(modified)} />

        {/* Data points */}
        {modified.map((v, i) => {
          const isAffected = i >= base.length - safeAffectedPoints;
          return (
            <circle key={i} cx={pad + i * xStep} cy={yScale(v)} r={4} 
              fill={isAffected ? "#3b82f6" : "#6b7280"} 
              stroke={isAffected ? "#1d4ed8" : "#4b5563"} 
              strokeWidth={isAffected ? 2 : 1} />
          );
        })}

        {/* Highlight affected area */}
        {safeAffectedPoints > 0 && (
          <rect
            x={pad + (base.length - safeAffectedPoints) * xStep - 2}
            y={pad}
            width={safeAffectedPoints * xStep + 4}
            height={h - 2 * pad}
            fill="currentColor"
            opacity={0.05}
          />
        )}
      </svg>

      {/* Impact summary */}
      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
        <div className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">Impact Analysis</div>
        <div className="text-sm text-blue-700 dark:text-blue-300">
          <div className="flex justify-between">
            <span>Original Total: {originalTotal.toFixed(0)}{unit}</span>
            <span>Modified Total: {modifiedTotal.toFixed(0)}{unit}</span>
          </div>
          <div className="mt-1">
            <span className="font-medium">
              {impact >= 0 ? "↗️ +" : "↘️ "}{impact.toFixed(0)}{unit}
            </span>
            <span className="ml-2">
              ({impactPct >= 0 ? "+" : ""}{impactPct.toFixed(1)}% change)
            </span>
          </div>
                 <div className="mt-2 text-xs opacity-75">
                   Affecting last {safeAffectedPoints} points with {factor.toFixed(2)}x multiplier
                 </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex gap-4 text-xs opacity-70">
        <span className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-gray-400" style={{ borderStyle: "dashed" }}></div>
          Original
        </span>
        <span className="flex items-center gap-1">
          <div className="w-3 h-0.5 bg-blue-500"></div>
          Modified
        </span>
        <span className="flex items-center gap-1">
          <div className="w-2 h-2 bg-blue-100 rounded"></div>
          Affected Points
        </span>
      </div>
    </div>
  );
}

export default WhatIfSlider;
