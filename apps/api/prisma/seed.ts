import {
  DisponibilidadAsistente,
  EstadoDocumento,
  EstatusExpediente,
  EstatusNecesidad,
  EstatusReporte,
  IndicadorRiesgo,
  NivelDependencia,
  NivelRezago,
  PrismaClient,
  Prioridad,
  Rol,
  TipoEvento,
  TipoPrograma,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { readFileSync } from 'fs';
import { join } from 'path';

const prisma = new PrismaClient();
const DEMO_PASSWORD = 'Sigerem2024!';

const CATEGORIAS = [
  { nombre: 'Infraestructura basica', slug: 'infraestructura-basica', descripcion: 'Obras publicas, pavimentacion, agua y drenaje' },
  { nombre: 'Servicios publicos', slug: 'servicios-publicos', descripcion: 'Alumbrado, recoleccion de basura, transporte' },
  { nombre: 'Medio ambiente', slug: 'medio-ambiente', descripcion: 'Conservacion, reforestacion, manejo de residuos' },
  { nombre: 'Salud', slug: 'salud', descripcion: 'Centros de salud, equipamiento medico' },
  { nombre: 'Educacion', slug: 'educacion', descripcion: 'Escuelas, becas, infraestructura educativa' },
  { nombre: 'Seguridad', slug: 'seguridad', descripcion: 'Prevencion del delito, videovigilancia' },
  { nombre: 'Desarrollo social', slug: 'desarrollo-social', descripcion: 'Apoyos sociales, vivienda, alimentacion' },
];

const DEPENDENCIAS = [
  { nombre: 'Secretaria de Desarrollo Agrario, Territorial y Urbano', siglas: 'SEDATU', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Secretaria de Medio Ambiente y Recursos Naturales', siglas: 'SEMARNAT', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Secretaria de Infraestructura, Comunicaciones y Transportes', siglas: 'SICT', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Secretaria de Educacion Publica', siglas: 'SEP', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Instituto de Salud para el Bienestar', siglas: 'INSABI', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Instituto Nacional Electoral', siglas: 'INE', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Instituto Nacional de las Mujeres', siglas: 'INMUJERES', nivel: NivelDependencia.FEDERAL },
  { nombre: 'Secretaria de Desarrollo Urbano', siglas: 'SDU', nivel: NivelDependencia.ESTATAL },
  { nombre: 'Secretaria de Desarrollo Integral de la Familia', siglas: 'SEDIF', nivel: NivelDependencia.ESTATAL },
  { nombre: 'Secretaria de Educacion Publica del Estado', siglas: 'SEP-PUE', nivel: NivelDependencia.ESTATAL },
  { nombre: 'Secretaria de Salud del Estado', siglas: 'SESA', nivel: NivelDependencia.ESTATAL },
  { nombre: 'Secretaria de Desarrollo Rural y Ciudadano', siglas: 'SDRyC', nivel: NivelDependencia.ESTATAL },
];

const SEMANTICOS: Record<string, string[]> = {
  'infraestructura-basica': ['pavimento', 'calle', 'drenaje', 'agua', 'alcantarillado', 'banqueta', 'puente', 'carretera', 'obra', 'concreto', 'asfalto'],
  'servicios-publicos': ['alumbrado', 'luminaria', 'basura', 'recoleccion', 'transporte', 'ruta', 'parada'],
  'medio-ambiente': ['basurero', 'reforestacion', 'arbol', 'contaminacion', 'residuo', 'ecologia', 'suelo'],
  'salud': ['hospital', 'clinica', 'medico', 'salud', 'vacuna', 'ambulancia', 'consultorio'],
  'educacion': ['escuela', 'aula', 'beca', 'alumno', 'maestro', 'primaria', 'secundaria', 'universidad'],
  'seguridad': ['policia', 'camara', 'vigilancia', 'delito', 'robo', 'seguridad', 'patrulla'],
  'desarrollo-social': ['vivienda', 'comedor', 'apoyo', 'familia', 'adulto mayor', 'discapacidad', 'alimentacion'],
};

const FAQS = [
  { pregunta: 'Como registro una necesidad municipal?', respuesta: 'Ingrese al modulo Necesidades o use el Buscador Inteligente para crear una necesidad desde un programa sugerido.', palabrasClave: ['necesidad', 'registrar', 'crear'], tema: 'tramites', orden: 1 },
  { pregunta: 'Que documentos necesito para un expediente?', respuesta: 'Cada programa lista sus documentos requeridos en el detalle del programa. Suba PDF o imagen de cada documento obligatorio.', palabrasClave: ['documentos', 'expediente', 'requisitos'], tema: 'expedientes', orden: 2 },
  { pregunta: 'Cuanto tiempo tarda la validacion estatal?', respuesta: 'La revision estatal inicia al enviar el expediente. El plazo depende de la carga de trabajo; recibira notificacion al validar u observar documentos.', palabrasClave: ['validacion', 'tiempo', 'revision', 'estatal'], tema: 'expedientes', orden: 3 },
  { pregunta: 'Que es el indicador de riesgo?', respuesta: 'Verde: avance mayor al 60%. Ambar: entre 30% y 60%. Rojo: menor al 30% o sin actividad por mas de 15 dias.', palabrasClave: ['riesgo', 'indicador', 'semaforo', 'avance'], tema: 'expedientes', orden: 4 },
  { pregunta: 'Como contacto a mi asesor estatal?', respuesta: 'Consulte el modulo Seguimiento Estatal para ver el asesor asignado a su municipio y sus datos de contacto.', palabrasClave: ['asesor', 'contacto', 'estatal'], tema: 'contacto', orden: 5 },
  { pregunta: 'Puedo aplicar a varios programas?', respuesta: 'Si, pero cada municipio solo puede tener un expediente activo por programa. Revise vigencia y elegibilidad en el catalogo.', palabrasClave: ['programas', 'aplicar', 'varios'], tema: 'programas', orden: 6 },
  { pregunta: 'Que programas federales estan disponibles?', respuesta: 'Use el catalogo de programas y filtre por tipo Federal. SEDATU, SEMARNAT y otras dependencias publican convocatorias vigentes.', palabrasClave: ['federal', 'programas', 'sedatu'], tema: 'programas', orden: 7 },
  { pregunta: 'Como reporto un problema ciudadano?', respuesta: 'En el modulo Reportes Ciudadanos describa el problema. El sistema clasificara automaticamente categoria y prioridad.', palabrasClave: ['reporte', 'ciudadano', 'problema'], tema: 'reportes', orden: 8 },
  { pregunta: 'Que significa municipio prioritario?', respuesta: 'Son municipios con nivel de rezago social alto o muy alto que reciben acompanamiento preferente del estado.', palabrasClave: ['prioritario', 'rezago', 'municipio'], tema: 'general', orden: 9 },
  { pregunta: 'Como exporto el dashboard?', respuesta: 'Los roles Estatal y Admin pueden exportar el resumen de KPIs en CSV desde el dashboard ejecutivo.', palabrasClave: ['exportar', 'dashboard', 'csv'], tema: 'dashboard', orden: 10 },
  { pregunta: 'Olvide mi contrasena, que hago?', respuesta: 'Solicite al administrador del sistema un restablecimiento de contrasena desde el modulo de Administracion.', palabrasClave: ['contrasena', 'password', 'olvide'], tema: 'cuenta', orden: 11 },
  { pregunta: 'El asistente no responde, por que?', respuesta: 'Verifique el indicador de estado del asistente. Puede estar en mantenimiento programado por el administrador.', palabrasClave: ['asistente', 'mantenimiento', 'no responde'], tema: 'asistente', orden: 12 },
];

type MunicipioSeed = {
  claveInegi: string;
  nombre: string;
  region: string;
  poblacion: number;
  nivelRezago: string;
  latitud: number;
  longitud: number;
};

function loadMunicipios(): MunicipioSeed[] {
  const path = join(__dirname, 'data', 'municipios-puebla.json');
  return JSON.parse(readFileSync(path, 'utf8')) as MunicipioSeed[];
}

async function main() {
  const categorias = new Map<string, number>();
  for (const cat of CATEGORIAS) {
    const row = await prisma.categoria.upsert({
      where: { slug: cat.slug },
      update: { descripcion: cat.descripcion },
      create: cat,
    });
    categorias.set(cat.slug, row.id);
  }

  for (const dep of DEPENDENCIAS) {
    await prisma.dependencia.upsert({
      where: { siglas: dep.siglas },
      update: {},
      create: dep,
    });
  }

  const municipiosData = loadMunicipios();
  const municipios: { id: bigint; nombre: string }[] = [];
  for (const m of municipiosData) {
    const row = await prisma.municipio.upsert({
      where: { claveInegi: m.claveInegi },
      update: {
        nombre: m.nombre,
        region: m.region,
        poblacion: m.poblacion,
        nivelRezago: m.nivelRezago as NivelRezago,
        latitud: m.latitud,
        longitud: m.longitud,
      },
      create: {
        claveInegi: m.claveInegi,
        nombre: m.nombre,
        region: m.region,
        poblacion: m.poblacion,
        nivelRezago: m.nivelRezago as NivelRezago,
        latitud: m.latitud,
        longitud: m.longitud,
      },
    });
    municipios.push({ id: row.id, nombre: row.nombre });
  }
  console.log(`Municipios cargados: ${municipios.length}`);

  const deps = Object.fromEntries(
    (await prisma.dependencia.findMany()).map((d) => [d.siglas, d.id]),
  );

  const programasSeed = [
    { id: 1n, nombre: 'Programa de Mejoramiento Urbano', tipo: TipoPrograma.FEDERAL, dep: 'SEDATU', monto: 5000000, cats: ['infraestructura-basica'], docs: ['Acta de cabildo', 'Dictamen tecnico', 'Plano de obra'] },
    { id: 2n, nombre: 'Fondo Estatal de Desarrollo Municipal', tipo: TipoPrograma.ESTATAL, dep: 'SDU', monto: 2000000, cats: ['infraestructura-basica'], docs: ['Solicitud municipal', 'Proyecto ejecutivo'] },
    { id: 3n, nombre: 'Programa de Agua Limpia', tipo: TipoPrograma.FEDERAL, dep: 'SEMARNAT', monto: 3500000, cats: ['medio-ambiente', 'servicios-publicos'], docs: ['Estudio de impacto ambiental', 'Dictamen de factibilidad'] },
    { id: 4n, nombre: 'Infraestructura Educativa Basica', tipo: TipoPrograma.FEDERAL, dep: 'SEP', monto: 4200000, cats: ['educacion'], docs: ['Censo escolar', 'Acta de cabildo', 'Planos arquitectonicos'] },
    { id: 5n, nombre: 'Fortalecimiento de Salud Comunitaria', tipo: TipoPrograma.FEDERAL, dep: 'INSABI', monto: 2800000, cats: ['salud'], docs: ['Diagnostico de salud', 'Memoria descriptiva'] },
    { id: 6n, nombre: 'Caminos y Vialidades Rurales', tipo: TipoPrograma.FEDERAL, dep: 'SICT', monto: 6000000, cats: ['infraestructura-basica'], docs: ['Estudio topografico', 'Presupuesto de obra'] },
    { id: 7n, nombre: 'Becas y Apoyos Educativos Estatales', tipo: TipoPrograma.ESTATAL, dep: 'SEP-PUE', monto: 1500000, cats: ['educacion', 'desarrollo-social'], docs: ['Padron de beneficiarios'] },
    { id: 8n, nombre: 'Prevencion Social de la Violencia', tipo: TipoPrograma.ESTATAL, dep: 'SDRyC', monto: 1200000, cats: ['seguridad', 'desarrollo-social'], docs: ['Diagnostico situacional', 'Plan de trabajo'] },
    { id: 9n, nombre: 'Alumbrado Publico Eficiente', tipo: TipoPrograma.ESTATAL, dep: 'SDU', monto: 1800000, cats: ['servicios-publicos'], docs: ['Inventario de luminarias', 'Croquis de ubicacion'] },
    { id: 10n, nombre: 'Apoyo a Mujeres en Situacion Vulnerable', tipo: TipoPrograma.FEDERAL, dep: 'INMUJERES', monto: 900000, cats: ['desarrollo-social'], docs: ['Padron de beneficiarias', 'Acta constitutiva'] },
    { id: 11n, nombre: 'Modernizacion de Registro Civil', tipo: TipoPrograma.FEDERAL, dep: 'INE', monto: 750000, cats: ['desarrollo-social'], docs: ['Solicitud institucional'] },
    { id: 12n, nombre: 'Comedores Comunitarios', tipo: TipoPrograma.ESTATAL, dep: 'SEDIF', monto: 1100000, cats: ['desarrollo-social'], docs: ['Padron de comensales', 'Ubicacion del inmueble'] },
  ];

  for (const p of programasSeed) {
    await prisma.programa.upsert({
      where: { id: p.id },
      update: {},
      create: {
        id: p.id,
        nombre: p.nombre,
        descripcion: `Programa demo ${p.nombre} para gestion municipal en SIGEREM.`,
        tipo: p.tipo,
        dependenciaId: deps[p.dep],
        montoMaximo: p.monto,
        vigenciaInicio: new Date('2026-01-01'),
        vigenciaFin: new Date('2026-12-31'),
        requisitos: 'Cumplir criterios de elegibilidad y documentacion completa.',
        categorias: {
          create: p.cats.map((slug) => ({ categoriaId: categorias.get(slug)! })),
        },
        documentosRequeridos: {
          create: p.docs.map((nombre, i) => ({ nombre, obligatorio: true, orden: i + 1 })),
        },
      },
    });
  }

  // Explicit ids in seed desync the autoincrement sequence; fix before runtime creates.
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('programa', 'id'), COALESCE((SELECT MAX(id) FROM programa), 1))`,
  );

  for (const [slug, terminos] of Object.entries(SEMANTICOS)) {
    const categoriaId = categorias.get(slug);
    if (!categoriaId) continue;
    const existing = await prisma.catalogoSemantico.findFirst({ where: { categoriaId } });
    if (existing) {
      await prisma.catalogoSemantico.update({ where: { id: existing.id }, data: { terminos } });
    } else {
      await prisma.catalogoSemantico.create({ data: { categoriaId, terminos } });
    }
  }

  for (const faq of FAQS) {
    const existing = await prisma.entradaFAQ.findFirst({ where: { pregunta: faq.pregunta } });
    if (existing) {
      await prisma.entradaFAQ.update({ where: { id: existing.id }, data: faq });
    } else {
      await prisma.entradaFAQ.create({ data: faq });
    }
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const puebla = municipios.find((m) => m.nombre === 'Puebla')!;

  const users = [
    { username: 'admin', email: 'admin@sigerem.gob.mx', nombreCompleto: 'Administrador SIGEREM', rol: Rol.ADMIN, municipioId: null, dependenciaId: null },
    { username: 'estatal', email: 'estatal@sigerem.gob.mx', nombreCompleto: 'Coordinador Estatal', rol: Rol.ESTATAL, municipioId: null, dependenciaId: deps['SDU'] },
    { username: 'municipal', email: 'municipal@sigerem.gob.mx', nombreCompleto: 'Enlace Municipal Puebla', rol: Rol.MUNICIPAL, municipioId: puebla.id, dependenciaId: null },
  ] as const;

  for (const u of users) {
    await prisma.usuario.upsert({
      where: { email: u.email },
      update: { password: passwordHash },
      create: { ...u, password: passwordHash },
    });
  }

  await prisma.expediente.upsert({
    where: { folio: 'EXP-2026-0001' },
    update: {},
    create: {
      folio: 'EXP-2026-0001',
      municipioId: puebla.id,
      programaId: 1n,
      fechaUltimaActividad: new Date(),
    },
  });

  const municipal = await prisma.usuario.findUniqueOrThrow({ where: { email: 'municipal@sigerem.gob.mx' } });

  const notificacionesDefault = {
    emailAlertasExpedientes: true,
    emailAlertasReportes: true,
    emailResumenSemanal: false,
    notificarVencimientos: true,
  };
  const umbralPrioridadDefault = {
    necesidadPrioridadAlta: 70,
    avanceRiesgoBajo: 30,
  };

  await prisma.configuracionSistema.upsert({
    where: { id: 1 },
    update: {
      plazoAlertaEstancadoDias: 15,
      plazoAlertaCierreDias: 30,
      asistenteDisponibilidad: DisponibilidadAsistente.ACTIVO,
      notificaciones: notificacionesDefault,
      umbralPrioridad: umbralPrioridadDefault,
    },
    create: {
      id: 1,
      nombreInstitucion: 'Gobierno del Estado de Puebla',
      periodoFiscal: '2026',
      plazoAlertaEstancadoDias: 15,
      plazoAlertaCierreDias: 30,
      asistenteDisponibilidad: DisponibilidadAsistente.ACTIVO,
      notificaciones: notificacionesDefault,
      umbralPrioridad: umbralPrioridadDefault,
      actualizadoPorId: municipal.id,
    },
  });

  const admin = await prisma.usuario.findUniqueOrThrow({ where: { email: 'admin@sigerem.gob.mx' } });
  const estatal = await prisma.usuario.findUniqueOrThrow({ where: { email: 'estatal@sigerem.gob.mx' } });
  const municipioByNombre = new Map(municipios.map((m) => [m.nombre, m.id]));
  const pueblaId = municipioByNombre.get('Puebla')!;
  const tehuacanId = municipioByNombre.get('Tehuacán')!;
  const atlixcoId = municipioByNombre.get('Atlixco')!;
  const acteopanId = municipioByNombre.get('Acteopan')!;

  await prisma.programa.update({
    where: { id: 2n },
    data: { vigenciaFin: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000) },
  });

  const expedienteDemo = await prisma.expediente.upsert({
    where: { folio: 'EXP-2026-0001' },
    update: {
      porcentajeAvance: 35,
      indicadorRiesgo: IndicadorRiesgo.AMBAR,
      fechaUltimaActividad: new Date(),
    },
    create: {
      folio: 'EXP-2026-0001',
      municipioId: pueblaId,
      programaId: 1n,
      fechaUltimaActividad: new Date(),
    },
  });

  const expedienteEstancado = await prisma.expediente.upsert({
    where: { folio: 'EXP-2026-0002' },
    update: {
      fechaUltimaActividad: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      porcentajeAvance: 18,
      indicadorRiesgo: IndicadorRiesgo.ROJO,
      estatus: EstatusExpediente.EN_REVISION_ESTATAL,
    },
    create: {
      folio: 'EXP-2026-0002',
      municipioId: tehuacanId,
      programaId: 3n,
      porcentajeAvance: 18,
      indicadorRiesgo: IndicadorRiesgo.ROJO,
      estatus: EstatusExpediente.EN_REVISION_ESTATAL,
      fechaUltimaActividad: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
    },
  });

  const expedienteCierre = await prisma.expediente.upsert({
    where: { folio: 'EXP-2026-0003' },
    update: {
      porcentajeAvance: 22,
      indicadorRiesgo: IndicadorRiesgo.ROJO,
      fechaUltimaActividad: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
    create: {
      folio: 'EXP-2026-0003',
      municipioId: atlixcoId,
      programaId: 2n,
      porcentajeAvance: 22,
      indicadorRiesgo: IndicadorRiesgo.ROJO,
      fechaUltimaActividad: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    },
  });

  const necesidadesDemo = [
    { titulo: '[DEMO] Pavimentacion colonia Centro', descripcion: 'Rehabilitacion de 1.2 km de calles en mal estado.', categoriaSlug: 'infraestructura-basica', municipioId: pueblaId, prioridad: Prioridad.ALTA, estatus: EstatusNecesidad.IDENTIFICADA, creadoPorId: municipal.id },
    { titulo: '[DEMO] Alumbrado publico periferico', descripcion: 'Sustitucion de luminarias en zona norte del municipio.', categoriaSlug: 'servicios-publicos', municipioId: pueblaId, prioridad: Prioridad.MEDIA, estatus: EstatusNecesidad.EN_ANALISIS, creadoPorId: municipal.id },
    { titulo: '[DEMO] Centro de salud comunitario', descripcion: 'Ampliacion de consultorios en zona rural.', categoriaSlug: 'salud', municipioId: pueblaId, prioridad: Prioridad.ALTA, estatus: EstatusNecesidad.PROGRAMA_SUGERIDO, creadoPorId: admin.id, programaSugeridoId: 5n },
    { titulo: '[DEMO] Escuela primaria rural', descripcion: 'Reparacion de aulas y sanitarios en comunidad ejidal.', categoriaSlug: 'educacion', municipioId: tehuacanId, prioridad: Prioridad.ALTA, estatus: EstatusNecesidad.EN_GESTION, creadoPorId: admin.id },
    { titulo: '[DEMO] Reforestacion cerro municipal', descripcion: 'Plantacion de 5,000 arboles en area degradada.', categoriaSlug: 'medio-ambiente', municipioId: tehuacanId, prioridad: Prioridad.MEDIA, estatus: EstatusNecesidad.ATENDIDA, creadoPorId: admin.id },
    { titulo: '[DEMO] Videovigilancia plaza principal', descripcion: 'Instalacion de camaras en puntos estrategicos del centro.', categoriaSlug: 'seguridad', municipioId: atlixcoId, prioridad: Prioridad.MEDIA, estatus: EstatusNecesidad.EN_ANALISIS, creadoPorId: admin.id },
    { titulo: '[DEMO] Comedor comunitario', descripcion: 'Equipamiento de cocina para 120 comensales diarios.', categoriaSlug: 'desarrollo-social', municipioId: atlixcoId, prioridad: Prioridad.BAJA, estatus: EstatusNecesidad.IDENTIFICADA, creadoPorId: admin.id },
    { titulo: '[DEMO] Drenaje sanitario', descripcion: 'Ampliacion de red de drenaje en fraccionamiento nuevo.', categoriaSlug: 'infraestructura-basica', municipioId: acteopanId, prioridad: Prioridad.ALTA, estatus: EstatusNecesidad.IDENTIFICADA, creadoPorId: admin.id },
  ] as const;

  for (const n of necesidadesDemo) {
    const existing = await prisma.necesidad.findFirst({ where: { titulo: n.titulo } });
    if (existing) continue;
    await prisma.necesidad.create({
      data: {
        titulo: n.titulo,
        descripcion: n.descripcion,
        categoriaId: categorias.get(n.categoriaSlug)!,
        municipioId: n.municipioId,
        prioridad: n.prioridad,
        estatus: n.estatus,
        creadoPorId: n.creadoPorId,
        programaSugeridoId: 'programaSugeridoId' in n ? n.programaSugeridoId : undefined,
      },
    });
  }

  const reportesDemo = [
    { descripcion: 'Bache profundo en Av. Juarez esquina con 5 de Mayo', municipioId: pueblaId, categoriaId: categorias.get('infraestructura-basica')!, prioridad: 1, estatus: EstatusReporte.ATENDIDO, diasAtencion: 3 },
    { descripcion: 'Fuga de agua en tuberia principal de la colonia Los Angeles', municipioId: pueblaId, categoriaId: categorias.get('servicios-publicos')!, prioridad: 1, estatus: EstatusReporte.EN_ATENCION, diasAtencion: null },
    { descripcion: 'Luminaria fundida en parque Hidalgo', municipioId: pueblaId, categoriaId: categorias.get('servicios-publicos')!, prioridad: 2, estatus: EstatusReporte.CLASIFICADO, diasAtencion: null },
    { descripcion: 'Basura acumulada en calle sin recoleccion', municipioId: tehuacanId, categoriaId: categorias.get('medio-ambiente')!, prioridad: 2, estatus: EstatusReporte.ATENDIDO, diasAtencion: 5 },
    { descripcion: 'Robo de cableado en zona escolar', municipioId: tehuacanId, categoriaId: categorias.get('seguridad')!, prioridad: 1, estatus: EstatusReporte.CLASIFICADO, diasAtencion: null },
    { descripcion: 'Falta de medicamentos en clinica rural', municipioId: atlixcoId, categoriaId: categorias.get('salud')!, prioridad: 1, estatus: EstatusReporte.ATENDIDO, diasAtencion: 7 },
    { descripcion: 'Aula con techo danado por lluvias', municipioId: atlixcoId, categoriaId: categorias.get('educacion')!, prioridad: 1, estatus: EstatusReporte.RECIBIDO, diasAtencion: null },
    { descripcion: 'Apoyo alimentario para adultos mayores', municipioId: acteopanId, categoriaId: categorias.get('desarrollo-social')!, prioridad: 3, estatus: EstatusReporte.CLASIFICADO, diasAtencion: null },
  ] as const;

  for (const r of reportesDemo) {
    const existing = await prisma.reporteCiudadano.findFirst({ where: { descripcion: r.descripcion } });
    if (existing) continue;
    const fechaReporte = new Date(Date.now() - (r.diasAtencion ?? 2) * 24 * 60 * 60 * 1000);
    await prisma.reporteCiudadano.create({
      data: {
        descripcion: r.descripcion,
        municipioId: r.municipioId,
        categoriaId: r.categoriaId,
        prioridad: r.prioridad,
        estatus: r.estatus,
        clasificadoPorIa: true,
        confianzaIa: 0.87,
        fechaReporte,
        fechaAtencion: r.diasAtencion != null ? new Date() : null,
        atendidoPorId: r.diasAtencion != null ? estatal.id : null,
        clusterRecurrencia: `cat-${r.categoriaId}`,
      },
    });
  }

  const asignacionesDemo = [
    { municipioId: pueblaId },
    { municipioId: tehuacanId },
    { municipioId: atlixcoId },
  ] as const;

  for (const a of asignacionesDemo) {
    const existing = await prisma.asignacionAsesor.findFirst({
      where: { asesorId: estatal.id, municipioId: a.municipioId, activo: true },
    });
    if (existing) continue;
    await prisma.asignacionAsesor.updateMany({
      where: { municipioId: a.municipioId, activo: true },
      data: { activo: false, fechaBaja: new Date() },
    });
    await prisma.asignacionAsesor.create({
      data: {
        asesorId: estatal.id,
        municipioId: a.municipioId,
        asignadoPorId: admin.id,
        activo: true,
        evaluacionDesempeno: 4.2,
      },
    });
  }

  const seguimientoHistorial = [
    { expedienteId: expedienteDemo.id, descripcion: 'Visita de campo: verificacion de avance de obra en colonia Centro', municipioLabel: 'Puebla' },
    { expedienteId: expedienteDemo.id, descripcion: 'Informe de avance: 35% de meta fisica cumplida', municipioLabel: 'Puebla' },
    { expedienteId: expedienteDemo.id, descripcion: 'Observacion: falta acta de cabildo actualizada', municipioLabel: 'Puebla' },
    { expedienteId: expedienteEstancado.id, descripcion: 'Visita de campo: sin actividad en sitio de obra', municipioLabel: 'Tehuacan' },
    { expedienteId: expedienteEstancado.id, descripcion: 'Informe de avance: retraso por lluvias prolongadas', municipioLabel: 'Tehuacan' },
    { expedienteId: expedienteCierre.id, descripcion: 'Observacion: documentacion incompleta para cierre de programa', municipioLabel: 'Atlixco' },
    { expedienteId: expedienteCierre.id, descripcion: 'Visita de campo: revision de expediente con avance critico', municipioLabel: 'Atlixco' },
    { expedienteId: expedienteCierre.id, descripcion: 'Informe de avance: 22% con riesgo de no concluir a tiempo', municipioLabel: 'Atlixco' },
  ] as const;

  for (const h of seguimientoHistorial) {
    const existing = await prisma.historialAuditoria.findFirst({
      where: { entidad: 'expediente', entidadId: h.expedienteId, descripcion: h.descripcion },
    });
    if (existing) continue;
    await prisma.historialAuditoria.create({
      data: {
        entidad: 'expediente',
        entidadId: h.expedienteId,
        tipoEvento: TipoEvento.CAMBIO_ESTATUS,
        descripcion: h.descripcion,
        usuarioId: estatal.id,
        fecha: new Date(Date.now() - Math.floor(Math.random() * 10) * 24 * 60 * 60 * 1000),
      },
    });
  }

  const docsObservados = ['Acta de cabildo', 'Dictamen tecnico', 'Plano de obra'];
  for (const nombre of docsObservados) {
    const existing = await prisma.documento.findFirst({
      where: { expedienteId: expedienteDemo.id, nombre },
    });
    if (existing) {
      await prisma.documento.update({
        where: { id: existing.id },
        data: { estado: EstadoDocumento.OBSERVADO, observacion: 'Documento requiere correccion demo' },
      });
      continue;
    }
    await prisma.documento.create({
      data: {
        expedienteId: expedienteDemo.id,
        nombre,
        estado: EstadoDocumento.OBSERVADO,
        observacion: 'Documento requiere correccion demo',
        cargadoPorId: municipal.id,
        fechaCarga: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      },
    });
  }

  console.log('Seed SIGEREM completado.');
  console.log(`Usuarios demo (password: ${DEMO_PASSWORD}):`);
  for (const u of users) console.log(`  - ${u.email} (${u.rol})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
