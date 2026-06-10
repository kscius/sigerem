import {
  apiFetch,
  apiFetchBlob,
  apiFetchFormData,
  setToken,
  triggerBlobDownload,
} from '@/lib/api-client';
import {
  mapAdminUsuario,
  mapAlertaRecurrencia,
  mapAlertaSeguimiento,
  mapAsignacionAsesor,
  mapAsistenteEstado,
  mapAsistenteRespuesta,
  mapBuscadorResultado,
  mapCategoria,
  mapConfiguracion,
  mapDashboardGraficos,
  mapDashboardResumen,
  mapDependencia,
  mapDocumento,
  mapExpediente,
  mapMunicipio,
  mapCorredorPrioritario,
  mapMunicipioMapa,
  mapMunicipioPrioritario,
  mapNecesidad,
  mapPanelMunicipio,
  mapPrograma,
  mapReporte,
  mapReportesGraficos,
  mapUser,
  snakeToCamel,
} from '@/lib/api-mappers';
import type {
  AdminUsuario,
  AlertaRecurrencia,
  AlertaSeguimiento,
  AsignacionAsesor,
  AsistenteEstado,
  AsistenteRespuesta,
  BuscadorResultado,
  Categoria,
  ConfiguracionSistema,
  DashboardGraficos,
  DashboardResumen,
  Dependencia,
  Documento,
  Expediente,
  Municipio,
  MapaTerritorialData,
  MunicipioPrioritario,
  Necesidad,
  PanelMunicipio,
  Programa,
  ReporteCiudadano,
  ReportesGraficos,
  User,
} from '@/types';

function apiBody(body: Record<string, unknown>): string {
  return JSON.stringify(snakeToCamel(body));
}

