import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  atenderReporte,
  fetchMunicipios,
  fetchReportes,
  fetchReportesGraficos,
  fetchReportesRecurrentes,
} from '@/lib/api';
import type { EstatusReporte, ReporteCiudadano } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { ReporteFormModal } from './ReporteFormModal';
import { ReportesLista } from './ReportesLista';
import { ReportesGraficos } from './ReportesGraficos';
import { AlertasRecurrentesWidget } from './AlertasRecurrentesWidget';
import { ReporteDetalle } from './ReporteDetalle';

const PAGE_SIZE = 20;
const ESTATUS_OPTIONS: Array<EstatusReporte | 'ALL'> = [
  'ALL',
  'RECIBIDO',
  'CLASIFICADO',
  'EN_ATENCION',
  'ATENDIDO',
  'CERRADO',
];

export function ReportesPage() {
  const { user } = useAuth();
  const [formOpen, setFormOpen] = useState(false);
  const [detalle, setDetalle] = useState<ReporteCiudadano | null>(null);
  const [statusFilter, setStatusFilter] = useState<EstatusReporte | 'ALL'>('ALL');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const canViewRecurrentes = user?.role === 'ESTATAL' || user?.role === 'ADMIN';

  const loader = useCallback(async () => {
    const filters = user?.municipioId ? { municipioId: user.municipioId } : {};
    const [reportes, graficos, recurrentes, municipios] = await Promise.all([
      fetchReportes(filters),
      fetchReportesGraficos().catch(() => ({
        porCategoria: [],
        porMunicipio: [],
        tiempoPromedioAtencionDias: 0,
      })),
      canViewRecurrentes ? fetchReportesRecurrentes().catch(() => []) : Promise.resolve([]),
      fetchMunicipios().catch(() => []),
    ]);
    return { reportes, graficos, recurrentes, municipios };
  }, [user?.municipioId, canViewRecurrentes]);

  const { data, loading, error, reload } = useAsyncData(loader, [user?.municipioId]);

  const filtered = useMemo(() => {
    if (!data) return [];
    return data.reportes.filter((r) => {
      if (statusFilter !== 'ALL' && r.estatus !== statusFilter) return false;
      if (fechaDesde) {
        const desde = new Date(fechaDesde);
        if (new Date(r.fechaReporte) < desde) return false;
      }
      if (fechaHasta) {
        const hasta = new Date(fechaHasta);
        hasta.setHours(23, 59, 59, 999);
        if (new Date(r.fechaReporte) > hasta) return false;
      }
      return true;
    });
  }, [data, statusFilter, fechaDesde, fechaHasta]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, fechaDesde, fechaHasta]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const handleAtender = async (id: string) => {
    try {
      await atenderReporte(id);
      toast.success('Reporte atendido');
      reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Reportes Ciudadanos</h2>
          <p className="text-muted-foreground">Canal de participacion y clasificacion IA</p>
        </div>
        <Button onClick={() => setFormOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo reporte
        </Button>
      </div>

      <Tabs defaultValue="reportes">
        <TabsList>
          <TabsTrigger value="reportes">Reportes</TabsTrigger>
          {canViewRecurrentes && <TabsTrigger value="recurrentes">Recurrentes</TabsTrigger>}
        </TabsList>
        <TabsContent value="reportes" className="space-y-6 mt-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
            <div>
              <Label htmlFor="filtro-estatus-reporte" className="text-xs text-muted-foreground">
                Estatus
              </Label>
              <Select
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as EstatusReporte | 'ALL')}
              >
                <SelectTrigger id="filtro-estatus-reporte" className="w-full sm:w-[180px]">
                  <SelectValue placeholder="Estatus" />
                </SelectTrigger>
                <SelectContent>
                  {ESTATUS_OPTIONS.map((opt) => (
                    <SelectItem key={opt} value={opt}>
                      {opt === 'ALL' ? 'Todos' : opt.replace(/_/g, ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="fecha-desde" className="text-xs text-muted-foreground">
                Desde
              </Label>
              <Input
                id="fecha-desde"
                type="date"
                value={fechaDesde}
                onChange={(e) => setFechaDesde(e.target.value)}
                className="w-full sm:w-[160px]"
              />
            </div>
            <div>
              <Label htmlFor="fecha-hasta" className="text-xs text-muted-foreground">
                Hasta
              </Label>
              <Input
                id="fecha-hasta"
                type="date"
                value={fechaHasta}
                onChange={(e) => setFechaHasta(e.target.value)}
                className="w-full sm:w-[160px]"
              />
            </div>
          </div>

          <PageState
            loading={loading}
            error={error}
            onRetry={reload}
            empty={!loading && !error && filtered.length === 0}
            emptyMessage={
              data?.reportes.length
                ? 'Ningun reporte coincide con los filtros.'
                : 'No hay reportes registrados.'
            }
          >
            {data && filtered.length > 0 && (
              <>
                <ReportesGraficos
                  data={data.graficos}
                  showMunicipios={user?.role === 'ESTATAL' || user?.role === 'ADMIN'}
                />
                <ReportesLista
                  reportes={paginated}
                  onAtender={handleAtender}
                  onVerDetalle={setDetalle}
                />
                {totalPages > 1 && (
                  <div className="flex items-center justify-between gap-4 pt-2">
                    <p className="text-sm text-muted-foreground">
                      Pagina {currentPage} de {totalPages} ({filtered.length} reportes)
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
        </TabsContent>
        <TabsContent value="recurrentes" className="mt-4">
          {data && <AlertasRecurrentesWidget alertas={data.recurrentes} />}
        </TabsContent>
      </Tabs>

      {data && (
        <ReporteFormModal
          open={formOpen}
          onOpenChange={setFormOpen}
          municipios={data.municipios}
          defaultMunicipioId={user?.municipioId ?? undefined}
          lockMunicipio={user?.role === 'MUNICIPAL'}
          onSaved={reload}
        />
      )}

      <ReporteDetalle reporte={detalle} open={!!detalle} onOpenChange={(o) => !o && setDetalle(null)} />
    </div>
  );
}
