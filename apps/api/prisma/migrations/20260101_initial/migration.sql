-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Rol" AS ENUM ('MUNICIPAL', 'ESTATAL', 'ADMIN');

-- CreateEnum
CREATE TYPE "NivelDependencia" AS ENUM ('FEDERAL', 'ESTATAL');

-- CreateEnum
CREATE TYPE "TipoPrograma" AS ENUM ('FEDERAL', 'ESTATAL');

-- CreateEnum
CREATE TYPE "EstatusNecesidad" AS ENUM ('IDENTIFICADA', 'EN_ANALISIS', 'PROGRAMA_SUGERIDO', 'EN_GESTION', 'ATENDIDA');

-- CreateEnum
CREATE TYPE "Prioridad" AS ENUM ('BAJA', 'MEDIA', 'ALTA');

-- CreateEnum
CREATE TYPE "EstadoDocumento" AS ENUM ('PENDIENTE', 'CARGADO', 'EN_REVISION', 'VALIDADO', 'OBSERVADO');

-- CreateEnum
CREATE TYPE "FormatoArchivo" AS ENUM ('PDF', 'JPG', 'PNG');

-- CreateEnum
CREATE TYPE "EstatusExpediente" AS ENUM ('EN_INTEGRACION', 'LISTO_PARA_ENVIO', 'EN_REVISION_ESTATAL', 'APROBADO', 'OBSERVADO');

-- CreateEnum
CREATE TYPE "NivelUrgencia" AS ENUM ('CRITICA', 'ALTA', 'MODERADA');

-- CreateEnum
CREATE TYPE "EstatusReporte" AS ENUM ('RECIBIDO', 'CLASIFICADO', 'EN_ATENCION', 'ATENDIDO', 'CERRADO');

-- CreateEnum
CREATE TYPE "NivelRezago" AS ENUM ('MUY_BAJO', 'BAJO', 'MEDIO', 'ALTO', 'MUY_ALTO');

-- CreateEnum
CREATE TYPE "IndicadorRiesgo" AS ENUM ('VERDE', 'AMBAR', 'ROJO');

-- CreateEnum
CREATE TYPE "TipoEvento" AS ENUM ('CARGAR_DOC', 'SOLICITAR_REVISION', 'VALIDAR', 'OBSERVAR', 'ELIMINAR_DOC', 'CAMBIO_ESTATUS', 'LOGIN', 'ALTA_USUARIO', 'BAJA_USUARIO', 'RESET_PASSWORD', 'CAMBIO_ROL', 'CONFIG');

-- CreateEnum
CREATE TYPE "DisponibilidadAsistente" AS ENUM ('ACTIVO', 'EN_MANTENIMIENTO');

