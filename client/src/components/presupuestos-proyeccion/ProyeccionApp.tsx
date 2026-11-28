import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  fetchEmpresasOperativas,
  fetchPresupuestoProyeccionMia,
  fetchTipoCambioParaFecha,
  savePresupuestoProyeccionMia,
} from "../../api";
import type { AuthUser } from "../../types";
import { toastError, toastSuccess } from "../../utils/toast";
import ProyeccionAnual from "./ProyeccionAnual";
import ProyeccionCompartirBanner from "./ProyeccionCompartirBanner";
import ProyeccionMes, { sortItemsByFecha } from "./ProyeccionMes";
import ProyeccionRubros from "./ProyeccionRubros";
import { storeFromServerPayload, storeIsEmpty } from "./storage";
import { useProyeccionState } from "./useProyeccionState";
import {
  fechaTcParaMes,
  fmtUSD,
  monthLabel,
  monthShort,
  prevYM,
  totals,
  ymParts,
} from "./utils";

interface Props {
  apiOnline: boolean;
  currentUser: AuthUser;
  empresaNombre: string;
  /** Empresa de sesión individual (si hay una sola activa). */
  empresaSesion?: string;
}

export default function ProyeccionApp({
  apiOnline,
  currentUser,
  empresaNombre,
  empresaSesion = "",
}: Props) {
  const state = useProyeccionState(currentUser.id, empresaNombre, {
    syncServer: apiOnline,
  });
  const [empresas, setEmpresas] = useState<string[]>([]);
  const [tcSync, setTcSync] = useState<{ loading: boolean; error: string | null }>({
    loading: false,
    error: null,
  });
  const hydratedRef = useRef(false);

  useEffect(() => {
    if (!apiOnline) {
      setEmpresas([]);
      return;
    }
    let cancelled = false;
    fetchEmpresasOperativas()
      .then((list) => {
        if (!cancelled) setEmpresas(list);
      })
      .catch(() => {
        if (!cancelled) setEmpresas([]);
      });
    return () => {
      cancelled = true;
    };
  }, [apiOnline]);

  const {
    store,
    vista,
    setVista,
    cur,
    openMonth,
    saveState,
    lastDeleted,
    replaceStore,
    setEmpresa,
    setMonthStatus,
    patchMonth,
    addMonth,
    removeMonth,
    addItem,
    updateItem,
    deleteItem,
    undoDelete,
    sortItems,
    copyFromMonth,
    addRubro,
    patchRubro,
    moveRubroUp,
    deleteRubro,
    cycleRubroColor,
    rubroById,
  } = state;

  /** Sincroniza local ↔ servidor para que quien tenga permiso vea los mismos datos. */
  useEffect(() => {
    if (!apiOnline || hydratedRef.current) return;
    let cancelled = false;
    hydratedRef.current = true;
    void (async () => {
      try {
        const mia = await fetchPresupuestoProyeccionMia();
        if (cancelled) return;
        const fromServer = storeFromServerPayload(mia.payload, empresaNombre);
        if (fromServer && !storeIsEmpty(fromServer)) {
          replaceStore(fromServer, { persist: false });
          return;
        }
        const local = store;
        if (!storeIsEmpty(local)) {
          await savePresupuestoProyeccionMia(
            { config: local.config, months: local.months },
            local.config.empresa
          );
        }
      } catch {
        /* offline / sin cuenta: se queda en localStorage */
      }
    })();
    return () => {
      cancelled = true;
    };
    // Solo al montar / conectar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [apiOnline]);

  /** TC automático desde Divisas (UYU_USD / BRL_USD) al abrir cada mes. */
  useEffect(() => {
    if (!apiOnline || vista !== "mes" || !cur) return;
    let cancelled = false;
    const fecha = fechaTcParaMes(cur);
    setTcSync({ loading: true, error: null });

    Promise.all([
      fetchTipoCambioParaFecha("UYU_USD", fecha),
      fetchTipoCambioParaFecha("BRL_USD", fecha),
    ])
      .then(([uyu, brl]) => {
        if (cancelled) return;
        const patch: {
          tc_uyu?: number | null;
          tc_brl?: number | null;
          tc_uyu_fecha?: string | null;
          tc_brl_fecha?: string | null;
        } = {};
        if (uyu && uyu.valor > 0) {
          patch.tc_uyu = uyu.valor;
          patch.tc_uyu_fecha = uyu.fecha_tc;
        } else {
          patch.tc_uyu = null;
          patch.tc_uyu_fecha = null;
        }
        if (brl && brl.valor > 0) {
          patch.tc_brl = brl.valor;
          patch.tc_brl_fecha = brl.fecha_tc;
        } else {
          patch.tc_brl = null;
          patch.tc_brl_fecha = null;
        }
        patchMonth(cur, patch);
        const missing =
          !(uyu && uyu.valor > 0) && !(brl && brl.valor > 0)
            ? "Sin cotizaciones en Divisas para este mes"
            : null;
        setTcSync({ loading: false, error: missing });
      })
      .catch(() => {
        if (!cancelled) {
          setTcSync({
            loading: false,
            error: "No se pudo leer Divisas. Revisá la conexión o importá cotizaciones.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [apiOnline, vista, cur, patchMonth]);

  const monthsNavRef = useRef<HTMLElement>(null);
  const scrolledRef = useRef(false);

  useEffect(() => {
    if (scrolledRef.current || vista !== "mes") return;
    scrolledRef.current = true;
    const nav = monthsNavRef.current;
    const curBtn = nav?.querySelector<HTMLElement>('[aria-current="true"]');
    if (nav && curBtn) nav.scrollLeft = curBtn.offsetLeft - 60;
  }, [vista, cur]);

  const saveLabel =
    saveState === "saving"
      ? "Guardando…"
      : saveState === "error"
        ? "No se pudo guardar"
        : apiOnline
          ? "Guardado"
          : "Guardado en este dispositivo";

  return (
    <div className="pp-app">
      <header className="pp-top">
        <div className="pp-top-row">
          <div className="pp-brand">
            <h1>Presupuestos</h1>
            <input
              className="pp-empresa"
              aria-label="Nombre de la proyección"
              defaultValue={store.config.empresa}
              key={store.config.empresa}
              style={{
                width: `${Math.max(5, (store.config.empresa || "").length + 1)}ch`,
              }}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.width = `${Math.max(5, el.value.length + 1)}ch`;
              }}
              onBlur={(e) => setEmpresa(e.target.value)}
            />
          </div>
          <div className="pp-views" role="group" aria-label="Vista">
            {(
              [
                ["mes", "Mes"],
                ["anual", "Resumen anual"],
                ["rubros", "Rubros"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={vista === id}
                onClick={() => setVista(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <div
            className={`pp-save${saveState === "saving" ? " busy" : ""}${saveState === "error" ? " err" : ""}`}
          >
            <span className="pp-dot" />
            <span>{saveLabel}</span>
          </div>
        </div>

        <nav className="pp-months" ref={monthsNavRef} aria-label="Meses">
          {(() => {
            let lastY: number | null = null;
            const nodes: ReactNode[] = [];
            for (const ym of store.config.months) {
              const { y } = ymParts(ym);
              if (y !== lastY) {
                nodes.push(
                  <span key={`y-${y}`} className="pp-yr-sep">
                    {y}
                  </span>
                );
                lastY = y;
              }
              const m = store.months[ym];
              const t = m ? totals(store, ym).pres : 0;
              const st = m?.status || "borrador";
              nodes.push(
                <button
                  key={ym}
                  type="button"
                  className="pp-mtab"
                  aria-current={vista === "mes" && cur === ym ? "true" : undefined}
                  onClick={() => openMonth(ym)}
                >
                  <span className="pp-ml">
                    <span className={`pp-st ${st}`} title={st} />
                    {monthShort(ym)}
                  </span>
                  <span className="pp-mt pp-num">{t ? fmtUSD(t, 0) : "—"}</span>
                </button>
              );
            }
            nodes.push(
              <button
                key="add"
                type="button"
                className="pp-mtab pp-mtab--add"
                title="Agregar el mes siguiente"
                onClick={() => {
                  const added = addMonth();
                  if (added) {
                    toastSuccess(`Se agregó ${monthLabel(added)}`);
                    requestAnimationFrame(() => {
                      const nav = monthsNavRef.current;
                      if (nav) nav.scrollLeft = nav.scrollWidth;
                    });
                  }
                }}
              >
                + Mes
              </button>
            );
            return nodes;
          })()}
        </nav>
      </header>

      {lastDeleted ? (
        <div className="pp-undo-banner" role="status">
          <span>Partida eliminada.</span>
          <button
            type="button"
            className="pp-btn pp-btn--primary"
            onClick={() => {
              undoDelete();
              toastSuccess("Partida restaurada");
            }}
          >
            Deshacer
          </button>
        </div>
      ) : null}

      <ProyeccionCompartirBanner
        apiOnline={apiOnline}
        currentUser={currentUser}
        onError={(msg) => toastError(msg)}
      />

      <main className="pp-main">
        {vista === "anual" ? (
          <ProyeccionAnual store={store} onOpenMonth={openMonth} />
        ) : vista === "rubros" ? (
          <ProyeccionRubros
            store={store}
            onAdd={addRubro}
            onRename={(id, name) => patchRubro(id, { name })}
            onCycleColor={cycleRubroColor}
            onToggleArch={(id) => {
              const r = rubroById(id);
              if (r) patchRubro(id, { archived: !r.archived });
            }}
            onMoveUp={moveRubroUp}
            onDelete={deleteRubro}
          />
        ) : (
          <ProyeccionMes
            store={store}
            ym={cur}
            empresas={empresas}
            empresaSesion={empresaSesion}
            rubroById={rubroById}
            onStatus={(s) => setMonthStatus(cur, s)}
            onPatchMonth={(p) => patchMonth(cur, p)}
            tcSync={tcSync}
            onAddItem={() =>
              addItem(cur, {
                empresa:
                  empresaSesion ||
                  (empresas.length === 1 ? empresas[0] : ""),
              })
            }
            onUpdateItem={(id, patch) => updateItem(cur, id, patch)}
            onDeleteItem={(id) => deleteItem(cur, id)}
            onSort={() => sortItems(cur, sortItemsByFecha)}
            onCopyPrev={() => copyFromMonth(cur, prevYM(cur))}
            onRemoveMonth={() => removeMonth(cur)}
            onAddRubro={addRubro}
          />
        )}
      </main>
    </div>
  );
}
