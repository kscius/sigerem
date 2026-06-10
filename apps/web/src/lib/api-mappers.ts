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
  CorredorPrioritario,
  DashboardGraficos,
  DashboardResumen,
  Dependencia,
  Documento,
  DocumentoRequerido,
  Expediente,
  HistorialAuditoria,
  Municipio,
  MunicipioMapa,
  MunicipioPrioritario,
  Necesidad,
  PanelMunicipio,
  Programa,
  ReporteCiudadano,
  ReportesGraficos,
  User,
} from '@/types';

function str(v: unknown): string {
  return v != null ? String(v) : '';
}

function num(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function bool(v: unknown, fallback = true): boolean {
  if (v === false || v === 'false') return false;
  if (v === true || v === 'true') return true;
  return fallback;
}

export function mapUser(raw: Record<string, unknown>): User {
  return {
    id: str(raw.id),
    username: str(raw.username),
    email: str(raw.email),
    nombreCompleto: raw.nombre_completo != null ? str(raw.nombre_completo) : raw.nombreCompleto != null ? str(raw.nombreCompleto) : null,
    role: str(raw.role ?? raw.rol) as User['role'],
    isActive: bool(raw.is_active ?? raw.isActive, true),
    municipioId: raw.municipio_id != null ? str(raw.municipio_id) : raw.municipioId != null ? str(raw.municipioId) : null,
    dependenciaId: raw.dependencia_id != null ? num(raw.dependencia_id) : raw.dependenciaId != null ? num(raw.dependenciaId) : null,
  };
}

export function mapDependencia(raw: Record<string, unknown>): Dependencia {
  return {
    id: num(raw.id),
    nombre: str(raw.nombre),
    siglas: str(raw.siglas),
    nivel: str(raw.nivel) as Dependencia['nivel'],
    descripcion: raw.descripcion != null ? str(raw.descripcion) : null,
    activo: bool(raw.activo),
  };
}

export function mapCategoria(raw: Record<string, unknown>): Categoria {
  return {
    id: num(raw.id),
    nombre: str(raw.nombre),
    slug: str(raw.slug),
    descripcion: raw.descripcion != null ? str(raw.descripcion) : null,
    activo: bool(raw.activo),
  };
}

export function mapDocumentoRequerido(raw: Record<string, unknown>): DocumentoRequerido {
  return {
    id: str(raw.id),
    nombre: str(raw.nombre),
    descripcion: raw.descripcion != null ? str(raw.descripcion) : null,
    obligatorio: bool(raw.obligatorio, true),
    orden: num(raw.orden),
  };
}

export function mapPrograma(raw: Record<string, unknown>): Programa {
  const dep = raw.dependencia;
  const cats = raw.categorias;
  const docs = raw.documentos_requeridos ?? raw.documentosRequeridos;

  return {
    id: str(raw.id),
    nombre: str(raw.nombre),
    descripcion: str(raw.descripcion),
    tipo: str(raw.tipo) as Programa['tipo'],
    dependenciaId: num(raw.dependencia_id ?? raw.dependenciaId),
    dependencia: dep && typeof dep === 'object' ? mapDependencia(dep as Record<string, unknown>) : undefined,
    montoMaximo: raw.monto_maximo != null ? num(raw.monto_maximo) : raw.montoMaximo != null ? num(raw.montoMaximo) : null,
    vigenciaInicio: raw.vigencia_inicio != null ? str(raw.vigencia_inicio) : raw.vigenciaInicio != null ? str(raw.vigenciaInicio) : null,
    vigenciaFin: raw.vigencia_fin != null ? str(raw.vigencia_fin) : raw.vigenciaFin != null ? str(raw.vigenciaFin) : null,
    requisitos: raw.requisitos != null ? str(raw.requisitos) : null,
    criteriosElegibilidad: raw.criterios_elegibilidad != null ? str(raw.criterios_elegibilidad) : raw.criteriosElegibilidad != null ? str(raw.criteriosElegibilidad) : null,
    cobertura: raw.cobertura != null ? str(raw.cobertura) : null,
    activo: bool(raw.activo),
    categorias: Array.isArray(cats)
      ? cats.map((c) => {
          const item = c as Record<string, unknown>;
          return item.categoria && typeof item.categoria === 'object'
            ? mapCategoria(item.categoria as Record<string, unknown>)
            : mapCategoria(item);
        })
      : undefined,
    documentosRequeridos: Array.isArray(docs)
      ? docs.map((d) => mapDocumentoRequerido(d as Record<string, unknown>))
      : undefined,
  };
}

export function mapMunicipio(raw: Record<string, unknown>): Municipio {
  return {
    id: str(raw.id),
    claveInegi: str(raw.clave_inegi ?? raw.claveInegi),
    nombre: str(raw.nombre),
    region: raw.region != null ? str(raw.region) : null,
    poblacion: raw.poblacion != null ? num(raw.poblacion) : null,
    nivelRezago: str(raw.nivel_rezago ?? raw.nivelRezago) as Municipio['nivelRezago'],
    latitud: raw.latitud != null ? num(raw.latitud) : null,
    longitud: raw.longitud != null ? num(raw.longitud) : null,
    activo: bool(raw.activo),
  };
}

export function mapMunicipioMapa(raw: Record<string, unknown>): MunicipioMapa {
  return {
    ...mapMunicipio(raw),
    numExpedientes: num(raw.num_expedientes ?? raw.numExpedientes),
    porcentajeAvance: num(raw.porcentaje_avance ?? raw.porcentajeAvance),
    indicadorRiesgo: raw.indicador_riesgo != null ? (str(raw.indicador_riesgo) as MunicipioMapa['indicadorRiesgo']) : raw.indicadorRiesgo != null ? (str(raw.indicadorRiesgo) as MunicipioMapa['indicadorRiesgo']) : null,
  };
}

export function mapCorredorPrioritario(raw: Record<string, unknown>): CorredorPrioritario {
  const puntosRaw = raw.puntos;
  const puntos: Array<[number, number]> = Array.isArray(puntosRaw)
    ? puntosRaw
        .filter((p): p is [unknown, unknown] => Array.isArray(p) && p.length >= 2)
        .map((p) => [num(p[0]), num(p[1])] as [number, number])
    : [];
  return {
    id: str(raw.id),
    nombre: str(raw.nombre),
    descripcion: str(raw.descripcion),
    color: raw.color != null ? str(raw.color) : '#2563eb',
    puntos,
  };
}

export function mapNecesidad(raw: Record<string, unknown>): Necesidad {
  const cat = raw.categoria;
  const mun = raw.municipio;
  const prog = raw.programa_sugerido ?? raw.programaSugerido;

  return {
    id: str(raw.id),
    titulo: str(raw.titulo),
    descripcion: str(raw.descripcion),
    categoriaId: num(raw.categoria_id ?? raw.categoriaId),
    categoria: cat && typeof cat === 'object' ? mapCategoria(cat as Record<string, unknown>) : undefined,
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipio: mun && typeof mun === 'object' ? mapMunicipio(mun as Record<string, unknown>) : undefined,
    ubicacionDetalle: raw.ubicacion_detalle != null ? str(raw.ubicacion_detalle) : raw.ubicacionDetalle != null ? str(raw.ubicacionDetalle) : null,
    prioridad: str(raw.prioridad) as Necesidad['prioridad'],
    estatus: str(raw.estatus) as Necesidad['estatus'],
    programaSugeridoId: raw.programa_sugerido_id != null ? str(raw.programa_sugerido_id) : raw.programaSugeridoId != null ? str(raw.programaSugeridoId) : null,
    programaSugerido: prog && typeof prog === 'object' ? mapPrograma(prog as Record<string, unknown>) : undefined,
    notas: raw.notas != null ? str(raw.notas) : null,
    fechaRegistro: str(raw.fecha_registro ?? raw.fechaRegistro),
    actualizadoEn: str(raw.actualizado_en ?? raw.actualizadoEn),
  };
}

export function mapDocumento(raw: Record<string, unknown>): Documento {
  const req = raw.documento_requerido ?? raw.documentoRequerido;
  return {
    id: str(raw.id),
    expedienteId: str(raw.expediente_id ?? raw.expedienteId),
    documentoRequeridoId: raw.documento_requerido_id != null ? str(raw.documento_requerido_id) : raw.documentoRequeridoId != null ? str(raw.documentoRequeridoId) : null,
    nombre: str(raw.nombre),
    archivo: raw.archivo != null ? str(raw.archivo) : null,
    formato: raw.formato != null ? str(raw.formato) : null,
    tamanoBytes: raw.tamano_bytes != null ? num(raw.tamano_bytes) : raw.tamanoBytes != null ? num(raw.tamanoBytes) : null,
    estado: str(raw.estado) as Documento['estado'],
    observacion: raw.observacion != null ? str(raw.observacion) : null,
    fechaCarga: raw.fecha_carga != null ? str(raw.fecha_carga) : raw.fechaCarga != null ? str(raw.fechaCarga) : null,
    fechaRevision: raw.fecha_revision != null ? str(raw.fecha_revision) : raw.fechaRevision != null ? str(raw.fechaRevision) : null,
    documentoRequerido: req && typeof req === 'object' ? mapDocumentoRequerido(req as Record<string, unknown>) : undefined,
  };
}

export function mapHistorial(raw: Record<string, unknown>): HistorialAuditoria {
  const usuario = raw.usuario;
  return {
    id: str(raw.id),
    entidad: str(raw.entidad),
    entidadId: str(raw.entidad_id ?? raw.entidadId),
    tipoEvento: str(raw.tipo_evento ?? raw.tipoEvento),
    descripcion: str(raw.descripcion),
    usuarioId: raw.usuario_id != null ? str(raw.usuario_id) : raw.usuarioId != null ? str(raw.usuarioId) : null,
    usuarioNombre:
      usuario && typeof usuario === 'object'
        ? str((usuario as Record<string, unknown>).nombre_completo ?? (usuario as Record<string, unknown>).nombreCompleto ?? (usuario as Record<string, unknown>).username)
        : raw.usuario_nombre != null
          ? str(raw.usuario_nombre)
          : null,
    fecha: str(raw.fecha),
  };
}

export function mapExpediente(raw: Record<string, unknown>): Expediente {
  const mun = raw.municipio;
  const prog = raw.programa;
  const docs = raw.documentos;
  const hist = raw.historial;

  return {
    id: str(raw.id),
    folio: str(raw.folio),
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipio: mun && typeof mun === 'object' ? mapMunicipio(mun as Record<string, unknown>) : undefined,
    programaId: str(raw.programa_id ?? raw.programaId),
    programa: prog && typeof prog === 'object' ? mapPrograma(prog as Record<string, unknown>) : undefined,
    necesidadId: raw.necesidad_id != null ? str(raw.necesidad_id) : raw.necesidadId != null ? str(raw.necesidadId) : null,
    estatus: str(raw.estatus) as Expediente['estatus'],
    porcentajeAvance: num(raw.porcentaje_avance ?? raw.porcentajeAvance),
    indicadorRiesgo: raw.indicador_riesgo != null ? (str(raw.indicador_riesgo) as Expediente['indicadorRiesgo']) : raw.indicadorRiesgo != null ? (str(raw.indicadorRiesgo) as Expediente['indicadorRiesgo']) : null,
    fechaApertura: str(raw.fecha_apertura ?? raw.fechaApertura),
    fechaUltimaActividad: str(raw.fecha_ultima_actividad ?? raw.fechaUltimaActividad),
    fechaEnvio: raw.fecha_envio != null ? str(raw.fecha_envio) : raw.fechaEnvio != null ? str(raw.fechaEnvio) : null,
    documentos: Array.isArray(docs) ? docs.map((d) => mapDocumento(d as Record<string, unknown>)) : undefined,
    historial: Array.isArray(hist) ? hist.map((h) => mapHistorial(h as Record<string, unknown>)) : undefined,
  };
}

export function mapReporte(raw: Record<string, unknown>): ReporteCiudadano {
  const cat = raw.categoria;
  const mun = raw.municipio;
  return {
    id: str(raw.id),
    descripcion: str(raw.descripcion),
    categoriaId: raw.categoria_id != null ? num(raw.categoria_id) : raw.categoriaId != null ? num(raw.categoriaId) : null,
    categoria: cat && typeof cat === 'object' ? mapCategoria(cat as Record<string, unknown>) : undefined,
    prioridad: raw.prioridad != null ? num(raw.prioridad) : null,
    municipioId: raw.municipio_id != null ? str(raw.municipio_id) : raw.municipioId != null ? str(raw.municipioId) : null,
    municipio: mun && typeof mun === 'object' ? mapMunicipio(mun as Record<string, unknown>) : undefined,
    estatus: str(raw.estatus) as ReporteCiudadano['estatus'],
    clasificadoPorIa: bool(raw.clasificado_por_ia ?? raw.clasificadoPorIa, true),
    confianzaIa: raw.confianza_ia != null ? num(raw.confianza_ia) : raw.confianzaIa != null ? num(raw.confianzaIa) : null,
    latitud: raw.latitud != null ? num(raw.latitud) : null,
    longitud: raw.longitud != null ? num(raw.longitud) : null,
    fechaReporte: str(raw.fecha_reporte ?? raw.fechaReporte),
    fechaAtencion: raw.fecha_atencion != null ? str(raw.fecha_atencion) : raw.fechaAtencion != null ? str(raw.fechaAtencion) : null,
  };
}

export function mapBuscadorResultado(raw: Record<string, unknown>): BuscadorResultado {
  const prog = raw.programa;
  const programaId = str(raw.programa_id ?? raw.programaId);
  const programaPayload =
    prog && typeof prog === 'object'
      ? (prog as Record<string, unknown>)
      : {
          id: programaId,
          nombre: raw.nombre,
          tipo: raw.tipo,
          dependencia: raw.dependencia,
          monto_maximo: raw.montoMaximo ?? raw.monto_maximo,
          vigencia_inicio: raw.vigenciaInicio ?? raw.vigencia_inicio,
          vigencia_fin: raw.vigenciaFin ?? raw.vigencia_fin,
        };
  return {
    programaId,
    programa: mapPrograma(programaPayload),
    porcentaje: num(raw.porcentaje ?? raw.compatibilidad),
    categoriasCoincidentes: Array.isArray(raw.categorias_coincidentes)
      ? (raw.categorias_coincidentes as string[])
      : Array.isArray(raw.categoriasCoincidentes)
        ? (raw.categoriasCoincidentes as string[])
        : [],
    prioridadSugerida: str(raw.prioridad_sugerida ?? raw.prioridadSugerida ?? 'MEDIA') as BuscadorResultado['prioridadSugerida'],
  };
}

export function mapDashboardResumen(raw: Record<string, unknown>): DashboardResumen {
  const kpis = (raw.kpis ?? {}) as Record<string, unknown>;
  const tendencias = raw.tendencias as DashboardResumen['tendencias'];
  return {
    rol: str(raw.rol) as DashboardResumen['rol'],
    kpis: {
      municipios: num(kpis.municipios),
      programasActivos: num(kpis.programasActivos ?? kpis.programas_activos),
      expedientes: num(kpis.expedientes),
      necesidades: num(kpis.necesidades),
      reportesCiudadanos: num(kpis.reportesCiudadanos ?? kpis.reportes_ciudadanos),
      porcentajeAvancePromedio: num(kpis.porcentajeAvancePromedio ?? kpis.porcentaje_avance_promedio),
    },
    expedientesPorEstatus: Array.isArray(raw.expedientesPorEstatus ?? raw.expedientes_por_estatus)
      ? ((raw.expedientesPorEstatus ?? raw.expedientes_por_estatus) as Array<Record<string, unknown>>).map((row) => ({
          estatus: str(row.estatus),
          total: num(row.total),
        }))
      : [],
    tendencias,
  };
}

export function mapDashboardGraficos(raw: Record<string, unknown>): DashboardGraficos {
  const urgencias = (raw.urgencias ?? {}) as Record<string, unknown>;
  return {
    programasPorDependencia: Array.isArray(raw.programasPorDependencia ?? raw.programas_por_dependencia)
      ? ((raw.programasPorDependencia ?? raw.programas_por_dependencia) as Array<Record<string, unknown>>).map((r) => ({
          dependencia: str(r.dependencia ?? r.nombre),
          total: num(r.total),
        }))
      : [],
    expedientesPorEstatus: Array.isArray(raw.expedientesPorEstatus ?? raw.expedientes_por_estatus)
      ? ((raw.expedientesPorEstatus ?? raw.expedientes_por_estatus) as Array<Record<string, unknown>>).map((r) => ({
          estatus: str(r.estatus),
          total: num(r.total),
        }))
      : [],
    urgencias: {
      CRITICA: num(urgencias.CRITICA ?? urgencias.critica),
      ALTA: num(urgencias.ALTA ?? urgencias.alta),
      MODERADA: num(urgencias.MODERADA ?? urgencias.moderada),
    },
  };
}

export function mapMunicipioPrioritario(raw: Record<string, unknown>): MunicipioPrioritario {
  return {
    municipioId: str(raw.municipio_id ?? raw.municipioId ?? raw.id),
    nombre: str(raw.nombre ?? raw.municipio_nombre),
    nivelRezago: str(raw.nivel_rezago ?? raw.nivelRezago) as MunicipioPrioritario['nivelRezago'],
    expedientesActivos: num(raw.expedientes_activos ?? raw.expedientesActivos),
    porcentajeAvance: num(raw.porcentaje_avance ?? raw.porcentajeAvance),
  };
}

export function mapAdminUsuario(raw: Record<string, unknown>): AdminUsuario {
  const user = mapUser(raw);
  return {
    ...user,
    municipioNombre: raw.municipio_nombre != null ? str(raw.municipio_nombre) : raw.municipioNombre != null ? str(raw.municipioNombre) : null,
    dependenciaNombre: raw.dependencia_nombre != null ? str(raw.dependencia_nombre) : raw.dependenciaNombre != null ? str(raw.dependenciaNombre) : null,
  };
}

export function mapConfiguracion(raw: Record<string, unknown>): ConfiguracionSistema {
  const notif = (raw.notificaciones ?? {}) as Record<string, unknown>;
  const umbral = (raw.umbral_prioridad ?? raw.umbralPrioridad ?? {}) as Record<string, unknown>;
  return {
    id: num(raw.id),
    nombreInstitucion: str(raw.nombre_institucion ?? raw.nombreInstitucion),
    periodoFiscal: str(raw.periodo_fiscal ?? raw.periodoFiscal),
    plazoAlertaEstancadoDias: num(raw.plazo_alerta_estancado_dias ?? raw.plazoAlertaEstancadoDias, 15),
    plazoAlertaCierreDias: num(raw.plazo_alerta_cierre_dias ?? raw.plazoAlertaCierreDias, 30),
    asistenteDisponibilidad: str(raw.asistente_disponibilidad ?? raw.asistenteDisponibilidad ?? 'ACTIVO') as ConfiguracionSistema['asistenteDisponibilidad'],
    notificaciones: {
      emailAlertasExpedientes: bool(notif.email_alertas_expedientes ?? notif.emailAlertasExpedientes, true),
      emailAlertasReportes: bool(notif.email_alertas_reportes ?? notif.emailAlertasReportes, true),
      emailResumenSemanal: bool(notif.email_resumen_semanal ?? notif.emailResumenSemanal, false),
      notificarVencimientos: bool(notif.notificar_vencimientos ?? notif.notificarVencimientos, true),
    },
    umbralPrioridad: {
      necesidadPrioridadAlta: num(umbral.necesidad_prioridad_alta ?? umbral.necesidadPrioridadAlta, 70),
      avanceRiesgoBajo: num(umbral.avance_riesgo_bajo ?? umbral.avanceRiesgoBajo, 30),
    },
  };
}

export function mapPanelMunicipio(raw: Record<string, unknown>): PanelMunicipio {
  return {
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipioNombre: str(raw.municipio_nombre ?? raw.municipioNombre ?? raw.nombre),
    numExpedientes: num(raw.num_expedientes ?? raw.numExpedientes),
    porcentajeAvancePromedio: num(raw.porcentaje_avance_promedio ?? raw.porcentajeAvancePromedio),
    alertasActivas: num(raw.alertas_activas ?? raw.alertasActivas),
    asesorNombre: raw.asesor_nombre != null ? str(raw.asesor_nombre) : raw.asesorNombre != null ? str(raw.asesorNombre) : null,
    indicadorRiesgo: raw.indicador_riesgo != null ? (str(raw.indicador_riesgo) as PanelMunicipio['indicadorRiesgo']) : null,
    nivelRezago: str(raw.nivel_rezago ?? raw.nivelRezago) as PanelMunicipio['nivelRezago'],
  };
}

export function mapAlertaSeguimiento(raw: Record<string, unknown>): AlertaSeguimiento {
  return {
    id: str(raw.id),
    tipo: str(raw.tipo) as AlertaSeguimiento['tipo'],
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipioNombre: str(raw.municipio_nombre ?? raw.municipioNombre),
    descripcion: str(raw.descripcion),
    fecha: str(raw.fecha),
    expedienteId: raw.expediente_id != null ? str(raw.expediente_id) : null,
    folio: raw.folio != null ? str(raw.folio) : null,
  };
}

export function mapAsignacionAsesor(raw: Record<string, unknown>): AsignacionAsesor {
  return {
    id: str(raw.id),
    asesorId: str(raw.asesor_id ?? raw.asesorId),
    asesorNombre: str(raw.asesor_nombre ?? raw.asesorNombre),
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipioNombre: str(raw.municipio_nombre ?? raw.municipioNombre),
    activo: bool(raw.activo),
    fechaAsignacion: str(raw.fecha_asignacion ?? raw.fechaAsignacion),
    evaluacionDesempeno: raw.evaluacion_desempeno != null ? num(raw.evaluacion_desempeno) : null,
  };
}

export function mapAlertaRecurrencia(raw: Record<string, unknown>): AlertaRecurrencia {
  return {
    id: str(raw.id),
    municipioId: str(raw.municipio_id ?? raw.municipioId),
    municipioNombre: str(raw.municipio_nombre ?? raw.municipioNombre),
    categoriaId: num(raw.categoria_id ?? raw.categoriaId),
    categoriaNombre: str(raw.categoria_nombre ?? raw.categoriaNombre),
    conteo: num(raw.conteo),
    descripcion: str(raw.descripcion),
    fechaDeteccion: str(raw.fecha_deteccion ?? raw.fechaDeteccion),
  };
}

export function mapReportesGraficos(raw: Record<string, unknown>): ReportesGraficos {
  return {
    porCategoria: Array.isArray(raw.porCategoria ?? raw.por_categoria)
      ? ((raw.porCategoria ?? raw.por_categoria) as Array<Record<string, unknown>>).map((r) => ({
          categoria: str(r.categoria ?? r.nombre),
          total: num(r.total),
        }))
      : [],
    porMunicipio: Array.isArray(raw.porMunicipio ?? raw.por_municipio)
      ? ((raw.porMunicipio ?? raw.por_municipio) as Array<Record<string, unknown>>).map((r) => ({
          municipio: str(r.municipio ?? r.nombre),
          total: num(r.total),
        }))
      : [],
    tiempoPromedioAtencionDias: num(raw.tiempo_promedio_atencion_dias ?? raw.tiempoPromedioAtencionDias),
  };
}

export function mapAsistenteRespuesta(raw: Record<string, unknown>): AsistenteRespuesta {
  const respuestas = raw.respuestas;
  return {
    respuestas: Array.isArray(respuestas)
      ? respuestas.map((r) => {
          const item = r as Record<string, unknown>;
          return {
            pregunta: str(item.pregunta),
            respuesta: str(item.respuesta),
            score: num(item.score),
          };
        })
      : [],
    fallback: raw.fallback != null ? str(raw.fallback) : undefined,
  };
}

export function mapAsistenteEstado(raw: Record<string, unknown>): AsistenteEstado {
  return {
    disponible: bool(raw.disponible, true),
    motivo: raw.motivo != null ? str(raw.motivo) : undefined,
  };
}

/** Convert snake_case keys to camelCase (shallow). */
export function snakeToCamel<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const camel = key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
    out[camel] = value;
  }
  return out;
}
