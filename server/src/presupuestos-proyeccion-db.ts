import type { Db } from "./db/pg-client.js";
import * as authDb from "./auth-db.js";
import * as empresasCuenta from "./empresas-cuenta-db.js";

export type ProyeccionPermiso = "ver" | "editar";

export interface ProyeccionCompartido {
  id: number;
  nombre: string;
  permiso: ProyeccionPermiso;
}

export interface ProyeccionCompartidoInput {
  usuario_id: number;
  permiso: ProyeccionPermiso;
}

export interface ProyeccionPayload {
  config: unknown;
  months: unknown;
}

export interface ProyeccionRow {
  id: number;
  usuario_id: number;
  cuenta_id: number;
  titulo: string;
  autor_nombre: string;
  es_propia: boolean;
  puede_editar: boolean;
  compartidos_con: ProyeccionCompartido[];
  payload: ProyeccionPayload;
  creado_en: string;
  actualizado_en: string;
}

export interface ProyeccionResumen {
  id: number;
  usuario_id: number;
  titulo: string;
  autor_nombre: string;
  es_propia: boolean;
  puede_editar: boolean;
  compartidos_count: number;
  actualizado_en: string;
}

async function listUsuarioIdsCuenta(db: Db, cuentaId: number): Promise<number[]> {
  const cuenta = await empresasCuenta.getEmpresaCuentaById(db, cuentaId);
  const users = await authDb.listUsers(db, {
    empresa_id: cuentaId,
    incluir_admin_id: cuenta?.admin_user_id ?? null,
  });
  return users.map((u) => u.id);
}

export async function normalizeCompartidos(
  db: Db,
  ownerId: number,
  cuentaId: number | null,
  raw: ProyeccionCompartidoInput[] | undefined
): Promise<ProyeccionCompartidoInput[]> {
  if (!raw?.length) return [];
  if (cuentaId == null) {
    throw new Error("No se pudo compartir: tu usuario no está asociado a una cuenta.");
  }
  const allowed = new Set(await listUsuarioIdsCuenta(db, cuentaId));
  allowed.delete(ownerId);
  const unique: ProyeccionCompartidoInput[] = [];
  const seen = new Set<number>();
  for (const item of raw) {
    const uid = Number(item.usuario_id);
    if (!Number.isFinite(uid) || uid === ownerId || !allowed.has(uid) || seen.has(uid)) continue;
    seen.add(uid);
    unique.push({
      usuario_id: uid,
      permiso: item.permiso === "editar" ? "editar" : "ver",
    });
  }
  return unique;
}

/** @deprecated usar normalizeCompartidos */
export async function normalizeCompartidosIds(
  db: Db,
  ownerId: number,
  cuentaId: number | null,
  raw: number[] | undefined
): Promise<number[]> {
  const items = await normalizeCompartidos(
    db,
    ownerId,
    cuentaId,
    (raw ?? []).map((usuario_id) => ({ usuario_id, permiso: "ver" as const }))
  );
  return items.map((i) => i.usuario_id);
}

