import { useCallback, useEffect, useMemo, useState } from "react";
import {
  fetchPresupuestoProyeccionMia,
  fetchUsuariosMiCuenta,
  setPresupuestoProyeccionCompartidos,
  type ProyeccionCompartidoUsuario,
  type ProyeccionPermiso,
} from "../../api";
import type { AuthUser } from "../../types";
import { canManageProyeccionVisibilidad } from "../../utils/auth-permissions";
import UserAvatar from "../UserAvatar";

interface Props {
  apiOnline: boolean;
  currentUser: AuthUser;
  onError?: (msg: string) => void;
}

type PermisoMap = Record<number, ProyeccionPermiso | null>;

function resumenPartes(compartidos: ProyeccionCompartidoUsuario[]): string {
  const viewers = compartidos.filter((c) => c.permiso === "ver").map((c) => c.nombre);
  const editors = compartidos.filter((c) => c.permiso === "editar").map((c) => c.nombre);
  const parts: string[] = [];
  if (viewers.length) parts.push(`ven ${viewers.join(", ")}`);
  if (editors.length) parts.push(`modifican ${editors.join(", ")}`);
  return parts.join(" · ");
}

export default function ProyeccionCompartirBanner({
  apiOnline,
  currentUser,
  onError,
}: Props) {
  const puedeGestionar = canManageProyeccionVisibilidad(currentUser);
  const [open, setOpen] = useState(false);
  const [miembros, setMiembros] = useState<AuthUser[]>([]);
  const [compartidos, setCompartidos] = useState<ProyeccionCompartidoUsuario[]>([]);
  const [draft, setDraft] = useState<PermisoMap>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const equipo = useMemo(
    () =>
      miembros.filter(
        (m) => m.activo !== false && m.id !== currentUser.id
      ),
    [miembros, currentUser.id]
  );

  const load = useCallback(async () => {
    if (!apiOnline || !puedeGestionar) {
      setMiembros([]);
      setCompartidos([]);
      return;
    }
    setLoading(true);
    try {
      const mia = await fetchPresupuestoProyeccionMia();
      setCompartidos(mia.compartidos_con ?? []);
      const map: PermisoMap = {};
      for (const c of mia.compartidos_con ?? []) {
        map[c.id] = c.permiso;
      }
      setDraft(map);

      if (puedeGestionar) {
        const users = await fetchUsuariosMiCuenta();
        setMiembros(users);
      } else {
        setMiembros([]);
      }
    } catch (e) {
      onError?.(
        e instanceof Error ? e.message : "No se pudo cargar quién tiene acceso"
      );
    } finally {
      setLoading(false);
    }
  }, [apiOnline, onError, puedeGestionar]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!open) return;
    void load();
  }, [open, load]);

  const setPermiso = (userId: number, permiso: ProyeccionPermiso | null) => {
    setDraft((prev) => {
      const next = { ...prev };
      if (permiso == null) delete next[userId];
      else next[userId] = permiso;
      return next;
    });
  };

  const guardar = async () => {
    if (!apiOnline || saving || !puedeGestionar) return;
    setSaving(true);
    try {
      const payload = Object.entries(draft)
        .filter(([, p]) => p === "ver" || p === "editar")
        .map(([id, permiso]) => ({
          usuario_id: Number(id),
          permiso: permiso as ProyeccionPermiso,
        }));
      const updated = await setPresupuestoProyeccionCompartidos(payload);
      setCompartidos(updated.compartidos_con ?? []);
      setOpen(false);
    } catch (e) {
      onError?.(
        e instanceof Error ? e.message : "No se pudo guardar los permisos"
      );
    } finally {
      setSaving(false);
    }
  };

  // Solo los administradores ven y gestionan quién accede a su proyección.
  if (!puedeGestionar) return null;

  const partes = resumenPartes(compartidos);
  const canShare = apiOnline && (equipo.length > 0 || compartidos.length > 0);

  return (
    <div className={`pp-banner pp-banner--soft${open ? " pp-banner--open" : ""}`}>
      <div className="pp-banner-row">
        <p className="pp-banner-text">
          {compartidos.length === 0 ? (
            <>
              Proyección personal de <strong>{currentUser.nombre}</strong>
              {puedeGestionar
                ? ": solo vos ves y editás. Como administrador podés elegir quién más ve o modifica."
                : ": solo vos ves y editás. El administrador elige quién más puede ver el contenido."}
            </>
          ) : (
            <>
              Proyección de <strong>{currentUser.nombre}</strong>: {partes}.
              {!puedeGestionar
                ? " El administrador define quién ve este contenido."
                : null}
            </>
          )}
        </p>
        {apiOnline && puedeGestionar ? (
          <button
            type="button"
            className="pp-banner-share-btn"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            disabled={loading && !open}
          >
            {open ? "Cerrar" : "Elegir quién ve"}
          </button>
        ) : apiOnline ? (
          <span className="pp-banner-offline">Solo administradores eligen quién ve</span>
        ) : (
          <span className="pp-banner-offline">Sin conexión: solo en este dispositivo</span>
        )}
      </div>

      {open && puedeGestionar ? (
        <div className="pp-share-panel" role="group" aria-label="Quién ve la proyección">
          <p className="pp-share-hint">
            Como administrador, elegí quién de la cuenta puede ver o modificar esta proyección.
          </p>
          {!canShare && !loading ? (
            <p className="pp-share-empty">
              No hay otros usuarios en tu cuenta para compartir esta proyección.
            </p>
          ) : (
            <>
              <div className="pp-share-head">
                <span>Persona</span>
                <span>Ve</span>
                <span>Modifica</span>
              </div>
              <ul className="pp-share-list">
                {equipo.map((m) => {
                  const permiso = draft[m.id] ?? null;
                  const ve = permiso === "ver" || permiso === "editar";
                  const edita = permiso === "editar";
                  return (
                    <li key={m.id} className="pp-share-item">
                      <div className="pp-share-person">
                        <UserAvatar
                          nombre={m.nombre}
                          avatar={m.avatar}
                          size="sm"
                          className="pp-share-avatar"
                        />
                        <span className="pp-share-name">
                          {m.nombre}
                          {m.rol_label ? (
                            <span className="pp-share-rol">{m.rol_label}</span>
                          ) : null}
                        </span>
                      </div>
                      <label className="pp-share-check">
                        <input
                          type="checkbox"
                          checked={ve}
                          disabled={saving}
                          onChange={(e) => {
                            if (e.target.checked) setPermiso(m.id, edita ? "editar" : "ver");
                            else setPermiso(m.id, null);
                          }}
                          aria-label={`${m.nombre}: ve`}
                        />
                      </label>
                      <label className="pp-share-check">
                        <input
                          type="checkbox"
                          checked={edita}
                          disabled={saving}
                          onChange={(e) => {
                            if (e.target.checked) setPermiso(m.id, "editar");
                            else setPermiso(m.id, ve ? "ver" : null);
                          }}
                          aria-label={`${m.nombre}: modifica`}
                        />
                      </label>
                    </li>
                  );
                })}
              </ul>
              <div className="pp-share-actions">
                <button
                  type="button"
                  className="pp-btn"
                  disabled={saving}
                  onClick={() => setOpen(false)}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="pp-btn pp-btn--primary"
                  disabled={saving || loading}
                  onClick={() => void guardar()}
                >
                  {saving ? "Guardando…" : "Guardar quién ve"}
                </button>
              </div>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
