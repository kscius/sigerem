import type { DashboardResumen } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { TendenciaIndicador } from './TendenciaIndicador';

const KPI_KEYS: Array<keyof DashboardResumen['kpis']> = [
  'municipios',
  'programasActivos',
  'expedientes',
  'necesidades',
  'reportesCiudadanos',
  'porcentajeAvancePromedio',
];

const LABELS: Record<keyof DashboardResumen['kpis'], string> = {
  municipios: 'Municipios',
  programasActivos: 'Programas activos',
  expedientes: 'Expedientes',
  necesidades: 'Necesidades',
  reportesCiudadanos: 'Reportes ciudadanos',
  porcentajeAvancePromedio: 'Avance promedio',
};

function formatKpiValue(key: keyof DashboardResumen['kpis'], value: number): string {
  if (key === 'porcentajeAvancePromedio') {
    return `${value.toLocaleString('es-MX', { maximumFractionDigits: 1 })}%`;
  }
  return String(value);
}

interface Props {
  data: DashboardResumen | null;
  loading: boolean;
}

export function DashboardKPIs({ data, loading }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {KPI_KEYS.map((key) => (
        <Card key={key}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{LABELS[key]}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-16" />
            ) : (
              <div className="flex items-end gap-2">
                <p className="text-3xl font-bold">{formatKpiValue(key, data?.kpis[key] ?? 0)}</p>
                <TendenciaIndicador delta={data?.tendencias?.[key]} />
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