-- CreateTable
CREATE TABLE "municipio" (
    "id" BIGSERIAL NOT NULL,
    "clave_inegi" VARCHAR(5) NOT NULL,
    "nombre" VARCHAR(120) NOT NULL,
    "region" VARCHAR(80),
    "poblacion" INTEGER,
    "nivel_rezago" "NivelRezago" NOT NULL,
    "latitud" DECIMAL(9,6),
    "longitud" DECIMAL(9,6),
    "contacto_ayuntamiento" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "municipio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependencia" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,
    "siglas" VARCHAR(20) NOT NULL,
    "nivel" "NivelDependencia" NOT NULL,
    "descripcion" TEXT,
    "contacto" JSONB,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "dependencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "categoria" (
    "id" SERIAL NOT NULL,
    "nombre" VARCHAR(80) NOT NULL,
    "slug" VARCHAR(80) NOT NULL,
    "descripcion" TEXT,
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "categoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "catalogo_semantico" (
    "id" SERIAL NOT NULL,
    "categoria_id" INTEGER NOT NULL,
    "terminos" TEXT[],
    "activo" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "catalogo_semantico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "entrada_faq" (
    "id" SERIAL NOT NULL,
    "pregunta" TEXT NOT NULL,
    "respuesta" TEXT NOT NULL,
    "palabras_clave" TEXT[],
    "tema" VARCHAR(80) NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "entrada_faq_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programa" (
    "id" BIGSERIAL NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "tipo" "TipoPrograma" NOT NULL,
    "dependencia_id" INTEGER NOT NULL,
    "monto_maximo" DECIMAL(14,2),
    "vigencia_inicio" DATE,
    "vigencia_fin" DATE,
    "requisitos" TEXT,
    "criterios_elegibilidad" TEXT,
    "cobertura" VARCHAR(120),
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "programa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "usuario" (
    "id" BIGSERIAL NOT NULL,
    "username" VARCHAR(150) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "password" VARCHAR(128) NOT NULL,
    "nombre_completo" VARCHAR(150),
    "rol" "Rol" NOT NULL,
    "municipio_id" BIGINT,
    "dependencia_id" INTEGER,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "ultimo_acceso" TIMESTAMPTZ,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "necesidad" (
    "id" BIGSERIAL NOT NULL,
    "titulo" VARCHAR(200) NOT NULL,
    "descripcion" TEXT NOT NULL,
    "categoria_id" INTEGER NOT NULL,
    "municipio_id" BIGINT NOT NULL,
    "ubicacion_detalle" VARCHAR(255),
    "prioridad" "Prioridad" NOT NULL DEFAULT 'MEDIA',
    "estatus" "EstatusNecesidad" NOT NULL DEFAULT 'IDENTIFICADA',
    "programa_sugerido_id" BIGINT,
    "notas" TEXT,
    "creado_por_id" BIGINT,
    "fecha_registro" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "necesidad_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "expediente" (
    "id" BIGSERIAL NOT NULL,
    "folio" VARCHAR(30) NOT NULL,
    "municipio_id" BIGINT NOT NULL,
    "programa_id" BIGINT NOT NULL,
    "necesidad_id" BIGINT,
    "estatus" "EstatusExpediente" NOT NULL DEFAULT 'EN_INTEGRACION',
    "porcentaje_avance" DECIMAL(5,2) NOT NULL DEFAULT 0,
    "indicador_riesgo" "IndicadorRiesgo",
    "asesor_asignado_id" BIGINT,
    "fecha_apertura" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_ultima_actividad" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_envio" TIMESTAMPTZ,

    CONSTRAINT "expediente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documento_requerido" (
    "id" BIGSERIAL NOT NULL,
    "programa_id" BIGINT NOT NULL,
    "nombre" VARCHAR(200) NOT NULL,
    "descripcion" TEXT,
    "obligatorio" BOOLEAN NOT NULL DEFAULT true,
    "orden" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "documento_requerido_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "documento" (
    "id" BIGSERIAL NOT NULL,
    "expediente_id" BIGINT NOT NULL,
    "documento_requerido_id" BIGINT,
    "nombre" VARCHAR(200) NOT NULL,
    "archivo" VARCHAR(500),
    "formato" "FormatoArchivo",
    "tamano_bytes" INTEGER,
    "estado" "EstadoDocumento" NOT NULL DEFAULT 'PENDIENTE',
    "observacion" TEXT,
    "cargado_por_id" BIGINT,
    "validado_por_id" BIGINT,
    "fecha_carga" TIMESTAMPTZ,
    "fecha_revision" TIMESTAMPTZ,
    "creado_en" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "documento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reporte_ciudadano" (
    "id" BIGSERIAL NOT NULL,
    "descripcion" TEXT NOT NULL,
    "categoria_id" INTEGER,
    "prioridad" SMALLINT,
    "municipio_id" BIGINT,
    "estatus" "EstatusReporte" NOT NULL DEFAULT 'RECIBIDO',
    "clasificado_por_ia" BOOLEAN NOT NULL DEFAULT true,
    "confianza_ia" DECIMAL(5,2),
    "latitud" DECIMAL(9,6),
    "longitud" DECIMAL(9,6),
    "cluster_recurrencia" VARCHAR(40),
    "contacto_ciudadano" JSONB,
    "atendido_por_id" BIGINT,
    "fecha_reporte" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_atencion" TIMESTAMPTZ,

    CONSTRAINT "reporte_ciudadano_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "asignacion_asesor" (
    "id" BIGSERIAL NOT NULL,
    "asesor_id" BIGINT NOT NULL,
    "municipio_id" BIGINT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "fecha_asignacion" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_baja" TIMESTAMPTZ,
    "evaluacion_desempeno" DECIMAL(4,2),
    "notas_evaluacion" TEXT,
    "asignado_por_id" BIGINT,

    CONSTRAINT "asignacion_asesor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "historial_auditoria" (
    "id" BIGSERIAL NOT NULL,
    "entidad" VARCHAR(40) NOT NULL,
    "entidad_id" BIGINT NOT NULL,
    "tipo_evento" "TipoEvento" NOT NULL,
    "descripcion" TEXT NOT NULL,
    "usuario_id" BIGINT,
    "datos_previos" JSONB,
    "datos_nuevos" JSONB,
    "ip_origen" INET,
    "hash_evento" VARCHAR(64),
    "hash_previo" VARCHAR(64),
    "fecha" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "historial_auditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "configuracion_sistema" (
    "id" SERIAL NOT NULL,
    "nombre_institucion" VARCHAR(150) NOT NULL,
    "periodo_fiscal" VARCHAR(9) NOT NULL,
    "plazo_alerta_estancado_dias" SMALLINT NOT NULL DEFAULT 15,
    "plazo_alerta_cierre_dias" SMALLINT NOT NULL DEFAULT 30,
    "umbral_prioridad" JSONB,
    "notificaciones" JSONB,
    "asistente_disponibilidad" "DisponibilidadAsistente" NOT NULL DEFAULT 'ACTIVO',
    "actualizado_por_id" BIGINT,
    "actualizado_en" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "configuracion_sistema_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "necesidad_programa" (
    "necesidad_id" BIGINT NOT NULL,
    "programa_id" BIGINT NOT NULL,

    CONSTRAINT "necesidad_programa_pkey" PRIMARY KEY ("necesidad_id","programa_id")
);

-- CreateTable
CREATE TABLE "programa_categoria" (
    "programa_id" BIGINT NOT NULL,
    "categoria_id" INTEGER NOT NULL,

    CONSTRAINT "programa_categoria_pkey" PRIMARY KEY ("programa_id","categoria_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "municipio_clave_inegi_key" ON "municipio"("clave_inegi");

-- CreateIndex
CREATE INDEX "municipio_nombre_idx" ON "municipio"("nombre");

-- CreateIndex
CREATE INDEX "municipio_nivel_rezago_idx" ON "municipio"("nivel_rezago");

-- CreateIndex
CREATE UNIQUE INDEX "dependencia_siglas_key" ON "dependencia"("siglas");

-- CreateIndex
CREATE UNIQUE INDEX "categoria_nombre_key" ON "categoria"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "categoria_slug_key" ON "categoria"("slug");

-- CreateIndex
CREATE INDEX "categoria_slug_idx" ON "categoria"("slug");

-- CreateIndex
CREATE INDEX "catalogo_semantico_categoria_id_idx" ON "catalogo_semantico"("categoria_id");

-- CreateIndex
CREATE INDEX "programa_nombre_idx" ON "programa"("nombre");

-- CreateIndex
CREATE INDEX "programa_tipo_activo_idx" ON "programa"("tipo", "activo");

-- CreateIndex
CREATE INDEX "programa_vigencia_fin_idx" ON "programa"("vigencia_fin");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_username_key" ON "usuario"("username");

-- CreateIndex
CREATE UNIQUE INDEX "usuario_email_key" ON "usuario"("email");

-- CreateIndex
CREATE INDEX "usuario_email_idx" ON "usuario"("email");

-- CreateIndex
CREATE INDEX "usuario_rol_idx" ON "usuario"("rol");

-- CreateIndex
CREATE INDEX "usuario_municipio_id_idx" ON "usuario"("municipio_id");

-- CreateIndex
CREATE INDEX "usuario_dependencia_id_idx" ON "usuario"("dependencia_id");

-- CreateIndex
CREATE INDEX "necesidad_municipio_id_estatus_idx" ON "necesidad"("municipio_id", "estatus");

-- CreateIndex
CREATE INDEX "necesidad_categoria_id_idx" ON "necesidad"("categoria_id");

-- CreateIndex
CREATE INDEX "necesidad_fecha_registro_idx" ON "necesidad"("fecha_registro");

-- CreateIndex
CREATE UNIQUE INDEX "expediente_folio_key" ON "expediente"("folio");

-- CreateIndex
CREATE INDEX "expediente_municipio_id_estatus_idx" ON "expediente"("municipio_id", "estatus");

-- CreateIndex
CREATE INDEX "expediente_fecha_ultima_actividad_idx" ON "expediente"("fecha_ultima_actividad");

-- CreateIndex
CREATE INDEX "expediente_indicador_riesgo_idx" ON "expediente"("indicador_riesgo");

-- CreateIndex
CREATE UNIQUE INDEX "expediente_municipio_id_programa_id_key" ON "expediente"("municipio_id", "programa_id");

-- CreateIndex
CREATE INDEX "documento_requerido_programa_id_idx" ON "documento_requerido"("programa_id");

-- CreateIndex
CREATE INDEX "documento_expediente_id_estado_idx" ON "documento"("expediente_id", "estado");

-- CreateIndex
CREATE INDEX "documento_fecha_carga_idx" ON "documento"("fecha_carga");

-- CreateIndex
CREATE INDEX "reporte_ciudadano_municipio_id_categoria_id_idx" ON "reporte_ciudadano"("municipio_id", "categoria_id");

-- CreateIndex
CREATE INDEX "reporte_ciudadano_prioridad_idx" ON "reporte_ciudadano"("prioridad");

-- CreateIndex
CREATE INDEX "reporte_ciudadano_fecha_reporte_idx" ON "reporte_ciudadano"("fecha_reporte");

-- CreateIndex
CREATE INDEX "reporte_ciudadano_cluster_recurrencia_idx" ON "reporte_ciudadano"("cluster_recurrencia");

-- CreateIndex
CREATE INDEX "asignacion_asesor_asesor_id_idx" ON "asignacion_asesor"("asesor_id");

-- CreateIndex
CREATE INDEX "asignacion_asesor_municipio_id_idx" ON "asignacion_asesor"("municipio_id");

-- CreateIndex
CREATE INDEX "asignacion_asesor_activo_idx" ON "asignacion_asesor"("activo");

-- CreateIndex
CREATE INDEX "historial_auditoria_entidad_entidad_id_fecha_idx" ON "historial_auditoria"("entidad", "entidad_id", "fecha");

-- CreateIndex
CREATE INDEX "historial_auditoria_usuario_id_fecha_idx" ON "historial_auditoria"("usuario_id", "fecha");

-- CreateIndex
CREATE INDEX "historial_auditoria_tipo_evento_idx" ON "historial_auditoria"("tipo_evento");

-- AddForeignKey
ALTER TABLE "catalogo_semantico" ADD CONSTRAINT "catalogo_semantico_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programa" ADD CONSTRAINT "programa_dependencia_id_fkey" FOREIGN KEY ("dependencia_id") REFERENCES "dependencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario" ADD CONSTRAINT "usuario_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "usuario" ADD CONSTRAINT "usuario_dependencia_id_fkey" FOREIGN KEY ("dependencia_id") REFERENCES "dependencia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad" ADD CONSTRAINT "necesidad_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad" ADD CONSTRAINT "necesidad_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad" ADD CONSTRAINT "necesidad_programa_sugerido_id_fkey" FOREIGN KEY ("programa_sugerido_id") REFERENCES "programa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad" ADD CONSTRAINT "necesidad_creado_por_id_fkey" FOREIGN KEY ("creado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expediente" ADD CONSTRAINT "expediente_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expediente" ADD CONSTRAINT "expediente_programa_id_fkey" FOREIGN KEY ("programa_id") REFERENCES "programa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expediente" ADD CONSTRAINT "expediente_necesidad_id_fkey" FOREIGN KEY ("necesidad_id") REFERENCES "necesidad"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "expediente" ADD CONSTRAINT "expediente_asesor_asignado_id_fkey" FOREIGN KEY ("asesor_asignado_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documento_requerido" ADD CONSTRAINT "documento_requerido_programa_id_fkey" FOREIGN KEY ("programa_id") REFERENCES "programa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documento" ADD CONSTRAINT "documento_expediente_id_fkey" FOREIGN KEY ("expediente_id") REFERENCES "expediente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documento" ADD CONSTRAINT "documento_documento_requerido_id_fkey" FOREIGN KEY ("documento_requerido_id") REFERENCES "documento_requerido"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documento" ADD CONSTRAINT "documento_cargado_por_id_fkey" FOREIGN KEY ("cargado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "documento" ADD CONSTRAINT "documento_validado_por_id_fkey" FOREIGN KEY ("validado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reporte_ciudadano" ADD CONSTRAINT "reporte_ciudadano_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reporte_ciudadano" ADD CONSTRAINT "reporte_ciudadano_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reporte_ciudadano" ADD CONSTRAINT "reporte_ciudadano_atendido_por_id_fkey" FOREIGN KEY ("atendido_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_asesor" ADD CONSTRAINT "asignacion_asesor_asesor_id_fkey" FOREIGN KEY ("asesor_id") REFERENCES "usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_asesor" ADD CONSTRAINT "asignacion_asesor_municipio_id_fkey" FOREIGN KEY ("municipio_id") REFERENCES "municipio"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "asignacion_asesor" ADD CONSTRAINT "asignacion_asesor_asignado_por_id_fkey" FOREIGN KEY ("asignado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "historial_auditoria" ADD CONSTRAINT "historial_auditoria_usuario_id_fkey" FOREIGN KEY ("usuario_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "configuracion_sistema" ADD CONSTRAINT "configuracion_sistema_actualizado_por_id_fkey" FOREIGN KEY ("actualizado_por_id") REFERENCES "usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad_programa" ADD CONSTRAINT "necesidad_programa_necesidad_id_fkey" FOREIGN KEY ("necesidad_id") REFERENCES "necesidad"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "necesidad_programa" ADD CONSTRAINT "necesidad_programa_programa_id_fkey" FOREIGN KEY ("programa_id") REFERENCES "programa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programa_categoria" ADD CONSTRAINT "programa_categoria_programa_id_fkey" FOREIGN KEY ("programa_id") REFERENCES "programa"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "programa_categoria" ADD CONSTRAINT "programa_categoria_categoria_id_fkey" FOREIGN KEY ("categoria_id") REFERENCES "categoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;
