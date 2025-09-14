"use client";
// import { withComponentRegistry } from "./component-registry/component-wrapper";

function AutoInsightsCard({ 
  title, 
  values = [], 
  goal,
  componentId 
}: {
  title?: string; 
  values?: number[]; 
  goal?: number;
  componentId?: string;
}) {
  // Add null safety checks
  const safeValues = values || [];
  
  if (safeValues.length === 0) {
    return (
      <div className="p-3 rounded-xl border text-sm bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 rounded-full bg-gray-500"></div>
          <b className="text-gray-900 dark:text-gray-100">{title || "Insights"}</b>
        </div>
        <div className="text-gray-600 dark:text-gray-400">
          No data available for analysis.
        </div>
      </div>
    );
  }

  const n = safeValues.length;
  const first = safeValues[0], last = safeValues[n - 1];
  const delta = last - first;
  const pct = first ? (delta / first) * 100 : 0;
  const best = Math.max(...safeValues), worst = Math.min(...safeValues);
  const hitGoal = goal !== undefined ? safeValues.filter(v => v >= goal).length : undefined;
  
  // Calculate trend direction
  const recent = safeValues.slice(-3);
  const older = safeValues.slice(-6, -3);
  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const olderAvg = older.length > 0 ? older.reduce((a, b) => a + b, 0) / older.length : recentAvg;
  const trend = recentAvg > olderAvg ? "improving" : recentAvg < olderAvg ? "declining" : "stable";
  
  // Calculate volatility
  const mean = safeValues.reduce((a, b) => a + b, 0) / safeValues.length;
  const variance = safeValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / safeValues.length;
  const volatility = Math.sqrt(variance);
  const volatilityPct = mean ? (volatility / mean) * 100 : 0;
  
  return (
    <div className="p-3 rounded-xl border text-sm bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20">
      <div className="flex items-center gap-2 mb-2">
        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
        <b className="text-blue-900 dark:text-blue-100">{title || "Insights"}</b>
      </div>
      
      <div className="space-y-1 text-gray-700 dark:text-gray-300">
        <div>
          <span className="font-medium">
            {pct >= 0 ? "↗️ Up" : "↘️ Down"} {Math.abs(pct).toFixed(1)}%
          </span> overall. 
          <span className="ml-2">
            Best: <span className="font-medium text-green-600">{best}</span>, 
            Worst: <span className="font-medium text-red-600">{worst}</span>
          </span>
        </div>
        
        {goal !== undefined && (
          <div>
            Goal met on <span className="font-medium text-blue-600">{hitGoal}</span> of {n} points 
            ({((hitGoal! / n) * 100).toFixed(0)}% success rate)
          </div>
        )}
        
        <div className="text-xs opacity-75">
          Trend: <span className="font-medium">{trend}</span> • 
          Volatility: <span className="font-medium">{volatilityPct.toFixed(1)}%</span>
        </div>
      </div>
    </div>
  );
}

export default AutoInsightsCard;
