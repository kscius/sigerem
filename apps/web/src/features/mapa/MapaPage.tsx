import { useCallback } from 'react';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { fetchMunicipiosMapa } from '@/lib/api';
import { MapaTerritorial } from './MapaTerritorial';

export function MapaPage() {
  const loader = useCallback(() => fetchMunicipiosMapa(), []);
  const { data, loading, error, reload } = useAsyncData(loader, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Mapa Territorial</h2>
        <p className="text-muted-foreground">Indicadores de gestion por municipio</p>
      </div>

      <PageState loading={loading} error={error} onRetry={reload} empty={!loading && !error && data?.municipios.length === 0}>
        {data && <MapaTerritorial municipios={data.municipios} corredores={data.corredores} />}
      </PageState>
    </div>
  );
}
