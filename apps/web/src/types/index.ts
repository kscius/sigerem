export type Rol = 'MUNICIPAL' | 'ESTATAL' | 'ADMIN';

export type TipoPrograma = 'FEDERAL' | 'ESTATAL';
export type EstatusNecesidad =
  | 'IDENTIFICADA'
  | 'EN_ANALISIS'
  | 'PROGRAMA_SUGERIDO'
  | 'EN_GESTION'
  | 'ATENDIDA';
export type Prioridad = 'BAJA' | 'MEDIA' | 'ALTA';
export type EstatusExpediente =
  | 'EN_INTEGRACION'
  | 'LISTO_PARA_ENVIO'
  | 'EN_REVISION_ESTATAL'
  | 'APROBADO'
  | 'OBSERVADO';
export type EstadoDocumento =
  | 'PENDIENTE'
  | 'CARGADO'
  | 'EN_REVISION'
  | 'VALIDADO'
  | 'OBSERVADO';
export type IndicadorRiesgo = 'VERDE' | 'AMBAR' | 'ROJO';
export type NivelRezago = 'MUY_BAJO' | 'BAJO' | 'MEDIO' | 'ALTO' | 'MUY_ALTO';
export type EstatusReporte = 'RECIBIDO' | 'CLASIFICADO' | 'EN_ATENCION' | 'ATENDIDO' | 'CERRADO';
export type NivelUrgencia = 'CRITICA' | 'ALTA' | 'MODERADA';
export type TipoAlertaSeguimiento =
  | 'ESTANCADO'
  | 'MULTIPLES_OBSERVACIONES'
  | 'CIERRE_PROXIMO'
  | 'SIN_EXPEDIENTE';