function qs(params: object): string {
  const entries = Object.entries(params as Record<string, string | number | boolean | undefined | null>);
  const sp = new URLSearchParams();
  for (const [k, v] of entries) {
    if (v != null && v !== '') sp.set(k, String(v));
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

// ——— Auth ———
export async function login(email: string, password: string): Promise<User> {
  const res = await apiFetch<{ access_token: string; user: Record<string, unknown> }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setToken(res.access_token);
  return mapUser(res.user);
}

export async function fetchMe(): Promise<User> {
  const row = await apiFetch<Record<string, unknown>>('/auth/me');
  return mapUser(row);
}

// ——— Dashboard ———
export async function fetchDashboardResumen(): Promise<DashboardResumen> {
  const row = await apiFetch<Record<string, unknown>>('/dashboard/resumen');
  return mapDashboardResumen(row);
}

export async function fetchDashboardGraficos(): Promise<DashboardGraficos> {
  const row = await apiFetch<Record<string, unknown>>('/dashboard/graficos');
  return mapDashboardGraficos(row);
}

export async function fetchMunicipiosPrioritarios(): Promise<MunicipioPrioritario[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/dashboard/municipios-prioritarios');
  return rows.map(mapMunicipioPrioritario);
}

export async function downloadDashboardExport(): Promise<void> {
  const { blob, filename } = await apiFetchBlob('/dashboard/exportar?formato=csv');
  triggerBlobDownload(blob, filename ?? 'dashboard-sigerem.csv');
}

/** @alias downloadDashboardExport */
export const exportDashboardCsv = downloadDashboardExport;

// ——— Catalogos ———
export async function fetchDependencias(): Promise<Dependencia[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/dependencias');
  return rows.map(mapDependencia);
}

export async function fetchCategorias(): Promise<Categoria[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/categorias');
  return rows.map(mapCategoria);
}

export async function fetchMunicipios(search?: string): Promise<Municipio[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/municipios${qs({ search })}`);
  return rows.map(mapMunicipio);
}

export async function fetchMunicipiosMapa(): Promise<MapaTerritorialData> {
  const raw = await apiFetch<Record<string, unknown>>('/municipios/mapa');
  if (Array.isArray(raw)) {
    return { municipios: raw.map(mapMunicipioMapa), corredores: [] };
  }
  const municipiosRaw = raw.municipios ?? raw.municipios_mapa;
  const corredoresRaw = raw.corredores;
  return {
    municipios: Array.isArray(municipiosRaw) ? municipiosRaw.map(mapMunicipioMapa) : [],
    corredores: Array.isArray(corredoresRaw) ? corredoresRaw.map(mapCorredorPrioritario) : [],
  };
}

// ——— Programas ———
export interface ProgramasFilters {
  tipo?: string;
  dependenciaId?: number;
  activo?: boolean;
  search?: string;
}

export async function fetchProgramas(filters: ProgramasFilters = {}): Promise<Programa[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/programas${qs(filters)}`);
  return rows.map(mapPrograma);
}

export async function fetchPrograma(id: string): Promise<Programa> {
  const row = await apiFetch<Record<string, unknown>>(`/programas/${id}`);
  return mapPrograma(row);
}

export async function createPrograma(body: Record<string, unknown>): Promise<Programa> {
  const row = await apiFetch<Record<string, unknown>>('/programas', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapPrograma(row);
}

export async function updatePrograma(id: string, body: Record<string, unknown>): Promise<Programa> {
  const row = await apiFetch<Record<string, unknown>>(`/programas/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapPrograma(row);
}

export async function deletePrograma(id: string): Promise<void> {
  await apiFetch(`/programas/${id}`, { method: 'DELETE' });
}

// ——— Necesidades ———
export interface NecesidadesFilters {
  municipioId?: string;
  estatus?: string;
  categoriaId?: number;
  prioridad?: string;
}

export async function fetchNecesidades(filters: NecesidadesFilters = {}): Promise<Necesidad[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/necesidades${qs(filters)}`);
  return rows.map(mapNecesidad);
}

export async function fetchNecesidad(id: string): Promise<Necesidad> {
  const row = await apiFetch<Record<string, unknown>>(`/necesidades/${id}`);
  return mapNecesidad(row);
}

export async function createNecesidad(body: Record<string, unknown>): Promise<Necesidad> {
  const row = await apiFetch<Record<string, unknown>>('/necesidades', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapNecesidad(row);
}

export async function updateNecesidad(id: string, body: Record<string, unknown>): Promise<Necesidad> {
  const row = await apiFetch<Record<string, unknown>>(`/necesidades/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapNecesidad(row);
}

export async function transicionNecesidad(id: string, estatus: string): Promise<Necesidad> {
  const row = await apiFetch<Record<string, unknown>>(`/necesidades/${id}/transicion`, {
    method: 'PATCH',
    body: JSON.stringify({ estatus }),
  });
  return mapNecesidad(row);
}

export async function deleteNecesidad(id: string): Promise<void> {
  await apiFetch(`/necesidades/${id}`, { method: 'DELETE' });
}

// ——— Expedientes ———
export interface ExpedientesFilters {
  municipioId?: string;
  estatus?: string;
  programaId?: string;
}

export async function fetchExpedientes(filters: ExpedientesFilters = {}): Promise<Expediente[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/expedientes${qs(filters)}`);
  return rows.map(mapExpediente);
}

export async function fetchExpediente(id: string): Promise<Expediente> {
  const row = await apiFetch<Record<string, unknown>>(`/expedientes/${id}`);
  return mapExpediente(row);
}

export async function createExpediente(body: Record<string, unknown>): Promise<Expediente> {
  const row = await apiFetch<Record<string, unknown>>('/expedientes', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapExpediente(row);
}

export async function updateExpedienteEstatus(id: string, estatus: string): Promise<Expediente> {
  const row = await apiFetch<Record<string, unknown>>(`/expedientes/${id}/estatus`, {
    method: 'PATCH',
    body: JSON.stringify({ estatus }),
  });
  return mapExpediente(row);
}

export async function fetchExpedienteDocumentos(expedienteId: string): Promise<Documento[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/expedientes/${expedienteId}/documentos`);
  return rows.map(mapDocumento);
}

export async function uploadDocumento(expedienteId: string, file: File, documentoRequeridoId?: string): Promise<Documento> {
  const fd = new FormData();
  fd.append('file', file);
  if (documentoRequeridoId) fd.append('documentoRequeridoId', documentoRequeridoId);
  const row = await apiFetchFormData<Record<string, unknown>>(`/expedientes/${expedienteId}/documentos`, fd);
  return mapDocumento(row);
}

export async function solicitarRevisionDocumento(id: string): Promise<Documento> {
  const row = await apiFetch<Record<string, unknown>>(`/documentos/${id}/solicitar-revision`, { method: 'PATCH' });
  return mapDocumento(row);
}

export async function validarDocumento(id: string): Promise<Documento> {
  const row = await apiFetch<Record<string, unknown>>(`/documentos/${id}/validar`, { method: 'PATCH' });
  return mapDocumento(row);
}

export async function observarDocumento(id: string, observacion: string): Promise<Documento> {
  const row = await apiFetch<Record<string, unknown>>(`/documentos/${id}/observar`, {
    method: 'PATCH',
    body: JSON.stringify({ observacion }),
  });
  return mapDocumento(row);
}

export async function deleteDocumento(id: string): Promise<void> {
  await apiFetch(`/documentos/${id}`, { method: 'DELETE' });
}

export async function downloadDocumento(id: string): Promise<void> {
  const { blob, filename } = await apiFetchBlob(`/documentos/${id}/archivo`);
  triggerBlobDownload(blob, filename ?? `documento-${id}`);
}

// ——— Buscador ———
export async function buscarProgramas(texto: string, municipioId?: string): Promise<BuscadorResultado[]> {
  const res = await apiFetch<Record<string, unknown>>('/buscador/buscar', {
    method: 'POST',
    body: JSON.stringify({ texto, municipioId }),
  });
  const rows = Array.isArray(res)
    ? res
    : ((res.resultados as Record<string, unknown>[] | undefined) ?? []);
  return rows.map(mapBuscadorResultado);
}

export async function crearNecesidadDesdeBuscador(body: Record<string, unknown>): Promise<Necesidad> {
  const row = await apiFetch<Record<string, unknown>>('/buscador/crear-necesidad', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapNecesidad(row);
}

// ——— Reportes ———
export interface ReportesFilters {
  municipioId?: string;
  categoriaId?: number;
  estatus?: string;
  prioridad?: number;
  desde?: string;
  hasta?: string;
}

export async function fetchReportes(filters: ReportesFilters = {}): Promise<ReporteCiudadano[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/reportes${qs(filters)}`);
  return rows.map(mapReporte);
}

export async function fetchReporte(id: string): Promise<ReporteCiudadano> {
  const row = await apiFetch<Record<string, unknown>>(`/reportes/${id}`);
  return mapReporte(row);
}

export async function createReporte(body: Record<string, unknown>): Promise<ReporteCiudadano> {
  const row = await apiFetch<Record<string, unknown>>('/reportes', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapReporte(row);
}

export async function atenderReporte(
  id: string,
  estatus: ReporteCiudadano['estatus'] = 'ATENDIDO',
): Promise<ReporteCiudadano> {
  const row = await apiFetch<Record<string, unknown>>(`/reportes/${id}/atender`, {
    method: 'PATCH',
    body: JSON.stringify({ estatus }),
  });
  return mapReporte(row);
}

export async function fetchReportesGraficos(): Promise<ReportesGraficos> {
  const row = await apiFetch<Record<string, unknown>>('/reportes/graficos');
  return mapReportesGraficos(row);
}

export async function fetchReportesRecurrentes(): Promise<AlertaRecurrencia[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/reportes/recurrentes');
  return rows.map(mapAlertaRecurrencia);
}

// ——— Asistente ———
export async function consultarAsistente(pregunta: string): Promise<AsistenteRespuesta> {
  const row = await apiFetch<Record<string, unknown>>('/asistente/consulta', {
    method: 'POST',
    body: JSON.stringify({ pregunta }),
  });
  return mapAsistenteRespuesta(row);
}

export async function fetchAsistenteEstado(): Promise<AsistenteEstado> {
  const row = await apiFetch<Record<string, unknown>>('/asistente/estado');
  return mapAsistenteEstado(row);
}

export async function fetchAsistenteSugerencias(): Promise<string[]> {
  const rows = await apiFetch<string[] | { sugerencias: string[] }>('/asistente/sugerencias');
  if (Array.isArray(rows)) return rows;
  return rows.sugerencias ?? [];
}

// ——— Seguimiento ———
export async function fetchSeguimientoPanel(): Promise<PanelMunicipio[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/seguimiento/panel');
  return rows.map(mapPanelMunicipio);
}

export async function fetchSeguimientoAlertas(): Promise<AlertaSeguimiento[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/seguimiento/alertas');
  return rows.map(mapAlertaSeguimiento);
}

export async function fetchSeguimientoMunicipio(id: string): Promise<Expediente[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/seguimiento/municipio/${id}`);
  return rows.map(mapExpediente);
}

export async function fetchAsesores(): Promise<AsignacionAsesor[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/seguimiento/asesores');
  return rows.map(mapAsignacionAsesor);
}

export async function fetchAsesoresCandidatos(): Promise<Array<{ id: string; nombre: string }>> {
  return apiFetch<Array<{ id: string; nombre: string }>>('/seguimiento/asesores-candidatos');
}

export async function asignarAsesor(body: Record<string, unknown>): Promise<AsignacionAsesor> {
  const row = await apiFetch<Record<string, unknown>>('/seguimiento/asesores', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapAsignacionAsesor(row);
}

export async function updateAsignacionAsesor(id: string, body: Record<string, unknown>): Promise<AsignacionAsesor> {
  const row = await apiFetch<Record<string, unknown>>(`/seguimiento/asesores/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapAsignacionAsesor(row);
}

// ——— Admin ———
export async function fetchAdminUsuarios(): Promise<AdminUsuario[]> {
  const rows = await apiFetch<Record<string, unknown>[]>('/admin/usuarios');
  return rows.map(mapAdminUsuario);
}

export async function createAdminUsuario(body: Record<string, unknown>): Promise<AdminUsuario> {
  const row = await apiFetch<Record<string, unknown>>('/admin/usuarios', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapAdminUsuario(row);
}

export async function updateAdminUsuario(id: string, body: Record<string, unknown>): Promise<AdminUsuario> {
  const row = await apiFetch<Record<string, unknown>>(`/admin/usuarios/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapAdminUsuario(row);
}

export async function toggleUsuarioActivo(id: string): Promise<AdminUsuario> {
  const row = await apiFetch<Record<string, unknown>>(`/admin/usuarios/${id}/toggle-activo`, { method: 'PATCH' });
  return mapAdminUsuario(row);
}

export async function resetUsuarioPassword(id: string): Promise<{ passwordTemporal: string }> {
  return apiFetch(`/admin/usuarios/${id}/reset-password`, { method: 'PATCH' });
}

export async function deleteAdminUsuario(id: string): Promise<void> {
  await apiFetch(`/admin/usuarios/${id}`, { method: 'DELETE' });
}

export async function fetchAdminMunicipios(search?: string): Promise<Municipio[]> {
  const rows = await apiFetch<Record<string, unknown>[]>(`/admin/municipios${qs({ search })}`);
  return rows.map(mapMunicipio);
}

export async function updateAdminMunicipio(id: string, body: Record<string, unknown>): Promise<Municipio> {
  const row = await apiFetch<Record<string, unknown>>(`/admin/municipios/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapMunicipio(row);
}

export async function createAdminCategoria(body: Record<string, unknown>): Promise<Categoria> {
  const row = await apiFetch<Record<string, unknown>>('/admin/categorias', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapCategoria(row);
}

export async function updateAdminCategoria(id: number, body: Record<string, unknown>): Promise<Categoria> {
  const row = await apiFetch<Record<string, unknown>>(`/admin/categorias/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapCategoria(row);
}

export async function deleteAdminCategoria(id: number): Promise<void> {
  await apiFetch(`/admin/categorias/${id}`, { method: 'DELETE' });
}

export async function createAdminDependencia(body: Record<string, unknown>): Promise<Dependencia> {
  const row = await apiFetch<Record<string, unknown>>('/admin/dependencias', {
    method: 'POST',
    body: apiBody(body),
  });
  return mapDependencia(row);
}

export async function updateAdminDependencia(id: number, body: Record<string, unknown>): Promise<Dependencia> {
  const row = await apiFetch<Record<string, unknown>>(`/admin/dependencias/${id}`, {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapDependencia(row);
}

export async function deleteAdminDependencia(id: number): Promise<void> {
  await apiFetch(`/admin/dependencias/${id}`, { method: 'DELETE' });
}

export async function fetchConfiguracion(): Promise<ConfiguracionSistema> {
  const row = await apiFetch<Record<string, unknown>>('/admin/configuracion');
  return mapConfiguracion(row);
}

export async function updateConfiguracion(body: Record<string, unknown>): Promise<ConfiguracionSistema> {
  const row = await apiFetch<Record<string, unknown>>('/admin/configuracion', {
    method: 'PATCH',
    body: apiBody(body),
  });
  return mapConfiguracion(row);
}
