import { useCallback, useMemo, useState } from 'react';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  fetchAsesores,
  fetchAsesoresCandidatos,
  fetchMunicipios,
  fetchSeguimientoAlertas,
  fetchSeguimientoPanel,
} from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PanelMunicipiosTab } from './PanelMunicipiosTab';
import { AlertasTab } from './AlertasTab';
import { AsesoresTab } from './AsesoresTab';
import { DetalleMunicipioDrawer } from './DetalleMunicipioDrawer';

type ActivoFilter = 'all' | 'activos' | 'inactivos';

export function SeguimientoPage() {
  const [detalleId, setDetalleId] = useState<string | null>(null);
  const [detalleNombre, setDetalleNombre] = useState<string>();
  const [panelSearch, setPanelSearch] = useState('');
  const [activoFilter, setActivoFilter] = useState<ActivoFilter>('all');

  const loader = useCallback(async () => {
    const [panel, alertas, asesores, asesoresCandidatos, municipios] = await Promise.all([
      fetchSeguimientoPanel(),
      fetchSeguimientoAlertas(),
      fetchAsesores(),
      fetchAsesoresCandidatos().catch(() => []),
      fetchMunicipios().catch(() => []),
    ]);
    return { panel, alertas, asesores, asesoresCandidatos, municipios };
  }, []);

  const { data, loading, error, reload } = useAsyncData(loader, []);

  const filteredPanel = useMemo(() => {
    if (!data) return [];
    const q = panelSearch.toLowerCase();
    return data.panel.filter((row) => {
      const matchSearch = !q || row.municipioNombre.toLowerCase().includes(q);
      const hasAsesor = !!row.asesorNombre;
      const matchActivo =
        activoFilter === 'all' ||
        (activoFilter === 'activos' && hasAsesor) ||
        (activoFilter === 'inactivos' && !hasAsesor);
      return matchSearch && matchActivo;
    });
  }, [data, panelSearch, activoFilter]);

  const handleSelectMunicipio = (id: string) => {
    const row = data?.panel.find((p) => p.municipioId === id);
    setDetalleId(id);
    setDetalleNombre(row?.municipioNombre);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Seguimiento Estatal</h2>
        <p className="text-muted-foreground">Panel de municipios, alertas y asesores</p>
      </div>

      <PageState
        loading={loading}
        error={error}
        onRetry={reload}
        variant="skeleton"
        skeletonRows={6}
      >
        {data && (
          <Tabs defaultValue="panel">
            <TabsList>
              <TabsTrigger value="panel">Panel</TabsTrigger>
              <TabsTrigger value="alertas">Alertas ({data.alertas.length})</TabsTrigger>
              <TabsTrigger value="asesores">Asesores</TabsTrigger>
            </TabsList>
            <TabsContent value="panel" className="mt-4 space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Input
                  placeholder="Buscar por nombre de municipio..."
                  value={panelSearch}
                  onChange={(e) => setPanelSearch(e.target.value)}
                  className="max-w-sm"
                  aria-label="Buscar municipios en el panel"
                />
                <Select
                  value={activoFilter}
                  onValueChange={(v) => setActivoFilter(v as ActivoFilter)}
                >
                  <SelectTrigger className="w-full sm:w-[200px]" aria-label="Filtrar por asignación de asesor">
                    <SelectValue placeholder="Asignación" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="activos">Solo activos</SelectItem>
                    <SelectItem value="inactivos">Solo inactivos</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <PanelMunicipiosTab panel={filteredPanel} onSelectMunicipio={handleSelectMunicipio} />
            </TabsContent>
            <TabsContent value="alertas" className="mt-4">
              <AlertasTab alertas={data.alertas} />
            </TabsContent>
            <TabsContent value="asesores" className="mt-4">
              <AsesoresTab
                asignaciones={data.asesores}
                asesoresCandidatos={data.asesoresCandidatos}
                municipios={data.municipios}
                onRefresh={reload}
              />
            </TabsContent>
          </Tabs>
        )}
      </PageState>

      <DetalleMunicipioDrawer
        municipioId={detalleId}
        municipioNombre={detalleNombre}
        open={!!detalleId}
        onOpenChange={(o) => !o && setDetalleId(null)}
      />
    </div>
  );
}
