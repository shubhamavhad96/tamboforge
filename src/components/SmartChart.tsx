"use client";

type Series = { name: string; values: number[] };
type Band = { from: number; to: number; label?: string };

function formatValue(v: number, fmt: "number"|"currency"|"percent", currency?: string) {
  if (fmt === "currency") return new Intl.NumberFormat(undefined, { style: "currency", currency: currency || "USD" }).format(v);
  if (fmt === "percent")  return `${(v*100).toFixed(1)}%`;
  return new Intl.NumberFormat().format(v);
}

function movingAvg(xs: number[], k=3){ const out:number[]=[]; for(let i=0;i<xs.length;i++){const s=Math.max(0,i-k+1);const seg=xs.slice(s,i+1);out.push(seg.reduce((a,b)=>a+b,0)/seg.length);} return out; }
function forecast(xs: number[], points=3){ const ma=movingAvg(xs,Math.min(3,xs.length)); const last=ma.at(-1) ?? xs.at(-1) ?? 0; return Array.from({length:points},()=>last); }
function stdev(xs:number[]){ const m=xs.reduce((a,b)=>a+b,0)/Math.max(xs.length,1); const v=xs.reduce((a,b)=>a+(b-m)**2,0)/Math.max(xs.length,1); return Math.sqrt(v); }

