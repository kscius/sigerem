import { useCallback, useMemo, useState } from 'react';
import { LayoutGrid, List, Plus, Search } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { deleteNecesidad, fetchCategorias, fetchMunicipios, fetchNecesidades, transicionNecesidad } from '@/lib/api';
import type { EstatusNecesidad, Necesidad, Prioridad } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { NECESIDAD_ESTATUS_LABELS } from '@/lib/format';
import { toast } from 'sonner';
import { NecesidadesKanban } from './NecesidadesKanban';
import { NecesidadesLista } from './NecesidadesLista';
import { NecesidadFormModal } from './NecesidadFormModal';
import { NecesidadDetalle } from './NecesidadDetalle';

const ESTATUS_OPTIONS: Array<EstatusNecesidad | 'ALL'> = [
  'ALL',
  'IDENTIFICADA',
  'EN_ANALISIS',
  'PROGRAMA_SUGERIDO',
  'EN_GESTION',
  'ATENDIDA',
];

export function NecesidadesPage() {
  const { user } = useAuth();
  const [vista, setVista] = useState<'kanban' | 'lista'>('kanban');
  const [formOpen, setFormOpen] = useState(false);
  const [editNecesidad, setEditNecesidad] = useState<Necesidad | null>(null);
  const [detalle, setDetalle] = useState<Necesidad | null>(null);
  const [statusFilter, setStatusFilter] = useState<EstatusNecesidad | 'ALL'>('ALL');
  const [categoriaFilter, setCategoriaFilter] = useState<string>('ALL');
  const [prioridadFilter, setPrioridadFilter] = useState<Prioridad | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const loader = useCallback(async () => {
    const filters = user?.municipioId ? { municipioId: user.municipioId } : {};
    const [necesidades, categorias, municipios] = await Promise.all([
      fetchNecesidades(filters),
      fetchCategorias().catch(() => []),
      fetchMunicipios().catch(() => []),
    ]);
    return { necesidades, categorias, municipios };
  }, [user?.municipioId]);

  const { data, loading, error, reload } = useAsyncData(loader, [user?.municipioId]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.necesidades.filter((n) => {
      if (statusFilter !== 'ALL' && n.estatus !== statusFilter) return false;
      if (categoriaFilter !== 'ALL' && String(n.categoriaId) !== categoriaFilter) return false;
      if (prioridadFilter !== 'ALL' && n.prioridad !== prioridadFilter) return false;
      if (q) {
        const titulo = n.titulo.toLowerCase();
        const desc = n.descripcion.toLowerCase();
        if (!titulo.includes(q) && !desc.includes(q)) return false;
      }
      return true;
    });
  }, [data, statusFilter, categoriaFilter, prioridadFilter, search]);

  const handleTransicion = async (id: string, estatus: EstatusNecesidad) => {
    try {
      await transicionNecesidad(id, estatus);
      toast.success('Estatus actualizado');
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error en transicion');
    }
  };

  const handleEdit = (necesidad: Necesidad) => {
    setEditNecesidad(necesidad);
    setFormOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteNecesidad(id);
      toast.success('Necesidad eliminada');
      if (detalle?.id === id) setDetalle(null);
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al eliminar');
    }
  };

  const handleFormOpenChange = (open: boolean) => {
    setFormOpen(open);
    if (!open) setEditNecesidad(null);
  };

  const handleNewClick = () => {
    setEditNecesidad(null);
    setFormOpen(true);
  };

  const isAdmin = user?.role === 'ADMIN';
  const canCreate = user?.role === 'MUNICIPAL' || user?.role === 'ADMIN';

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Registro de Necesidades</h2>
          <p className="text-muted-foreground">Ciclo de vida de necesidades municipales</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant={vista === 'kanban' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setVista('kanban')}
            aria-label="Vista kanban"
          >
            <LayoutGrid className="h-4 w-4" />
          </Button>
          <Button
            variant={vista === 'lista' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setVista('lista')}
            aria-label="Vista lista"
          >
            <List className="h-4 w-4" />
          </Button>
          {canCreate && (
            <Button onClick={handleNewClick}>
              <Plus className="h-4 w-4 mr-2" />
              Nueva necesidad
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por titulo o descripcion..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar necesidades"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as EstatusNecesidad | 'ALL')}
        >
          <SelectTrigger className="w-full sm:w-[180px]" aria-label="Filtrar por estatus">
            <SelectValue placeholder="Estatus" />
          </SelectTrigger>
          <SelectContent>
            {ESTATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt === 'ALL' ? 'Todos los estatus' : NECESIDAD_ESTATUS_LABELS[opt]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={categoriaFilter} onValueChange={setCategoriaFilter}>
          <SelectTrigger className="w-full sm:w-[180px]" aria-label="Filtrar por categoria">
            <SelectValue placeholder="Categoria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas las categorias</SelectItem>
            {data?.categorias.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.nombre}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={prioridadFilter}
          onValueChange={(v) => setPrioridadFilter(v as Prioridad | 'ALL')}
        >
          <SelectTrigger className="w-full sm:w-[140px]" aria-label="Filtrar por prioridad">
            <SelectValue placeholder="Prioridad" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Todas</SelectItem>
            <SelectItem value="BAJA">Baja</SelectItem>
            <SelectItem value="MEDIA">Media</SelectItem>
            <SelectItem value="ALTA">Alta</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <PageState
        loading={loading}
        error={error}
        onRetry={reload}
        variant="skeleton"
        skeletonRows={6}
        empty={!loading && !error && filtered.length === 0}
        emptyMessage={
          data?.necesidades.length
            ? 'Ninguna necesidad coincide con los filtros.'
            : 'No hay necesidades registradas.'
        }
      >
        {data &&
          filtered.length > 0 &&
          (vista === 'kanban' ? (
            <NecesidadesKanban
              necesidades={filtered}
              isAdmin={isAdmin}
              onTransicion={handleTransicion}
              onVerDetalle={setDetalle}
              onEdit={handleEdit}
              onDelete={(id) => void handleDelete(id)}
            />
          ) : (
            <NecesidadesLista
              necesidades={filtered}
              isAdmin={isAdmin}
              onVerDetalle={setDetalle}
              onEdit={handleEdit}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
      </PageState>

      {data && (
        <NecesidadFormModal
          open={formOpen}
          onOpenChange={handleFormOpenChange}
          necesidad={editNecesidad}
          categorias={data.categorias}
          municipios={data.municipios}
          defaultValues={user?.municipioId ? { municipio_id: user.municipioId } : undefined}
          onSaved={reload}
        />
      )}

      <NecesidadDetalle necesidad={detalle} open={!!detalle} onOpenChange={(o) => !o && setDetalle(null)} />
    </div>
  );
}
