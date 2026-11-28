import { useEffect, useMemo, useState } from "react";
import { confirmAction } from "../../utils/confirm";
import { toastInfo, toastSuccess } from "../../utils/toast";
import { FECHA_MODOS } from "./constants";
import CashChart from "./CashChart";
import type {
  FechaModo,
  MesStatus,
  ProyeccionItem,
  ProyeccionMes,
  ProyeccionRubro,
  ProyeccionStore,
} from "./types";
import {
  daysIn,
  fechaTxt,
  fmtFechaTc,
  fmtN,
  fmtUSD,
  monthLabel,
  parseNum,
  prevYM,
  readMonth,
  sortKey,
  totals,
  ymParts,
} from "./utils";

/** Solo el día (1–31); si pegaron "15/12" toma 15. */
function parseDayInput(raw: string, maxDay: number): number | null {
  const m = String(raw).trim().match(/^(\d{1,2})/);
  if (!m) return null;
  const n = parseInt(m[1], 10);
  if (!(n >= 1)) return null;
  return Math.min(n, maxDay);
}

interface Props {
  store: ProyeccionStore;
  ym: string;
  /** Empresas operativas de la cuenta (ej. Guaviyu, Chivilcoy). */
  empresas: string[];
  /** Empresa de la sesión abierta (se guarda en cada partida, sin mostrarla en la tabla). */
  empresaSesion?: string;
  rubroById: (id: string) => ProyeccionRubro | undefined;
  onStatus: (status: MesStatus) => void;
  onPatchMonth: (
    patch: Partial<
      Pick<ProyeccionMes, "tc_uyu" | "tc_brl" | "tc_uyu_fecha" | "tc_brl_fecha" | "fondos" | "notas">
    >
  ) => void;
  /** Estado de sincronización TC desde Divisas. */
  tcSync?: { loading: boolean; error: string | null };
  onAddItem: () => string;
  onUpdateItem: (id: string, patch: Partial<ProyeccionItem>) => void;
  onDeleteItem: (id: string) => void;
  onSort: () => void;
  onCopyPrev: () => void;
  onRemoveMonth: () => void;
  onAddRubro: (name: string) => string;
}

function RubroSelect({
  value,
  rubros,
  disabled,
  onChange,
  onNew,
}: {
  value: string;
  rubros: ProyeccionRubro[];
  disabled: boolean;
  onChange: (v: string) => void;
  onNew: () => void;
}) {
  const opts = rubros.filter((r) => !r.archived || r.id === value);
  const pendiente = !value;
  return (
    <select
      className={`pp-cell${pendiente ? " pp-cell--pendiente" : ""}`}
      value={value || ""}
      disabled={disabled}
      title={pendiente ? "Elegí un rubro" : undefined}
      onChange={(e) => {
        if (e.target.value === "__new") {
          onNew();
          return;
        }
        onChange(e.target.value);
      }}
    >
      {!value ? <option value="">Elegir rubro…</option> : null}
      {opts.map((r) => (
        <option key={r.id} value={r.id}>
          {r.name}
        </option>
      ))}
      {!disabled ? <option value="__new">+ Nuevo rubro…</option> : null}
    </select>
  );
}