export interface User {
  id: string;
  username: string;
  email: string;
  nombreCompleto?: string | null;
  role: Rol;
  isActive: boolean;
  municipioId?: string | null;
  dependenciaId?: number | null;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Dependencia {
  id: number;
  nombre: string;
  siglas: string;
  nivel: 'FEDERAL' | 'ESTATAL';
  descripcion?: string | null;
  activo: boolean;
}

export interface Categoria {
  id: number;
  nombre: string;
  slug: string;
  descripcion?: string | null;
  activo: boolean;
}

export interface DocumentoRequerido {
  id: string;
  nombre: string;
  descripcion?: string | null;
  obligatorio: boolean;
  orden: number;
}

export interface Programa {
  id: string;
  nombre: string;
  descripcion: string;
  tipo: TipoPrograma;
  dependenciaId: number;
  dependencia?: Dependencia;
  montoMaximo?: number | null;
  vigenciaInicio?: string | null;
  vigenciaFin?: string | null;
  requisitos?: string | null;
  criteriosElegibilidad?: string | null;
  cobertura?: string | null;
  activo: boolean;
  categorias?: Categoria[];
  documentosRequeridos?: DocumentoRequerido[];
}

export interface Municipio {
  id: string;
  claveInegi: string;
  nombre: string;
  region?: string | null;
  poblacion?: number | null;
  nivelRezago: NivelRezago;
  latitud?: number | null;
  longitud?: number | null;
  activo: boolean;
}

export interface MunicipioMapa extends Municipio {
  numExpedientes: number;
  porcentajeAvance: number;
  indicadorRiesgo?: IndicadorRiesgo | null;
}

export interface CorredorPrioritario {
  id: string;
  nombre: string;
  descripcion: string;
  color: string;
  puntos: Array<[number, number]>;
}

export interface MapaTerritorialData {
  municipios: MunicipioMapa[];
  corredores: CorredorPrioritario[];
}

export interface Necesidad {
  id: string;
  titulo: string;
  descripcion: string;
  categoriaId: number;
  categoria?: Categoria;
  municipioId: string;
  municipio?: Municipio;
  ubicacionDetalle?: string | null;
  prioridad: Prioridad;
  estatus: EstatusNecesidad;
  programaSugeridoId?: string | null;
  programaSugerido?: Programa;
  notas?: string | null;
  fechaRegistro: string;
  actualizadoEn: string;
}

export interface Expediente {
  id: string;
  folio: string;
  municipioId: string;
  municipio?: Municipio;
  programaId: string;
  programa?: Programa;
  necesidadId?: string | null;
  estatus: EstatusExpediente;
  porcentajeAvance: number;
  indicadorRiesgo?: IndicadorRiesgo | null;
  fechaApertura: string;
  fechaUltimaActividad: string;
  fechaEnvio?: string | null;
  documentos?: Documento[];
  historial?: HistorialAuditoria[];
}

export interface Documento {
  id: string;
  expedienteId: string;
  documentoRequeridoId?: string | null;
  nombre: string;
  archivo?: string | null;
  formato?: string | null;
  tamanoBytes?: number | null;
  estado: EstadoDocumento;
  observacion?: string | null;
  fechaCarga?: string | null;
  fechaRevision?: string | null;
  documentoRequerido?: DocumentoRequerido;
}

export interface HistorialAuditoria {
  id: string;
  entidad: string;
  entidadId: string;
  tipoEvento: string;
  descripcion: string;
  usuarioId?: string | null;
  usuarioNombre?: string | null;
  fecha: string;
}

export interface ReporteCiudadano {
  id: string;
  descripcion: string;
  categoriaId?: number | null;
  categoria?: Categoria;
  prioridad?: number | null;
  municipioId?: string | null;
  municipio?: Municipio;
  estatus: EstatusReporte;
  clasificadoPorIa: boolean;
  confianzaIa?: number | null;
  latitud?: number | null;
  longitud?: number | null;
  fechaReporte: string;
  fechaAtencion?: string | null;
}

export interface AlertaRecurrencia {
  id: string;
  municipioId: string;
  municipioNombre: string;
  categoriaId: number;
  categoriaNombre: string;
  conteo: number;
  descripcion: string;
  fechaDeteccion: string;
}

export interface BuscadorResultado {
  programaId: string;
  programa: Programa;
  porcentaje: number;
  categoriasCoincidentes: string[];
  prioridadSugerida: Prioridad;
}

export interface AsistenteRespuesta {
  respuestas: Array<{ pregunta: string; respuesta: string; score: number }>;
  fallback?: string;
}

export interface AsistenteEstado {
  disponible: boolean;
  motivo?: string;
}

export interface AdminUsuario extends User {
  municipioNombre?: string | null;
  dependenciaNombre?: string | null;
}

export interface NotificacionesConfig {
  emailAlertasExpedientes: boolean;
  emailAlertasReportes: boolean;
  emailResumenSemanal: boolean;
  notificarVencimientos: boolean;
}

export interface UmbralPrioridadConfig {
  necesidadPrioridadAlta: number;
  avanceRiesgoBajo: number;
}

export interface ConfiguracionSistema {
  id: number;
  nombreInstitucion: string;
  periodoFiscal: string;
  plazoAlertaEstancadoDias: number;
  plazoAlertaCierreDias: number;
  asistenteDisponibilidad: 'ACTIVO' | 'EN_MANTENIMIENTO';
  notificaciones: NotificacionesConfig;
  umbralPrioridad: UmbralPrioridadConfig;
}

export interface PanelMunicipio {
  municipioId: string;
  municipioNombre: string;
  numExpedientes: number;
  porcentajeAvancePromedio: number;
  alertasActivas: number;
  asesorNombre?: string | null;
  indicadorRiesgo?: IndicadorRiesgo | null;
  nivelRezago: NivelRezago;
}

export interface AlertaSeguimiento {
  id: string;
  tipo: TipoAlertaSeguimiento;
  municipioId: string;
  municipioNombre: string;
  descripcion: string;
  fecha: string;
  expedienteId?: string | null;
  folio?: string | null;
}

export interface AsignacionAsesor {
  id: string;
  asesorId: string;
  asesorNombre: string;
  municipioId: string;
  municipioNombre: string;
  activo: boolean;
  fechaAsignacion: string;
  evaluacionDesempeno?: number | null;
}

export interface DashboardResumen {
  rol: Rol;
  kpis: {
    municipios: number;
    programasActivos: number;
    expedientes: number;
    necesidades: number;
    reportesCiudadanos: number;
    porcentajeAvancePromedio: number;
  };
  expedientesPorEstatus: Array<{ estatus: string; total: number }>;
  tendencias?: Partial<Record<keyof DashboardResumen['kpis'], number>>;
}

export interface DashboardGraficos {
  programasPorDependencia: Array<{ dependencia: string; total: number }>;
  expedientesPorEstatus: Array<{ estatus: string; total: number }>;
  urgencias: Record<NivelUrgencia, number>;
}

export interface MunicipioPrioritario {
  municipioId: string;
  nombre: string;
  nivelRezago: NivelRezago;
  expedientesActivos: number;
  porcentajeAvance: number;
}

export interface ReportesGraficos {
  porCategoria: Array<{ categoria: string; total: number }>;
  porMunicipio: Array<{ municipio: string; total: number }>;
  tiempoPromedioAtencionDias: number;
}