export default function SmartChart({
  title = "Sample Data",
  type = "line",
  x = [] as string[],
  series = [{ name: "Series", values: [4,8,2,10] }] as Series[],
  goal,
  bands = [] as Band[],
  forecastPoints = 0,
  anomalies = false,
  xLabel = "",
  yLabel = "",
  valueFormat = "number",
  currency = "USD",
  yTicks = 4,
  yMax,
  showGrid = true
}: {
  title?: string;
  type?: "line" | "bar" | "sparkline";
  x?: string[];
  series?: Series[];
  goal?: number;
  bands?: Band[];
  forecastPoints?: number;
  anomalies?: boolean;
  xLabel?: string;
  yLabel?: string;
  valueFormat?: "number"|"currency"|"percent";
  currency?: string;
  yTicks?: number;
  yMax?: number;
  showGrid?: boolean;
}) {
  // Extra padding to give breathing room for axis labels/parameters
  const W = 640, H = 260, PAD_L = 64, PAD_B = 48, PAD_R = 28, PAD_T = 20;
  const safeSeries: Series[] = Array.isArray(series)
    ? series.map((s: Partial<Series> | undefined) => ({
        name: (s && s.name) ? s.name : "Series",
        values: Array.isArray(s?.values) ? s!.values.filter((v): v is number => Number.isFinite(v)) : []
      }))
    : [];
  const n = safeSeries.length > 0 ? Math.max(...safeSeries.map(s => s.values.length)) : 0;
  const dataMax = yMax ?? Math.max(
    ...safeSeries.flatMap(s => s.values),
    goal ?? 0,
    ...bands.flatMap(b => [b.from, b.to]),
    1
  );

  const innerW = W - PAD_L - PAD_R;
  const innerH = H - PAD_T - PAD_B;
  const xStep = innerW / Math.max(n - 1, 1);
  const yScale = (v: number | undefined | null) => {
    const val = Number.isFinite(Number(v)) ? Number(v) : 0;
    const denom = dataMax && Number.isFinite(dataMax) ? dataMax : 1;
    return PAD_T + innerH - (Math.max(0, val) / denom) * innerH;
  };
  const xPos = (i: number) => PAD_L + i * xStep;

  const primaryValues = Array.isArray(series) && series.length > 0 && Array.isArray(series[0].values)
    ? series[0].values
    : [];
  const fcast = (forecastPoints > 0 && type !== "bar" && primaryValues.length > 0)
    ? forecast(primaryValues, forecastPoints)
    : [];
  const sd = primaryValues.length > 0 ? stdev(primaryValues) : 0;
  const mean = primaryValues.length > 0 ? primaryValues.reduce((a,b)=>a+b,0)/primaryValues.length : 0;
  const hi = mean + 2*sd, lo = mean - 2*sd;

  const poly = (vals: number[], startIndex=0) =>
    vals.map((v,i)=> `${xPos(startIndex + i)},${yScale(v)}`).join(" ");

  const safeYTicks = Math.max(1, Number.isFinite(Number(yTicks)) ? Number(yTicks) : 4);
  const ticks = Array.from({length: safeYTicks + 1}, (_,i)=> (i * dataMax / safeYTicks));
  const every = x.length > 10 ? Math.ceil(x.length / 10) : 1;

  return (
    <div className="p-4 rounded-2xl border shadow-sm space-y-2" style={{ overflow: "hidden" }}>
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{title}</h3>
        {yLabel && <span className="text-xs opacity-70">{yLabel}</span>}
      </div>

      <svg width={W} height={H} role="img" aria-label={`${title} chart`}>
        <defs>
          <clipPath id="chartClip" clipPathUnits="userSpaceOnUse">
            <rect x={PAD_L} y={PAD_T} width={innerW} height={innerH} />
          </clipPath>
        </defs>
        {/* bands (clipped) */}
        <g clipPath="url(#chartClip)">
          {Array.isArray(bands) && bands.filter(b => Number.isFinite(b?.from) && Number.isFinite(b?.to)).map((b,i)=>{
            const y1 = yScale(b.to), y2 = yScale(b.from);
            return (
              <rect key={i} x={PAD_L} y={y1} width={innerW} height={Math.max(0, y2 - y1)} fill="currentColor" opacity={0.06}/>
            );
          })}
        </g>

        {/* grid + axes */}
        <g clipPath="url(#chartClip)">
          {showGrid && ticks.map((t, i) => {
            const y = yScale(t);
            return <line key={i} x1={PAD_L} y1={y} x2={W-PAD_R} y2={y} stroke="currentColor" opacity={0.12} />;
          })}
        </g>
        <line x1={PAD_L} y1={PAD_T} x2={PAD_L} y2={H-PAD_B} stroke="currentColor" opacity={0.3}/>
        <line x1={PAD_L} y1={H-PAD_B} x2={W-PAD_R} y2={H-PAD_B} stroke="currentColor" opacity={0.3}/>

        {/* Y tick labels */}
        {ticks.map((t,i)=>{
          const y = yScale(t);
          return (
            <text key={i} x={PAD_L - 6} y={y + 3} textAnchor="end" fontSize="11" opacity={0.8}>
              {formatValue(t, valueFormat, currency)}
            </text>
          );
        })}

        {/* Goal line */}
        {goal !== undefined && (
          <>
            <line x1={PAD_L} y1={yScale(goal)} x2={W-PAD_R} y2={yScale(goal)} stroke="currentColor" strokeDasharray="4 4" opacity={0.7}/>
            <text x={W-PAD_R} y={yScale(goal)-6} textAnchor="end" fontSize="10">Goal: {formatValue(goal, valueFormat, currency)}</text>
          </>
        )}

        {/* Series */}
        <g clipPath="url(#chartClip)">
        {safeSeries.map((s, si) => (
          <g key={si}>
            {type !== "bar" ? (
              <>
                <polyline fill="none" stroke="currentColor" strokeWidth={2} opacity={0.95 - si*0.25} points={poly(s.values)} strokeLinecap="round" strokeLinejoin="round" />
                {anomalies && si===0 && s.values.map((v,i)=>{
                  const out = v > hi || v < lo;
                  if (!out) return null;
                  return <circle key={i} cx={xPos(i)} cy={yScale(v)} r={3} fill="currentColor"/>;
                })}
              </>
            ) : (
              s.values.map((v,i) => {
                const x = xPos(i) - (xStep*0.3) + si*(Math.max(6, xStep*0.6/series.length));
                const bw = Math.max(6, xStep*0.6/series.length);
                const y = yScale(v);
                return <rect key={i} x={x} y={y} width={bw} height={(PAD_T+innerH)-y} fill="currentColor" opacity={0.9 - si*0.25} />;
              })
            )}
          </g>
        ))}

        {/* Forecast */}
        {fcast.length>0 && type!=="bar" && primaryValues.length>0 && (
          <polyline fill="none" stroke="currentColor" strokeWidth={2} strokeDasharray="3 4" opacity={0.6}
                    points={poly([primaryValues.at(-1)!, ...fcast], primaryValues.length-1)} />
        )}
        </g>

        {/* X labels (with edge-aware anchoring so last label is fully visible) */}
        {type !== "sparkline" && x.length>0 && x.map((lbl, i) => {
          if (i % every !== 0) return null;
          const isFirst = i === 0;
          const isLast = i === x.length - 1;
          const xEdge = xPos(i);
          const anchor = isFirst ? "start" : isLast ? "end" : "middle";
          const dx = isFirst ? 6 : isLast ? -8 : 0;
          return (
            <text key={i} x={xEdge + dx} y={H - PAD_B + 14} fontSize="11" textAnchor={anchor} opacity={0.85}>{lbl}</text>
          );
        })}

        {/* Axis labels */}
        {xLabel && <text x={(PAD_L + W - PAD_R)/2} y={H - 6} textAnchor="middle" fontSize="12" opacity={0.9}>{xLabel}</text>}
        {yLabel && (
          <text x={12} y={(PAD_T + H - PAD_B)/2} fontSize="12" opacity={0.9}
                transform={`rotate(-90 12 ${(PAD_T + H - PAD_B)/2})`}>{yLabel}</text>
        )}
      </svg>

      {/* legend */}
      {series.length>1 && (
        <div className="flex gap-3 text-xs opacity-80 flex-wrap">
          {series.map((s,i)=><span key={i}>● {s.name}</span>)}
        </div>
      )}
    </div>
  );
}
