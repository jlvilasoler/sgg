import type {
  Catalogos,
  IngresoVenta,
  IngresoVentaForm,
  ParDivisa,
  Presupuesto,
  PresupuestoDocumentoAdjunto,
  PresupuestoFacturaParaNc,
  PresupuestoForm,
  GastoAutomatizacion,
  GastoAutoPendiente,
  GastoAutomatizacionInput,
  CreateGastoAutomatizacionInput,
  Proveedor,
  ProveedorForm,
  ProveedorRubroClasificacionInput,
  ClasificacionResultado,
  Rubro,
  RubroForm,
  SubRubro,
  SubRubroForm,
  SubRubroItem,
  RubroVinculoMapaItem,
  Funcionario,
  FuncionarioForm,
  ResumenPagosFuncionario,
  RrhhDashboardData,
  Responsable,
  ResponsableForm,
  ResumenEmpresa,
  ResumenRubro,
  ResumenEmpresaRubro,
  EstadoFinancieroRubro,
  EstadoFinancieroMes,
  EstadoResultados,
  GastosProveedoresReport,
  TipoCambio,
  TipoCambioForm,
  VentaAgriculturaRow,
  VentaAgriculturaRealInput,
  VentaArrendamientoRow,
  VentaArrendamientoRealInput,
  DivisaIndicadores,
  PrecioGanado,
  SemanaPreciosGanado,
  PrecioGanadoResumenLocal,
  SegmentoPreciosGanado,
  SimuladorVentaTipo,
  SimuladorVentaGanadoRow,
  SimuladorVentaDispositivoRow,
  SimuladorVentaAuditoriaRow,
  SimuladorVentaAuditoriaTipo,
  SimuladorVentaAuditoriaDetalle,
  SimuladorPreciosReferencia,
  SimuladorModoKg,
  SimuladorVentaRealInput,
  StockGanaderoLote,
  StockGanaderoRegistro,
  StockGanaderoEstadisticas,
  CampoPotreroMapa,
  CampoMapaElemento,
  CampoMapaElementoTipo,
  OperativaTarea,
  OperativaTareaInput,
  OperativaTareaRegistro,
  OperativaLluviaDia,
  CuentaUbicacionYr,
  EstablecimientoYr,
  ClimaActualEstablecimiento,
  StockGanaderaDispositivo,
  StockGanaderaDispositivoDetalle,
  StockGanaderaDispositivoHistorial,
  StockControlSanitarioRecord,
  StockControlSanitarioInput,
  StockControlSanitarioCantidadOpcion,
  StockControlSanitarioEsperaOpcion,
  StockControlSanitarioProductoFicha,
  StockControlSanitarioProductoFichaInput,
  StockControlSanitarioProductoFichaResumen,
  StockControlSanitarioProductoNombreGlobal,
  StockControlSanitarioResumen,
  StockEquinoLote,
  StockEquinoRegistro,
  StockEquinoEstadisticas,
  StockEquinaDispositivo,
  StockEquinaDispositivoDetalle,
  StockEquinaDispositivoHistorial,
  StockOvinoLote,
  StockOvinoRegistro,
  StockOvinoEstadisticas,
  StockOvinaDispositivo,
  StockOvinaDispositivoDetalle,
  StockOvinaDispositivoHistorial,
  StockMovimientoAuditoria,
  AuthActividadLog,
  UsuarioOnline,
  StockMovimientoTipo,
  DispositivoSexo,
  DispositivoEmpresa,
  DispositivoEstado,
  AuthUser,
  EmpresaCuenta,
  EmpresaCuentaForm,
  EmpresaCuentaCreateResult,
  CuentasControlPlataformaResumen,
  HomeLayoutMonitorStockGanaderoSnapshot,
  HomeLayoutMonitorStockCuentaDetalle,
  AsistenteConsultaResult,
  RubrosMonitorCuentaDetalle,
  RubrosMonitorSnapshot,
  HomeLayoutMonitorSnapshot,
  HomeLayoutMonitorCampoMapaData,
  HomeLayoutMonitorUsuarioDetalle,
  PlatformNotificationAdmin,
  PlatformNotificationInput,
  PlatformNotificationPending,
  PlatformNotificationRecipient,
  EmpresaOperativa,
  EmpresaOperativaForm,
  UserForm,
  Rol,
  RolPermisosConfig,
  RolPermisosInput,
  ChatMessage,
  ChatContact,
  ChatExternalRequest,
  ChatUnreadSummary,
  ChatUserPresence,
  ChatSearchHit,
  ChatChannel,
  TipoDocumentoGasto,
  TipoDocumentoGastoForm,
  BrouTransferenciaParsed,
  ComprobanteLeido,
  DetectarCamposDocumentoResult,
  Nota,
  NotaInput,
  CategoriaPrecioGanado,
} from "./types";
import type {
  ContribucionRuralCalendariosStore,
  UserVencimientosImpuestosPrefs,
  UserVencimientosImpuestosPrefsInput,
} from "./types/contribucion-rural";
import type { PatenteSuciveCalendariosStore } from "./types/patente-sucive";
import type { BpsCajaRuralCalendariosStore } from "./types/bps-caja-rural";
import type { PrimariaRuralCalendariosStore } from "./types/primaria-rural";
import type { GastoMapeoCampos } from "./utils/gasto-campos";
import type {
  HomeLayoutConfigurableRol,
  HomeLayoutRoleConfig,
  HomePanelId,
  MyHomeLayoutConfig,
} from "./utils/home-layout-config";
import { apiConnectionError } from "./utils/api-messages";

export type { HomeLayoutRoleConfig, MyHomeLayoutConfig };

const API = "/api";

const FETCH_INIT: RequestInit = { credentials: "include" };

/** 401 esperado sin sesión (no disparar cierre de sesión en el cliente). */
const SILENT_401_PREFIXES = ["/auth/me", "/auth/login"];

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...FETCH_INIT,
      headers: { "Content-Type": "application/json" },
      ...options,
    });
  } catch {
    throw new Error(apiConnectionError());
  }

  let json: { ok?: boolean; error?: string };
  try {
    json = await res.json();
  } catch {
    throw new Error(
      res.status === 404
        ? "API no encontrada. Usá npm run dev en la raíz del proyecto (no solo en client/)."
        : `Error del servidor (${res.status})`
    );
  }

  if (!json.ok) {
    if (
      res.status === 401 &&
      !SILENT_401_PREFIXES.some((prefix) => path.startsWith(prefix))
    ) {
      window.dispatchEvent(new CustomEvent("scg-unauthorized"));
    }
    throw new Error(json.error || `Error en la solicitud (${res.status})`);
  }
  return json as T;
}

export interface ApiHealthStatus {
  online: boolean;
  ready: boolean;
  error?: string;
  detail?: string;
  hint?: string;
}

export async function checkApiHealth(timeoutMs = 8000): Promise<ApiHealthStatus> {
  try {
    const res = await fetch(`${API}/health`, {
      ...FETCH_INIT,
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    let json: { ok?: boolean; ready?: boolean; error?: string; detail?: string; hint?: string };
    try {
      json = (await res.json()) as {
        ok?: boolean;
        ready?: boolean;
        error?: string;
        detail?: string;
        hint?: string;
      };
    } catch {
      return { online: false, ready: false };
    }
    if (json.ok !== true) {
      return {
        online: false,
        ready: false,
        error: json.error,
        detail: json.detail,
        hint: json.hint,
      };
    }
    const ready = json.ready === true;
    if (!ready) {
      return {
        online: true,
        ready: false,
        error: json.error,
        detail: json.detail,
        hint: json.hint,
      };
    }
    return { online: true, ready: true };
  } catch {
    return { online: false, ready: false };
  }
}

export async function retryDbInit(timeoutMs = 120_000): Promise<ApiHealthStatus> {
  try {
    const res = await fetch(`${API}/health/retry-init`, {
      ...FETCH_INIT,
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      ready?: boolean;
      error?: string;
      detail?: string;
    };
    if (json.ok === true && json.ready === true) {
      return { online: true, ready: true };
    }
    return {
      online: true,
      ready: false,
      error: json.error,
      detail: json.detail,
    };
  } catch {
    return { online: false, ready: false };
  }
}

export async function fetchCatalogos(): Promise<Catalogos> {
  const json = await request<{
    empresas: Catalogos["empresas"];
    rubros: string[];
    sub_rubros?: string[];
    sub_rubros_por_rubro?: Record<string, string[]>;
    responsables: string[];
    funcionarios?: Catalogos["funcionarios"];
  }>("/catalogos");
  return {
    empresas: json.empresas,
    rubros: json.rubros,
    sub_rubros: json.sub_rubros ?? [],
    sub_rubros_por_rubro: json.sub_rubros_por_rubro ?? {},
    responsables: json.responsables ?? [],
    funcionarios: json.funcionarios ?? [],
  };
}

/** Empresas operativas de la cuenta del usuario (centros de costo). */
export async function fetchEmpresasOperativas(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/empresas-operativas");
  return json.data ?? [];
}

export interface EmpresaOperativaStock {
  codigo: string;
  nombre: string;
  color: string;
  dicose: string;
}

/** Empresas operativas con código y nombre (Stock Ganadero). */
export async function fetchEmpresasOperativasStock(): Promise<EmpresaOperativaStock[]> {
  const json = await request<{ data: EmpresaOperativaStock[] }>(
    "/stock-ganadero/empresas-operativas"
  );
  return json.data ?? [];
}

export async function fetchPresupuesto(filters: {
  empresa?: string;
  rubro?: string;
  responsable_gasto?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  busqueda?: string;
  /** Historial global (Presupuesto). Gestor/consulta: requiere este flag en el servidor. */
  ver_todos?: boolean;
  /** Admin: filtrar solo documentos propios. */
  solo_mios?: boolean;
}): Promise<Presupuesto[]> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (k === "solo_mios" || k === "ver_todos") {
      if (v) params.set(k, "1");
      return;
    }
    if (v) params.set(k, String(v));
  });
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: Presupuesto[] }>(`/presupuesto${q}`);
  return json.data;
}

export async function fetchPresupuestoById(id: number): Promise<Presupuesto> {
  const json = await request<{ data: Presupuesto }>(`/presupuesto/${id}`);
  return json.data;
}

export async function fetchFacturasParaNc(filters: {
  codigo_proveedor: string;
  empresa?: string;
}): Promise<PresupuestoFacturaParaNc[]> {
  const params = new URLSearchParams();
  params.set("codigo_proveedor", filters.codigo_proveedor);
  if (filters.empresa) params.set("empresa", filters.empresa);
  const json = await request<{ data: PresupuestoFacturaParaNc[] }>(
    `/presupuesto/facturas-para-nc?${params.toString()}`,
  );
  return json.data;
}

export async function fetchSiguienteNumeroOperacion(): Promise<{
  nro_registro: number;
  numero_operacion: string;
}> {
  const json = await request<{
    data: { nro_registro: number; numero_operacion: string };
  }>("/presupuesto/siguiente-operacion");
  return json.data;
}

export async function createPresupuesto(
  data: PresupuestoForm
): Promise<Presupuesto> {
  const json = await request<{ data: Presupuesto; message: string }>(
    "/presupuesto",
    { method: "POST", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function updatePresupuesto(
  id: number,
  data: PresupuestoForm
): Promise<Presupuesto> {
  const json = await request<{ data: Presupuesto; message: string }>(
    `/presupuesto/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deletePresupuesto(id: number): Promise<void> {
  await request(`/presupuesto/${id}`, { method: "DELETE" });
}

export async function fetchGastosAutomatizacion(): Promise<{
  plantillas: GastoAutomatizacion[];
  pendientes: GastoAutoPendiente[];
}> {
  const json = await request<{
    data: { plantillas: GastoAutomatizacion[]; pendientes: GastoAutoPendiente[] };
  }>("/presupuesto/automatizacion");
  return json.data;
}

export async function createGastoAutomatizacion(
  input: CreateGastoAutomatizacionInput
): Promise<GastoAutomatizacion> {
  const json = await request<{ data: GastoAutomatizacion }>("/presupuesto/automatizacion", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function updateGastoAutomatizacion(
  id: number,
  input: GastoAutomatizacionInput
): Promise<GastoAutomatizacion> {
  const json = await request<{ data: GastoAutomatizacion }>(
    `/presupuesto/automatizacion/${id}`,
    { method: "PATCH", body: JSON.stringify(input) }
  );
  return json.data;
}

export async function deleteGastoAutomatizacion(id: number): Promise<void> {
  await request(`/presupuesto/automatizacion/${id}`, { method: "DELETE" });
}

export async function aprobarGastoAutoPendiente(id: number): Promise<{
  pendiente: GastoAutoPendiente;
  presupuesto: Presupuesto;
}> {
  const json = await request<{
    data: { pendiente: GastoAutoPendiente; presupuesto: Presupuesto };
    message: string;
    nro_registro?: number;
  }>(`/presupuesto/automatizacion/pendientes/${id}/aprobar`, { method: "POST" });
  return json.data;
}

export async function rechazarGastoAutoPendiente(
  id: number,
  nota?: string
): Promise<GastoAutoPendiente> {
  const json = await request<{ data: GastoAutoPendiente }>(
    `/presupuesto/automatizacion/pendientes/${id}/rechazar`,
    { method: "POST", body: JSON.stringify({ nota: nota ?? "" }) }
  );
  return json.data;
}

export function presupuestoDocumentoUrl(id: number, download = false): string {
  const q = download ? "?download=1" : "";
  return `${API}/presupuesto/${id}/documento${q}`;
}

export async function uploadPresupuestoDocumento(
  id: number,
  file: File
): Promise<PresupuestoDocumentoAdjunto> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API}/presupuesto/${id}/documento`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = (await res.json()) as {
    ok: boolean;
    data?: PresupuestoDocumentoAdjunto;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error || "No se pudo guardar el documento");
  }
  return json.data;
}

export async function fetchPresupuestoDocumentoBlob(id: number): Promise<Blob> {
  const res = await fetch(presupuestoDocumentoUrl(id), { credentials: "include" });
  if (!res.ok) {
    let msg = "No se pudo cargar el documento";
    try {
      const json = (await res.json()) as { error?: string };
      if (json.error) msg = json.error;
    } catch {
      /* respuesta no JSON */
    }
    throw new Error(msg);
  }
  return res.blob();
}

export async function fetchVentasGanadoCerradas(filters?: {
  tipo?: SimuladorVentaTipo;
  fecha_desde?: string;
  fecha_hasta?: string;
  busqueda?: string;
}): Promise<SimuladorVentaGanadoRow[]> {
  const params = new URLSearchParams();
  if (filters?.tipo) params.set("tipo", filters.tipo);
  if (filters?.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters?.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters?.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: SimuladorVentaGanadoRow[] }>(
    `/ingresos-ventas/ventas-ganado-cerradas${q}`
  );
  return json.data;
}

export async function updateVentaGanadoCerradaDestino(
  id: number,
  destino: string | null
): Promise<SimuladorVentaGanadoRow> {
  const json = await request<{ ok: boolean; data: SimuladorVentaGanadoRow; message: string }>(
    `/ingresos-ventas/ventas-ganado-cerradas/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify({ destino }),
    }
  );
  return json.data;
}

export async function fetchVentasAgricultura(filters?: {
  empresa?: string;
  mes?: number;
  anio?: number;
  cultivo?: string;
  busqueda?: string;
}): Promise<VentaAgriculturaRow[]> {
  const params = new URLSearchParams();
  if (filters?.empresa) params.set("empresa", filters.empresa);
  if (filters?.mes != null) params.set("mes", String(filters.mes));
  if (filters?.anio != null) params.set("anio", String(filters.anio));
  if (filters?.cultivo) params.set("cultivo", filters.cultivo);
  if (filters?.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: VentaAgriculturaRow[] }>(
    `/ingresos-ventas/ventas-agricultura${q}`
  );
  return json.data;
}

export async function createVentaAgricultura(data: {
  empresa: string;
  mes_inicio: number;
  mes_fin: number;
  anio_inicio: number;
  anio_fin: number;
  cultivo: string;
  hectareas: number;
  rendimiento_ton_ha: number;
  precio_usd_ton: number;
  precio_ingreso_usd_ton?: number;
  forma_pago_agricultura?: "FRACCIONADO" | "AL_FINAL";
  costo_impuestos_usd?: number;
  costo_flete_usd?: number;
  pago_ingreso_cobrado?: boolean;
}): Promise<VentaAgriculturaRow> {
  const json = await request<{ ok: boolean; data: VentaAgriculturaRow; message: string }>(
    "/ingresos-ventas/ventas-agricultura",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function updateVentaAgricultura(
  id: number,
  data: {
    empresa: string;
    mes_inicio: number;
    mes_fin: number;
    anio_inicio: number;
    anio_fin: number;
    cultivo: string;
    hectareas: number;
    rendimiento_ton_ha: number;
    precio_usd_ton: number;
    precio_ingreso_usd_ton?: number;
    forma_pago_agricultura?: "FRACCIONADO" | "AL_FINAL";
    costo_impuestos_usd?: number;
    costo_flete_usd?: number;
    pago_ingreso_cobrado?: boolean;
  }
): Promise<VentaAgriculturaRow> {
  const json = await request<{ ok: boolean; data: VentaAgriculturaRow; message: string }>(
    `/ingresos-ventas/ventas-agricultura/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function patchVentaAgricultura(
  id: number,
  patch: {
    venta_realizada?: boolean;
    valores_reales?: VentaAgriculturaRealInput;
    destacada?: boolean;
    pago_ingreso_cobrado?: boolean;
    pago_saldo_cobrado?: boolean;
  }
): Promise<{ data: VentaAgriculturaRow; message: string }> {
  const json = await request<{
    ok: boolean;
    data: VentaAgriculturaRow;
    message: string;
  }>(`/ingresos-ventas/ventas-agricultura/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return { data: json.data, message: json.message };
}

export async function deleteVentaAgricultura(id: number): Promise<void> {
  await request(`/ingresos-ventas/ventas-agricultura/${id}`, { method: "DELETE" });
}

export async function fetchVentasArrendamientos(filters?: {
  empresa?: string;
  departamento?: string;
  busqueda?: string;
}): Promise<VentaArrendamientoRow[]> {
  const params = new URLSearchParams();
  if (filters?.empresa) params.set("empresa", filters.empresa);
  if (filters?.departamento) params.set("departamento", filters.departamento);
  if (filters?.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: VentaArrendamientoRow[] }>(
    `/ingresos-ventas/ventas-arrendamientos${q}`
  );
  return json.data;
}

export async function createVentaArrendamiento(data: {
  empresa: string;
  fecha_inicio: string;
  fecha_fin: string;
  departamento: string;
  padron: string;
  hectareas: number;
  precio_usd_ha: number;
  total_usd: number;
  notas?: string | null;
  pago_frecuencia: "MENSUAL" | "ANUAL";
  pago_inicio: string;
  pago_fin: string;
  pago_inicio_monto: number;
  pago_inicio_tipo: "VALOR" | "PORCENTAJE";
  pago_fin_monto: number;
  pago_fin_tipo: "VALOR" | "PORCENTAJE";
}): Promise<VentaArrendamientoRow> {
  const json = await request<{ ok: boolean; data: VentaArrendamientoRow; message: string }>(
    "/ingresos-ventas/ventas-arrendamientos",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function updateVentaArrendamiento(
  id: number,
  data: {
    empresa: string;
    fecha_inicio: string;
    fecha_fin: string;
    departamento: string;
    padron: string;
    hectareas: number;
    precio_usd_ha: number;
    total_usd: number;
    notas?: string | null;
    pago_frecuencia: "MENSUAL" | "ANUAL";
    pago_inicio: string;
    pago_fin: string;
    pago_inicio_monto: number;
    pago_inicio_tipo: "VALOR" | "PORCENTAJE";
    pago_fin_monto: number;
    pago_fin_tipo: "VALOR" | "PORCENTAJE";
  }
): Promise<VentaArrendamientoRow> {
  const json = await request<{ ok: boolean; data: VentaArrendamientoRow; message: string }>(
    `/ingresos-ventas/ventas-arrendamientos/${id}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function deleteVentaArrendamiento(id: number): Promise<void> {
  await request(`/ingresos-ventas/ventas-arrendamientos/${id}`, { method: "DELETE" });
}

export async function patchVentaArrendamiento(
  id: number,
  patch: {
    venta_realizada?: boolean;
    valores_reales?: VentaArrendamientoRealInput;
    destacada?: boolean;
    pago_inicio_cobrado?: boolean;
    pago_fin_cobrado?: boolean;
  }
): Promise<{ data: VentaArrendamientoRow; message: string }> {
  const json = await request<{
    ok: boolean;
    data: VentaArrendamientoRow;
    message: string;
  }>(`/ingresos-ventas/ventas-arrendamientos/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return { data: json.data, message: json.message };
}

export async function fetchIngresosVentas(filters: {
  fecha_desde?: string;
  fecha_hasta?: string;
  busqueda?: string;
}): Promise<IngresoVenta[]> {
  const params = new URLSearchParams();
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: IngresoVenta[] }>(`/ingresos-ventas${q}`);
  return json.data;
}

export async function fetchIngresoVentaById(id: number): Promise<IngresoVenta> {
  const json = await request<{ data: IngresoVenta }>(`/ingresos-ventas/${id}`);
  return json.data;
}

export async function fetchSiguienteNumeroOperacionVenta(): Promise<{
  nro_registro: number;
  numero_operacion: string;
}> {
  const json = await request<{
    data: { nro_registro: number; numero_operacion: string };
  }>("/ingresos-ventas/siguiente-operacion");
  return json.data;
}

export async function createIngresoVenta(
  data: IngresoVentaForm
): Promise<IngresoVenta> {
  const json = await request<{ data: IngresoVenta; message: string }>(
    "/ingresos-ventas",
    { method: "POST", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function updateIngresoVenta(
  id: number,
  data: IngresoVentaForm
): Promise<IngresoVenta> {
  const json = await request<{ data: IngresoVenta; message: string }>(
    `/ingresos-ventas/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteIngresoVenta(id: number): Promise<void> {
  await request(`/ingresos-ventas/${id}`, { method: "DELETE" });
}

export async function fetchStockGanaderoLotes(): Promise<StockGanaderoLote[]> {
  const json = await request<{ data: StockGanaderoLote[] }>("/stock-ganadero/lotes");
  return json.data;
}

export async function fetchStockGanaderoUltimaImportacionArchivo(): Promise<{
  id: number;
  nombre: string;
  filas: number;
} | null> {
  const json = await request<{
    data: { id: number; nombre: string; filas: number } | null;
  }>("/stock-ganadero/ultima-importacion-archivo");
  return json.data ?? null;
}

export async function fetchStockGanaderoRegistros(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
}): Promise<StockGanaderoRegistro[]> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockGanaderoRegistro[] }>(
    `/stock-ganadero/registros${q}`
  );
  return json.data;
}

export async function fetchStockGanaderoEstadisticas(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<StockGanaderoEstadisticas> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockGanaderoEstadisticas }>(
    `/stock-ganadero/estadisticas${q}`
  );
  return json.data;
}

export async function fetchStockGanaderoResumen(): Promise<{
  lotes: number;
  registros: number;
  dispositivos: number;
  dispositivos_total: number;
  ventas_dispositivos: number;
  machos: number;
  hembras: number;
  sin_definir: number;
  comparacion_ejercicio_anterior: {
    disponible: boolean;
    fecha_referencia: string;
    stock_anterior: number | null;
    crecimiento_pct: number | null;
  };
}> {
  const json = await request<{
    data: {
      lotes: number;
      registros: number;
      dispositivos: number;
      dispositivos_total?: number;
      ventas_dispositivos: number;
      machos?: number;
      hembras?: number;
      sin_definir?: number;
      comparacion_ejercicio_anterior?: {
        disponible?: boolean;
        fecha_referencia?: string;
        stock_anterior?: number | null;
        crecimiento_pct?: number | null;
      };
    };
  }>("/stock-ganadero/resumen");
  const cmp = json.data.comparacion_ejercicio_anterior;
  return {
    lotes: json.data.lotes,
    registros: json.data.registros,
    dispositivos: json.data.dispositivos,
    dispositivos_total: json.data.dispositivos_total ?? json.data.dispositivos,
    ventas_dispositivos: json.data.ventas_dispositivos,
    machos: json.data.machos ?? 0,
    hembras: json.data.hembras ?? 0,
    sin_definir: json.data.sin_definir ?? 0,
    comparacion_ejercicio_anterior: {
      disponible: cmp?.disponible === true,
      fecha_referencia: cmp?.fecha_referencia ?? "",
      stock_anterior: cmp?.stock_anterior ?? null,
      crecimiento_pct: cmp?.crecimiento_pct ?? null,
    },
  };
}

export async function fetchStockGanaderaVentasDispositivos(): Promise<{
  total: number;
  claves: string[];
}> {
  const json = await request<{ data: { total: number; claves: string[] } }>(
    "/stock-ganadero/ventas-dispositivos"
  );
  return json.data;
}

export async function fetchStockGanaderaSalidas(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  estado_dispositivo?: DispositivoEstado;
} = {}): Promise<{
  dispositivos: StockGanaderaDispositivo[];
  bajasReparadas: number;
}> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{
    data: StockGanaderaDispositivo[];
    bajas_reparadas: number;
  }>(`/stock-ganadero/salidas${q}`);
  return {
    dispositivos: json.data,
    bajasReparadas: json.bajas_reparadas ?? 0,
  };
}

export async function fetchStockGanaderaDispositivos(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
  solo_bajas?: boolean;
  estado_dispositivo?: DispositivoEstado;
  /** Mapa: todas las empresas visibles de la cuenta (sin acotar a la activa). */
  vistaCuenta?: boolean;
}): Promise<StockGanaderaDispositivo[]> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  if (filters.solo_bajas) params.set("solo_bajas", "1");
  if (filters.vistaCuenta) params.set("vista", "cuenta");
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockGanaderaDispositivo[] }>(
    `/stock-ganadero/dispositivos${q}`
  );
  return json.data;
}