export default function ProyeccionMes({
  store,
  ym,
  empresas,
  empresaSesion = "",
  rubroById,
  onStatus,
  onPatchMonth,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onSort,
  onCopyPrev,
  onRemoveMonth,
  onAddRubro,
  tcSync,
}: Props) {
  const month = readMonth(store, ym);
  const t = useMemo(() => totals(store, ym), [store, ym]);
  const mesNum = ymParts(ym).m;
  const maxDia = daysIn(ym);
  const lockB = month.status !== "borrador";
  const lockAll = month.status === "cerrado";
  const empresaFija =
    empresaSesion || (empresas.length === 1 ? empresas[0] : "");
  const prev = prevYM(ym);
  const hasPrev = Boolean(store.months[prev]?.items?.length);
  const dif = month.fondos != null ? month.fondos - t.pres : null;

  /** Con sesión de una empresa, rellena partidas vacías una sola vez por mes/sesión. */
  useEffect(() => {
    if (!empresaSesion || lockB) return;
    for (const it of month.items) {
      if (!it.empresa) onUpdateItem(it.id, { empresa: empresaSesion, moneda: "USD" });
    }
    // Solo al cambiar sesión/mes; no depende de items para evitar bucles.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresaSesion, ym, lockB]);

  const [newRubroFor, setNewRubroFor] = useState<string | null>(null);
  const [newRubroName, setNewRubroName] = useState("");

  const byR = Object.entries(t.byR).sort((a, b) => b[1] - a[1]);
  const maxR = byR.length ? Math.max(...byR.map((x) => x[1])) : 1;
  const warn: string[] = [];
  if (t.tbd) warn.push(`${t.tbd} partida${t.tbd > 1 ? "s" : ""} sin monto`);

  const askNewRubro = (itemId: string) => {
    setNewRubroFor(itemId);
    setNewRubroName("");
  };

  const confirmNewRubro = () => {
    const name = newRubroName.trim();
    if (!name || !newRubroFor) return;
    const rid = onAddRubro(name);
    onUpdateItem(newRubroFor, { rubro: rid });
    setNewRubroFor(null);
    setNewRubroName("");
    toastSuccess(`Rubro “${name}” agregado`);
  };

  const copyExcel = async () => {
    const rows: string[][] = [
      ["Empresa", "Rubro", "Detalle", "Fecha estimada", "Presupuesto USD", "Real USD", "Estado"],
    ];
    for (const it of month.items) {
      const r = rubroById(it.rubro);
      rows.push([
        it.empresa || empresaFija || "",
        r?.name || "",
        it.concepto || "",
        fechaTxt(it, ym),
        it.monto == null ? "A definir" : fmtN(it.monto),
        it.real == null ? "" : fmtN(it.real),
        it.pagado ? "Pagado" : "Pendiente",
      ]);
    }
    rows.push(["", "Total", "", "", fmtN(t.pres), t.real ? fmtN(t.real) : "", ""]);
    const txt = rows.map((r) => r.join("\t")).join("\n");
    try {
      await navigator.clipboard.writeText(txt);
      toastSuccess("Tabla copiada. Pegala en Excel.");
    } catch {
      toastInfo("No se pudo copiar al portapapeles");
    }
  };

  const handleCopyPrev = async () => {
    if (month.items.length) {
      const ok = await confirmAction({
        title: `Copiar ${monthLabel(prev)}`,
        message: `Se suman las partidas del mes anterior a las ${month.items.length} que ya tiene ${monthLabel(ym)}. Los montos reales y el estado de pago empiezan vacíos.`,
        confirmText: "Copiar partidas",
      });
      if (!ok) return;
    }
    onCopyPrev();
    toastSuccess(`Se copiaron partidas de ${monthLabel(prev)}`);
  };

  const handleRemoveMonth = async () => {
    const ok = await confirmAction({
      title: `Quitar ${monthLabel(ym)}`,
      message:
        "El mes no tiene partidas. Se quita de la lista; podés volver a agregarlo con “+ Mes”.",
      confirmText: "Quitar mes",
      variant: "danger",
    });
    if (ok) onRemoveMonth();
  };

  return (
    <div className="pp-mes">
      {newRubroFor ? (
        <div className="pp-scrim" role="presentation" onClick={() => setNewRubroFor(null)}>
          <div
            className="pp-modal"
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>Nuevo rubro</h4>
            <p>Queda disponible para todos los meses de tu proyección.</p>
            <input
              autoFocus
              value={newRubroName}
              onChange={(e) => setNewRubroName(e.target.value)}
              placeholder="Ej.: Semillas y pasturas"
              onKeyDown={(e) => {
                if (e.key === "Enter") confirmNewRubro();
                if (e.key === "Escape") setNewRubroFor(null);
              }}
            />
            <div className="pp-modal-acts">
              <button type="button" className="pp-btn" onClick={() => setNewRubroFor(null)}>
                Cancelar
              </button>
              <button type="button" className="pp-btn pp-btn--primary" onClick={confirmNewRubro}>
                Agregar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div className="pp-mhead">
        <div>
          <h2>{monthLabel(ym)}</h2>
          <div className="pp-sub">
            {t.count} partida{t.count === 1 ? "" : "s"}
            {warn.length ? (
              <span className="pp-warn-inline"> · {warn.join(" · ")}</span>
            ) : null}
          </div>
        </div>
        <div className="pp-seg" role="group" aria-label="Estado del mes">
          {(["borrador", "aprobado", "cerrado"] as MesStatus[]).map((s) => (
            <button
              key={s}
              type="button"
              data-active={month.status === s}
              title={
                s === "borrador"
                  ? "Se puede editar todo"
                  : s === "aprobado"
                    ? "Presupuesto fijo; se cargan pagos reales"
                    : "Mes cerrado, sin cambios"
              }
              onClick={() => onStatus(s)}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <section className="pp-summary">
        <div className="pp-stat pp-stat--total">
          <div className="pp-k">Presupuesto del mes</div>
          <div className="pp-v">{fmtUSD(t.pres)}</div>
          <div className="pp-h">
            {t.tbd ? `${t.tbd} sin monto definido` : "Todas las partidas con monto"}
          </div>
        </div>
        <div className="pp-stat">
          <div className="pp-k">Pagado</div>
          <div className="pp-v pp-pos">{fmtUSD(t.pagado, 0)}</div>
          <div className="pp-h">
            {t.pres ? Math.round((t.pagado / t.pres) * 100) : 0}% del presupuesto
          </div>
        </div>
        <div className={`pp-stat${t.sobro > 0 ? " pp-stat--sobro" : ""}`}>
          <div className="pp-k">Sobró vs presupuesto</div>
          <div className={`pp-v${t.sobro > 0 ? " pp-pos" : ""}`}>
            {t.sobro > 0 ? fmtUSD(t.sobro, 0) : "—"}
          </div>
          <div className="pp-h">
            {t.sobro > 0
              ? `${t.sobroCount} partida${t.sobroCount === 1 ? "" : "s"} gastó menos de lo planeado`
              : "Cuando el real sea menor al presupuesto, aparece acá"}
          </div>
        </div>
        <div className="pp-stat">
          <div className="pp-k">Pendiente de pago</div>
          <div className="pp-v">{fmtUSD(t.pendiente, 0)}</div>
          <div className="pp-h">{month.items.filter((i) => !i.pagado).length} partidas</div>
        </div>
        <div className="pp-stat">
          <div className="pp-k">Fondos disponibles</div>
          <input
            className="pp-inl"
            inputMode="decimal"
            placeholder="USD en cuenta"
            disabled={lockAll}
            defaultValue={month.fondos == null ? "" : fmtN(month.fondos)}
            key={`fondos-${ym}-${month.fondos ?? "x"}`}
            onBlur={(e) => onPatchMonth({ fondos: parseNum(e.target.value) })}
          />
          <div className={`pp-h ${dif == null ? "" : dif >= 0 ? "pp-pos" : "pp-neg"}`}>
            {dif == null
              ? "Cargá lo que habrá en cuenta"
              : `${dif >= 0 ? "Sobran" : "Faltan"} ${fmtUSD(Math.abs(dif), 0)}`}
          </div>
        </div>
        <div className="pp-stat pp-stat--tc">
          <div className="pp-k">Tipos de cambio · Divisas</div>
          <div className="pp-tc-grid pp-tc-grid--2">
            <div className="pp-tc-field">
              <span>UYU / USD</span>
              <div className="pp-tc-value pp-num">
                {month.tc_uyu != null && month.tc_uyu > 0 ? fmtN(month.tc_uyu, 4) : "—"}
              </div>
              <span className="pp-tc-fecha">
                {month.tc_uyu_fecha
                  ? `al ${fmtFechaTc(month.tc_uyu_fecha)}`
                  : tcSync?.loading
                    ? "Consultando…"
                    : "Sin cotización"}
              </span>
            </div>
            <div className="pp-tc-field">
              <span>BRL / USD</span>
              <div className="pp-tc-value pp-num">
                {month.tc_brl != null && month.tc_brl > 0 ? fmtN(month.tc_brl, 4) : "—"}
              </div>
              <span className="pp-tc-fecha">
                {month.tc_brl_fecha
                  ? `al ${fmtFechaTc(month.tc_brl_fecha)}`
                  : tcSync?.loading
                    ? "Consultando…"
                    : "Sin cotización"}
              </span>
            </div>
          </div>
          <div className="pp-h">
            {tcSync?.error
              ? tcSync.error
              : "Automático desde Divisas · UYU y BRL → se consolidan en USD"}
          </div>
        </div>
      </section>

      <div className="pp-grid2">
        <div className="pp-col">
          <section className="pp-panel">
            <div className="pp-panel-h">
              <h3>Partidas</h3>
              <span className="pp-sp" />
              {!lockB ? (
                <button
                  type="button"
                  className="pp-btn pp-btn--primary"
                  onClick={() => {
                    const id = onAddItem();
                    requestAnimationFrame(() => {
                      document.getElementById(`pp-${id}-rubro`)?.focus();
                    });
                  }}
                >
                  + Agregar partida
                </button>
              ) : null}
              {!lockB && month.items.length > 1 ? (
                <button
                  type="button"
                  className="pp-btn"
                  onClick={() => {
                    onSort();
                    toastInfo("Partidas ordenadas por fecha");
                  }}
                >
                  Ordenar por fecha
                </button>
              ) : null}
              {!lockB && hasPrev ? (
                <button type="button" className="pp-btn" onClick={() => void handleCopyPrev()}>
                  Copiar mes anterior
                </button>
              ) : null}
              {month.items.length ? (
                <button type="button" className="pp-btn" onClick={() => void copyExcel()}>
                  Copiar para Excel
                </button>
              ) : null}
            </div>

            {month.items.length === 0 ? (
              <div className="pp-empty">
                <strong>{monthLabel(ym)} todavía no tiene partidas</strong>
                <p>Agregá los pagos que esperás, o partí de la proyección del mes anterior.</p>
                <div className="pp-empty-acts">
                  {!lockB ? (
                    <button
                      type="button"
                      className="pp-btn pp-btn--primary"
                      onClick={() => onAddItem()}
                    >
                      + Agregar partida
                    </button>
                  ) : null}
                  {!lockB && hasPrev ? (
                    <button type="button" className="pp-btn" onClick={() => void handleCopyPrev()}>
                      Copiar {monthLabel(prev)}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : (
              <div className="pp-tscroll">
                <table className="pp-plan">
                  <colgroup>
                    <col className="pp-col-rubro" />
                    <col className="pp-col-detalle" />
                    <col className="pp-col-fecha" />
                    <col className="pp-col-monto" />
                    <col className="pp-col-monto" />
                    <col className="pp-col-estado" />
                    <col className="pp-col-x" />
                  </colgroup>
                  <thead>
                    <tr>
                      <th>Rubro</th>
                      <th>Detalle</th>
                      <th>Fecha estimada</th>
                      <th className="r">Presupuesto USD</th>
                      <th className="r">Real USD</th>
                      <th>Estado</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {month.items.map((it) => {
                      const r = rubroById(it.rubro);
                      const f = it.fecha || { m: "sin" as FechaModo };
                      const detallePendiente = !String(it.concepto ?? "").trim();
                      const dia1Pendiente = f.m !== "sin" && f.d1 == null;
                      const dia2Pendiente = f.m === "rango" && f.d2 == null;
                      const montoPendiente = it.monto == null;
                      const realPendiente = it.real == null;
                      return (
                        <tr key={it.id} className={it.pagado ? "paid" : undefined}>
                          <td>
                            <div className="pp-rub">
                              <span
                                className="pp-sw"
                                style={{
                                  background: r?.color || "var(--pp-line-strong)",
                                }}
                              />
                              <RubroSelect
                                value={it.rubro}
                                rubros={store.config.rubros}
                                disabled={lockB}
                                onChange={(v) => onUpdateItem(it.id, { rubro: v })}
                                onNew={() => askNewRubro(it.id)}
                              />
                            </div>
                          </td>
                          <td>
                            <input
                              id={`pp-${it.id}-concepto`}
                              className={`pp-cell${detallePendiente ? " pp-cell--pendiente" : ""}`}
                              disabled={lockB}
                              defaultValue={it.concepto}
                              placeholder="Completar"
                              title={detallePendiente ? "Completá el detalle" : undefined}
                              key={`c-${it.id}-${it.concepto}`}
                              onBlur={(e) =>
                                onUpdateItem(it.id, { concepto: e.target.value })
                              }
                            />
                          </td>
                          <td>
                            <div className="pp-fecha">
                              <select
                                className="pp-cell pp-fecha-modo"
                                disabled={lockB}
                                value={f.m}
                                aria-label="Modo de fecha"
                                onChange={(e) =>
                                  onUpdateItem(it.id, {
                                    fecha: {
                                      ...f,
                                      m: e.target.value as FechaModo,
                                    },
                                  })
                                }
                              >
                                {FECHA_MODOS.map(([v, l]) => (
                                  <option key={v} value={v}>
                                    {l}
                                  </option>
                                ))}
                              </select>
                              {f.m !== "sin" ? (
                                <span className="pp-fecha-dias">
                                  <input
                                    className={`pp-cell pp-day${dia1Pendiente ? " pp-cell--pendiente" : ""}`}
                                    inputMode="numeric"
                                    disabled={lockB}
                                    defaultValue={f.d1 ?? ""}
                                    placeholder="día"
                                    aria-label="Día"
                                    title={dia1Pendiente ? "Completá el día" : undefined}
                                    key={`d1-${it.id}-${f.d1 ?? ""}-${ym}`}
                                    onBlur={(e) => {
                                      const n = parseDayInput(e.target.value, maxDia);
                                      e.target.value = n != null ? String(n) : "";
                                      onUpdateItem(it.id, {
                                        fecha: {
                                          ...f,
                                          m: f.m === "sin" ? "exacta" : f.m,
                                          d1: n,
                                        },
                                      });
                                    }}
                                  />
                                  {f.m === "rango" ? (
                                    <>
                                      <span className="pp-dash">al</span>
                                      <input
                                        className={`pp-cell pp-day${dia2Pendiente ? " pp-cell--pendiente" : ""}`}
                                        inputMode="numeric"
                                        disabled={lockB}
                                        defaultValue={f.d2 ?? ""}
                                        placeholder="día"
                                        aria-label="Día hasta"
                                        title={dia2Pendiente ? "Completá el día hasta" : undefined}
                                        key={`d2-${it.id}-${f.d2 ?? ""}-${ym}`}
                                        onBlur={(e) => {
                                          const n = parseDayInput(e.target.value, maxDia);
                                          e.target.value = n != null ? String(n) : "";
                                          onUpdateItem(it.id, {
                                            fecha: {
                                              ...f,
                                              d2: n,
                                            },
                                          });
                                        }}
                                      />
                                    </>
                                  ) : null}
                                  <span className="pp-fecha-mes" title={`Mes del presupuesto: ${monthLabel(ym)}`}>
                                    /{mesNum}
                                  </span>
                                </span>
                              ) : null}
                            </div>
                          </td>
                          <td className="r">
                            <input
                              className={`pp-cell pp-amt${montoPendiente ? " pp-cell--pendiente" : ""}`}
                              inputMode="decimal"
                              disabled={lockB}
                              defaultValue={it.monto == null ? "" : fmtN(it.monto)}
                              placeholder="Completar"
                              title={montoPendiente ? "Completá el monto a mano" : undefined}
                              key={`m-${it.id}-${it.monto ?? "x"}`}
                              onBlur={(e) =>
                                onUpdateItem(it.id, {
                                  monto: parseNum(e.target.value),
                                  moneda: "USD",
                                  empresa: it.empresa || empresaFija || "",
                                })
                              }
                            />
                          </td>
                          <td className="r">
                            <input
                              className={`pp-cell pp-amt${realPendiente ? " pp-cell--pendiente" : ""}`}
                              inputMode="decimal"
                              disabled={lockAll}
                              defaultValue={it.real == null ? "" : fmtN(it.real)}
                              placeholder="Completar"
                              title={realPendiente ? "Completá el monto real a mano" : undefined}
                              key={`real-${it.id}-${it.real ?? "x"}`}
                              onBlur={(e) =>
                                onUpdateItem(it.id, { real: parseNum(e.target.value) })
                              }
                            />
                          </td>
                          <td>
                            <button
                              type="button"
                              className={`pp-pill${it.pagado ? " on" : ""}`}
                              disabled={lockAll}
                              onClick={() => {
                                const next = !it.pagado;
                                onUpdateItem(it.id, {
                                  pagado: next,
                                  real:
                                    next && it.real == null && it.monto != null
                                      ? it.monto
                                      : it.real,
                                });
                              }}
                            >
                              {it.pagado ? "Pagado" : "Pendiente"}
                            </button>
                          </td>
                          <td className="pp-td-x">
                            {!lockB ? (
                              <button
                                type="button"
                                className="pp-x"
                                aria-label="Eliminar partida"
                                title="Eliminar"
                                onClick={() => onDeleteItem(it.id)}
                              >
                                ×
                              </button>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td colSpan={3} className="pp-tfoot-label">
                        Total del mes
                      </td>
                      <td className="r">
                        <span className="pp-tot">{fmtUSD(t.pres)}</span>
                      </td>
                      <td className="r pp-num">{t.real ? fmtUSD(t.real) : "—"}</td>
                      <td colSpan={2} />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <section className="pp-panel">
            <div className="pp-panel-h">
              <h3>Notas del mes</h3>
            </div>
            <div className="pp-panel-b">
              <textarea
                className="pp-notes"
                disabled={lockAll}
                defaultValue={month.notas || ""}
                placeholder="Ej.: confirmar depósito bancario antes del día 1"
                key={`notas-${ym}`}
                onBlur={(e) => onPatchMonth({ notas: e.target.value })}
              />
              {!lockB &&
              store.config.months[store.config.months.length - 1] === ym &&
              !month.items.length &&
              store.config.months.length > 1 ? (
                <div style={{ marginTop: 10 }}>
                  <button
                    type="button"
                    className="pp-btn pp-btn--danger"
                    onClick={() => void handleRemoveMonth()}
                  >
                    Quitar {monthLabel(ym)} de la planificación
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>

        <aside className="pp-side">
          <section className="pp-panel">
            <div className="pp-panel-h">
              <h3>Salida de caja acumulada</h3>
            </div>
            <div className="pp-panel-b">
              <CashChart ym={ym} month={month} totals={t} />
              <div className="pp-q" style={{ marginTop: 12 }}>
                <div>
                  <div className="pp-k">1 al 15</div>
                  <div className="pp-qv">{fmtUSD(t.q[0], 0)}</div>
                </div>
                <div>
                  <div className="pp-k">16 al {daysIn(ym)}</div>
                  <div className="pp-qv">{fmtUSD(t.q[1], 0)}</div>
                </div>
                <div>
                  <div className="pp-k">Sin fecha</div>
                  <div className="pp-qv">{fmtUSD(t.q[2], 0)}</div>
                </div>
              </div>
            </div>
          </section>
          <section className="pp-panel">
            <div className="pp-panel-h">
              <h3>Por rubro</h3>
            </div>
            <div className="pp-panel-b">
              <div className="pp-bars">
                {byR.length === 0 ? (
                  <div className="pp-muted">Sin partidas todavía.</div>
                ) : (
                  byR.map(([id, v]) => {
                    const r = rubroById(id);
                    return (
                      <div className="pp-bar" key={id || "sin"}>
                        <div className="pp-bl">
                          <span>
                            <span
                              className="pp-sw"
                              style={{
                                background: r?.color || "var(--pp-line-strong)",
                              }}
                            />
                            {r?.name || "Sin rubro"}
                          </span>
                          <span className="pp-num">{fmtUSD(v, 0)}</span>
                        </div>
                        <div className="pp-bt">
                          <i
                            style={{
                              width: `${maxR ? Math.max(2, (v / maxR) * 100) : 0}%`,
                              background: r?.color || "var(--pp-line-strong)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}

export function sortItemsByFecha(a: ProyeccionItem, b: ProyeccionItem): number {
  return sortKey(a) - sortKey(b);
}