export async function initPresupuestosProyeccionTables(db: Db): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS PRESUPUESTOS_PROYECCION (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL UNIQUE REFERENCES USERS(id) ON DELETE CASCADE,
        cuenta_id INTEGER NOT NULL,
        titulo TEXT NOT NULL DEFAULT '',
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )`
    )
    .run();

  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS PRESUPUESTOS_PROYECCION_COMPARTIDOS (
        proyeccion_id INTEGER NOT NULL REFERENCES PRESUPUESTOS_PROYECCION(id) ON DELETE CASCADE,
        usuario_id INTEGER NOT NULL REFERENCES USERS(id) ON DELETE CASCADE,
        permiso TEXT NOT NULL DEFAULT 'ver',
        PRIMARY KEY (proyeccion_id, usuario_id)
      )`
    )
    .run();

  // Migración suave si la tabla ya existía sin columna permiso.
  try {
    await db
      .prepare(
        `ALTER TABLE PRESUPUESTOS_PROYECCION_COMPARTIDOS
         ADD COLUMN IF NOT EXISTS permiso TEXT NOT NULL DEFAULT 'ver'`
      )
      .run();
  } catch {
    /* ignore */
  }

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_pp_proyeccion_cuenta
       ON PRESUPUESTOS_PROYECCION(cuenta_id, usuario_id)`
    )
    .run();

  await db
    .prepare(
      `CREATE INDEX IF NOT EXISTS idx_pp_compartidos_usuario
       ON PRESUPUESTOS_PROYECCION_COMPARTIDOS(usuario_id, proyeccion_id)`
    )
    .run();
}

function parsePayload(raw: unknown): ProyeccionPayload {
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    return {
      config: obj.config ?? null,
      months: obj.months ?? {},
    };
  }
  if (typeof raw === "string") {
    try {
      return parsePayload(JSON.parse(raw));
    } catch {
      return { config: null, months: {} };
    }
  }
  return { config: null, months: {} };
}

async function loadCompartidosMap(
  db: Db,
  ids: number[]
): Promise<Map<number, ProyeccionCompartido[]>> {
  const map = new Map<number, ProyeccionCompartido[]>();
  if (!ids.length) return map;
  const placeholders = ids.map(() => "?").join(", ");
  const rows = (await db
    .prepare(
      `SELECT pc.proyeccion_id, u.id AS usuario_id, u.nombre, pc.permiso
       FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc
       JOIN USERS u ON u.id = pc.usuario_id
       WHERE pc.proyeccion_id IN (${placeholders})
       ORDER BY LOWER(u.nombre) ASC`
    )
    .all(...ids)) as Array<Record<string, unknown>>;
  for (const row of rows) {
    const pid = Number(row.proyeccion_id);
    const permisoRaw = String(row.permiso ?? "ver");
    const item: ProyeccionCompartido = {
      id: Number(row.usuario_id),
      nombre: String(row.nombre ?? "").trim() || "Usuario",
      permiso: permisoRaw === "editar" ? "editar" : "ver",
    };
    const list = map.get(pid) ?? [];
    list.push(item);
    map.set(pid, list);
  }
  return map;
}

async function syncCompartidos(
  db: Db,
  proyeccionId: number,
  items: ProyeccionCompartidoInput[]
): Promise<void> {
  await db
    .prepare(`DELETE FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS WHERE proyeccion_id = ?`)
    .run(proyeccionId);
  if (!items.length) return;
  const stmt = db.prepare(
    `INSERT INTO PRESUPUESTOS_PROYECCION_COMPARTIDOS (proyeccion_id, usuario_id, permiso)
     VALUES (?, ?, ?)
     ON CONFLICT (proyeccion_id, usuario_id) DO UPDATE SET permiso = EXCLUDED.permiso
     RETURNING proyeccion_id`
  );
  for (const it of items) {
    await stmt.run(proyeccionId, it.usuario_id, it.permiso === "editar" ? "editar" : "ver");
  }
}

function rowBase(
  row: Record<string, unknown>,
  viewerId: number,
  puedeEditarExtra = false
): Omit<ProyeccionRow, "compartidos_con" | "payload"> & { payload: ProyeccionPayload } {
  const ownerId = Number(row.usuario_id);
  return {
    id: Number(row.id),
    usuario_id: ownerId,
    cuenta_id: Number(row.cuenta_id),
    titulo: String(row.titulo ?? "").trim(),
    autor_nombre: String(row.autor_nombre ?? "").trim() || "Usuario",
    es_propia: ownerId === viewerId,
    puede_editar: ownerId === viewerId || puedeEditarExtra,
    payload: parsePayload(row.payload),
    creado_en: String(row.creado_en ?? ""),
    actualizado_en: String(row.actualizado_en ?? ""),
  };
}

const VISIBLE_WHERE = `(
  p.usuario_id = ?
  OR (
    p.cuenta_id = ?
    AND EXISTS (
      SELECT 1 FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc
      WHERE pc.proyeccion_id = p.id AND pc.usuario_id = ?
    )
  )
)`;

export async function listProyeccionesVisibles(
  db: Db,
  viewerId: number,
  cuentaId: number | null
): Promise<ProyeccionResumen[]> {
  if (cuentaId == null) {
    const own = (await db
      .prepare(
        `SELECT p.id, p.usuario_id, p.titulo, p.actualizado_en, u.nombre AS autor_nombre,
                (SELECT COUNT(*)::int FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc WHERE pc.proyeccion_id = p.id) AS compartidos_count
         FROM PRESUPUESTOS_PROYECCION p
         JOIN USERS u ON u.id = p.usuario_id
         WHERE p.usuario_id = ?
         ORDER BY p.actualizado_en DESC`
      )
      .all(viewerId)) as Array<Record<string, unknown>>;
    return own.map((row) => ({
      id: Number(row.id),
      usuario_id: Number(row.usuario_id),
      titulo: String(row.titulo ?? "").trim() || "Mi proyección",
      autor_nombre: String(row.autor_nombre ?? "").trim() || "Usuario",
      es_propia: true,
      puede_editar: true,
      compartidos_count: Number(row.compartidos_count ?? 0),
      actualizado_en: String(row.actualizado_en ?? ""),
    }));
  }

  const rows = (await db
    .prepare(
      `SELECT p.id, p.usuario_id, p.titulo, p.actualizado_en, u.nombre AS autor_nombre,
              (SELECT COUNT(*)::int FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc WHERE pc.proyeccion_id = p.id) AS compartidos_count,
              (SELECT pc.permiso FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc
                WHERE pc.proyeccion_id = p.id AND pc.usuario_id = ?) AS mi_permiso
       FROM PRESUPUESTOS_PROYECCION p
       JOIN USERS u ON u.id = p.usuario_id
       WHERE ${VISIBLE_WHERE}
       ORDER BY CASE WHEN p.usuario_id = ? THEN 0 ELSE 1 END, p.actualizado_en DESC`
    )
    .all(viewerId, viewerId, cuentaId, viewerId, viewerId)) as Array<Record<string, unknown>>;

  return rows.map((row) => {
    const ownerId = Number(row.usuario_id);
    const esPropia = ownerId === viewerId;
    return {
      id: Number(row.id),
      usuario_id: ownerId,
      titulo: String(row.titulo ?? "").trim() || (esPropia ? "Mi proyección" : "Proyección"),
      autor_nombre: String(row.autor_nombre ?? "").trim() || "Usuario",
      es_propia: esPropia,
      puede_editar: esPropia || String(row.mi_permiso ?? "") === "editar",
      compartidos_count: Number(row.compartidos_count ?? 0),
      actualizado_en: String(row.actualizado_en ?? ""),
    };
  });
}

export async function getProyeccionVisible(
  db: Db,
  id: number,
  viewerId: number,
  cuentaId: number | null
): Promise<ProyeccionRow | null> {
  const row = (await db
    .prepare(
      `SELECT p.id, p.usuario_id, p.cuenta_id, p.titulo, p.payload, p.creado_en, p.actualizado_en,
              u.nombre AS autor_nombre
       FROM PRESUPUESTOS_PROYECCION p
       JOIN USERS u ON u.id = p.usuario_id
       WHERE p.id = ?
         AND (
           p.usuario_id = ?
           OR (
             p.cuenta_id = ?
             AND EXISTS (
               SELECT 1 FROM PRESUPUESTOS_PROYECCION_COMPARTIDOS pc
               WHERE pc.proyeccion_id = p.id AND pc.usuario_id = ?
             )
           )
         )
       LIMIT 1`
    )
    .get(id, viewerId, cuentaId ?? -1, viewerId)) as Record<string, unknown> | undefined;

  if (!row) return null;
  const map = await loadCompartidosMap(db, [Number(row.id)]);
  const compartidos = map.get(Number(row.id)) ?? [];
  const share = compartidos.find((c) => c.id === viewerId);
  const base = rowBase(row, viewerId, share?.permiso === "editar");
  return {
    ...base,
    compartidos_con: compartidos,
  };
}

export async function getOrCreateMia(
  db: Db,
  ownerId: number,
  cuentaId: number | null,
  defaultPayload: ProyeccionPayload,
  defaultTitulo: string
): Promise<ProyeccionRow> {
  if (cuentaId == null) {
    throw new Error("Tu usuario no está asociado a una cuenta.");
  }

  const existing = (await db
    .prepare(
      `SELECT p.id, p.usuario_id, p.cuenta_id, p.titulo, p.payload, p.creado_en, p.actualizado_en,
              u.nombre AS autor_nombre
       FROM PRESUPUESTOS_PROYECCION p
       JOIN USERS u ON u.id = p.usuario_id
       WHERE p.usuario_id = ?
       LIMIT 1`
    )
    .get(ownerId)) as Record<string, unknown> | undefined;

  if (existing) {
    const base = rowBase(existing, ownerId);
    const map = await loadCompartidosMap(db, [base.id]);
    return { ...base, compartidos_con: map.get(base.id) ?? [] };
  }

  const inserted = (await db
    .prepare(
      `INSERT INTO PRESUPUESTOS_PROYECCION (usuario_id, cuenta_id, titulo, payload)
       VALUES (?, ?, ?, ?::jsonb)
       RETURNING id, usuario_id, cuenta_id, titulo, payload, creado_en, actualizado_en`
    )
    .get(
      ownerId,
      cuentaId,
      defaultTitulo.slice(0, 200),
      JSON.stringify(defaultPayload)
    )) as Record<string, unknown>;

  const withName = {
    ...inserted,
    autor_nombre: "",
  };
  const user = (await db
    .prepare(`SELECT nombre FROM USERS WHERE id = ?`)
    .get(ownerId)) as { nombre?: string } | undefined;
  withName.autor_nombre = String(user?.nombre ?? "").trim();

  const base = rowBase(withName, ownerId);
  return { ...base, compartidos_con: [] };
}

export async function saveMiaPayload(
  db: Db,
  ownerId: number,
  cuentaId: number | null,
  payload: ProyeccionPayload,
  titulo?: string
): Promise<ProyeccionRow> {
  if (cuentaId == null) {
    throw new Error("Tu usuario no está asociado a una cuenta.");
  }

  const existing = await getOrCreateMia(db, ownerId, cuentaId, payload, titulo || "Mi proyección");

  await db
    .prepare(
      `UPDATE PRESUPUESTOS_PROYECCION
       SET payload = ?::jsonb,
           titulo = COALESCE(NULLIF(?, ''), titulo),
           actualizado_en = NOW()
       WHERE id = ? AND usuario_id = ?`
    )
    .run(
      JSON.stringify(payload),
      (titulo ?? "").trim().slice(0, 200),
      existing.id,
      ownerId
    );

  const updated = await getProyeccionVisible(db, existing.id, ownerId, cuentaId);
  if (!updated) throw new Error("No se pudo guardar la proyección");
  return updated;
}

export async function setMiaCompartidos(
  db: Db,
  ownerId: number,
  cuentaId: number | null,
  compartidosCon: ProyeccionCompartidoInput[]
): Promise<ProyeccionRow> {
  if (cuentaId == null) {
    throw new Error("Tu usuario no está asociado a una cuenta.");
  }
  const existing = await getOrCreateMia(
    db,
    ownerId,
    cuentaId,
    { config: null, months: {} },
    "Mi proyección"
  );
  const items = await normalizeCompartidos(db, ownerId, cuentaId, compartidosCon);
  await syncCompartidos(db, existing.id, items);
  const updated = await getProyeccionVisible(db, existing.id, ownerId, cuentaId);
  if (!updated) throw new Error("No se pudo actualizar la visibilidad");
  return updated;
}

export async function saveProyeccionSiPuedeEditar(
  db: Db,
  proyeccionId: number,
  viewerId: number,
  cuentaId: number | null,
  payload: ProyeccionPayload,
  titulo?: string
): Promise<ProyeccionRow> {
  const current = await getProyeccionVisible(db, proyeccionId, viewerId, cuentaId);
  if (!current) throw new Error("Proyección no encontrada o sin permiso");
  if (!current.puede_editar) throw new Error("No tenés permiso para modificar esta proyección");

  await db
    .prepare(
      `UPDATE PRESUPUESTOS_PROYECCION
       SET payload = ?::jsonb,
           titulo = COALESCE(NULLIF(?, ''), titulo),
           actualizado_en = NOW()
       WHERE id = ?`
    )
    .run(
      JSON.stringify(payload),
      (titulo ?? "").trim().slice(0, 200),
      proyeccionId
    );

  const updated = await getProyeccionVisible(db, proyeccionId, viewerId, cuentaId);
  if (!updated) throw new Error("No se pudo guardar la proyección");
  return updated;
}