export async function fetchStockGanaderaDispositivo(
  clave: string
): Promise<StockGanaderaDispositivoDetalle> {
  const json = await request<{ data: StockGanaderaDispositivoDetalle }>(
    `/stock-ganadero/dispositivos/${encodeURIComponent(clave)}`
  );
  return json.data;
}

export async function fetchStockGanaderaDispositivoHistorial(
  clave: string
): Promise<StockGanaderaDispositivoHistorial[]> {
  const json = await request<{ data: StockGanaderaDispositivoHistorial[] }>(
    `/stock-ganadero/dispositivos/${encodeURIComponent(clave)}/historial-cambios`
  );
  return json.data;
}

export type StockDispositivoModulo = "ganadero" | "equino" | "ovino";

export async function fetchStockControlSanitario(
  modulo: StockDispositivoModulo,
  clave: string
): Promise<StockControlSanitarioRecord[]> {
  const json = await request<{ data: StockControlSanitarioRecord[] }>(
    `/stock-${modulo}/dispositivos/${encodeURIComponent(clave)}/control-sanitario`
  );
  return json.data;
}

export async function createStockControlSanitario(
  modulo: StockDispositivoModulo,
  clave: string,
  input: StockControlSanitarioInput
): Promise<StockControlSanitarioRecord> {
  const json = await request<{ data: StockControlSanitarioRecord }>(
    `/stock-${modulo}/dispositivos/${encodeURIComponent(clave)}/control-sanitario`,
    { method: "POST", body: JSON.stringify(input) }
  );
  return json.data;
}

export async function createStockControlSanitarioBulk(
  modulo: StockDispositivoModulo,
  items: { clave: string; input: StockControlSanitarioInput }[]
): Promise<{ ok: number; errores: { clave: string; mensaje: string }[] }> {
  const errores: { clave: string; mensaje: string }[] = [];
  let ok = 0;
  const chunkSize = 8;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    await Promise.all(
      chunk.map(async ({ clave, input }) => {
        try {
          await createStockControlSanitario(modulo, clave, input);
          ok += 1;
        } catch (e) {
          errores.push({
            clave,
            mensaje: e instanceof Error ? e.message : "Error al guardar",
          });
        }
      })
    );
  }
  return { ok, errores };
}

export async function fetchStockControlSanitarioResumen(
  modulo: StockDispositivoModulo,
  claves: string[]
): Promise<StockControlSanitarioResumen> {
  const json = await request<{ data: StockControlSanitarioResumen }>(
    `/stock-${modulo}/control-sanitario/resumen`,
    { method: "POST", body: JSON.stringify({ claves }) }
  );
  return json.data;
}

const FECHAS_APLICACION_CHUNK = 300;

export async function fetchStockControlSanitarioFechasAplicacion(
  modulo: StockDispositivoModulo,
  claves: string[]
): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  for (let i = 0; i < claves.length; i += FECHAS_APLICACION_CHUNK) {
    const slice = claves.slice(i, i + FECHAS_APLICACION_CHUNK);
    const json = await request<{ data: Record<string, string> }>(
      `/stock-${modulo}/control-sanitario/fechas-aplicacion`,
      { method: "POST", body: JSON.stringify({ claves: slice }) }
    );
    Object.assign(out, json.data);
  }
  return out;
}

export async function deleteStockControlSanitario(
  modulo: StockDispositivoModulo,
  clave: string,
  id: number
): Promise<void> {
  await request<{ ok: true }>(
    `/stock-${modulo}/dispositivos/${encodeURIComponent(clave)}/control-sanitario/${id}`,
    { method: "DELETE" }
  );
}

export async function fetchStockControlSanitarioCantidadOpciones(
  modulo: StockDispositivoModulo
): Promise<StockControlSanitarioCantidadOpcion[]> {
  const json = await request<{ data: StockControlSanitarioCantidadOpcion[] }>(
    `/stock-${modulo}/control-sanitario/cantidad-opciones`
  );
  return json.data;
}

export async function createStockControlSanitarioCantidadOpcion(
  modulo: StockDispositivoModulo,
  valor: string
): Promise<StockControlSanitarioCantidadOpcion> {
  const json = await request<{ data: StockControlSanitarioCantidadOpcion }>(
    `/stock-${modulo}/control-sanitario/cantidad-opciones`,
    { method: "POST", body: JSON.stringify({ valor }) }
  );
  return json.data;
}

export async function fetchStockControlSanitarioEsperaOpciones(
  modulo: StockDispositivoModulo
): Promise<StockControlSanitarioEsperaOpcion[]> {
  const json = await request<{ data: StockControlSanitarioEsperaOpcion[] }>(
    `/stock-${modulo}/control-sanitario/espera-opciones`
  );
  return json.data;
}

export async function createStockControlSanitarioEsperaOpcion(
  modulo: StockDispositivoModulo,
  valor: string
): Promise<StockControlSanitarioEsperaOpcion> {
  const json = await request<{ data: StockControlSanitarioEsperaOpcion }>(
    `/stock-${modulo}/control-sanitario/espera-opciones`,
    { method: "POST", body: JSON.stringify({ valor }) }
  );
  return json.data;
}

export async function fetchStockControlSanitarioProductoFichas(): Promise<
  StockControlSanitarioProductoFichaResumen[]
> {
  const json = await request<{ data: StockControlSanitarioProductoFichaResumen[] }>(
    `/stock-ganadero/control-sanitario/producto-fichas`
  );
  return json.data;
}

export async function fetchStockControlSanitarioProductoNombresGlobales(
  modulo: StockDispositivoModulo = "ganadero"
): Promise<StockControlSanitarioProductoNombreGlobal[]> {
  const json = await request<{ data: StockControlSanitarioProductoNombreGlobal[] }>(
    `/stock-ganadero/control-sanitario/producto-nombres?modulo=${encodeURIComponent(modulo)}`
  );
  return json.data;
}

export async function deleteStockControlSanitarioProductoFicha(
  nombre: string
): Promise<string> {
  const json = await request<{ data: { nombre: string } }>(
    `/stock-ganadero/control-sanitario/producto-ficha/${encodeURIComponent(nombre)}`,
    { method: "DELETE" }
  );
  return json.data.nombre;
}

export async function fetchStockControlSanitarioProductoFicha(
  modulo: StockDispositivoModulo,
  nombre: string
): Promise<StockControlSanitarioProductoFicha | null> {
  const json = await request<{ data: StockControlSanitarioProductoFicha | null }>(
    `/stock-${modulo}/control-sanitario/producto-ficha/${encodeURIComponent(nombre)}`
  );
  return json.data;
}

export async function saveStockControlSanitarioProductoFicha(
  modulo: StockDispositivoModulo,
  input: StockControlSanitarioProductoFichaInput
): Promise<StockControlSanitarioProductoFicha> {
  const json = await request<{ data: StockControlSanitarioProductoFicha }>(
    `/stock-${modulo}/control-sanitario/producto-ficha`,
    { method: "PUT", body: JSON.stringify(input) }
  );
  return json.data;
}

export async function updateStockGanaderaDispositivoSexo(
  clave: string,
  sexo: DispositivoSexo,
  eid?: string
): Promise<DispositivoSexo> {
  const json = await request<{ data: { sexo: DispositivoSexo } }>(
    `/stock-ganadero/dispositivos/${encodeURIComponent(clave)}/sexo`,
    {
      method: "PATCH",
      body: JSON.stringify({ sexo, eid }),
    }
  );
  return json.data.sexo;
}

export async function updateStockGanaderaDispositivoEdad(
  clave: string,
  edad: number | null,
  eid?: string
): Promise<number | null> {
  const json = await request<{ data: { edad: number | null } }>(
    `/stock-ganadero/dispositivos/${encodeURIComponent(clave)}/edad`,
    {
      method: "PATCH",
      body: JSON.stringify({ edad, eid }),
    }
  );
  return json.data.edad;
}

export async function saveStockGanaderaDispositivo(
  clave: string,
  data: {
    sexo: DispositivoSexo;
    empresa: DispositivoEmpresa;
    grupo: string;
    grupo_libre: string;
    potrero: string;
    raza: string;
    color_caravana: string;
    nacimiento_mes: number | null;
    nacimiento_anio: number | null;
    observaciones: string;
    estado: DispositivoEstado;
    tipo_baja?: TipoBaja | "";
    numero_guia?: string;
    baja_mes: number | null;
    baja_anio: number | null;
  },
  eid?: string
): Promise<{
  sexo: DispositivoSexo;
  empresa: DispositivoEmpresa;
  grupo: string;
  grupo_libre: string;
  potrero: string;
  raza: string;
  color_caravana: string;
  edad: number | null;
  nacimiento_mes: number | null;
  nacimiento_anio: number | null;
  observaciones: string;
  estado: DispositivoEstado;
  tipo_baja: TipoBaja | "";
  numero_guia: string;
  baja_mes: number | null;
  baja_anio: number | null;
}> {
  const json = await request<{
    data: {
      sexo: DispositivoSexo;
      empresa: DispositivoEmpresa;
      grupo: string;
      grupo_libre: string;
      potrero: string;
      raza: string;
      color_caravana: string;
      edad: number | null;
      nacimiento_mes: number | null;
      nacimiento_anio: number | null;
      observaciones: string;
      estado: DispositivoEstado;
      tipo_baja: TipoBaja | "";
      numero_guia: string;
      baja_mes: number | null;
      baja_anio: number | null;
    };
  }>(`/stock-ganadero/dispositivos/${encodeURIComponent(clave)}`, {
    method: "PATCH",
    body: JSON.stringify({ ...data, eid }),
  });
  return json.data;
}

export async function saveCabanaSeleccion(
  items: { clave: string; nombre_cabana: string; raza?: string; observaciones?: string }[]
): Promise<{
  guardados: number;
  errores: { clave: string; mensaje: string }[];
}> {
  const json = await request<{
    data: {
      guardados: number;
      errores: { clave: string; mensaje: string }[];
    };
  }>("/stock-ganadero/cabana/seleccion", {
    method: "PATCH",
    body: JSON.stringify({ items }),
  });
  return json.data;
}

export async function fetchStockGanaderoRazas(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-ganadero/razas");
  return json.data;
}

export async function fetchStockGanaderoPotreros(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-ganadero/potreros");
  return json.data;
}

export async function createStockGanaderoPotrero(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ganadero/potreros", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function fetchCampoPotrerosMapa(opts?: {
  vistaCuenta?: boolean;
}): Promise<CampoPotreroMapa[]> {
  const q = opts?.vistaCuenta ? "?vista=cuenta" : "";
  const json = await request<{ data: CampoPotreroMapa[] }>(`/campo-potreros${q}`);
  return json.data;
}

