import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { fetchExpediente, updateExpedienteEstatus, uploadDocumento } from '@/lib/api';
import { EXPEDIENTE_ESTATUS_LABELS, formatPercent, riesgoColor } from '@/lib/format';
import type { EstatusExpediente, Rol } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { DocumentoItem } from './DocumentoItem';
import { DocumentoUploadArea } from './DocumentoUploadArea';
import { ExpedienteHistorial } from './ExpedienteHistorial';
import { toast } from 'sonner';

const TRANSICIONES_EXP: Record<EstatusExpediente, EstatusExpediente[]> = {
  EN_INTEGRACION: ['LISTO_PARA_ENVIO'],
  LISTO_PARA_ENVIO: ['EN_REVISION_ESTATAL', 'EN_INTEGRACION'],
  EN_REVISION_ESTATAL: ['APROBADO', 'OBSERVADO'],
  APROBADO: [],
  OBSERVADO: ['EN_INTEGRACION'],
};

const TRANSICION_LABELS: Partial<Record<EstatusExpediente, string>> = {
  LISTO_PARA_ENVIO: 'Marcar listo para envio',
  EN_REVISION_ESTATAL: 'Enviar a revision',
  EN_INTEGRACION: 'Volver a integracion',
  APROBADO: 'Aprobar',
  OBSERVADO: 'Observar',
};

const DESTRUCTIVE_TRANSITIONS = new Set<EstatusExpediente>(['OBSERVADO']);

function getAvailableTransitions(estatus: EstatusExpediente, role: Rol): EstatusExpediente[] {
  const allowed = TRANSICIONES_EXP[estatus] ?? [];
  if (role === 'MUNICIPAL') {
    return allowed.filter((s) => s === 'LISTO_PARA_ENVIO');
  }
  return allowed;
}

export function ExpedienteDetallePage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [transitioning, setTransitioning] = useState(false);
  const loader = useCallback(() => fetchExpediente(id!), [id]);
  const { data: expediente, loading, error, reload } = useAsyncData(loader, [id]);

  const canUpload = user?.role === 'MUNICIPAL' || user?.role === 'ADMIN';

  const handleTransition = async (newStatus: EstatusExpediente) => {
    if (!expediente) return;
    setTransitioning(true);
    try {
      await updateExpedienteEstatus(expediente.id, newStatus);
      toast.success(`Estatus actualizado a ${EXPEDIENTE_ESTATUS_LABELS[newStatus]}`);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al cambiar estatus');
    } finally {
      setTransitioning(false);
    }
  };

  const transitions = expediente && user ? getAvailableTransitions(expediente.estatus, user.role) : [];

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/expedientes">Expedientes</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{expediente?.folio ?? '...'}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageState loading={loading} error={error} onRetry={reload}>
        {expediente && user && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold font-mono">{expediente.folio}</h2>
                <p className="text-muted-foreground">{expediente.programa?.nombre}</p>
                <p className="text-sm">{expediente.municipio?.nombre}</p>
              </div>
              <div className="flex flex-col gap-2 items-end">
                <div className="flex flex-wrap gap-2 items-center">
                  <Badge>{EXPEDIENTE_ESTATUS_LABELS[expediente.estatus]}</Badge>
                  {expediente.indicadorRiesgo && (
                    <Badge
                      style={{
                        backgroundColor: riesgoColor(expediente.indicadorRiesgo),
                        color: '#fff',
                      }}
                    >
                      {expediente.indicadorRiesgo}
                    </Badge>
                  )}
                </div>
                {transitions.length > 0 && (
                  <div className="flex flex-wrap gap-1 justify-end">
                    {transitions.map((est) => {
                      const label = TRANSICION_LABELS[est] ?? EXPEDIENTE_ESTATUS_LABELS[est];
                      const isDestructive = DESTRUCTIVE_TRANSITIONS.has(est);

                      if (isDestructive) {
                        return (
                          <AlertDialog key={est}>
                            <AlertDialogTrigger asChild>
                              <Button
                                size="sm"
                                variant="destructive"
                                disabled={transitioning}
                              >
                                {label}
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>¿Observar este expediente?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  El expediente sera marcado como observado y debera corregirse antes de continuar.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                <AlertDialogAction onClick={() => void handleTransition(est)}>
                                  Observar
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        );
                      }

                      return (
                        <Button
                          key={est}
                          size="sm"
                          variant="outline"
                          disabled={transitioning}
                          onClick={() => void handleTransition(est)}
                        >
                          {label}
                        </Button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Avance documental</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <Progress value={expediente.porcentajeAvance} className="h-3 flex-1" />
                  <span className="font-semibold">{formatPercent(expediente.porcentajeAvance)}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Documentos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {canUpload && (
                  <DocumentoUploadArea
                    onUpload={async (file) => {
                      await uploadDocumento(expediente.id, file);
                      toast.success('Documento cargado');
                      reload();
                    }}
                  />
                )}
                {expediente.documentos?.map((doc) => (
                  <DocumentoItem key={doc.id} documento={doc} role={user.role} onChanged={reload} />
                ))}
                {!expediente.documentos?.length && (
                  <p className="text-sm text-muted-foreground">Sin documentos cargados.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Historial</CardTitle>
              </CardHeader>
              <CardContent>
                <ExpedienteHistorial historial={expediente.historial ?? []} />
              </CardContent>
            </Card>
          </>
        )}
      </PageState>
    </div>
  );
}
