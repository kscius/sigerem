import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { deletePrograma, fetchCategorias, fetchDependencias, fetchPrograma } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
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
import { toast } from 'sonner';
import { ProgramaFormModal } from './ProgramaFormModal';

export function ProgramaDetallePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [formOpen, setFormOpen] = useState(false);

  const loader = useCallback(async () => {
    const [programa, dependencias, categorias] = await Promise.all([
      fetchPrograma(id!),
      fetchDependencias().catch(() => []),
      fetchCategorias().catch(() => []),
    ]);
    return { programa, dependencias, categorias };
  }, [id]);

  const { data, loading, error, reload } = useAsyncData(loader, [id]);

  const handleDelete = async () => {
    if (!data?.programa) return;
    try {
      await deletePrograma(data.programa.id);
      toast.success('Programa eliminado');
      navigate('/programas');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar programa');
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/programas">Programas</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{data?.programa?.nombre ?? '...'}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <PageState loading={loading} error={error} onRetry={reload}>
        {data?.programa && (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">{data.programa.nombre}</h2>
                <p className="text-muted-foreground">{data.programa.dependencia?.nombre}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge>{data.programa.tipo}</Badge>
                {isAdmin && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setFormOpen(true)}>
                      <Pencil className="h-4 w-4 mr-2" />
                      Editar
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4 mr-2" />
                          Eliminar
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>¿Eliminar este programa?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta accion no se puede deshacer. El programa sera eliminado del catalogo.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction onClick={() => void handleDelete()}>
                            Eliminar
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </>
                )}
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <InfoBlock title="Descripcion" value={data.programa.descripcion} />
              <InfoBlock title="Monto maximo" value={formatCurrency(data.programa.montoMaximo)} />
              <InfoBlock title="Vigencia" value={`${formatDate(data.programa.vigenciaInicio)} — ${formatDate(data.programa.vigenciaFin)}`} />
              <InfoBlock title="Cobertura" value={data.programa.cobertura ?? '—'} />
              <InfoBlock title="Requisitos" value={data.programa.requisitos ?? '—'} />
              <InfoBlock title="Criterios de elegibilidad" value={data.programa.criteriosElegibilidad ?? '—'} />
            </div>

            {data.programa.categorias && data.programa.categorias.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Categorias</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-2">
                  {data.programa.categorias.map((c) => (
                    <Badge key={c.id} variant="outline">
                      {c.nombre}
                    </Badge>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Documentos requeridos</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {data.programa.documentosRequeridos?.length ? (
                  data.programa.documentosRequeridos.map((doc, i) => (
                    <div key={doc.id}>
                      {i > 0 && <Separator className="my-2" />}
                      <p className="font-medium">{doc.nombre}</p>
                      {doc.descripcion && <p className="text-sm text-muted-foreground">{doc.descripcion}</p>}
                      <Badge variant={doc.obligatorio ? 'default' : 'secondary'} className="mt-1">
                        {doc.obligatorio ? 'Obligatorio' : 'Opcional'}
                      </Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">Sin documentos definidos.</p>
                )}
              </CardContent>
            </Card>

            <ProgramaFormModal
              open={formOpen}
              onOpenChange={setFormOpen}
              programa={data.programa}
              dependencias={data.dependencias}
              categorias={data.categorias}
              onSaved={reload}
            />
          </>
        )}
      </PageState>
    </div>
  );
}

function InfoBlock({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm text-muted-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm whitespace-pre-wrap">{value}</p>
      </CardContent>
    </Card>
  );
}