export async function createCampoPotreroMapa(body: {
  nombre: string;
  geojson: unknown;
  color?: string;
  hectareas?: number | null;
  notas?: string;
  metadata?: Record<string, unknown>;
}): Promise<CampoPotreroMapa> {
  const json = await request<{ data: CampoPotreroMapa }>("/campo-potreros", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function updateCampoPotreroMapa(
  id: number,
  body: {
    nombre?: string;
    geojson?: unknown;
    color?: string;
    hectareas?: number | null;
    notas?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<CampoPotreroMapa> {
  const json = await request<{ data: CampoPotreroMapa }>(`/campo-potreros/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function deleteCampoPotreroMapa(id: number): Promise<void> {
  await request(`/campo-potreros/${id}`, { method: "DELETE" });
}

export async function fetchCampoMapaElementos(opts?: {
  vistaCuenta?: boolean;
}): Promise<CampoMapaElemento[]> {
  const q = opts?.vistaCuenta ? "?vista=cuenta" : "";
  const json = await request<{ data: CampoMapaElemento[] }>(`/campo-mapa-elementos${q}`);
  return json.data;
}

export async function createCampoMapaElemento(body: {
  tipo: CampoMapaElementoTipo;
  nombre: string;
  geojson: unknown;
  notas?: string;
  color?: string;
  metadata?: Record<string, unknown>;
}): Promise<CampoMapaElemento> {
  const json = await request<{ data: CampoMapaElemento }>("/campo-mapa-elementos", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function updateCampoMapaElemento(
  id: number,
  body: {
    tipo?: CampoMapaElementoTipo;
    nombre?: string;
    geojson?: unknown;
    notas?: string;
    color?: string;
    metadata?: Record<string, unknown>;
  },
): Promise<CampoMapaElemento> {
  const json = await request<{ data: CampoMapaElemento }>(`/campo-mapa-elementos/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function deleteCampoMapaElemento(id: number): Promise<void> {
  await request(`/campo-mapa-elementos/${id}`, { method: "DELETE" });
}

export async function fetchOperativaTareas(filters?: {
  asignado_user_id?: number;
}): Promise<OperativaTarea[]> {
  const params = new URLSearchParams();
  if (filters?.asignado_user_id != null) {
    params.set("asignado_user_id", String(filters.asignado_user_id));
  }
  const q = params.toString();
  const json = await request<{ data: OperativaTarea[] }>(
    `/operativa-tareas${q ? `?${q}` : ""}`,
  );
  return json.data;
}

export async function createOperativaTarea(body: OperativaTareaInput): Promise<OperativaTarea> {
  const json = await request<{ data: OperativaTarea }>("/operativa-tareas", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function updateOperativaTarea(
  id: number,
  body: Partial<OperativaTareaInput>,
): Promise<OperativaTarea> {
  const json = await request<{ data: OperativaTarea }>(`/operativa-tareas/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function deleteOperativaTarea(id: number): Promise<void> {
  await request(`/operativa-tareas/${id}`, { method: "DELETE" });
}

export async function fetchOperativaTareaRegistros(
  tareaId: number,
  fecha?: string,
): Promise<OperativaTareaRegistro[]> {
  const q = fecha ? `?fecha=${encodeURIComponent(fecha)}` : "";
  const json = await request<{ data: OperativaTareaRegistro[] }>(
    `/operativa-tareas/${tareaId}/registros${q}`,
  );
  return json.data;
}

export async function fetchOperativaRegistrosDia(
  fecha: string,
): Promise<OperativaTareaRegistro[]> {
  const json = await request<{ data: OperativaTareaRegistro[] }>(
    `/operativa-tareas/registros-dia?fecha=${encodeURIComponent(fecha)}`,
  );
  return json.data;
}

export async function createOperativaTareaRegistro(
  tareaId: number,
  body: { texto: string; ganado_detalle?: string; fecha_ejecucion: string },
): Promise<OperativaTareaRegistro> {
  const json = await request<{ data: OperativaTareaRegistro }>(
    `/operativa-tareas/${tareaId}/registros`,
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  return json.data;
}

export async function fetchOperativaLluvia(filters?: {
  fecha?: string;
  desde?: string;
  hasta?: string;
}): Promise<OperativaLluviaDia[]> {
  const params = new URLSearchParams();
  if (filters?.fecha) params.set("fecha", filters.fecha);
  if (filters?.desde) params.set("desde", filters.desde);
  if (filters?.hasta) params.set("hasta", filters.hasta);
  const q = params.toString();
  const json = await request<{ data: OperativaLluviaDia[] }>(
    `/operativa-lluvia${q ? `?${q}` : ""}`,
  );
  return json.data;
}

export async function upsertOperativaLluvia(body: {
  fecha: string;
  marcador_id?: number | null;
  mm: number;
}): Promise<OperativaLluviaDia | null> {
  const json = await request<{ data: OperativaLluviaDia | null }>("/operativa-lluvia", {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function fetchCuentaUbicacionYr(): Promise<CuentaUbicacionYr | null> {
  const json = await request<{ data: CuentaUbicacionYr | null }>("/cuenta/ubicacion-clima");
  return json.data;
}

export async function updateCuentaUbicacionYr(body: {
  lat: number | null;
  lon: number | null;
  nombre?: string;
}): Promise<CuentaUbicacionYr> {
  const json = await request<{ data: CuentaUbicacionYr }>("/cuenta/ubicacion-clima", {
    method: "PUT",
    body: JSON.stringify(body),
  });
  return json.data;
}

export async function fetchEstablecimientosYr(): Promise<EstablecimientoYr[]> {
  const json = await request<{ data: EstablecimientoYr[] }>("/cuenta/establecimientos-clima");
  return json.data;
}

export async function fetchOperativaClimaActual(): Promise<ClimaActualEstablecimiento[]> {
  const json = await request<{ data: ClimaActualEstablecimiento[] }>("/operativa-clima-actual");
  return json.data;
}

export async function updateEstablecimientoYr(
  marcadorId: number,
  body: { activo: boolean; lat?: number | null; lon?: number | null },
): Promise<EstablecimientoYr> {
  const json = await request<{ data: EstablecimientoYr }>(
    `/cuenta/establecimientos-clima/${marcadorId}`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
  );
  return json.data;
}

export async function fetchStockGanaderoGrupos(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-ganadero/grupos");
  return json.data;
}

export async function createStockGanaderoGrupo(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ganadero/grupos", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export interface StockDispositivoFotoItem {
  id: number;
  url: string;
  thumb_url?: string;
  es_principal: boolean;
  creado_en: string;
}

export interface StockDispositivoFotoMeta {
  tiene_foto: boolean;
  foto_url: string | null;
  foto_actualizado_en: string;
  foto_principal_id: number | null;
  fotos: StockDispositivoFotoItem[];
}

/** URL liviana para miniaturas de la galería (~192px WebP). */
export function stockFotoThumbUrl(
  foto: Pick<StockDispositivoFotoItem, "url" | "thumb_url">
): string {
  if (foto.thumb_url) return foto.thumb_url;
  return foto.url.includes("?") ? `${foto.url}&thumb=1` : `${foto.url}?thumb=1`;
}

/** Descarga binaria de foto con sesión (más fiable que img src directo en producción). */
export async function fetchStockDispositivoFotoBlob(
  urlPath: string,
  signal?: AbortSignal
): Promise<Blob> {
  const url = urlPath.startsWith("/") ? urlPath : `/${urlPath}`;
  let res: Response;
  try {
    res = await fetch(url, { credentials: "include", signal });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") throw err;
    throw new Error(apiConnectionError());
  }
  if (!res.ok) {
    throw new Error(
      res.status === 401
        ? "Sesión expirada al cargar la foto"
        : `No se pudo cargar la imagen (${res.status})`
    );
  }
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    throw new Error("Archivo de foto no disponible en el servidor");
  }
  return res.blob();
}

/** Vista previa inmediata desde el listado de stock (evita pantalla en blanco). */
export function stockFotoMetaFromDispositivo(d: {
  tiene_foto?: boolean;
  foto_url?: string | null;
  foto_actualizado_en?: string;
}): StockDispositivoFotoMeta | null {
  if (!d.tiene_foto || !d.foto_url) return null;
  const creado = d.foto_actualizado_en?.trim() ?? "";
  const url = d.foto_url;
  return {
    tiene_foto: true,
    foto_url: url,
    foto_actualizado_en: creado,
    foto_principal_id: null,
    fotos: [
      {
        id: 0,
        url,
        thumb_url: stockFotoThumbUrl({ url }),
        es_principal: true,
        creado_en: creado,
      },
    ],
  };
}

async function stockDispositivoFotoJson<T>(
  modulo: "ganadero" | "equino",
  clave: string,
  pathSuffix: string,
  options: RequestInit = {}
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(
      `${API}/stock-${modulo}/dispositivos/${encodeURIComponent(clave)}${pathSuffix}`,
      {
        ...FETCH_INIT,
        ...options,
        credentials: "include",
      }
    );
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw err;
    }
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    data?: T;
    error?: string;
  };
  if (!res.ok || !json.ok || json.data === undefined) {
    throw new Error(json.error ?? "Error al actualizar foto del animal");
  }
  return json.data;
}

export async function listStockGanaderaDispositivoFotos(
  clave: string,
  signal?: AbortSignal
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "ganadero",
    clave,
    "/fotos",
    signal ? { signal } : {}
  );
}

export async function listStockEquinaDispositivoFotos(
  clave: string,
  signal?: AbortSignal
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "equino",
    clave,
    "/fotos",
    signal ? { signal } : {}
  );
}

async function stockDispositivoFotoMutation(
  modulo: "ganadero" | "equino",
  clave: string,
  options: RequestInit
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    modulo,
    clave,
    "/foto",
    options
  );
}

export async function subirStockGanaderaDispositivoFoto(
  clave: string,
  file: File
): Promise<StockDispositivoFotoMeta> {
  const fd = new FormData();
  fd.append("foto", file);
  return stockDispositivoFotoMutation("ganadero", clave, {
    method: "POST",
    body: fd,
  });
}

export async function quitarStockGanaderaDispositivoFoto(
  clave: string,
  fotoId: number
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "ganadero",
    clave,
    `/foto/${fotoId}`,
    { method: "DELETE" }
  );
}

export async function marcarStockGanaderaDispositivoFotoPrincipal(
  clave: string,
  fotoId: number
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "ganadero",
    clave,
    `/foto/${fotoId}/principal`,
    { method: "PATCH" }
  );
}

export async function subirStockEquinaDispositivoFoto(
  clave: string,
  file: File
): Promise<StockDispositivoFotoMeta> {
  const fd = new FormData();
  fd.append("foto", file);
  return stockDispositivoFotoMutation("equino", clave, {
    method: "POST",
    body: fd,
  });
}

export async function quitarStockEquinaDispositivoFoto(
  clave: string,
  fotoId: number
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "equino",
    clave,
    `/foto/${fotoId}`,
    { method: "DELETE" }
  );
}

export async function marcarStockEquinaDispositivoFotoPrincipal(
  clave: string,
  fotoId: number
): Promise<StockDispositivoFotoMeta> {
  return stockDispositivoFotoJson<StockDispositivoFotoMeta>(
    "equino",
    clave,
    `/foto/${fotoId}/principal`,
    { method: "PATCH" }
  );
}

export async function createStockGanaderoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ganadero/razas", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function deleteStockGanaderoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ganadero/razas", {
    method: "DELETE",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function quitarCabanaSeleccion(claves: string[]): Promise<{ quitados: number }> {
  const json = await request<{ data: { quitados: number } }>(
    "/stock-ganadero/cabana/quitar",
    {
      method: "POST",
      body: JSON.stringify({ claves }),
    }
  );
  return json.data;
}

export async function bulkPatchStockGanaderaDispositivos(
  claves: string[],
  patch: Record<string, unknown>,
  eids: Record<string, string> = {}
): Promise<{
  actualizados: number;
  errores: { clave: string; mensaje: string }[];
}> {
  const json = await request<{
    data: {
      actualizados: number;
      errores: { clave: string; mensaje: string }[];
    };
  }>("/stock-ganadero/dispositivos/bulk", {
    method: "PATCH",
    body: JSON.stringify({ claves, patch, eids }),
  });
  return json.data;
}

export async function deleteStockGanaderaDispositivos(claves: string[]): Promise<{
  eliminados: number;
  lecturas_eliminadas: number;
  no_encontrados: string[];
}> {
  const json = await request<{
    data: {
      eliminados: number;
      lecturas_eliminadas: number;
      no_encontrados: string[];
    };
  }>("/stock-ganadero/dispositivos/bulk-delete", {
    method: "POST",
    body: JSON.stringify({ claves }),
  });
  return json.data;
}

export async function vaciarStockGanaderaCompleto(): Promise<{
  dispositivos_eliminados: number;
  lecturas_eliminadas: number;
  vinculos_sim_venta: number;
}> {
  const json = await request<{
    data: {
      dispositivos_eliminados: number;
      lecturas_eliminadas: number;
      vinculos_sim_venta: number;
    };
  }>("/stock-ganadero/dispositivos/wipe-all", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function fetchStockGanaderaBackupInfo(): Promise<{
  disponible: boolean;
  creado_en: string | null;
  dispositivos: number;
  lecturas: number;
  historial: number;
  vinculos_sim: number;
}> {
  const json = await request<{
    data: {
      disponible: boolean;
      creado_en: string | null;
      dispositivos: number;
      lecturas: number;
      historial: number;
      vinculos_sim: number;
    };
  }>("/stock-ganadero/backup");
  return json.data;
}

export async function restaurarStockGanaderaDesdeBackup(): Promise<{
  dispositivos_restaurados: number;
  lecturas_restauradas: number;
  historial_restaurado: number;
  vinculos_sim_restaurados: number;
}> {
  const json = await request<{
    data: {
      dispositivos_restaurados: number;
      lecturas_restauradas: number;
      historial_restaurado: number;
      vinculos_sim_restaurados: number;
    };
  }>("/stock-ganadero/backup/restore", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function importStockGanaderoFile(
  file: File,
  empresa: string
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const form = new FormData();
  form.append("file", file);
  form.append("empresa", empresa);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-ganadero/import/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: { lote_id: number; insertados: number };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar");
  }
  return {
    message: json.message ?? "Importación completada",
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export interface StockDetectarDispositivoRow {
  eid: string;
  vid: string;
  fecha_archivo: string;
  hora_archivo: string;
  condicion_archivo: string;
  encontrado: boolean;
  empresa: string;
  establecimiento: string;
  sexo: string;
  fecha_nacimiento: string;
  potrero: string;
  ultima_lectura: string;
  edad: string;
}

export interface StockDetectarDispositivosResult {
  message: string;
  total: number;
  encontrados: number;
  no_encontrados: number;
  rows: StockDetectarDispositivoRow[];
  tsv: string;
  nombre_sugerido: string;
}

/** Cruza TXT/Excel con el stock ganadero de la cuenta (privado por cuenta). */
export async function detectarStockGanaderoDispositivos(
  file: File
): Promise<StockDetectarDispositivosResult> {
  const form = new FormData();
  form.append("file", file);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-ganadero/detectar-dispositivos`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: {
      total: number;
      encontrados: number;
      no_encontrados: number;
      rows: StockDetectarDispositivoRow[];
      tsv: string;
      nombre_sugerido: string;
    };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al detectar dispositivos");
  }
  return {
    message: json.message ?? "Cruce completado",
    total: json.data.total,
    encontrados: json.data.encontrados,
    no_encontrados: json.data.no_encontrados,
    rows: json.data.rows,
    tsv: json.data.tsv,
    nombre_sugerido: json.data.nombre_sugerido,
  };
}

export async function importStockGanaderoText(
  texto: string,
  nombreArchivo = "pegado.txt"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-ganadero/import/text", {
    method: "POST",
    body: JSON.stringify({ texto, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function importStockGanaderoRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
    empresa?: string;
    raza?: string;
  }>,
  nombreArchivo = "carga-manual"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-ganadero/import/rows", {
    method: "POST",
    body: JSON.stringify({ rows, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export type TipoBajaImport = "VENDIDO" | "FRIGORIFICO";

export type TipoBaja =
  | "VENTA_FRIGORIFICO"
  | "FRIGORIFICO"
  | "VENTA_PRODUCTOR"
  | "MUERTE"
  | "PERDIDO";

export interface BajaDispositivoDetalleInput {
  numero: string;
  tipo_baja: TipoBaja;
  fecha: string;
  numero_guia?: string;
  observaciones?: string;
}

export interface ImportBajaDispositivosResult {
  message: string;
  actualizados: number;
  no_encontrados: number;
  duplicados_omitidos: number;
  ambiguos: number;
  muestra_no_encontrados: string[];
  muestra_ambiguos: string[];
}

export async function importStockGanaderoBajaFile(
  file: File,
  tipo_baja: TipoBaja
): Promise<ImportBajaDispositivosResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("tipo_baja", tipo_baja);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-ganadero/baja/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar bajas");
  }
  return {
    message: json.message ?? "Bajas procesadas",
    ...json.data,
  };
}

export async function importStockGanaderoBajaText(
  texto: string,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-ganadero/baja/text", {
    method: "POST",
    body: JSON.stringify({ texto, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockGanaderoBajaRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
  }>,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-ganadero/baja/rows", {
    method: "POST",
    body: JSON.stringify({ rows, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockGanaderoBajaDispositivos(
  items: BajaDispositivoDetalleInput[]
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
    };
  }>("/stock-ganadero/baja/dispositivos", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function deleteStockGanaderoLote(id: number): Promise<void> {
  await request(`/stock-ganadero/lotes/${id}`, { method: "DELETE" });
}

// —— Stock equino ——
export async function fetchStockEquinoLotes(): Promise<StockEquinoLote[]> {
  const json = await request<{ data: StockEquinoLote[] }>("/stock-equino/lotes");
  return json.data;
}

export async function fetchStockEquinoUltimaImportacionArchivo(): Promise<{
  id: number;
  nombre: string;
  filas: number;
} | null> {
  const json = await request<{
    data: { id: number; nombre: string; filas: number } | null;
  }>("/stock-equino/ultima-importacion-archivo");
  return json.data ?? null;
}

export async function fetchStockEquinoRegistros(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
}): Promise<StockEquinoRegistro[]> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockEquinoRegistro[] }>(
    `/stock-equino/registros${q}`
  );
  return json.data;
}

export async function fetchStockEquinoEstadisticas(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<StockEquinoEstadisticas> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockEquinoEstadisticas }>(
    `/stock-equino/estadisticas${q}`
  );
  return json.data;
}

export async function fetchStockEquinoResumen(): Promise<{
  lotes: number;
  registros: number;
  dispositivos: number;
  dispositivos_total: number;
  ventas_dispositivos: number;
}> {
  const json = await request<{
    data: {
      lotes: number;
      registros: number;
      dispositivos: number;
      dispositivos_total?: number;
      ventas_dispositivos: number;
    };
  }>("/stock-equino/resumen");
  return {
    lotes: json.data.lotes,
    registros: json.data.registros,
    dispositivos: json.data.dispositivos,
    dispositivos_total: json.data.dispositivos_total ?? json.data.dispositivos,
    ventas_dispositivos: json.data.ventas_dispositivos,
  };
}

export async function fetchStockEquinaVentasDispositivos(): Promise<{
  total: number;
  claves: string[];
}> {
  const json = await request<{ data: { total: number; claves: string[] } }>(
    "/stock-equino/ventas-dispositivos"
  );
  return json.data;
}

export async function fetchStockEquinaSalidas(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  estado_dispositivo?: DispositivoEstado;
} = {}): Promise<{
  dispositivos: StockEquinaDispositivo[];
  bajasReparadas: number;
}> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{
    data: StockEquinaDispositivo[];
    bajas_reparadas: number;
  }>(`/stock-equino/salidas${q}`);
  return {
    dispositivos: json.data,
    bajasReparadas: json.bajas_reparadas ?? 0,
  };
}

export async function fetchStockEquinaDispositivos(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
  solo_bajas?: boolean;
  estado_dispositivo?: DispositivoEstado;
  vistaCuenta?: boolean;
}): Promise<StockEquinaDispositivo[]> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  if (filters.solo_bajas) params.set("solo_bajas", "1");
  if (filters.vistaCuenta) params.set("vista", "cuenta");
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockEquinaDispositivo[] }>(
    `/stock-equino/dispositivos${q}`
  );
  return json.data;
}

export async function fetchStockEquinaDispositivo(
  clave: string
): Promise<StockEquinaDispositivoDetalle> {
  const json = await request<{ data: StockEquinaDispositivoDetalle }>(
    `/stock-equino/dispositivos/${encodeURIComponent(clave)}`
  );
  return json.data;
}

export async function fetchStockEquinaDispositivoHistorial(
  clave: string
): Promise<StockEquinaDispositivoHistorial[]> {
  const json = await request<{ data: StockEquinaDispositivoHistorial[] }>(
    `/stock-equino/dispositivos/${encodeURIComponent(clave)}/historial-cambios`
  );
  return json.data;
}

export async function updateStockEquinaDispositivoSexo(
  clave: string,
  sexo: DispositivoSexo,
  eid?: string
): Promise<DispositivoSexo> {
  const json = await request<{ data: { sexo: DispositivoSexo } }>(
    `/stock-equino/dispositivos/${encodeURIComponent(clave)}/sexo`,
    {
      method: "PATCH",
      body: JSON.stringify({ sexo, eid }),
    }
  );
  return json.data.sexo;
}

export async function updateStockEquinaDispositivoEdad(
  clave: string,
  edad: number | null,
  eid?: string
): Promise<number | null> {
  const json = await request<{ data: { edad: number | null } }>(
    `/stock-equino/dispositivos/${encodeURIComponent(clave)}/edad`,
    {
      method: "PATCH",
      body: JSON.stringify({ edad, eid }),
    }
  );
  return json.data.edad;
}

export async function saveStockEquinaDispositivo(
  clave: string,
  data: {
    sexo: DispositivoSexo;
    empresa: DispositivoEmpresa;
    grupo: string;
    grupo_libre: string;
    potrero?: string;
    raza?: string;
    pelaje?: string;
    nacimiento_mes: number | null;
    nacimiento_anio: number | null;
    observaciones: string;
    estado: DispositivoEstado;
    tipo_baja?: TipoBaja | "";
    numero_guia?: string;
    baja_mes: number | null;
    baja_anio: number | null;
    rp?: string;
    nombre_animal?: string;
    registro?: string;
    premios?: string;
  },
  eid?: string
): Promise<{
  sexo: DispositivoSexo;
  empresa: DispositivoEmpresa;
  grupo: string;
  grupo_libre: string;
  potrero: string;
  raza: string;
  pelaje: string;
  edad: number | null;
  nacimiento_mes: number | null;
  nacimiento_anio: number | null;
  observaciones: string;
  estado: DispositivoEstado;
  tipo_baja: TipoBaja | "";
  numero_guia: string;
  baja_mes: number | null;
  baja_anio: number | null;
  rp?: string;
  nombre_animal?: string;
  registro?: string;
  premios?: string;
}> {
  const json = await request<{
    data: {
      sexo: DispositivoSexo;
      empresa: DispositivoEmpresa;
      grupo: string;
      grupo_libre: string;
      potrero: string;
      raza: string;
      pelaje: string;
      edad: number | null;
      nacimiento_mes: number | null;
      nacimiento_anio: number | null;
      observaciones: string;
      estado: DispositivoEstado;
      tipo_baja: TipoBaja | "";
      numero_guia: string;
      baja_mes: number | null;
      baja_anio: number | null;
      rp?: string;
      nombre_animal?: string;
      registro?: string;
      premios?: string;
    };
  }>(`/stock-equino/dispositivos/${encodeURIComponent(clave)}`, {
    method: "PATCH",
    body: JSON.stringify({ ...data, eid }),
  });
  return json.data;
}

export async function bulkPatchStockEquinaDispositivos(
  claves: string[],
  patch: Record<string, unknown>,
  eids: Record<string, string> = {}
): Promise<{
  actualizados: number;
  errores: { clave: string; mensaje: string }[];
}> {
  const json = await request<{
    data: {
      actualizados: number;
      errores: { clave: string; mensaje: string }[];
    };
  }>("/stock-equino/dispositivos/bulk", {
    method: "PATCH",
    body: JSON.stringify({ claves, patch, eids }),
  });
  return json.data;
}

export async function deleteStockEquinaDispositivos(claves: string[]): Promise<{
  eliminados: number;
  lecturas_eliminadas: number;
  no_encontrados: string[];
}> {
  const json = await request<{
    data: {
      eliminados: number;
      lecturas_eliminadas: number;
      no_encontrados: string[];
    };
  }>("/stock-equino/dispositivos/bulk-delete", {
    method: "POST",
    body: JSON.stringify({ claves }),
  });
  return json.data;
}

export async function vaciarStockEquinaCompleto(): Promise<{
  dispositivos_eliminados: number;
  lecturas_eliminadas: number;
  vinculos_sim_venta: number;
}> {
  const json = await request<{
    data: {
      dispositivos_eliminados: number;
      lecturas_eliminadas: number;
      vinculos_sim_venta: number;
    };
  }>("/stock-equino/dispositivos/wipe-all", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function fetchStockEquinaBackupInfo(): Promise<{
  disponible: boolean;
  creado_en: string | null;
  dispositivos: number;
  lecturas: number;
  historial: number;
  vinculos_sim: number;
}> {
  const json = await request<{
    data: {
      disponible: boolean;
      creado_en: string | null;
      dispositivos: number;
      lecturas: number;
      historial: number;
      vinculos_sim: number;
    };
  }>("/stock-equino/backup");
  return json.data;
}

export async function restaurarStockEquinaDesdeBackup(): Promise<{
  dispositivos_restaurados: number;
  lecturas_restauradas: number;
  historial_restaurado: number;
  vinculos_sim_restaurados: number;
}> {
  const json = await request<{
    data: {
      dispositivos_restaurados: number;
      lecturas_restauradas: number;
      historial_restaurado: number;
      vinculos_sim_restaurados: number;
    };
  }>("/stock-equino/backup/restore", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function importStockEquinoFile(
  file: File,
  empresa: string
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const form = new FormData();
  form.append("file", file);
  form.append("empresa", empresa);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-equino/import/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: { lote_id: number; insertados: number };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar");
  }
  return {
    message: json.message ?? "Importación completada",
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function importStockEquinoText(
  texto: string,
  nombreArchivo = "pegado.txt"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-equino/import/text", {
    method: "POST",
    body: JSON.stringify({ texto, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function importStockEquinoRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
    empresa?: string;
  }>,
  nombreArchivo = "carga-manual"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-equino/import/rows", {
    method: "POST",
    body: JSON.stringify({ rows, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function fetchStockEquinoRazas(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-equino/razas");
  return json.data ?? [];
}

export async function createStockEquinoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-equino/razas", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function deleteStockEquinoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-equino/razas", {
    method: "DELETE",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function fetchStockEquinoPelajes(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-equino/pelajes");
  return json.data ?? [];
}

export async function createStockEquinoPelaje(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-equino/pelajes", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function deleteStockEquinoPelaje(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-equino/pelajes", {
    method: "DELETE",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function altaStockEquinoGenerica(input: {
  cantidad: number;
  sexo: "MACHO" | "HEMBRA";
  fecha_nacimiento?: string;
  castrado?: boolean | null;
  potrero: string;
  empresa: string;
  raza?: string;
  pelaje?: string;
}): Promise<{
  message: string;
  creados: number;
  claves: string[];
  desde: string;
  hasta: string;
  lote_id: number;
  categoria: string;
}> {
  const json = await request<{
    message: string;
    data: {
      creados: number;
      claves: string[];
      desde: string;
      hasta: string;
      lote_id: number;
      categoria: string;
    };
  }>("/stock-equino/alta-generica", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function altaStockEquinoCabana(input: {
  rp: string;
  nombre_animal: string;
  fecha_nacimiento: string;
  sexo: "MACHO" | "HEMBRA";
  registro: string;
  premios?: string;
  raza?: string;
  pelaje?: string;
  castrado?: boolean | null;
  potrero: string;
  empresa: string;
}): Promise<{
  message: string;
  clave: string;
  lote_id: number;
  categoria: string;
  rp: string;
  nombre_animal: string;
}> {
  const json = await request<{
    message: string;
    data: {
      clave: string;
      lote_id: number;
      categoria: string;
      rp: string;
      nombre_animal: string;
    };
  }>("/stock-equino/alta-cabana", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export type AruBuscarPor = "registro" | "criador" | "nombre";

export interface AruRazaEquina {
  id: string;
  nombre: string;
}

export interface AruResultadoBusqueda {
  rp: string;
  criador: string;
  registro: string;
  nombre: string;
  publico: boolean;
  id_sesion: string;
  id_filtro: string;
  id: string;
  id_especie: string;
  id_raza: string;
  detalle_url?: string;
}

export interface AruDetalleAnimal {
  raza: string;
  nombre: string;
  sexo: "MACHO" | "HEMBRA" | "";
  fecha_nacimiento: string;
  rp: string;
  registro: string;
  premios: string;
  criador_codigo: string;
  criador_nombre: string;
  cabana: string;
  pelo: string;
  fuente_url?: string;
}

export async function fetchAruRazasEquinas(): Promise<AruRazaEquina[]> {
  const json = await request<{ data: AruRazaEquina[] }>("/stock-equino/aru/razas");
  return json.data ?? [];
}

export async function buscarAruPedigreeEquino(input: {
  raza_id: string;
  sexo?: "I" | "M" | "H";
  buscar_por: AruBuscarPor;
  consulta: string;
  rp?: string;
  rp_hasta?: string;
}): Promise<AruResultadoBusqueda[]> {
  const json = await request<{ data: AruResultadoBusqueda[]; total?: number }>(
    "/stock-equino/aru/buscar",
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
  return json.data ?? [];
}

export async function fetchAruDetalleEquino(input: {
  id: string;
  id_raza: string;
  id_filtro?: string;
  id_sesion?: string;
  id_especie?: string;
}): Promise<AruDetalleAnimal> {
  const json = await request<{ data: AruDetalleAnimal }>("/stock-equino/aru/detalle", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export interface AruArbolResolucion {
  embed_path: string;
  animal: Pick<
    AruResultadoBusqueda,
    "rp" | "registro" | "nombre" | "id" | "id_raza" | "publico"
  >;
}

export async function resolverAruArbolEquino(input: {
  registro?: string;
  rp?: string;
  nombre?: string;
  raza_id?: string;
  sexo?: "I" | "M" | "H" | "MACHO" | "HEMBRA";
}): Promise<AruArbolResolucion> {
  const json = await request<{ data: AruArbolResolucion }>("/stock-equino/aru/arbol", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function importStockEquinoBajaFile(
  file: File,
  tipo_baja: TipoBaja
): Promise<ImportBajaDispositivosResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("tipo_baja", tipo_baja);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-equino/baja/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar bajas");
  }
  return {
    message: json.message ?? "Bajas procesadas",
    ...json.data,
  };
}

export async function importStockEquinoBajaText(
  texto: string,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-equino/baja/text", {
    method: "POST",
    body: JSON.stringify({ texto, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockEquinoBajaRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
  }>,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-equino/baja/rows", {
    method: "POST",
    body: JSON.stringify({ rows, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockEquinoBajaDispositivos(
  items: BajaDispositivoDetalleInput[]
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
    };
  }>("/stock-equino/baja/dispositivos", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function deleteStockEquinoLote(id: number): Promise<void> {
  await request(`/stock-equino/lotes/${id}`, { method: "DELETE" });
}

export async function fetchStockOvinoLotes(): Promise<StockOvinoLote[]> {
  const json = await request<{ data: StockOvinoLote[] }>("/stock-ovino/lotes");
  return json.data;
}

export async function fetchStockOvinoUltimaImportacionArchivo(): Promise<{
  id: number;
  nombre: string;
  filas: number;
} | null> {
  const json = await request<{
    data: { id: number; nombre: string; filas: number } | null;
  }>("/stock-ovino/ultima-importacion-archivo");
  return json.data ?? null;
}

export async function fetchStockOvinoRegistros(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
}): Promise<StockOvinoRegistro[]> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockOvinoRegistro[] }>(
    `/stock-ovino/registros${q}`
  );
  return json.data;
}

export async function fetchStockOvinoEstadisticas(filters: {
  lote_id?: number;
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<StockOvinoEstadisticas> {
  const params = new URLSearchParams();
  if (filters.lote_id) params.set("lote_id", String(filters.lote_id));
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockOvinoEstadisticas }>(
    `/stock-ovino/estadisticas${q}`
  );
  return json.data;
}

export async function fetchStockOvinoResumen(): Promise<{
  lotes: number;
  registros: number;
  dispositivos: number;
  dispositivos_total: number;
  ventas_dispositivos: number;
}> {
  const json = await request<{
    data: {
      lotes: number;
      registros: number;
      dispositivos: number;
      dispositivos_total?: number;
      ventas_dispositivos: number;
    };
  }>("/stock-ovino/resumen");
  return {
    lotes: json.data.lotes,
    registros: json.data.registros,
    dispositivos: json.data.dispositivos,
    dispositivos_total: json.data.dispositivos_total ?? json.data.dispositivos,
    ventas_dispositivos: json.data.ventas_dispositivos,
  };
}

export async function fetchStockOvinaVentasDispositivos(): Promise<{
  total: number;
  claves: string[];
}> {
  const json = await request<{ data: { total: number; claves: string[] } }>(
    "/stock-ovino/ventas-dispositivos"
  );
  return json.data;
}

export async function fetchStockOvinaSalidas(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  estado_dispositivo?: DispositivoEstado;
} = {}): Promise<{
  dispositivos: StockOvinaDispositivo[];
  bajasReparadas: number;
}> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{
    data: StockOvinaDispositivo[];
    bajas_reparadas: number;
  }>(`/stock-ovino/salidas${q}`);
  return {
    dispositivos: json.data,
    bajasReparadas: json.bajas_reparadas ?? 0,
  };
}

export async function fetchStockOvinaDispositivos(filters: {
  busqueda?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_repetidos?: boolean;
  solo_bajas?: boolean;
  estado_dispositivo?: DispositivoEstado;
  vistaCuenta?: boolean;
}): Promise<StockOvinaDispositivo[]> {
  const params = new URLSearchParams();
  if (filters.busqueda?.trim()) params.set("busqueda", filters.busqueda.trim());
  if (filters.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters.solo_repetidos) params.set("solo_repetidos", "1");
  if (filters.solo_bajas) params.set("solo_bajas", "1");
  if (filters.vistaCuenta) params.set("vista", "cuenta");
  if (
    filters.estado_dispositivo === "MUERTO" ||
    filters.estado_dispositivo === "VENDIDO" ||
    filters.estado_dispositivo === "FRIGORIFICO" ||
    filters.estado_dispositivo === "PERDIDO"
  ) {
    params.set("estado_dispositivo", filters.estado_dispositivo);
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: StockOvinaDispositivo[] }>(
    `/stock-ovino/dispositivos${q}`
  );
  return json.data;
}

export async function fetchStockOvinaDispositivo(
  clave: string
): Promise<StockOvinaDispositivoDetalle> {
  const json = await request<{ data: StockOvinaDispositivoDetalle }>(
    `/stock-ovino/dispositivos/${encodeURIComponent(clave)}`
  );
  return json.data;
}

export async function fetchStockOvinaDispositivoHistorial(
  clave: string
): Promise<StockOvinaDispositivoHistorial[]> {
  const json = await request<{ data: StockOvinaDispositivoHistorial[] }>(
    `/stock-ovino/dispositivos/${encodeURIComponent(clave)}/historial-cambios`
  );
  return json.data;
}

export async function updateStockOvinaDispositivoSexo(
  clave: string,
  sexo: DispositivoSexo,
  eid?: string
): Promise<DispositivoSexo> {
  const json = await request<{ data: { sexo: DispositivoSexo } }>(
    `/stock-ovino/dispositivos/${encodeURIComponent(clave)}/sexo`,
    {
      method: "PATCH",
      body: JSON.stringify({ sexo, eid }),
    }
  );
  return json.data.sexo;
}

export async function updateStockOvinaDispositivoEdad(
  clave: string,
  edad: number | null,
  eid?: string
): Promise<number | null> {
  const json = await request<{ data: { edad: number | null } }>(
    `/stock-ovino/dispositivos/${encodeURIComponent(clave)}/edad`,
    {
      method: "PATCH",
      body: JSON.stringify({ edad, eid }),
    }
  );
  return json.data.edad;
}

export async function saveStockOvinaDispositivo(
  clave: string,
  data: {
    sexo: DispositivoSexo;
    empresa: DispositivoEmpresa;
    grupo: string;
    grupo_libre: string;
    potrero?: string;
    raza?: string;
    pelaje?: string;
    nacimiento_mes: number | null;
    nacimiento_anio: number | null;
    observaciones: string;
    estado: DispositivoEstado;
    tipo_baja?: TipoBaja | "";
    numero_guia?: string;
    baja_mes: number | null;
    baja_anio: number | null;
    rp?: string;
    nombre_animal?: string;
    registro?: string;
    premios?: string;
  },
  eid?: string
): Promise<{
  sexo: DispositivoSexo;
  empresa: DispositivoEmpresa;
  grupo: string;
  grupo_libre: string;
  potrero: string;
  raza: string;
  pelaje: string;
  edad: number | null;
  nacimiento_mes: number | null;
  nacimiento_anio: number | null;
  observaciones: string;
  estado: DispositivoEstado;
  tipo_baja: TipoBaja | "";
  numero_guia: string;
  baja_mes: number | null;
  baja_anio: number | null;
  rp?: string;
  nombre_animal?: string;
  registro?: string;
  premios?: string;
}> {
  const json = await request<{
    data: {
      sexo: DispositivoSexo;
      empresa: DispositivoEmpresa;
      grupo: string;
      grupo_libre: string;
      potrero: string;
      raza: string;
      pelaje: string;
      edad: number | null;
      nacimiento_mes: number | null;
      nacimiento_anio: number | null;
      observaciones: string;
      estado: DispositivoEstado;
      tipo_baja: TipoBaja | "";
      numero_guia: string;
      baja_mes: number | null;
      baja_anio: number | null;
      rp?: string;
      nombre_animal?: string;
      registro?: string;
      premios?: string;
    };
  }>(`/stock-ovino/dispositivos/${encodeURIComponent(clave)}`, {
    method: "PATCH",
    body: JSON.stringify({ ...data, eid }),
  });
  return json.data;
}

export async function bulkPatchStockOvinaDispositivos(
  claves: string[],
  patch: Record<string, unknown>,
  eids: Record<string, string> = {}
): Promise<{
  actualizados: number;
  errores: { clave: string; mensaje: string }[];
}> {
  const json = await request<{
    data: {
      actualizados: number;
      errores: { clave: string; mensaje: string }[];
    };
  }>("/stock-ovino/dispositivos/bulk", {
    method: "PATCH",
    body: JSON.stringify({ claves, patch, eids }),
  });
  return json.data;
}

export async function deleteStockOvinaDispositivos(claves: string[]): Promise<{
  eliminados: number;
  lecturas_eliminadas: number;
  no_encontrados: string[];
}> {
  const json = await request<{
    data: {
      eliminados: number;
      lecturas_eliminadas: number;
      no_encontrados: string[];
    };
  }>("/stock-ovino/dispositivos/bulk-delete", {
    method: "POST",
    body: JSON.stringify({ claves }),
  });
  return json.data;
}

export async function vaciarStockOvinaCompleto(): Promise<{
  dispositivos_eliminados: number;
  lecturas_eliminadas: number;
  vinculos_sim_venta: number;
}> {
  const json = await request<{
    data: {
      dispositivos_eliminados: number;
      lecturas_eliminadas: number;
      vinculos_sim_venta: number;
    };
  }>("/stock-ovino/dispositivos/wipe-all", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function fetchStockOvinaBackupInfo(): Promise<{
  disponible: boolean;
  creado_en: string | null;
  dispositivos: number;
  lecturas: number;
  historial: number;
  vinculos_sim: number;
}> {
  const json = await request<{
    data: {
      disponible: boolean;
      creado_en: string | null;
      dispositivos: number;
      lecturas: number;
      historial: number;
      vinculos_sim: number;
    };
  }>("/stock-ovino/backup");
  return json.data;
}

export async function restaurarStockOvinaDesdeBackup(): Promise<{
  dispositivos_restaurados: number;
  lecturas_restauradas: number;
  historial_restaurado: number;
  vinculos_sim_restaurados: number;
}> {
  const json = await request<{
    data: {
      dispositivos_restaurados: number;
      lecturas_restauradas: number;
      historial_restaurado: number;
      vinculos_sim_restaurados: number;
    };
  }>("/stock-ovino/backup/restore", {
    method: "POST",
    body: JSON.stringify({}),
  });
  return json.data;
}

export async function importStockOvinoFile(
  file: File,
  empresa: string
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const form = new FormData();
  form.append("file", file);
  form.append("empresa", empresa);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-ovino/import/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: { lote_id: number; insertados: number };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar");
  }
  return {
    message: json.message ?? "Importación completada",
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function importStockOvinoText(
  texto: string,
  nombreArchivo = "pegado.txt"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-ovino/import/text", {
    method: "POST",
    body: JSON.stringify({ texto, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function importStockOvinoRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
    empresa?: string;
  }>,
  nombreArchivo = "carga-manual"
): Promise<{ message: string; lote_id: number; insertados: number }> {
  const json = await request<{
    message: string;
    data: { lote_id: number; insertados: number };
  }>("/stock-ovino/import/rows", {
    method: "POST",
    body: JSON.stringify({ rows, nombre_archivo: nombreArchivo }),
  });
  return {
    message: json.message,
    lote_id: json.data.lote_id,
    insertados: json.data.insertados,
  };
}

export async function fetchStockOvinoRazas(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/stock-ovino/razas");
  return json.data ?? [];
}

export async function createStockOvinoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ovino/razas", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function deleteStockOvinoRaza(nombre: string): Promise<string> {
  const json = await request<{ data: { nombre: string } }>("/stock-ovino/razas", {
    method: "DELETE",
    body: JSON.stringify({ nombre }),
  });
  return json.data.nombre;
}

export async function altaStockOvinoGenerica(input: {
  cantidad: number;
  sexo: "MACHO" | "HEMBRA";
  fecha_nacimiento?: string;
  castrado?: boolean | null;
  potrero: string;
  empresa: string;
  raza?: string;
  pelaje?: string;
}): Promise<{
  message: string;
  creados: number;
  claves: string[];
  desde: string;
  hasta: string;
  lote_id: number;
  categoria: string;
}> {
  const json = await request<{
    message: string;
    data: {
      creados: number;
      claves: string[];
      desde: string;
      hasta: string;
      lote_id: number;
      categoria: string;
    };
  }>("/stock-ovino/alta-generica", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function altaStockOvinoCabana(input: {
  rp: string;
  nombre_animal: string;
  fecha_nacimiento: string;
  sexo: "MACHO" | "HEMBRA";
  registro: string;
  premios?: string;
  raza?: string;
  pelaje?: string;
  castrado?: boolean | null;
  potrero: string;
  empresa: string;
}): Promise<{
  message: string;
  clave: string;
  lote_id: number;
  categoria: string;
  rp: string;
  nombre_animal: string;
}> {
  const json = await request<{
    message: string;
    data: {
      clave: string;
      lote_id: number;
      categoria: string;
      rp: string;
      nombre_animal: string;
    };
  }>("/stock-ovino/alta-cabana", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockOvinoBajaFile(
  file: File,
  tipo_baja: TipoBaja
): Promise<ImportBajaDispositivosResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("tipo_baja", tipo_baja);
  let res: Response;
  try {
    res = await fetch(`${API}/stock-ovino/baja/file`, {
      ...FETCH_INIT,
      method: "POST",
      body: form,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    message?: string;
    data?: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  };
  if (!json.ok || !json.data) {
    throw new Error(json.error || "Error al importar bajas");
  }
  return {
    message: json.message ?? "Bajas procesadas",
    ...json.data,
  };
}

export async function importStockOvinoBajaText(
  texto: string,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-ovino/baja/text", {
    method: "POST",
    body: JSON.stringify({ texto, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockOvinoBajaRows(
  rows: Array<{
    eid: string;
    vid?: string;
    fecha: string;
    hora?: string;
    condicion?: string;
  }>,
  estado: TipoBajaImport
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
      estado: TipoBajaImport;
      tipo_baja?: TipoBaja;
    };
  }>("/stock-ovino/baja/rows", {
    method: "POST",
    body: JSON.stringify({ rows, estado }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function importStockOvinoBajaDispositivos(
  items: BajaDispositivoDetalleInput[]
): Promise<ImportBajaDispositivosResult> {
  const json = await request<{
    message: string;
    data: {
      actualizados: number;
      no_encontrados: number;
      duplicados_omitidos: number;
      ambiguos: number;
      muestra_no_encontrados: string[];
      muestra_ambiguos: string[];
    };
  }>("/stock-ovino/baja/dispositivos", {
    method: "POST",
    body: JSON.stringify({ items }),
  });
  return {
    message: json.message,
    ...json.data,
  };
}

export async function deleteStockOvinoLote(id: number): Promise<void> {
  await request(`/stock-ovino/lotes/${id}`, { method: "DELETE" });
}


export async function fetchProveedores(
  busqueda?: string,
  opts?: { ambitoCuenta?: boolean }
): Promise<Proveedor[]> {
  const params = new URLSearchParams();
  if (busqueda?.trim()) params.set("busqueda", busqueda.trim());
  if (opts?.ambitoCuenta) params.set("ambito", "cuenta");
  const q = params.toString();
  const json = await request<{ data: Proveedor[] }>(`/proveedores${q ? `?${q}` : ""}`);
  return json.data;
}

export async function fetchSiguienteCodProveedor(): Promise<number> {
  const json = await request<{ cod: number }>("/proveedores/siguiente-cod");
  return json.cod;
}

export async function createProveedor(data: ProveedorForm): Promise<Proveedor> {
  const json = await request<{ data: Proveedor; message: string }>("/proveedores", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function updateProveedor(
  id: number,
  data: ProveedorForm
): Promise<Proveedor> {
  const json = await request<{ data: Proveedor; message: string }>(
    `/proveedores/id/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function updateProveedorRubroClasificacion(
  id: number,
  data: ProveedorRubroClasificacionInput
): Promise<Proveedor> {
  const json = await request<{ data: Proveedor; message: string }>(
    `/proveedores/id/${id}/clasificacion`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function updateProveedorClasificacionResultado(
  id: number,
  clasificacion_resultado: ClasificacionResultado | null
): Promise<Proveedor> {
  const json = await request<{ data: Proveedor; message: string }>(
    `/proveedores/id/${id}/clasificacion`,
    {
      method: "PATCH",
      body: JSON.stringify({ clasificacion_resultado }),
    }
  );
  return json.data;
}

export async function deleteProveedor(id: number): Promise<void> {
  await request(`/proveedores/id/${id}`, { method: "DELETE" });
}

export async function fetchRubros(soloActivos = false): Promise<Rubro[]> {
  const q = soloActivos ? "?solo_activos=1" : "";
  const json = await request<{ data: Rubro[] }>(`/rubros${q}`);
  return json.data;
}

export async function createRubro(data: RubroForm): Promise<Rubro> {
  const json = await request<{ data: Rubro; message: string }>("/rubros", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function updateRubro(id: number, data: RubroForm): Promise<Rubro> {
  const json = await request<{ data: Rubro; message: string }>(`/rubros/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function deleteRubro(id: number): Promise<void> {
  await request(`/rubros/${id}`, { method: "DELETE" });
}

export async function fetchSubRubros(soloActivos = false): Promise<SubRubro[]> {
  const q = soloActivos ? "?solo_activos=1" : "";
  const json = await request<{ data: SubRubro[] }>(`/sub-rubros${q}`);
  return json.data;
}

export async function fetchSubRubroGrupos(): Promise<string[]> {
  const json = await request<{ data: string[] }>("/sub-rubros/grupos");
  return json.data;
}

export async function createSubRubro(data: SubRubroForm): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>("/sub-rubros", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

/** Crea un sub-rubro vinculado al rubro contable del formulario de gastos. */
export async function createSubRubroByRubro(
  rubro: string,
  nombre: string
): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>(
    "/sub-rubros/desde-rubro",
    {
      method: "POST",
      body: JSON.stringify({ rubro, nombre, activo: true }),
    }
  );
  return json.data;
}

export async function updateSubRubro(
  id: number,
  data: SubRubroForm
): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>(
    `/sub-rubros/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteSubRubro(id: number): Promise<void> {
  await request(`/sub-rubros/${id}`, { method: "DELETE" });
}

export async function fetchSubRubroItemCounts(
  ids: number[]
): Promise<Record<number, number>> {
  if (!ids.length) return {};
  const json = await request<{ data: Record<number, number> }>(
    `/sub-rubros/items-counts?ids=${ids.join(",")}`
  );
  return json.data ?? {};
}

export async function fetchSubRubroItemsBatch(
  ids: number[]
): Promise<Record<number, SubRubroItem[]>> {
  if (!ids.length) return {};
  const json = await request<{ data: Record<number, SubRubroItem[]> }>(
    `/sub-rubros/items-batch?ids=${ids.join(",")}`
  );
  return json.data ?? {};
}

export async function fetchSubRubroItems(
  subRubroId: number,
  soloActivos = false
): Promise<SubRubroItem[]> {
  const q = soloActivos ? "?solo_activos=1" : "";
  const json = await request<{ data: SubRubroItem[] }>(
    `/sub-rubros/${subRubroId}/items${q}`
  );
  return json.data;
}

export async function fetchSubRubroItemsByNombre(
  subRubroNombre: string,
  soloActivos = true
): Promise<SubRubroItem[]> {
  const params = new URLSearchParams({
    sub_rubro: subRubroNombre,
    solo_activos: soloActivos ? "1" : "0",
  });
  const json = await request<{ data: SubRubroItem[] }>(
    `/sub-rubros/items?${params}`
  );
  return json.data;
}

export async function createSubRubroItem(
  subRubroId: number,
  nombre: string
): Promise<SubRubroItem> {
  const json = await request<{ data: SubRubroItem; message: string }>(
    `/sub-rubros/${subRubroId}/items`,
    { method: "POST", body: JSON.stringify({ nombre, activo: true }) }
  );
  return json.data;
}

/** Crea un ítem en el sub-rubro indicado por nombre (rubro = grupo del sub-rubro en BD). */
export async function createSubRubroItemByNombre(
  subRubroNombre: string,
  nombre: string
): Promise<SubRubroItem> {
  const json = await request<{ data: SubRubroItem; message: string }>(
    "/sub-rubros/items",
    {
      method: "POST",
      body: JSON.stringify({
        sub_rubro: subRubroNombre,
        nombre,
        activo: true,
      }),
    }
  );
  return json.data;
}

export async function deleteSubRubroItem(id: number): Promise<void> {
  await request(`/sub-rubro-items/${id}`, { method: "DELETE" });
}

export type DeleteSubRubrosGrupoResult = {
  deleted: number;
  blocked: Array<{ nombre: string; razon: string }>;
};

export type GrupoIconoInfo =
  | { tipo: "imagen"; url: string }
  | { tipo: "emoji"; emoji: string };

function normalizeGrupoIconosMap(
  raw: Record<string, GrupoIconoInfo | string>
): Record<string, GrupoIconoInfo> {
  const map: Record<string, GrupoIconoInfo> = {};
  for (const [grupo, val] of Object.entries(raw)) {
    if (typeof val === "string") {
      map[grupo] = { tipo: "imagen", url: val };
    } else if (val && (val.tipo === "imagen" || val.tipo === "emoji")) {
      map[grupo] = val;
    }
  }
  return map;
}

export async function fetchGrupoIconos(): Promise<Record<string, GrupoIconoInfo>> {
  const json = await request<{ data: Record<string, GrupoIconoInfo | string> }>(
    "/grupo-iconos"
  );
  return normalizeGrupoIconosMap(json.data ?? {});
}

export async function uploadGrupoIcono(
  grupo: string,
  file: File
): Promise<GrupoIconoInfo> {
  const fd = new FormData();
  fd.append("imagen", file);
  let res: Response;
  try {
    res = await fetch(`${API}/grupo-iconos/${encodeURIComponent(grupo)}/imagen`, {
      ...FETCH_INIT,
      method: "POST",
      body: fd,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    data?: { icono: GrupoIconoInfo };
  };
  if (!json.ok || !json.data?.icono) {
    throw new Error(json.error || `Error al subir imagen (${res.status})`);
  }
  return json.data.icono;
}

export async function setGrupoIconoEmoji(
  grupo: string,
  emoji: string
): Promise<GrupoIconoInfo> {
  const json = await request<{ data: { icono: GrupoIconoInfo } }>(
    `/grupo-iconos/${encodeURIComponent(grupo)}/emoji`,
    { method: "PUT", body: JSON.stringify({ emoji }) }
  );
  return json.data.icono;
}

export async function clearGrupoIcono(grupo: string): Promise<void> {
  await request(`/grupo-iconos/${encodeURIComponent(grupo)}/imagen`, {
    method: "DELETE",
  });
}

function gastosRubrosSagQuery(
  extra: Record<string, string | number | boolean | undefined> = {}
): string {
  const params = new URLSearchParams({ ambito: "sag" });
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined || v === "") continue;
    params.set(k, String(v));
  }
  return `?${params.toString()}`;
}

function sagRubrosBody(data: Record<string, unknown>): string {
  return JSON.stringify({ ...data, ambito: "sag" });
}

export async function fetchSagSubRubros(soloActivos = false): Promise<SubRubro[]> {
  const json = await request<{ data: SubRubro[] }>(
    `/sub-rubros${gastosRubrosSagQuery({ solo_activos: soloActivos ? 1 : undefined })}`
  );
  return json.data;
}

export async function createSagSubRubro(data: SubRubroForm): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>("/sub-rubros", {
    method: "POST",
    body: sagRubrosBody(data),
  });
  return json.data;
}

export async function updateSagSubRubro(id: number, data: SubRubroForm): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>(
    `/sub-rubros/${id}`,
    { method: "PUT", body: sagRubrosBody(data) }
  );
  return json.data;
}

export async function deleteSagSubRubro(id: number): Promise<void> {
  await request(`/sub-rubros/${id}${gastosRubrosSagQuery()}`, { method: "DELETE" });
}

export async function renameSagSubRubroGrupo(
  anterior: string,
  nuevo: string
): Promise<{ updated: number; nombre: string }> {
  const json = await request<{
    data: { updated: number; nombre: string };
    message: string;
  }>("/sub-rubros/grupo/rename", {
    method: "PUT",
    body: sagRubrosBody({ anterior, nuevo }),
  });
  return json.data;
}

export async function deleteSagSubRubrosGrupo(
  grupo: string
): Promise<DeleteSubRubrosGrupoResult> {
  const json = await request<{
    data: DeleteSubRubrosGrupoResult;
    message: string;
  }>(`/sub-rubros/grupo/${encodeURIComponent(grupo)}${gastosRubrosSagQuery()}`, {
    method: "DELETE",
  });
  return json.data;
}

export async function fetchSagGrupoIconos(): Promise<Record<string, GrupoIconoInfo>> {
  const json = await request<{ data: Record<string, GrupoIconoInfo | string> }>(
    `/grupo-iconos${gastosRubrosSagQuery()}`
  );
  return normalizeGrupoIconosMap(json.data ?? {});
}

export async function uploadSagGrupoIcono(
  grupo: string,
  file: File
): Promise<GrupoIconoInfo> {
  const fd = new FormData();
  fd.append("imagen", file);
  fd.append("ambito", "sag");
  let res: Response;
  try {
    res = await fetch(`${API}/grupo-iconos/${encodeURIComponent(grupo)}/imagen`, {
      ...FETCH_INIT,
      method: "POST",
      body: fd,
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    data?: { icono: GrupoIconoInfo };
  };
  if (!json.ok || !json.data?.icono) {
    throw new Error(json.error || `Error al subir imagen (${res.status})`);
  }
  return json.data.icono;
}

export async function setSagGrupoIconoEmoji(
  grupo: string,
  emoji: string
): Promise<GrupoIconoInfo> {
  const json = await request<{ data: { icono: GrupoIconoInfo } }>(
    `/grupo-iconos/${encodeURIComponent(grupo)}/emoji`,
    { method: "PUT", body: sagRubrosBody({ emoji }) }
  );
  return json.data.icono;
}

export async function clearSagGrupoIcono(grupo: string): Promise<void> {
  await request(`/grupo-iconos/${encodeURIComponent(grupo)}/imagen${gastosRubrosSagQuery()}`, {
    method: "DELETE",
  });
}

export async function createSagSubRubroItem(
  subRubroId: number,
  nombre: string
): Promise<SubRubroItem> {
  const json = await request<{ data: SubRubroItem; message: string }>(
    `/sub-rubros/${subRubroId}/items`,
    { method: "POST", body: sagRubrosBody({ nombre, activo: true }) }
  );
  return json.data;
}

export async function fetchGastosRubrosMonitorSnapshot(): Promise<RubrosMonitorSnapshot> {
  const json = await request<{ data: RubrosMonitorSnapshot }>("/gastos-rubros/monitor");
  return json.data;
}

export async function fetchGastosRubrosMonitorCuenta(
  cuentaId: number
): Promise<RubrosMonitorCuentaDetalle> {
  const json = await request<{ data: RubrosMonitorCuentaDetalle }>(
    `/gastos-rubros/monitor/${cuentaId}`
  );
  return json.data;
}

export function resolveGrupoIcono(
  map: Record<string, GrupoIconoInfo>,
  grupo: string
): GrupoIconoInfo | undefined {
  if (map[grupo]) return map[grupo];
  const key = Object.keys(map).find(
    (k) => k.localeCompare(grupo, "es", { sensitivity: "accent" }) === 0
  );
  return key ? map[key] : undefined;
}

export async function renameSubRubroGrupo(
  anterior: string,
  nuevo: string
): Promise<{ updated: number; nombre: string }> {
  const json = await request<{
    data: { updated: number; nombre: string };
    message: string;
  }>("/sub-rubros/grupo/rename", {
    method: "PUT",
    body: JSON.stringify({ anterior, nuevo }),
  });
  return json.data;
}

export async function deleteSubRubrosGrupo(
  grupo: string
): Promise<DeleteSubRubrosGrupoResult> {
  const json = await request<{
    data: DeleteSubRubrosGrupoResult;
    message: string;
  }>(`/sub-rubros/grupo/${encodeURIComponent(grupo)}`, { method: "DELETE" });
  return json.data;
}

// —— Rubros / sub-rubros de ingresos por ventas ——

export async function fetchVentaSubRubros(soloActivos = false): Promise<SubRubro[]> {
  const q = soloActivos ? "?solo_activos=1" : "";
  const json = await request<{ data: SubRubro[] }>(`/venta-sub-rubros${q}`);
  return json.data;
}

export async function createVentaSubRubro(data: SubRubroForm): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>("/venta-sub-rubros", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function updateVentaSubRubro(
  id: number,
  data: SubRubroForm
): Promise<SubRubro> {
  const json = await request<{ data: SubRubro; message: string }>(
    `/venta-sub-rubros/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteVentaSubRubro(id: number): Promise<void> {
  await request(`/venta-sub-rubros/${id}`, { method: "DELETE" });
}

export async function fetchVentaSubRubroItemsBatch(
  ids: number[]
): Promise<Record<number, SubRubroItem[]>> {
  if (!ids.length) return {};
  const json = await request<{ data: Record<number, SubRubroItem[]> }>(
    `/venta-sub-rubros/items-batch?ids=${ids.join(",")}`
  );
  return json.data ?? {};
}

export async function createVentaSubRubroItem(
  subRubroId: number,
  nombre: string
): Promise<SubRubroItem> {
  const json = await request<{ data: SubRubroItem; message: string }>(
    `/venta-sub-rubros/${subRubroId}/items`,
    { method: "POST", body: JSON.stringify({ nombre, activo: true }) }
  );
  return json.data;
}

export async function deleteVentaSubRubroItem(id: number): Promise<void> {
  await request(`/venta-sub-rubro-items/${id}`, { method: "DELETE" });
}

export async function fetchVentaGrupoIconos(): Promise<Record<string, GrupoIconoInfo>> {
  const json = await request<{ data: Record<string, GrupoIconoInfo | string> }>(
    "/venta-grupo-iconos"
  );
  return normalizeGrupoIconosMap(json.data ?? {});
}

export async function uploadVentaGrupoIcono(
  grupo: string,
  file: File
): Promise<GrupoIconoInfo> {
  const fd = new FormData();
  fd.append("imagen", file);
  let res: Response;
  try {
    res = await fetch(
      `${API}/venta-grupo-iconos/${encodeURIComponent(grupo)}/imagen`,
      { ...FETCH_INIT, method: "POST", body: fd }
    );
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as {
    ok?: boolean;
    error?: string;
    data?: { icono: GrupoIconoInfo };
  };
  if (!json.ok || !json.data?.icono) {
    throw new Error(json.error || `Error al subir imagen (${res.status})`);
  }
  return json.data.icono;
}

export async function setVentaGrupoIconoEmoji(
  grupo: string,
  emoji: string
): Promise<GrupoIconoInfo> {
  const json = await request<{ data: { icono: GrupoIconoInfo } }>(
    `/venta-grupo-iconos/${encodeURIComponent(grupo)}/emoji`,
    { method: "PUT", body: JSON.stringify({ emoji }) }
  );
  return json.data.icono;
}

export async function clearVentaGrupoIcono(grupo: string): Promise<void> {
  await request(`/venta-grupo-iconos/${encodeURIComponent(grupo)}/imagen`, {
    method: "DELETE",
  });
}

export function resolveVentaGrupoIcono(
  map: Record<string, GrupoIconoInfo>,
  grupo: string
): GrupoIconoInfo | undefined {
  return resolveGrupoIcono(map, grupo);
}

export async function renameVentaSubRubroGrupo(
  anterior: string,
  nuevo: string
): Promise<{ updated: number; nombre: string }> {
  const json = await request<{
    data: { updated: number; nombre: string };
    message: string;
  }>("/venta-sub-rubros/grupo/rename", {
    method: "PUT",
    body: JSON.stringify({ anterior, nuevo }),
  });
  return json.data;
}

export async function deleteVentaSubRubrosGrupo(
  grupo: string
): Promise<DeleteSubRubrosGrupoResult> {
  const json = await request<{
    data: DeleteSubRubrosGrupoResult;
    message: string;
  }>(`/venta-sub-rubros/grupo/${encodeURIComponent(grupo)}`, { method: "DELETE" });
  return json.data;
}

export async function fetchRubroVinculos(rubroId: number): Promise<number[]> {
  const json = await request<{ data: { sub_rubro_ids: number[] } }>(
    `/rubros/${rubroId}/vinculos-sub-rubros`
  );
  return json.data.sub_rubro_ids;
}

export async function saveRubroVinculos(
  rubroId: number,
  subRubroIds: number[]
): Promise<void> {
  await request(`/rubros/${rubroId}/vinculos-sub-rubros`, {
    method: "PUT",
    body: JSON.stringify({ sub_rubro_ids: subRubroIds }),
  });
}

export async function fetchRubroVinculosMapa(): Promise<RubroVinculoMapaItem[]> {
  const json = await request<{ data: RubroVinculoMapaItem[] }>("/rubro-vinculos/mapa");
  return json.data;
}

export async function fetchResponsables(
  soloActivos = false,
  opts?: { ambitoCuenta?: boolean }
): Promise<Responsable[]> {
  const params = new URLSearchParams();
  if (soloActivos) params.set("solo_activos", "1");
  if (opts?.ambitoCuenta) params.set("ambito", "cuenta");
  const q = params.toString();
  const json = await request<{ data: Responsable[] }>(`/responsables${q ? `?${q}` : ""}`);
  return json.data;
}

export async function createResponsable(data: ResponsableForm): Promise<Responsable> {
  const json = await request<{ data: Responsable; message: string }>("/responsables", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function updateResponsable(
  id: number,
  data: ResponsableForm
): Promise<Responsable> {
  const json = await request<{ data: Responsable; message: string }>(
    `/responsables/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteResponsable(id: number): Promise<void> {
  await request(`/responsables/${id}`, { method: "DELETE" });
}

export async function fetchTipoCambioParaFecha(
  par: ParDivisa,
  fecha: string
): Promise<{ par: ParDivisa; valor: number; fecha_tc: string } | null> {
  const params = new URLSearchParams({ par, fecha });
  const json = await request<{
    data: { par: ParDivisa; valor: number; fecha_tc: string } | null;
  }>(`/divisas/para-fecha?${params}`);
  return json.data;
}

export async function fetchDivisas(filters?: {
  par?: ParDivisa;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<{
  data: TipoCambio[];
  ultimos: TipoCambio[];
  indicadores: DivisaIndicadores;
}> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{
    data: TipoCambio[];
    ultimos: TipoCambio[];
    indicadores: DivisaIndicadores;
  }>(`/divisas${q}`);
  return {
    data: json.data,
    ultimos: json.ultimos,
    indicadores: json.indicadores,
  };
}

export async function fetchPreciosGanado(filters?: {
  segmento?: SegmentoPreciosGanado;
  categoria?: string;
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<{
  segmento: SegmentoPreciosGanado;
  data: PrecioGanado[];
  semanas: SemanaPreciosGanado[];
  ultima: SemanaPreciosGanado | null;
  resumen_local: PrecioGanadoResumenLocal;
  categorias: string[];
  labels: Record<string, string>;
}> {
  const params = new URLSearchParams();
  if (filters) {
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
  }
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{
    segmento: SegmentoPreciosGanado;
    data: PrecioGanado[];
    semanas: SemanaPreciosGanado[];
    ultima: SemanaPreciosGanado | null;
    resumen_local: PrecioGanadoResumenLocal;
    categorias: string[];
    labels: Record<string, string>;
  }>(`/precios-ganado${q}`);
  return {
    segmento: json.segmento,
    data: json.data,
    semanas: json.semanas,
    ultima: json.ultima,
    resumen_local: json.resumen_local,
    categorias: json.categorias,
    labels: json.labels,
  };
}

export async function importPreciosGanadoAcg(options?: {
  segmento?: SegmentoPreciosGanado | "ALL";
}): Promise<{
  message: string;
  insertados: number;
  actualizados: number;
  ignorados: number;
  sin_cambios?: number;
  total: number;
  segmento?: SegmentoPreciosGanado | "ALL";
}> {
  return request("/precios-ganado/import/acg", {
    method: "POST",
    body: JSON.stringify(options ?? { segmento: "ALL" }),
  });
}

export async function fetchSimuladorPreciosReferencia(
  tipo: SimuladorVentaTipo
): Promise<SimuladorPreciosReferencia> {
  const json = await request<SimuladorPreciosReferencia & { ok: boolean }>(
    `/simulador-venta-ganado/precios-referencia?tipo=${tipo}`
  );
  return {
    tipo: json.tipo,
    segmento: json.segmento,
    ultima: json.ultima,
    precios: json.precios,
    labels: json.labels,
    categorias: json.categorias,
    siguiente_numero_operacion: json.siguiente_numero_operacion,
  };
}

export async function fetchSimulacionesVentaGanado(filters?: {
  tipo?: SimuladorVentaTipo;
  limit?: number;
}): Promise<SimuladorVentaGanadoRow[]> {
  const params = new URLSearchParams();
  if (filters?.tipo) params.set("tipo", filters.tipo);
  if (filters?.limit != null) params.set("limit", String(filters.limit));
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: SimuladorVentaGanadoRow[] }>(
    `/simulador-venta-ganado${q}`
  );
  return json.data;
}

export async function saveSimulacionVentaGanado(data: {
  tipo: SimuladorVentaTipo;
  categoria: string;
  modo_kg: SimuladorModoKg;
  precio_usd_kg: number;
  precio_ref_anio?: number | null;
  precio_ref_semana?: number | null;
  precio_ref_fecha_hasta?: string | null;
  cantidad_animales?: number | null;
  kg_promedio?: number | null;
  kg_total: number;
  rendimiento?: number | null;
  total_usd: number;
  total_usd_por_cabeza?: number | null;
  notas?: string | null;
}): Promise<{ data: SimuladorVentaGanadoRow; message: string }> {
  return request("/simulador-venta-ganado", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function deleteSimulacionVentaGanado(id: number): Promise<{ message: string }> {
  return request(`/simulador-venta-ganado/${id}`, { method: "DELETE" });
}

export async function updateSimulacionVentaGanado(
  id: number,
  data: {
    tipo: SimuladorVentaTipo;
    categoria: string;
    modo_kg: SimuladorModoKg;
    precio_usd_kg: number;
    precio_ref_anio?: number | null;
    precio_ref_semana?: number | null;
    precio_ref_fecha_hasta?: string | null;
    cantidad_animales?: number | null;
    kg_promedio?: number | null;
    kg_total: number;
    rendimiento?: number | null;
    total_usd: number;
    total_usd_por_cabeza?: number | null;
    notas?: string | null;
  }
): Promise<{ data: SimuladorVentaGanadoRow; message: string }> {
  return request(`/simulador-venta-ganado/${id}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });
}

export async function patchSimulacionVentaGanado(
  id: number,
  patch: {
    destacada?: boolean;
    venta_realizada?: boolean;
    valores_reales?: SimuladorVentaRealInput;
  }
): Promise<{ data: SimuladorVentaGanadoRow; message: string; restaurados?: number }> {
  return request(`/simulador-venta-ganado/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
}

export async function fetchSimuladorVentaAuditoria(
  id: number,
  limit?: number
): Promise<{
  data: SimuladorVentaAuditoriaRow[];
  labels: Record<SimuladorVentaAuditoriaTipo, string>;
}> {
  const q = limit != null ? `?limit=${limit}` : "";
  const json = await request<{
    ok: boolean;
    data: Array<Omit<SimuladorVentaAuditoriaRow, "detalle"> & { detalle: string }>;
    labels: Record<SimuladorVentaAuditoriaTipo, string>;
  }>(`/simulador-venta-ganado/${id}/auditoria${q}`);

  const data = json.data.map((row) => {
    let detalle: SimuladorVentaAuditoriaDetalle | null = null;
    if (row.detalle?.trim()) {
      try {
        detalle = JSON.parse(row.detalle) as SimuladorVentaAuditoriaDetalle;
      } catch {
        detalle = null;
      }
    }
    return { ...row, detalle };
  });

  return { data, labels: json.labels };
}

export async function fetchSimuladorVentaDispositivos(
  id: number
): Promise<{
  data: SimuladorVentaDispositivoRow[];
  categoria?: CategoriaPrecioGanado;
  categoria_corregida?: {
    antes: string;
    despues: CategoriaPrecioGanado;
    labelAntes: string;
    labelDespues: string;
  } | null;
}> {
  const json = await request<{
    ok: boolean;
    data: SimuladorVentaDispositivoRow[];
    categoria?: CategoriaPrecioGanado;
    categoria_corregida?: {
      antes: string;
      despues: CategoriaPrecioGanado;
      labelAntes: string;
      labelDespues: string;
    } | null;
  }>(`/simulador-venta-ganado/${id}/dispositivos`);
  return {
    data: json.data,
    categoria: json.categoria,
    categoria_corregida: json.categoria_corregida ?? null,
  };
}

export async function saveSimuladorVentaDispositivos(
  id: number,
  dispositivos: Array<{ clave: string; eid: string; vid: string }>
): Promise<{
  data: SimuladorVentaDispositivoRow[];
  message: string;
  restaurados?: number;
  bajados?: number;
  categoria?: CategoriaPrecioGanado;
  categoria_corregida?: {
    antes: string;
    despues: CategoriaPrecioGanado;
    labelAntes: string;
    labelDespues: string;
  } | null;
}> {
  return request(`/simulador-venta-ganado/${id}/dispositivos`, {
    method: "PUT",
    body: JSON.stringify({ dispositivos }),
  });
}

export async function insertDivisa(data: TipoCambioForm): Promise<void> {
  const res = await fetch(`${API}/divisas`, {
    ...FETCH_INIT,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Error al guardar");
}

export async function importDivisasFile(
  file: File
): Promise<{ message: string; insertados: number; actualizados: number; total: number }> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API}/divisas/import/file`, {
    ...FETCH_INIT,
    method: "POST",
    body: form,
  });
  const json = await res.json();
  if (!json.ok) throw new Error(json.error || "Error al importar");
  return json;
}

export async function importDivisasInvestingUyu(filters?: {
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<{
  message: string;
  insertados: number;
  actualizados: number;
  total: number;
  parseadas?: number;
  rango_html?: { desde: string; hasta: string };
  aviso?: string;
  fuente?: string;
}> {
  return request("/divisas/import/investing-uyu", {
    method: "POST",
    body: JSON.stringify(filters ?? {}),
  });
}

type ImportDivisasAutoOptions = {
  anos?: number;
  fecha_desde?: string;
  fecha_hasta?: string;
  solo_nuevos?: boolean;
  completo?: boolean;
};

type ImportDivisasAutoResult = {
  message: string;
  insertados: number;
  actualizados: number;
  ignorados?: number;
  total: number;
  parseadas?: number;
  rango?: { desde: string; hasta: string };
  lotes?: number;
  fuente?: string;
  ya_actualizado?: boolean;
  ultima_guardada?: string;
};

/** Histórico BCU — USD → pesos uruguayos (cuántos $U por 1 USD). */
export async function importDivisasBcuUyu(
  options?: ImportDivisasAutoOptions
): Promise<ImportDivisasAutoResult> {
  return request("/divisas/import/bcu-uyu", {
    method: "POST",
    body: JSON.stringify({ anos: 2, solo_nuevos: true, ...options }),
  });
}

/** Histórico Yahoo — reales brasileños por 1 USD. */
export async function importDivisasYahooBrl(
  options?: ImportDivisasAutoOptions
): Promise<ImportDivisasAutoResult> {
  return request("/divisas/import/yahoo-brl", {
    method: "POST",
    body: JSON.stringify({ anos: 2, solo_nuevos: true, ...options }),
  });
}

export async function importDivisasText(
  text: string
): Promise<{ message: string; insertados: number; actualizados: number; total: number }> {
  return request("/divisas/import/text", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export async function fetchResumen(filters: {
  fecha_desde?: string;
  fecha_hasta?: string;
  empresa?: string;
}): Promise<{
  por_empresa: ResumenEmpresa[];
  por_empresa_rubro: ResumenEmpresaRubro[];
  por_rubro: ResumenRubro[];
  estado_financiero: EstadoFinancieroRubro[];
  estado_financiero_meses: EstadoFinancieroMes[];
}> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v) params.set(k, v);
  });
  const q = params.toString() ? `?${params}` : "";
  return request(`/resumen${q}`);
}

export async function fetchGastosProveedores(filters: {
  proveedores: number[];
  fecha_desde?: string;
  fecha_hasta?: string;
  empresa?: string;
}): Promise<GastosProveedoresReport> {
  const params = new URLSearchParams();
  if (filters.proveedores.length > 0) {
    params.set("proveedores", filters.proveedores.join(","));
  }
  Object.entries(filters).forEach(([k, v]) => {
    if (k === "proveedores") return;
    if (v) params.set(k, String(v));
  });
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: GastosProveedoresReport }>(
    `/resumen/gastos-proveedores${q}`
  );
  return json.data;
}

export async function fetchEstadoResultados(filters: {
  fecha_desde?: string;
  fecha_hasta?: string;
  empresa?: string;
}): Promise<EstadoResultados> {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v) params.set(k, v);
  });
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ ok: boolean; data: EstadoResultados }>(
    `/resumen/estado-resultados${q}`
  );
  return json.data;
}

export async function fetchFuncionarios(opts?: {
  busqueda?: string;
  soloActivos?: boolean;
}): Promise<Funcionario[]> {
  const params = new URLSearchParams();
  if (opts?.busqueda) params.set("busqueda", opts.busqueda);
  if (opts?.soloActivos) params.set("solo_activos", "1");
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: Funcionario[] }>(`/funcionarios${q}`);
  return json.data;
}

export async function fetchFuncionarioByCedula(cedula: string): Promise<Funcionario> {
  const json = await request<{ data: Funcionario }>(
    `/funcionarios/cedula/${encodeURIComponent(cedula)}`
  );
  return json.data;
}

export async function createFuncionario(data: FuncionarioForm): Promise<Funcionario> {
  const json = await request<{ data: Funcionario; message: string }>("/funcionarios", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function updateFuncionario(
  id: number,
  data: FuncionarioForm
): Promise<Funcionario> {
  const json = await request<{ data: Funcionario; message: string }>(
    `/funcionarios/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteFuncionario(id: number): Promise<void> {
  await request(`/funcionarios/${id}`, { method: "DELETE" });
}

export async function fetchPagosPorCedula(
  cedula: string,
  filters?: { fecha_desde?: string; fecha_hasta?: string; empresa?: string }
): Promise<ResumenPagosFuncionario> {
  const params = new URLSearchParams({ cedula });
  if (filters?.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters?.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  if (filters?.empresa) params.set("empresa", filters.empresa);
  const json = await request<{ data: ResumenPagosFuncionario }>(
    `/rrhh/pagos?${params}`
  );
  return json.data;
}

export async function fetchRrhhDashboard(filters?: {
  fecha_desde?: string;
  fecha_hasta?: string;
}): Promise<RrhhDashboardData> {
  const params = new URLSearchParams();
  if (filters?.fecha_desde) params.set("fecha_desde", filters.fecha_desde);
  if (filters?.fecha_hasta) params.set("fecha_hasta", filters.fecha_hasta);
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: RrhhDashboardData }>(`/rrhh/dashboard${q}`);
  return json.data;
}

export function esRubroRemuneracion(rubro: string, subRubro = ""): boolean {
  const t = `${rubro} ${subRubro}`.toLowerCase();
  return /sueldo|jornal|aguinald|remunerac|carga|social|personal|salario|bonific|vacacional/.test(
    t
  );
}

/* —— Autenticación —— */

export async function loginAuth(
  email: string,
  password: string
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  return json.data;
}

export async function logoutAuth(): Promise<void> {
  await request<{ ok: boolean }>("/auth/logout", { method: "POST" });
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await fetch(`${API}/auth/me`, {
      ...FETCH_INIT,
      cache: "no-store",
    });
    if (res.status === 401) return null;
    const json = (await res.json()) as { ok?: boolean; data?: AuthUser };
    return json.ok && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export async function cambiarPasswordAuth(
  password_actual: string,
  password_nueva: string
): Promise<string> {
  const json = await request<{ message?: string }>("/auth/cambiar-password", {
    method: "POST",
    body: JSON.stringify({ password_actual, password_nueva }),
  });
  return json.message ?? "Contraseña actualizada";
}

export interface ForgotPasswordResult {
  message: string;
  devPreview?: {
    resetUrl: string;
    emailPreviewUrl?: string;
  };
}

export async function solicitarResetPassword(email: string): Promise<ForgotPasswordResult> {
  const json = await request<{
    message?: string;
    dev_preview?: { reset_url: string; email_preview_url?: string };
  }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  const preview = json.dev_preview;
  return {
    message:
      json.message ??
      "Si el email está registrado, recibirás un enlace para restablecer tu contraseña.",
    devPreview: preview
      ? {
          resetUrl: preview.reset_url,
          emailPreviewUrl: preview.email_preview_url,
        }
      : undefined,
  };
}

export async function validarResetPasswordToken(
  token: string
): Promise<{ valid: boolean; reason?: string }> {
  const params = new URLSearchParams({ token });
  const json = await request<{
    data?: { valid: boolean; reason?: string };
  }>(`/auth/reset-password/validate?${params}`);
  return json.data ?? { valid: false, reason: "invalid" };
}

export async function confirmarResetPassword(
  token: string,
  password_nueva: string
): Promise<string> {
  const json = await request<{ message?: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, password_nueva }),
  });
  return json.message ?? "Contraseña actualizada";
}

async function avatarMutation(path: string, options?: RequestInit): Promise<AuthUser> {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...FETCH_INIT,
      ...options,
      credentials: "include",
    });
  } catch {
    throw new Error(apiConnectionError());
  }
  const json = (await res.json()) as { ok?: boolean; data?: AuthUser; error?: string };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error ?? "Error al actualizar foto de perfil");
  }
  return json.data;
}

export async function subirAvatarFoto(file: File): Promise<AuthUser> {
  const fd = new FormData();
  fd.append("foto", file);
  return avatarMutation("/auth/avatar/foto", { method: "POST", body: fd });
}

export async function quitarAvatarFoto(): Promise<AuthUser> {
  return avatarMutation("/auth/avatar", { method: "DELETE" });
}

/* —— Chat interno —— */

export async function fetchChatMessages(
  peerId: number,
  opts?: { since_id?: number; before_id?: number; around_id?: number; limit?: number }
): Promise<ChatMessage[]> {
  const params = new URLSearchParams({ peer_id: String(peerId) });
  if (opts?.since_id) params.set("since_id", String(opts.since_id));
  if (opts?.before_id) params.set("before_id", String(opts.before_id));
  if (opts?.around_id) params.set("around_id", String(opts.around_id));
  if (opts?.limit) params.set("limit", String(opts.limit));
  const json = await request<{ data: { messages: ChatMessage[] } }>(
    `/chat/messages?${params}`
  );
  return json.data.messages;
}

export async function buscarChatMensajes(
  query: string,
  opts?: { peer_id?: number; limit?: number }
): Promise<ChatSearchHit[]> {
  const params = new URLSearchParams({ q: query.trim() });
  if (opts?.peer_id !== undefined) params.set("peer_id", String(opts.peer_id));
  if (opts?.limit) params.set("limit", String(opts.limit));
  const json = await request<{ data: { hits: ChatSearchHit[] } }>(
    `/chat/search?${params}`
  );
  return json.data.hits;
}

export async function enviarChatMensaje(
  peerId: number,
  body: string,
  replyToId?: number | null
): Promise<ChatMessage> {
  const payload: { peer_id: number; body: string; reply_to_id?: number } = {
    peer_id: peerId,
    body,
  };
  if (replyToId != null && replyToId > 0) payload.reply_to_id = replyToId;
  const json = await request<{ data: ChatMessage }>("/chat/messages", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return json.data;
}

export async function editarChatMensaje(id: number, body: string): Promise<ChatMessage> {
  const json = await request<{ data: ChatMessage }>(`/chat/messages/${id}`, {
    method: "PUT",
    body: JSON.stringify({ body }),
  });
  return json.data;
}

export async function toggleChatReaccionMensaje(
  id: number,
  tipo: "like" | "heart"
): Promise<ChatMessage> {
  const json = await request<{ data: ChatMessage }>(`/chat/messages/${id}/reactions`, {
    method: "POST",
    body: JSON.stringify({ tipo }),
  });
  return json.data;
}

export async function enviarChatAdjunto(
  peerId: number,
  file: File,
  body = "",
  replyToId?: number | null
): Promise<ChatMessage> {
  const fd = new FormData();
  fd.append("archivo", file);
  fd.append("peer_id", String(peerId));
  if (body.trim()) fd.append("body", body.trim());
  if (replyToId != null && replyToId > 0) fd.append("reply_to_id", String(replyToId));

  let res: Response;
  try {
    res = await fetch(`${API}/chat/messages/attachment`, {
      ...FETCH_INIT,
      method: "POST",
      body: fd,
    });
  } catch {
    throw new Error(apiConnectionError());
  }

  const json = (await res.json()) as { ok?: boolean; data?: ChatMessage; error?: string };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error ?? "Error al enviar adjunto");
  }
  return json.data;
}

export function chatAttachmentUrl(messageId: number): string {
  return `${API}/chat/attachments/${messageId}`;
}

export async function marcarChatLeido(
  peerId: number,
  lastMessageId: number
): Promise<ChatUnreadSummary> {
  const json = await request<{ data: ChatUnreadSummary }>("/chat/read", {
    method: "POST",
    body: JSON.stringify({ peer_id: peerId, last_message_id: lastMessageId }),
  });
  return json.data;
}

export async function fetchChatUnread(): Promise<ChatUnreadSummary> {
  const json = await request<{ data: ChatUnreadSummary }>("/chat/unread");
  return json.data;
}

export async function fetchChatContacts(): Promise<{
  channels: ChatChannel[];
  contacts: ChatContact[];
  external_contacts: ChatContact[];
  external_requests_pending: ChatExternalRequest[];
  general_unread: number;
  total_unread: number;
  online_count: number;
}> {
  const json = await request<{
    data: {
      channels: ChatChannel[];
      contacts: ChatContact[];
      external_contacts: ChatContact[];
      external_requests_pending: ChatExternalRequest[];
      general_unread: number;
      total_unread: number;
      online_count: number;
    };
  }>("/chat/contacts");
  return json.data;
}

export async function agregarChatContactoExterno(email: string): Promise<{
  contact: ChatContact;
  aceptada: boolean;
  mensaje: string;
}> {
  const json = await request<{
    data: { contact: ChatContact; aceptada: boolean; mensaje: string };
  }>("/chat/contacts/external", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return json.data;
}

export async function fetchChatExternalRequests(): Promise<ChatExternalRequest[]> {
  const json = await request<{ data: { requests: ChatExternalRequest[] } }>(
    "/chat/contacts/external/requests"
  );
  return json.data.requests;
}

export async function aceptarChatSolicitudExterna(
  requestId: number
): Promise<{ requester_id: number; requester_nombre: string; mensaje: string }> {
  const json = await request<{
    data: { requester_id: number; requester_nombre: string; mensaje: string };
  }>(`/chat/contacts/external/requests/${requestId}/accept`, { method: "POST" });
  return json.data;
}

export async function rechazarChatSolicitudExterna(
  requestId: number
): Promise<{ mensaje: string }> {
  const json = await request<{ data: { mensaje: string } }>(
    `/chat/contacts/external/requests/${requestId}/reject`,
    { method: "POST" }
  );
  return json.data;
}

export async function eliminarChatContactoExterno(
  contactUserId: number
): Promise<{ contact_user_id: number; mensaje: string }> {
  const json = await request<{
    data: { contact_user_id: number; mensaje: string };
  }>(`/chat/contacts/external/${contactUserId}`, { method: "DELETE" });
  return json.data;
}

export async function fetchChatPresence(): Promise<{
  users: Record<number, ChatUserPresence>;
  online_count: number;
}> {
  const json = await request<{
    data: {
      users: Record<number, ChatUserPresence>;
      online_count: number;
    };
  }>("/chat/presence");
  return json.data;
}

export async function fetchChatWallpapers(): Promise<{
  presets: { id: string; label: string }[];
  by_peer: Record<number, string>;
}> {
  const json = await request<{
    data: {
      presets: { id: string; label: string }[];
      by_peer: Record<number, string>;
    };
  }>("/chat/wallpapers");
  return json.data;
}

export async function guardarChatWallpaper(
  peerId: number,
  wallpaperId: string
): Promise<{ peer_id: number; wallpaper_id: string }> {
  const json = await request<{
    data: { peer_id: number; wallpaper_id: string };
  }>("/chat/wallpaper", {
    method: "PUT",
    body: JSON.stringify({ peer_id: peerId, wallpaper_id: wallpaperId }),
  });
  return json.data;
}

export async function fetchChatBootstrap(peerId = 0, limit = 50): Promise<{
  channels: ChatChannel[];
  contacts: ChatContact[];
  external_contacts: ChatContact[];
  external_requests_pending: ChatExternalRequest[];
  wallpapers: { presets: Array<{ id: string; label: string }>; by_peer: Record<number, string> };
  messages: ChatMessage[];
  total_unread: number;
  general_unread: number;
  online_count: number;
  peer_id: number;
}> {
  const params = new URLSearchParams();
  params.set("peer_id", String(peerId));
  params.set("limit", String(limit));
  const json = await request<{
    data: {
      channels: ChatChannel[];
      contacts: ChatContact[];
      external_contacts: ChatContact[];
      external_requests_pending: ChatExternalRequest[];
      wallpapers: { presets: Array<{ id: string; label: string }>; by_peer: Record<number, string> };
      messages: ChatMessage[];
      total_unread: number;
      general_unread: number;
      online_count: number;
      peer_id: number;
    };
  }>(`/chat/bootstrap?${params}`);
  return json.data;
}

export async function fetchChatChannels(): Promise<ChatChannel[]> {
  const json = await request<{ data: { channels: ChatChannel[] } }>("/chat/channels");
  return json.data.channels;
}

export async function crearChatCanal(nombre: string): Promise<ChatChannel> {
  const json = await request<{ data: ChatChannel }>("/chat/channels", {
    method: "POST",
    body: JSON.stringify({ nombre }),
  });
  return json.data;
}

export async function renombrarChatCanal(
  channelId: number,
  nombre: string
): Promise<ChatChannel> {
  const json = await request<{ data: ChatChannel }>(
    `/chat/channels/${channelId}/rename`,
    {
      method: "PUT",
      body: JSON.stringify({ nombre }),
    }
  );
  return json.data;
}

export async function fetchUsuarios(
  empresaId?: number,
  opts?: { ambitoPropio?: boolean; ambitoActividadTotal?: boolean; cuentaId?: number }
): Promise<AuthUser[]> {
  let q = "";
  if (opts?.ambitoActividadTotal) {
    const params = new URLSearchParams({ ambito: "actividad_total" });
    const cuentaId = opts.cuentaId ?? empresaId;
    if (cuentaId != null && Number.isFinite(cuentaId)) {
      params.set("cuenta_id", String(cuentaId));
    }
    q = `?${params.toString()}`;
  } else if (empresaId != null && Number.isFinite(empresaId)) {
    q = `?empresa_id=${empresaId}`;
  } else if (opts?.ambitoPropio) {
    q = "?ambito=propio";
  }
  const json = await request<{ data: AuthUser[] }>(`/auth/users${q}`);
  return json.data;
}

/** Usuarios activos de la cuenta del usuario conectado (p. ej. colaboradores de VILA DIAZ). */
export async function fetchUsuariosMiCuenta(): Promise<AuthUser[]> {
  const json = await request<{ data: AuthUser[] }>("/auth/users?ambito=mi_cuenta");
  return json.data;
}

export async function fetchEmpresasCuenta(): Promise<EmpresaCuenta[]> {
  const json = await request<{ data: EmpresaCuenta[] }>("/empresas-cuenta");
  return json.data;
}

export async function fetchCuentasControlResumen(): Promise<CuentasControlPlataformaResumen> {
  const json = await request<{ data: CuentasControlPlataformaResumen }>(
    "/empresas-cuenta/resumen-control"
  );
  return json.data;
}

export async function fetchMiCuentaEmpresa(): Promise<EmpresaCuenta> {
  const json = await request<{ data: EmpresaCuenta }>("/empresas-cuenta/mi-cuenta");
  return json.data;
}

export async function crearEmpresaCuenta(
  data: EmpresaCuentaForm
): Promise<EmpresaCuentaCreateResult> {
  const json = await request<{
    data: EmpresaCuenta;
    admin_password_temporal?: string;
  }>("/empresas-cuenta", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return {
    cuenta: json.data,
    admin_password_temporal: json.admin_password_temporal,
  };
}

export async function actualizarEmpresaCuenta(
  id: number,
  data: Partial<EmpresaCuentaForm>
): Promise<EmpresaCuenta> {
  const json = await request<{ data: EmpresaCuenta }>(`/empresas-cuenta/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function eliminarEmpresaCuenta(
  id: number
): Promise<{ id: number; nombre: string; codigo: string }> {
  const json = await request<{ data: { id: number; nombre: string; codigo: string } }>(
    `/empresas-cuenta/${id}`,
    { method: "DELETE" }
  );
  return json.data;
}

export async function crearEmpresaOperativa(
  cuentaId: number,
  data: EmpresaOperativaForm
): Promise<EmpresaOperativa> {
  const json = await request<{ data: EmpresaOperativa }>(
    `/empresas-cuenta/${cuentaId}/empresas`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function actualizarEmpresaOperativa(
  cuentaId: number,
  empresaId: number,
  data: Partial<EmpresaOperativaForm>
): Promise<EmpresaOperativa> {
  const json = await request<{ data: EmpresaOperativa }>(
    `/empresas-cuenta/${cuentaId}/empresas/${empresaId}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function crearUsuarioEmpresa(
  empresaId: number,
  data: UserForm
): Promise<{ usuario: AuthUser; cuenta?: EmpresaCuenta }> {
  const json = await request<{ data: AuthUser; cuenta?: EmpresaCuenta }>(
    `/empresas-cuenta/${empresaId}/usuarios`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
  return { usuario: json.data, cuenta: json.cuenta };
}

export async function asignarAdminCuenta(
  cuentaId: number,
  userId: number | null
): Promise<EmpresaCuenta> {
  const json = await request<{ data: EmpresaCuenta }>(
    `/empresas-cuenta/${cuentaId}/admin`,
    {
      method: "PATCH",
      body: JSON.stringify({ user_id: userId }),
    }
  );
  return json.data;
}

export async function fetchStockMovimientosAuditoria(filters?: {
  user_id?: number;
  tipo?: StockMovimientoTipo;
  limite?: number;
}): Promise<{
  data: StockMovimientoAuditoria[];
  usuarios: Array<{ id: number; nombre: string; email: string }>;
}> {
  const params = new URLSearchParams();
  if (filters?.user_id) params.set("user_id", String(filters.user_id));
  if (filters?.tipo) params.set("tipo", filters.tipo);
  if (filters?.limite) params.set("limite", String(filters.limite));
  const q = params.toString();
  const json = await request<{
    data: StockMovimientoAuditoria[];
    usuarios?: Array<{ id: number; nombre: string; email: string }>;
  }>(`/auth/stock-movimientos${q ? `?${q}` : ""}`);
  return { data: json.data, usuarios: json.usuarios ?? [] };
}

export type ActividadAmbito = "total" | "cuenta";

export async function fetchAuthActividad(filters?: {
  email?: string;
  evento?: string;
  limite?: number;
  offset?: number;
  ambito?: ActividadAmbito;
  cuentaId?: number;
  feed?: "home";
}): Promise<{
  items: AuthActividadLog[];
  total: number;
  resumen: { total: number; logins: number; navegacion: number; acciones: number };
}> {
  const params = new URLSearchParams();
  if (filters?.email) params.set("email", filters.email);
  if (filters?.evento) params.set("evento", filters.evento);
  if (filters?.limite != null) params.set("limite", String(filters.limite));
  if (filters?.offset != null) params.set("offset", String(filters.offset));
  if (filters?.ambito) params.set("ambito", filters.ambito);
  if (filters?.cuentaId != null && Number.isFinite(filters.cuentaId)) {
    params.set("cuenta_id", String(filters.cuentaId));
  }
  if (filters?.feed === "home") params.set("feed", "home");
  const q = params.toString();
  const json = await request<{
    data: AuthActividadLog[];
    total: number;
    resumen: { total: number; logins: number; navegacion: number; acciones: number };
  }>(`/auth/actividad${q ? `?${q}` : ""}`);
  return {
    items: json.data,
    total: json.total ?? json.data.length,
    resumen: json.resumen ?? {
      total: json.total ?? json.data.length,
      logins: 0,
      navegacion: 0,
      acciones: 0,
    },
  };
}

/** Mantiene presencia activa (fire-and-forget). */
export function enviarPresencia(pantalla?: string): void {
  void request<{ ok: boolean }>("/auth/presencia", {
    method: "POST",
    body: JSON.stringify({ pantalla: pantalla ?? "" }),
  }).catch(() => {
    /* no bloquear la UI */
  });
}

export interface UsuariosOnlineSnapshot {
  online: UsuarioOnline[];
  recently_offline: UsuarioOnline[];
  stale_offline: UsuarioOnline[];
}

export async function fetchUsuariosOnline(
  ambito?: ActividadAmbito,
  cuentaId?: number
): Promise<UsuariosOnlineSnapshot> {
  const params = new URLSearchParams();
  if (ambito) params.set("ambito", ambito);
  if (cuentaId != null && Number.isFinite(cuentaId)) {
    params.set("cuenta_id", String(cuentaId));
  }
  const q = params.toString();
  const json = await request<{
    data: UsuariosOnlineSnapshot;
  }>(`/auth/actividad/online${q ? `?${q}` : ""}`);
  return {
    online: json.data?.online ?? [],
    recently_offline: json.data?.recently_offline ?? [],
    stale_offline: json.data?.stale_offline ?? [],
  };
}

/** Registra navegación (fire-and-forget). */
export function registrarPantallaActividad(pantalla: string): void {
  enviarPresencia(pantalla);
  void request<{ ok: boolean }>("/auth/actividad/pantalla", {
    method: "POST",
    body: JSON.stringify({ pantalla }),
  }).catch(() => {
    /* no bloquear la UI */
  });
}

export async function crearUsuario(data: UserForm): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
  return json.data;
}

export async function actualizarUsuario(
  id: number,
  data: Partial<UserForm>
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>(`/auth/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
  return json.data;
}

export type StockEmpresaVisibilidadItem = {
  id: number;
  nombre: string;
  codigo: string;
  rut: string;
  dicose: string;
  activo: boolean;
  visible: boolean;
};

export type StockEmpresasVisibilidadResponse = {
  bypass: boolean;
  empresas: StockEmpresaVisibilidadItem[];
};

export async function fetchStockEmpresasVisibilidad(
  userId: number
): Promise<StockEmpresasVisibilidadResponse> {
  const json = await request<{ data: StockEmpresasVisibilidadResponse }>(
    `/auth/users/${userId}/stock-empresas-visibilidad`
  );
  return json.data;
}

export async function saveStockEmpresasVisibilidad(
  userId: number,
  denegadas: number[]
): Promise<StockEmpresasVisibilidadResponse> {
  const json = await request<{ data: StockEmpresasVisibilidadResponse }>(
    `/auth/users/${userId}/stock-empresas-visibilidad`,
    {
      method: "PUT",
      body: JSON.stringify({ denegadas }),
    }
  );
  return json.data;
}

export type EmpresaUsuarioVisibilidadItem = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  activo: boolean;
  bypass: boolean;
  visible: boolean;
  modulos: Record<string, boolean>;
  avatar?: { tipo: "iniciales" | "foto"; url: string | null } | null;
};

export const EMPRESA_MODULOS_ACCESO = [
  "presupuesto",
  "stock_ganadero",
  "stock_equino",
  "stock_ovino",
  "campo_mapa",
  "tareas_operativas",
  "ventas",
  "rrhh",
  "divisas",
  "precios_ganado",
  "simulador_venta_ganado",
] as const;

export type EmpresaModuloAcceso = (typeof EMPRESA_MODULOS_ACCESO)[number];

export const EMPRESA_MODULO_ACCESO_LABELS: Record<EmpresaModuloAcceso, string> = {
  presupuesto: "Contabilidad",
  stock_ganadero: "Stock ganadero",
  stock_equino: "Stock equino",
  stock_ovino: "Stock ovino",
  campo_mapa: "Mapa del campo",
  tareas_operativas: "Tareas operativas",
  ventas: "Ingresos por ventas",
  rrhh: "Recursos Humanos",
  divisas: "Divisas",
  precios_ganado: "Precios de Ganado",
  simulador_venta_ganado: "Simulador de ventas",
};

export async function fetchEmpresaUsuariosVisibilidad(
  cuentaId: number,
  empresaId: number
): Promise<EmpresaUsuarioVisibilidadItem[]> {
  const json = await request<{ data: EmpresaUsuarioVisibilidadItem[] }>(
    `/empresas-cuenta/${cuentaId}/empresas/${empresaId}/usuarios-visibilidad`
  );
  return json.data;
}

export async function saveEmpresaUsuariosVisibilidad(
  cuentaId: number,
  empresaId: number,
  visibles: number[],
  modulosDenegados?: Record<number, string[]>
): Promise<EmpresaUsuarioVisibilidadItem[]> {
  const body: {
    visibles: number[];
    modulos_denegados?: Record<string, string[]>;
  } = { visibles };
  if (modulosDenegados) {
    const mapped: Record<string, string[]> = {};
    for (const [uid, mods] of Object.entries(modulosDenegados)) {
      mapped[String(uid)] = mods;
    }
    body.modulos_denegados = mapped;
  }
  const json = await request<{ data: EmpresaUsuarioVisibilidadItem[] }>(
    `/empresas-cuenta/${cuentaId}/empresas/${empresaId}/usuarios-visibilidad`,
    {
      method: "PUT",
      body: JSON.stringify(body),
    }
  );
  return json.data;
}

export async function fetchRolePermissions(): Promise<RolPermisosConfig[]> {
  const json = await request<{ data: RolPermisosConfig[] }>("/auth/role-permissions");
  return json.data;
}

export async function actualizarRolePermissions(
  rol: Rol,
  data: RolPermisosInput
): Promise<RolPermisosConfig> {
  const json = await request<{ data: RolPermisosConfig }>(
    `/auth/role-permissions/${rol}`,
    {
      method: "PATCH",
      body: JSON.stringify(data),
    }
  );
  return json.data;
}

export async function fetchHomeLayoutConfig(): Promise<HomeLayoutRoleConfig[]> {
  const json = await request<{ data: HomeLayoutRoleConfig[] }>("/auth/home-layout");
  return json.data;
}

export async function actualizarHomeLayoutRol(
  rol: HomeLayoutConfigurableRol,
  paneles: Record<string, boolean>,
  orden?: HomePanelId[],
): Promise<HomeLayoutRoleConfig> {
  const json = await request<{ data: HomeLayoutRoleConfig }>(`/auth/home-layout/${rol}`, {
    method: "PATCH",
    body: JSON.stringify({ paneles, orden }),
  });
  return json.data;
}

export async function fetchHomeLayoutMonitorSnapshot(): Promise<HomeLayoutMonitorSnapshot> {
  const json = await request<{ data: HomeLayoutMonitorSnapshot }>("/auth/home-layout/monitor");
  return json.data;
}

export async function fetchHomeLayoutMonitorStockGanadero(): Promise<HomeLayoutMonitorStockGanaderoSnapshot> {
  const json = await request<{ data: HomeLayoutMonitorStockGanaderoSnapshot }>(
    "/auth/home-layout/monitor/stock-ganadero",
  );
  return json.data;
}

export async function fetchHomeLayoutMonitorStockCuenta(
  cuentaId: number,
): Promise<HomeLayoutMonitorStockCuentaDetalle> {
  const json = await request<{ data: HomeLayoutMonitorStockCuentaDetalle }>(
    `/auth/home-layout/monitor/stock/cuenta/${cuentaId}`,
  );
  return json.data;
}

export async function fetchAsistenteConsultar(pregunta: string): Promise<AsistenteConsultaResult> {
  const json = await request<{ data: AsistenteConsultaResult }>("/asistente/consultar", {
    method: "POST",
    body: JSON.stringify({ pregunta }),
  });
  return json.data;
}

export async function fetchHomeLayoutMonitorUsuario(
  userId: number,
): Promise<HomeLayoutMonitorUsuarioDetalle> {
  const json = await request<{ data: HomeLayoutMonitorUsuarioDetalle }>(
    `/auth/home-layout/monitor/${userId}`,
  );
  return json.data;
}

export async function fetchHomeLayoutMonitorCampoMapa(
  userId: number,
): Promise<HomeLayoutMonitorCampoMapaData> {
  const json = await request<{ data: HomeLayoutMonitorCampoMapaData }>(
    `/auth/home-layout/monitor/${userId}/campo-mapa`,
  );
  return json.data;
}

export async function actualizarMiEjercicioFiscal(
  inicio_mes: number,
  inicio_dia: number,
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/mi-ejercicio", {
    method: "PATCH",
    body: JSON.stringify({ inicio_mes, inicio_dia }),
  });
  return json.data;
}

export async function actualizarMiModoInicio(
  login_mode: "consolidado" | "individual",
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/mi-modo-inicio", {
    method: "PATCH",
    body: JSON.stringify({ login_mode }),
  });
  return json.data;
}

export async function actualizarMiEjercicioEmpresa(
  empresa_id: number | null,
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/mi-ejercicio-empresa", {
    method: "PATCH",
    body: JSON.stringify({ empresa_id }),
  });
  return json.data;
}

export async function fetchMisEmpresas(opts?: {
  /** Solo empresas con acceso a animales/dispositivos (mapa y stock). */
  para?: "mapa" | "animales";
}): Promise<EmpresaOperativa[]> {
  const q = opts?.para ? `?para=${encodeURIComponent(opts.para)}` : "";
  const json = await request<{ data: EmpresaOperativa[] }>(`/auth/mis-empresas${q}`);
  return json.data;
}

export async function seleccionarEmpresaActiva(
  empresa_id: number | null,
): Promise<AuthUser> {
  const json = await request<{ data: AuthUser }>("/auth/empresa-activa", {
    method: "POST",
    body: JSON.stringify({ empresa_id }),
  });
  return json.data;
}

export async function fetchMiHomeLayout(): Promise<MyHomeLayoutConfig> {
  const json = await request<{ data: MyHomeLayoutConfig }>("/auth/my-home-layout");
  return json.data;
}

export async function actualizarMiHomeLayout(
  paneles: Record<string, boolean>,
  orden?: HomePanelId[],
): Promise<{ config: MyHomeLayoutConfig; user: AuthUser }> {
  const json = await request<{ data: { config: MyHomeLayoutConfig; user: AuthUser } }>(
    "/auth/my-home-layout",
    {
      method: "PATCH",
      body: JSON.stringify({ paneles, orden }),
    },
  );
  return json.data;
}

export async function fetchTiposDocumentoGasto(opts?: {
  soloActivos?: boolean;
}): Promise<TipoDocumentoGasto[]> {
  const params = new URLSearchParams();
  if (opts?.soloActivos) params.set("solo_activos", "1");
  const q = params.toString() ? `?${params}` : "";
  const json = await request<{ data: TipoDocumentoGasto[] }>(
    `/documentos-digitales/tipos-gasto${q}`
  );
  return json.data;
}

export async function createTipoDocumentoGasto(
  data: TipoDocumentoGastoForm
): Promise<TipoDocumentoGasto> {
  const json = await request<{ data: TipoDocumentoGasto; message: string }>(
    "/documentos-digitales/tipos-gasto",
    { method: "POST", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function updateTipoDocumentoGasto(
  id: number,
  data: TipoDocumentoGastoForm
): Promise<TipoDocumentoGasto> {
  const json = await request<{ data: TipoDocumentoGasto; message: string }>(
    `/documentos-digitales/tipos-gasto/${id}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
  return json.data;
}

export async function deleteTipoDocumentoGasto(id: number): Promise<void> {
  await request(`/documentos-digitales/tipos-gasto/${id}`, { method: "DELETE" });
}

export async function detectarCamposDocumento(
  file: File
): Promise<DetectarCamposDocumentoResult> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API}/documentos-digitales/detectar-campos`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = (await res.json()) as {
    ok: boolean;
    data?: DetectarCamposDocumentoResult;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error || "No se pudieron detectar los campos del documento");
  }
  return json.data;
}

export async function parseBrouTransferenciaDocument(
  file: File,
  mapeo?: GastoMapeoCampos,
  mapeoComision?: GastoMapeoCampos
): Promise<BrouTransferenciaParsed> {
  const form = new FormData();
  form.append("file", file);
  if (mapeo && Object.keys(mapeo).length > 0) {
    form.append("mapeo", JSON.stringify(mapeo));
  }
  if (mapeoComision && Object.keys(mapeoComision).length > 0) {
    form.append("mapeo_comision", JSON.stringify(mapeoComision));
  }
  const res = await fetch(`${API}/documentos-digitales/parse-brou-transferencia`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = (await res.json()) as {
    ok: boolean;
    data?: BrouTransferenciaParsed;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error || "No se pudo leer el comprobante BROU");
  }
  return json.data;
}

/**
 * Lee un comprobante de cualquier banco: autodetecta el tipo de documento
 * configurado por el texto y aplica su mapeo de campos.
 */
export async function leerComprobante(file: File): Promise<ComprobanteLeido> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API}/documentos-digitales/leer-comprobante`, {
    method: "POST",
    credentials: "include",
    body: form,
  });
  const json = (await res.json()) as {
    ok: boolean;
    data?: ComprobanteLeido;
    error?: string;
  };
  if (!res.ok || !json.ok || !json.data) {
    throw new Error(json.error || "No se pudo leer el comprobante");
  }
  return json.data;
}

export async function fetchContribucionRuralCalendarios(): Promise<ContribucionRuralCalendariosStore> {
  const json = await request<{ ok: true; data: ContribucionRuralCalendariosStore }>(
    "/contribucion-rural/calendarios",
  );
  return json.data;
}

export async function saveContribucionRuralCalendarios(
  store: ContribucionRuralCalendariosStore,
): Promise<ContribucionRuralCalendariosStore> {
  const json = await request<{ ok: true; data: ContribucionRuralCalendariosStore }>(
    "/contribucion-rural/calendarios",
    { method: "PUT", body: JSON.stringify(store) },
  );
  return json.data;
}

export async function fetchPatenteSuciveCalendarios(): Promise<PatenteSuciveCalendariosStore> {
  const json = await request<{ ok: true; data: PatenteSuciveCalendariosStore }>(
    "/patente-sucive/calendarios",
  );
  return json.data;
}

export async function savePatenteSuciveCalendarios(
  store: PatenteSuciveCalendariosStore,
): Promise<PatenteSuciveCalendariosStore> {
  const json = await request<{ ok: true; data: PatenteSuciveCalendariosStore }>(
    "/patente-sucive/calendarios",
    { method: "PUT", body: JSON.stringify(store) },
  );
  return json.data;
}

export async function fetchBpsCajaRuralCalendarios(): Promise<BpsCajaRuralCalendariosStore> {
  const json = await request<{ ok: true; data: BpsCajaRuralCalendariosStore }>(
    "/bps-caja-rural/calendarios",
  );
  return json.data;
}

export async function saveBpsCajaRuralCalendarios(
  store: BpsCajaRuralCalendariosStore,
): Promise<BpsCajaRuralCalendariosStore> {
  const json = await request<{ ok: true; data: BpsCajaRuralCalendariosStore }>(
    "/bps-caja-rural/calendarios",
    { method: "PUT", body: JSON.stringify(store) },
  );
  return json.data;
}

export async function fetchPrimariaRuralCalendarios(): Promise<PrimariaRuralCalendariosStore> {
  const json = await request<{ ok: true; data: PrimariaRuralCalendariosStore }>(
    "/primaria-rural/calendarios",
  );
  return json.data;
}

export async function savePrimariaRuralCalendarios(
  store: PrimariaRuralCalendariosStore,
): Promise<PrimariaRuralCalendariosStore> {
  const json = await request<{ ok: true; data: PrimariaRuralCalendariosStore }>(
    "/primaria-rural/calendarios",
    { method: "PUT", body: JSON.stringify(store) },
  );
  return json.data;
}

export async function fetchVencimientosImpuestosBootstrap(): Promise<{
  rural: ContribucionRuralCalendariosStore;
  patente: PatenteSuciveCalendariosStore;
  bps: BpsCajaRuralCalendariosStore;
  primaria: PrimariaRuralCalendariosStore;
  preferencias: UserVencimientosImpuestosPrefs | null;
}> {
  const json = await request<{
    ok: true;
    data: {
      rural: ContribucionRuralCalendariosStore;
      patente: PatenteSuciveCalendariosStore;
      bps: BpsCajaRuralCalendariosStore;
      primaria: PrimariaRuralCalendariosStore;
      preferencias: UserVencimientosImpuestosPrefs | null;
    };
  }>("/vencimientos-impuestos/bootstrap");
  return json.data;
}

export async function fetchVencimientosImpuestosPreferencias(): Promise<UserVencimientosImpuestosPrefs | null> {
  const json = await request<{ ok: true; data: UserVencimientosImpuestosPrefs | null }>(
    "/vencimientos-impuestos/preferencias",
  );
  return json.data;
}

export async function saveVencimientosImpuestosPreferencias(
  input: UserVencimientosImpuestosPrefsInput,
): Promise<UserVencimientosImpuestosPrefs> {
  const json = await request<{ ok: true; data: UserVencimientosImpuestosPrefs }>(
    "/vencimientos-impuestos/preferencias",
    { method: "PUT", body: JSON.stringify(input) },
  );
  return json.data;
}

export async function fetchPagosPersonalizados(): Promise<
  import("./types/pagos-personalizados").PagoPersonalizadoRow[]
> {
  const json = await request<{
    ok: true;
    data: import("./types/pagos-personalizados").PagoPersonalizadoRow[];
  }>("/vencimientos-impuestos/pagos-personalizados");
  return json.data;
}

export async function createPagoPersonalizado(
  input: import("./types/pagos-personalizados").PagoPersonalizadoInput,
): Promise<import("./types/pagos-personalizados").PagoPersonalizadoRow> {
  const json = await request<{
    ok: true;
    data: import("./types/pagos-personalizados").PagoPersonalizadoRow;
  }>("/vencimientos-impuestos/pagos-personalizados", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function updatePagoPersonalizado(
  id: number,
  input: import("./types/pagos-personalizados").PagoPersonalizadoInput,
): Promise<import("./types/pagos-personalizados").PagoPersonalizadoRow> {
  const json = await request<{
    ok: true;
    data: import("./types/pagos-personalizados").PagoPersonalizadoRow;
  }>(`/vencimientos-impuestos/pagos-personalizados/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function deletePagoPersonalizado(id: number): Promise<void> {
  await request(`/vencimientos-impuestos/pagos-personalizados/${id}`, { method: "DELETE" });
}

export async function patchPagoPersonalizadoCuota(
  id: number,
  nroCuota: number,
  pagado: boolean,
): Promise<import("./types/pagos-personalizados").PagoPersonalizadoRow> {
  const json = await request<{
    ok: true;
    data: import("./types/pagos-personalizados").PagoPersonalizadoRow;
  }>(`/vencimientos-impuestos/pagos-personalizados/${id}/cuotas/${nroCuota}`, {
    method: "PATCH",
    body: JSON.stringify({ pagado }),
  });
  return json.data;
}

export type ProyeccionPermiso = "ver" | "editar";

export interface ProyeccionCompartidoUsuario {
  id: number;
  nombre: string;
  permiso: ProyeccionPermiso;
}

export interface ProyeccionApiRow {
  id: number;
  usuario_id: number;
  cuenta_id: number;
  titulo: string;
  autor_nombre: string;
  es_propia: boolean;
  puede_editar: boolean;
  compartidos_con: ProyeccionCompartidoUsuario[];
  payload: { config: unknown; months: unknown };
  creado_en: string;
  actualizado_en: string;
}

export async function fetchPresupuestoProyeccionMia(): Promise<ProyeccionApiRow> {
  const json = await request<{ ok: true; data: ProyeccionApiRow }>(
    "/presupuestos-proyeccion/mia"
  );
  return json.data;
}

export async function savePresupuestoProyeccionMia(
  payload: { config: unknown; months: unknown },
  titulo?: string
): Promise<ProyeccionApiRow> {
  const json = await request<{ ok: true; data: ProyeccionApiRow }>(
    "/presupuestos-proyeccion/mia",
    {
      method: "PUT",
      body: JSON.stringify({ payload, titulo }),
    }
  );
  return json.data;
}

export async function setPresupuestoProyeccionCompartidos(
  compartidos: Array<{ usuario_id: number; permiso: ProyeccionPermiso }>
): Promise<ProyeccionApiRow> {
  const json = await request<{ ok: true; data: ProyeccionApiRow }>(
    "/presupuestos-proyeccion/mia/compartidos",
    {
      method: "PUT",
      body: JSON.stringify({ compartidos_con: compartidos }),
    }
  );
  return json.data;
}

export async function fetchNotas(options?: { limit?: number }): Promise<Nota[]> {
  const q =
    options?.limit != null && options.limit > 0
      ? `?limit=${Math.min(Math.floor(options.limit), 50)}`
      : "";
  const json = await request<{ ok: true; data: Nota[] }>(`/notas${q}`);
  return json.data;
}

export async function createNota(input: NotaInput = {}): Promise<Nota> {
  const json = await request<{ ok: true; data: Nota }>("/notas", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function updateNota(id: number, input: NotaInput): Promise<Nota> {
  const json = await request<{ ok: true; data: Nota }>(`/notas/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function deleteNota(id: number): Promise<void> {
  await request<{ ok: true }>(`/notas/${id}`, { method: "DELETE" });
}

export type BillingPlan = {
  codigo: string;
  nombre: string;
  descripcion: string;
  precio_mensual: number;
  moneda: string;
};

export type CuentaSuscripcion = {
  cuenta_id: number;
  plan_codigo: string | null;
  estado: "trial" | "pending" | "authorized" | "paused" | "cancelled";
  mp_preapproval_id: string | null;
  trial_hasta: string | null;
  proximo_cobro: string | null;
  actualizado_en: string | null;
};

export type BillingSuscripcionResponse = {
  suscripcion: CuentaSuscripcion;
  plan: BillingPlan | null;
  activa: boolean;
  trial_dias_restantes: number | null;
  sandbox: boolean;
  mercadopago_configurado: boolean;
};

export async function fetchBillingConfig(): Promise<{
  mercadopago_configurado: boolean;
  sandbox: boolean;
  public_key: string | null;
  tema?: {
    marca: string;
    mensaje_checkout: string;
    color_acento: string;
  };
}> {
  const json = await request<{
    ok: true;
    mercadopago_configurado: boolean;
    sandbox: boolean;
    public_key: string | null;
    tema?: {
      marca: string;
      mensaje_checkout: string;
      color_acento: string;
    };
  }>("/billing/config");
  return json;
}

export async function fetchBillingPlans(): Promise<BillingPlan[]> {
  const json = await request<{ ok: true; plans: BillingPlan[] }>("/billing/plans");
  return json.plans;
}

export async function fetchBillingSuscripcion(): Promise<BillingSuscripcionResponse> {
  const json = await request<{ ok: true } & BillingSuscripcionResponse>("/billing/suscripcion");
  return json;
}

export async function syncBillingSuscripcion(): Promise<{
  suscripcion: CuentaSuscripcion;
  plan: BillingPlan | null;
  activa: boolean;
  trial_dias_restantes: number | null;
  sin_cambios?: boolean;
}> {
  const json = await request<{
    ok: true;
    suscripcion: CuentaSuscripcion;
    plan: BillingPlan | null;
    activa: boolean;
    trial_dias_restantes: number | null;
    sin_cambios?: boolean;
  }>("/billing/suscripcion/sync", { method: "POST" });
  return json;
}

export async function startBillingCheckout(planCodigo: string): Promise<{
  init_point: string;
  preapproval_id: string;
  sandbox: boolean;
}> {
  const json = await request<{
    ok: true;
    init_point: string;
    preapproval_id: string;
    sandbox: boolean;
  }>("/billing/checkout", {
    method: "POST",
    body: JSON.stringify({ plan_codigo: planCodigo }),
  });
  return json;
}

export type BillingSettings = {
  marca: string;
  motivo_plantilla: string;
  url_retorno_path: string;
  mensaje_checkout: string;
  color_acento: string;
  trial_dias: number | null;
  actualizado_en: string | null;
};

export type SuscripcionAdminRow = {
  cuenta_id: number;
  cuenta_nombre: string;
  cuenta_codigo: string;
  cuenta_activa: boolean;
  plan_codigo: string | null;
  plan_nombre: string | null;
  precio_mensual: number | null;
  moneda: string | null;
  estado: CuentaSuscripcion["estado"] | "sin_registro";
  mp_preapproval_id: string | null;
  trial_hasta: string | null;
  proximo_cobro: string | null;
  actualizado_en: string | null;
  trial_dias_restantes: number | null;
  activa: boolean;
};

export type BillingAdminResumen = {
  total_cuentas: number;
  con_suscripcion: number;
  trial: number;
  pending: number;
  authorized: number;
  paused: number;
  cancelled: number;
  sin_registro: number;
  mrr_estimado_uyu: number;
};

export type BillingEventoRow = {
  id: number;
  cuenta_id: number | null;
  cuenta_nombre: string | null;
  tipo: string;
  mp_resource_id: string | null;
  creado_en: string;
};

export async function fetchBillingAdminSettings(): Promise<{
  settings: BillingSettings;
  mercadopago_configurado: boolean;
  sandbox: boolean;
  public_key: string | null;
}> {
  const json = await request<{
    ok: true;
    settings: BillingSettings;
    mercadopago_configurado: boolean;
    sandbox: boolean;
    public_key: string | null;
  }>("/billing/admin/settings");
  return json;
}

export async function updateBillingAdminSettings(
  patch: Partial<BillingSettings>
): Promise<BillingSettings> {
  const json = await request<{ ok: true; settings: BillingSettings }>("/billing/admin/settings", {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return json.settings;
}

export async function fetchBillingAdminOverview(): Promise<{
  resumen: BillingAdminResumen;
  cuentas: SuscripcionAdminRow[];
  eventos: BillingEventoRow[];
  settings: BillingSettings;
  mercadopago_configurado: boolean;
  sandbox: boolean;
  actualizado_en: string;
}> {
  const json = await request<{
    ok: true;
    resumen: BillingAdminResumen;
    cuentas: SuscripcionAdminRow[];
    eventos: BillingEventoRow[];
    settings: BillingSettings;
    mercadopago_configurado: boolean;
    sandbox: boolean;
    actualizado_en: string;
  }>("/billing/admin/overview");
  return json;
}

export async function syncBillingAdminAll(): Promise<{
  procesadas: number;
  actualizadas: number;
  errores: string[];
  actualizado_en: string;
}> {
  const json = await request<{
    ok: true;
    procesadas: number;
    actualizadas: number;
    errores: string[];
    actualizado_en: string;
  }>("/billing/admin/sync-all", { method: "POST" });
  return json;
}

export async function fetchPlatformNotificationsAdmin(): Promise<PlatformNotificationAdmin[]> {
  const json = await request<{ data: PlatformNotificationAdmin[] }>(
    "/auth/platform-notifications",
  );
  return json.data;
}

export async function createPlatformNotification(
  input: PlatformNotificationInput,
): Promise<PlatformNotificationAdmin> {
  const json = await request<{ data: PlatformNotificationAdmin }>("/auth/platform-notifications", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return json.data;
}

export async function updatePlatformNotification(
  id: number,
  input: PlatformNotificationInput,
): Promise<PlatformNotificationAdmin> {
  const json = await request<{ data: PlatformNotificationAdmin }>(
    `/auth/platform-notifications/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    },
  );
  return json.data;
}

export async function deletePlatformNotification(id: number): Promise<void> {
  await request(`/auth/platform-notifications/${id}`, { method: "DELETE" });
}

export async function fetchPendingPlatformNotifications(): Promise<PlatformNotificationPending[]> {
  const json = await request<{ data: PlatformNotificationPending[] }>(
    "/platform-notifications/pending",
  );
  return json.data;
}

export async function dismissPlatformNotification(id: number): Promise<void> {
  await request(`/platform-notifications/${id}/dismiss`, { method: "POST" });
}

export async function fetchPlatformNotificationRecipients(
  id: number,
): Promise<PlatformNotificationRecipient[]> {
  const json = await request<{ data: PlatformNotificationRecipient[] }>(
    `/auth/platform-notifications/${id}/recipients`,
  );
  return json.data;
}
