"use client";

type Item = { label: string; value: number; color?: string };

function formatValue(v: number, fmt: "number"|"currency"|"percent", currency?: string) {
  if (fmt === "currency") return new Intl.NumberFormat(undefined, { style: "currency", currency: currency || "USD" }).format(v);
  if (fmt === "percent")  return `${(v*100).toFixed(1)}%`;
  return new Intl.NumberFormat().format(v);
}

export default function PieChart({
  title = "Breakdown",
  items = [{ label: "A", value: 40 }, { label: "B", value: 30 }, { label: "C", value: 30 }],
  donut = false,
  valueFormat = "number",
  currency = "USD",
  showLegend = true
}: {
  title?: string;
  items?: Item[];
  donut?: boolean;
  valueFormat?: "number"|"currency"|"percent";
  currency?: string;
  showLegend?: boolean;
}) {
  const W = 360, H = 220;
  const cx = 110, cy = 110;
  const rOuter = 80, rInner = donut ? 44 : 0;

  // Sanitize items: ensure numeric non-negative values
  const safeItems = (Array.isArray(items) ? items : []).map((it) => ({
    label: it.label,
    value: Number.isFinite(it.value) ? Math.max(0, Number(it.value)) : 0,
    color: it.color
  }));
  const totalRaw = safeItems.reduce((a,b)=> a + b.value, 0);
  const total = totalRaw > 0 ? totalRaw : 1; // avoid divide-by-zero; labels gated below
  let start = -Math.PI / 2; // start at top
  const palette = ["#2563eb","#16a34a","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f43f5e","#84cc16"];

  const arcs = safeItems.map((it, i) => {
    const frac = totalRaw > 0 ? (it.value / total) : 0;
    const angle = frac * Math.PI * 2;
    const end = start + angle;

    const large = angle > Math.PI ? 1 : 0;
    const x0 = cx + rOuter * Math.cos(start), y0 = cy + rOuter * Math.sin(start);
    const x1 = cx + rOuter * Math.cos(end),   y1 = cy + rOuter * Math.sin(end);
    const xi = cx + rInner * Math.cos(end),   yi = cy + rInner * Math.sin(end);
    const xo = cx + rInner * Math.cos(start), yo = cy + rInner * Math.sin(start);

    const path = rInner > 0
      ? `M ${x0} ${y0} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1} ${y1} L ${xi} ${yi} A ${rInner} ${rInner} 0 ${large} 0 ${xo} ${yo} Z`
      : `M ${cx} ${cy} L ${x0} ${y0} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1} ${y1} Z`;

    const mid = start + angle/2;
    const lx = cx + (rInner>0 ? (rInner + rOuter)/2 : rOuter*0.6) * Math.cos(mid);
    const ly = cy + (rInner>0 ? (rInner + rOuter)/2 : rOuter*0.6) * Math.sin(mid);

    start = end;
    return { path, color: it.color || palette[i % palette.length], label: it.label, value: it.value, pct: frac*100, lx, ly };
  });

  return (
    <div className="p-4 rounded-2xl border shadow-sm space-y-2">
      <div className="flex items-baseline justify-between">
        <h3 className="font-semibold">{title}</h3>
      </div>
      <svg width={W} height={H} role="img" aria-label={`${title} pie chart`}>
        {arcs.map((a,i)=>(
          <path key={i} d={a.path} fill={a.color} opacity={0.85}/>
        ))}
        {arcs.map((a,i)=>{
          const show = Number.isFinite(a.lx) && Number.isFinite(a.ly) && a.pct >= 6;
          if (!show) return null;
          return (
            <text
              key={i}
              x={a.lx}
              y={a.ly}
              fontSize="11"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#111"
              opacity={0.9}
            >
              {`${a.pct.toFixed(0)}%`}
            </text>
          );
        })}
        {rInner>0 && (
          <text x={cx} y={cy+4} textAnchor="middle" fontSize="12" opacity={0.8}>
            {formatValue(total, valueFormat, currency)}
          </text>
        )}
      </svg>

      {showLegend && (
        <div className="flex flex-wrap gap-3 text-xs">
          {safeItems.map((it,i)=>(
            <span key={i} className="inline-flex items-center gap-2">
              <span className="inline-block w-3 h-3 rounded-sm" style={{ background: it.color || palette[i % palette.length] }} />
              {it.label} — <b>{formatValue(it.value, valueFormat, currency)}</b>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}


