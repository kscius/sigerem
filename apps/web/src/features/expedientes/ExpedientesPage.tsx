import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { fetchExpedientes, fetchNecesidades, fetchProgramas } from '@/lib/api';
import { EXPEDIENTE_ESTATUS_LABELS, formatPercent, riesgoColor } from '@/lib/format';
import type { EstatusExpediente } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { ExpedienteFormModal } from './ExpedienteFormModal';

const PAGE_SIZE = 20;
const ESTATUS_OPTIONS: Array<EstatusExpediente | 'ALL'> = [
  'ALL',
  'EN_INTEGRACION',
  'LISTO_PARA_ENVIO',
  'EN_REVISION_ESTATAL',
  'APROBADO',
  'OBSERVADO',
];

export function ExpedientesPage() {
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<EstatusExpediente | 'ALL'>('ALL');
  const [currentPage, setCurrentPage] = useState(1);

  const loader = useCallback(async () => {
    const filters = user?.municipioId ? { municipioId: user.municipioId } : {};
    const [expedientes, programas, necesidades] = await Promise.all([
      fetchExpedientes(filters),
      fetchProgramas({ activo: true }),
      fetchNecesidades(filters),
    ]);
    return { expedientes, programas, necesidades };
  }, [user?.municipioId]);

  const { data, loading, error, reload } = useAsyncData(loader, [user?.municipioId]);
  const canCreate = user?.role === 'MUNICIPAL' || user?.role === 'ADMIN';

  const filtered = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.expedientes.filter((exp) => {
      if (statusFilter !== 'ALL' && exp.estatus !== statusFilter) return false;
      if (!q) return true;
      const folio = exp.folio.toLowerCase();
      const municipio = exp.municipio?.nombre?.toLowerCase() ?? '';
      const programa = exp.programa?.nombre?.toLowerCase() ?? '';
      return folio.includes(q) || municipio.includes(q) || programa.includes(q);
    });
  }, [data, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Expedientes Digitales</h2>
          <p className="text-muted-foreground">Integracion documental por programa</p>
        </div>
        {canCreate && (
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo expediente
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Buscar por folio, municipio o programa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Buscar expedientes"
          />
        </div>
        <Select
          value={statusFilter}
          onValueChange={(v) => setStatusFilter(v as EstatusExpediente | 'ALL')}
        >
          <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filtrar por estatus">
            <SelectValue placeholder="Estatus" />
          </SelectTrigger>
          <SelectContent>
            {ESTATUS_OPTIONS.map((opt) => (
              <SelectItem key={opt} value={opt}>
                {opt === 'ALL' ? 'Todos los estatus' : EXPEDIENTE_ESTATUS_LABELS[opt]}
              </SelectItem>
            ))}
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
        emptyMessage={data?.expedientes.length ? 'Ningun expediente coincide con los filtros.' : undefined}
      >
        {data && filtered.length > 0 && (
          <>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Folio</TableHead>
                    <TableHead>Programa</TableHead>
                    <TableHead>Municipio</TableHead>
                    <TableHead>Avance</TableHead>
                    <TableHead>Estatus</TableHead>
                    <TableHead>Riesgo</TableHead>
                    <TableHead />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.map((exp) => (
                    <TableRow key={exp.id}>
                      <TableCell className="font-mono text-sm">{exp.folio}</TableCell>
                      <TableCell className="max-w-[180px] truncate">{exp.programa?.nombre ?? '—'}</TableCell>
                      <TableCell>{exp.municipio?.nombre ?? '—'}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 min-w-[100px]">
                          <Progress value={exp.porcentajeAvance} className="h-2 flex-1" />
                          <span className="text-xs">{formatPercent(exp.porcentajeAvance)}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{EXPEDIENTE_ESTATUS_LABELS[exp.estatus]}</Badge>
                      </TableCell>
                      <TableCell>
                        {exp.indicadorRiesgo && (
                          <span
                            className="inline-block h-3 w-3 rounded-full"
                            style={{ backgroundColor: riesgoColor(exp.indicadorRiesgo) }}
                            title={exp.indicadorRiesgo}
                            aria-label={`Riesgo ${exp.indicadorRiesgo}`}
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Button asChild size="sm" variant="ghost">
                          <Link to={`/expedientes/${exp.id}`}>Ver</Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between gap-4 pt-2">
                <p className="text-sm text-muted-foreground">
                  Pagina {currentPage} de {totalPages} ({filtered.length} expedientes)
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    Anterior
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    Siguiente
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </PageState>

      <ExpedienteFormModal
        open={formOpen && !!data}
        onOpenChange={setFormOpen}
        programas={data?.programas ?? []}
        necesidades={data?.necesidades ?? []}
        onSaved={reload}
      />
    </div>
  );
}
