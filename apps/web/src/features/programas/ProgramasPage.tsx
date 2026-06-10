import { useCallback, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { deletePrograma, fetchCategorias, fetchDependencias, fetchProgramas } from '@/lib/api';
import type { Programa, TipoPrograma } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { ProgramaCard } from './ProgramaCard';
import { ProgramaFormModal } from './ProgramaFormModal';

export function ProgramasPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [tab, setTab] = useState<'TODOS' | TipoPrograma>('TODOS');
  const [search, setSearch] = useState('');
  const [dependenciaId, setDependenciaId] = useState<string>('TODAS');
  const [formOpen, setFormOpen] = useState(false);
  const [editPrograma, setEditPrograma] = useState<Programa | null>(null);

  const filters = useMemo(
    () => ({
      tipo: tab === 'TODOS' ? undefined : tab,
      search: search || undefined,
      dependenciaId: dependenciaId === 'TODAS' ? undefined : Number(dependenciaId),
      activo: true,
    }),
    [tab, search, dependenciaId],
  );

  const loader = useCallback(
    async () => {
      const [programas, dependencias, categorias] = await Promise.all([
        fetchProgramas(filters),
        fetchDependencias().catch(() => []),
        fetchCategorias().catch(() => []),
      ]);
      return { programas, dependencias, categorias };
    },
    [filters],
  );

  const { data, loading, error, reload } = useAsyncData(loader, [filters]);

  const handleDelete = async (id: string) => {
    try {
      await deletePrograma(id);
      toast.success('Programa eliminado');
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar programa');
    }
  };

  const openCreate = () => {
    setEditPrograma(null);
    setFormOpen(true);
  };

  const openEdit = (programa: Programa) => {
    setEditPrograma(programa);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Catalogo de Programas</h2>
          <p className="text-muted-foreground">Programas federales y estatales disponibles</p>
        </div>
        {isAdmin && (
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo programa
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por nombre, descripcion, dependencia o requisitos..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar programas"
          />
        </div>
        {data && data.dependencias.length > 0 && (
          <div>
            <Label htmlFor="filtro-dependencia">Dependencia</Label>
            <Select value={dependenciaId} onValueChange={setDependenciaId}>
              <SelectTrigger id="filtro-dependencia" className="w-[220px]">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TODAS">Todas las dependencias</SelectItem>
                {data.dependencias.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.siglas} — {d.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList>
          <TabsTrigger value="TODOS">Todos</TabsTrigger>
          <TabsTrigger value="FEDERAL">Federales</TabsTrigger>
          <TabsTrigger value="ESTATAL">Estatales</TabsTrigger>
        </TabsList>
        <TabsContent value={tab} className="mt-4">
          <PageState
            loading={loading}
            error={error}
            onRetry={reload}
            empty={!loading && !error && data?.programas.length === 0}
            emptyMessage="No se encontraron programas."
          >
            {data && (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.programas.map((p) => (
                  <div key={p.id} className="relative">
                    {isAdmin && (
                      <div className="absolute top-2 right-2 z-10 flex gap-1">
                        <Button
                          size="icon"
                          variant="secondary"
                          className="h-8 w-8"
                          aria-label={`Editar ${p.nombre}`}
                          onClick={() => openEdit(p)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              size="icon"
                              variant="destructive"
                              className="h-8 w-8"
                              aria-label={`Eliminar ${p.nombre}`}
                            >
                              <Trash2 className="h-4 w-4" />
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
                              <AlertDialogAction onClick={() => void handleDelete(p.id)}>
                                Eliminar
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    )}
                    <ProgramaCard programa={p} />
                  </div>
                ))}
              </div>
            )}
          </PageState>
        </TabsContent>
      </Tabs>

      {data && (
        <ProgramaFormModal
          open={formOpen}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditPrograma(null);
          }}
          programa={editPrograma}
          dependencias={data.dependencias}
          categorias={data.categorias}
          onSaved={reload}
        />
      )}
    </div>
  );
}
