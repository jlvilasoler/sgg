import { useMemo } from "react";
import type { ProyeccionStore } from "./types";
import {
  fmtN,
  fmtUSD,
  monthLabel,
  monthShort,
  niceMax,
  totals,
  ymParts,
} from "./utils";

interface Props {
  store: ProyeccionStore;
  onOpenMonth: (ym: string) => void;
}

export default function ProyeccionAnual({ store, onOpenMonth }: Props) {
  const months = store.config.months;
  const years = useMemo(
    () => [...new Set(months.map((m) => ymParts(m).y))],
    [months]
  );

  const tot = useMemo(() => {
    const map: Record<string, ReturnType<typeof totals> | null> = {};
    for (const ym of months) {
      map[ym] = store.months[ym] ? totals(store, ym) : null;
    }
    return map;
  }, [store, months]);

  const used = useMemo(() => {
    const s = new Set<string>();
    for (const ym of months) {
      const t = tot[ym];
      if (t) Object.keys(t.byR).forEach((r) => s.add(r));
    }
    return s;
  }, [months, tot]);

  const rs = store.config.rubros.filter((r) => used.has(r.id));
  if (used.has("")) rs.push({ id: "", name: "Sin rubro", color: "var(--pp-line-strong)", archived: false });

  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
  const pres = months.map((ym) => (tot[ym] ? tot[ym]!.pres : 0));
  const real = months.map((ym) => (tot[ym] ? tot[ym]!.real : 0));
  const yearStats = years.map((y) => {
    const ms = months.filter((m) => ymParts(m).y === y);
    return {
      y,
      p: sum(ms.map((m) => (tot[m] ? tot[m]!.pres : 0))),
      r: sum(ms.map((m) => (tot[m] ? tot[m]!.real : 0))),
      n: ms.length,
    };
  });

  const W = Math.max(560, months.length * 56);
  const H = 200;
  const L = 46;
  const B = 24;
  const T = 12;
  const maxV = niceMax(Math.max(...pres, ...real, 1) * 1.05);
  const bw = (W - L - 10) / months.length;
  const y = (v: number) => T + (1 - v / maxV) * (H - T - B);

  return (
    <div className="pp-anual">
      <div className="pp-mhead">
        <div>
          <h2>Resumen anual</h2>
          <div className="pp-sub">
            {monthLabel(months[0])} a {monthLabel(months[months.length - 1])} · montos en USD
          </div>
        </div>
      </div>

      <section
        className="pp-summary"
        style={{
          gridTemplateColumns: `repeat(${Math.min(4, yearStats.length + 1)}, 1fr)`,
        }}
      >
        <div className="pp-stat pp-stat--total">
          <div className="pp-k">Total planificado</div>
          <div className="pp-v">{fmtUSD(sum(pres), 0)}</div>
          <div className="pp-h">{months.length} meses</div>
        </div>
        {yearStats.map((s) => (
          <div className="pp-stat" key={s.y}>
            <div className="pp-k">{s.y}</div>
            <div className="pp-v">{fmtUSD(s.p, 0)}</div>
            <div className="pp-h">
              {s.n} mes{s.n > 1 ? "es" : ""} · real {fmtUSD(s.r, 0)}
            </div>
          </div>
        ))}
      </section>

      <section className="pp-panel" style={{ marginBottom: 18 }}>
        <div className="pp-panel-h">
          <h3>Presupuesto por mes</h3>
          <span className="pp-sp" />
          <div className="pp-legend" style={{ margin: 0 }}>
            <span>
              <i style={{ background: "var(--pp-gold)" }} />
              Presupuesto
            </span>
            <span>
              <i style={{ background: "var(--pp-accent)" }} />
              Real
            </span>
          </div>
        </div>
        <div className="pp-panel-b pp-tscroll">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width={W}
            height={H}
            role="img"
            aria-label="Presupuesto y real por mes"
          >
            {[0, maxV / 2, maxV].map((v) => (
              <g key={v}>
                <line
                  x1={L}
                  x2={W - 10}
                  y1={y(v)}
                  y2={y(v)}
                  stroke="var(--pp-line)"
                />
                <text x={L - 6} y={y(v) + 3} textAnchor="end">
                  {v >= 1000 ? `${fmtN(v / 1000, 0)}k` : fmtN(v, 0)}
                </text>
              </g>
            ))}
            {months.map((ym, i) => {
              const x0 = L + i * bw + bw * 0.18;
              const w = bw * 0.64;
              return (
                <g key={ym}>
                  {pres[i] ? (
                    <rect
                      x={x0}
                      y={y(pres[i])}
                      width={w}
                      height={y(0) - y(pres[i])}
                      rx={3}
                      fill="var(--pp-gold)"
                    >
                      <title>
                        {monthLabel(ym)}: {fmtUSD(pres[i], 0)}
                      </title>
                    </rect>
                  ) : null}
                  {real[i] ? (
                    <rect
                      x={x0 + w * 0.25}
                      y={y(real[i])}
                      width={w * 0.5}
                      height={y(0) - y(real[i])}
                      rx={2}
                      fill="var(--pp-accent)"
                    >
                      <title>Real {fmtUSD(real[i], 0)}</title>
                    </rect>
                  ) : null}
                  <text x={x0 + w / 2} y={H - 7} textAnchor="middle">
                    {monthShort(ym)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      <section className="pp-panel">
        <div className="pp-panel-h">
          <h3>Rubros por mes</h3>
          <span className="pp-sp" />
          <span className="pp-muted" style={{ fontSize: 12 }}>
            Tocá un mes para abrirlo
          </span>
        </div>
        <div className="pp-tscroll">
          <table className="pp-anual-table">
            <thead>
              <tr>
                <th>Rubro</th>
                {months.map((ym) => (
                  <th key={ym}>
                    <button type="button" onClick={() => onOpenMonth(ym)}>
                      {monthShort(ym)}
                    </button>
                  </th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {rs.length === 0 ? (
                <tr>
                  <td
                    colSpan={months.length + 2}
                    style={{ textAlign: "left", color: "var(--pp-ink-3)" }}
                  >
                    Todavía no hay partidas cargadas.
                  </td>
                </tr>
              ) : (
                <>
                  {rs.map((r) => {
                    const vals = months.map((ym) =>
                      tot[ym] ? tot[ym]!.byR[r.id] || 0 : 0
                    );
                    return (
                      <tr key={r.id || "sin"}>
                        <td>
                          <span className="pp-rub">
                            <span className="pp-sw" style={{ background: r.color }} />
                            {r.name}
                          </span>
                        </td>
                        {vals.map((v, i) => (
                          <td key={months[i]} className={`pp-num${v ? "" : " z"}`}>
                            {v ? fmtN(v, 0) : "—"}
                          </td>
                        ))}
                        <td className="pp-num">
                          <b>{fmtN(sum(vals), 0)}</b>
                        </td>
                      </tr>
                    );
                  })}
                  <tr className="ty">
                    <td>Presupuesto total</td>
                    {pres.map((v, i) => (
                      <td key={months[i]} className="pp-num">
                        {v ? fmtN(v, 0) : "—"}
                      </td>
                    ))}
                    <td className="pp-num">{fmtN(sum(pres), 0)}</td>
                  </tr>
                  <tr className="tt">
                    <td>Ejecutado (real)</td>
                    {real.map((v, i) => (
                      <td key={months[i]} className={`pp-num${v ? "" : " z"}`}>
                        {v ? fmtN(v, 0) : "—"}
                      </td>
                    ))}
                    <td className="pp-num">{fmtN(sum(real), 0)}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
