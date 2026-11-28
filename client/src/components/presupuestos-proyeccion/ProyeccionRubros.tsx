import { useState, type FormEvent } from "react";
import { toastSuccess } from "../../utils/toast";
import type { ProyeccionStore } from "./types";
import { fmtUSD, itemUSD } from "./utils";

interface Props {
  store: ProyeccionStore;
  onAdd: (name: string) => string;
  onRename: (id: string, name: string) => void;
  onCycleColor: (id: string) => void;
  onToggleArch: (id: string) => void;
  onMoveUp: (id: string) => void;
  onDelete: (id: string) => void;
}

function rubroUse(store: ProyeccionStore, id: string): { n: number; v: number } {
  let n = 0;
  let v = 0;
  for (const ym of Object.keys(store.months)) {
    const m = store.months[ym];
    for (const it of m.items || []) {
      if (it.rubro === id) {
        n += 1;
        v += itemUSD(it, m);
      }
    }
  }
  return { n, v };
}

export default function ProyeccionRubros({
  store,
  onAdd,
  onRename,
  onCycleColor,
  onToggleArch,
  onMoveUp,
  onDelete,
}: Props) {
  const [nuevo, setNuevo] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = nuevo.trim();
    if (!v) return;
    onAdd(v);
    setNuevo("");
    toastSuccess(`Rubro “${v}” agregado`);
  };

  return (
    <div className="pp-rubros">
      <div className="pp-mhead">
        <div>
          <h2>Rubros</h2>
          <div className="pp-sub">
            Los rubros archivados no aparecen al cargar partidas nuevas, pero se
            conservan en los meses donde ya se usaron.
          </div>
        </div>
      </div>

      <section className="pp-panel">
        <div className="pp-rlist">
          {store.config.rubros.map((r, i) => {
            const u = rubroUse(store, r.id);
            return (
              <div
                key={r.id}
                className={`pp-rrow${r.archived ? " arch" : ""}`}
              >
                <button
                  type="button"
                  className="pp-swb"
                  style={{ background: r.color }}
                  title="Cambiar color"
                  aria-label={`Cambiar color de ${r.name}`}
                  onClick={() => onCycleColor(r.id)}
                />
                <input
                  className="pp-cell"
                  defaultValue={r.name}
                  key={`${r.id}-${r.name}`}
                  onBlur={(e) => {
                    const v = e.target.value.trim();
                    if (v) onRename(r.id, v);
                    else e.target.value = r.name;
                  }}
                />
                <span className="pp-meta">
                  {u.n} partida{u.n === 1 ? "" : "s"}
                </span>
                <span className="pp-meta pp-num">{fmtUSD(u.v, 0)}</span>
                <span className="pp-rrow-acts">
                  <button
                    type="button"
                    className="pp-btn pp-btn--ghost"
                    title="Subir"
                    aria-label="Subir"
                    disabled={i === 0}
                    onClick={() => onMoveUp(r.id)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="pp-btn pp-btn--ghost"
                    onClick={() => onToggleArch(r.id)}
                  >
                    {r.archived ? "Reactivar" : "Archivar"}
                  </button>
                  {!u.n ? (
                    <button
                      type="button"
                      className="pp-btn pp-btn--ghost pp-btn--danger"
                      onClick={() => {
                        onDelete(r.id);
                        toastSuccess(`Se eliminó “${r.name}”`);
                      }}
                    >
                      Eliminar
                    </button>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
        <form className="pp-radd" onSubmit={submit}>
          <input
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            placeholder="Nuevo rubro, ej.: Semillas y pasturas"
            autoComplete="off"
          />
          <button type="submit" className="pp-btn pp-btn--primary">
            Agregar rubro
          </button>
        </form>
      </section>
    </div>
  );
}
