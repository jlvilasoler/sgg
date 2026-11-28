import type { MonthTotals, ProyeccionMes } from "./types";
import { dayOf, daysIn, fmtN, itemUSD, niceMax } from "./utils";

interface Props {
  ym: string;
  month: ProyeccionMes;
  totals: MonthTotals;
}

export default function CashChart({ ym, month, totals: _totals }: Props) {
  const D = daysIn(ym);
  const per = new Array(D + 2).fill(0) as number[];
  for (const it of month.items) {
    const d = dayOf(it);
    if (d == null) continue;
    per[Math.min(d, D)] += itemUSD(it, month);
  }
  const cum = [0];
  for (let d = 1; d <= D; d += 1) cum[d] = cum[d - 1] + per[d];
  const top = Math.max(cum[D], month.fondos || 0);
  const Y = niceMax(top * 1.05);
  const W = 320;
  const H = 170;
  const L = 44;
  const R = 10;
  const T = 10;
  const B = 22;
  const x = (d: number) => L + ((d - 1) / (D - 1)) * (W - L - R);
  const y = (v: number) => T + (1 - v / Y) * (H - T - B);

  let path = `M${x(1)},${y(0)}`;
  for (let d = 1; d <= D; d += 1) {
    path += ` L${x(d)},${y(d === 1 ? 0 : cum[d - 1])} L${x(d)},${y(cum[d])}`;
  }
  const area = `${path} L${x(D)},${y(0)} Z`;
  const ticks = [0, Y / 2, Y];
  const dticks = [1, 8, 15, 22, D];
  const k = (v: number) =>
    v >= 1000 ? `${fmtN(v / 1000, v % 1000 ? 1 : 0)}k` : fmtN(v, 0);

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        role="img"
        aria-label="Salida de caja acumulada por día"
      >
        {ticks.map((v) => (
          <g key={v}>
            <line
              x1={L}
              x2={W - R}
              y1={y(v)}
              y2={y(v)}
              stroke="var(--pp-line)"
              strokeWidth={1}
            />
            <text x={L - 6} y={y(v) + 3} textAnchor="end">
              {k(v)}
            </text>
          </g>
        ))}
        {dticks.map((d) => (
          <text key={d} x={x(d)} y={H - 6} textAnchor="middle">
            {d}
          </text>
        ))}
        <line
          x1={x(15.5)}
          x2={x(15.5)}
          y1={T}
          y2={H - B}
          stroke="var(--pp-line-strong)"
          strokeDasharray="2 3"
        />
        <path d={area} fill="var(--pp-accent)" fillOpacity={0.14} />
        <path
          d={path}
          fill="none"
          stroke="var(--pp-accent)"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {month.fondos != null ? (
          <line
            x1={L}
            x2={W - R}
            y1={y(month.fondos)}
            y2={y(month.fondos)}
            stroke="var(--pp-gold)"
            strokeWidth={2}
            strokeDasharray="5 3"
          />
        ) : null}
        <circle cx={x(D)} cy={y(cum[D])} r={3.5} fill="var(--pp-accent)" />
      </svg>
      <div className="pp-legend">
        <span>
          <i style={{ background: "var(--pp-accent)" }} />
          Acumulado por fecha
        </span>
        {month.fondos != null ? (
          <span>
            <i style={{ background: "var(--pp-gold)" }} />
            Fondos disponibles
          </span>
        ) : null}
      </div>
    </div>
  );
}
