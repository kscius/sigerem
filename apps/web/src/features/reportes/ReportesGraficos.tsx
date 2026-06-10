import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ReportesGraficos as ReportesGraficosData } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { SIGEREM_BRAND } from '@/config/brand';

interface ReportesGraficosProps {
  data: ReportesGraficosData;
  showMunicipios?: boolean;
}

export function ReportesGraficos({ data, showMunicipios }: ReportesGraficosProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Reportes por categoria</CardTitle>
        </CardHeader>
        <CardContent className="h-64 min-h-64 w-full min-w-0">
          {data.porCategoria.length ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={50}>
              <BarChart data={data.porCategoria}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="categoria" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" fill={SIGEREM_BRAND.colors.primary} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-sm text-muted-foreground">Sin datos.</p>
          )}
        </CardContent>
      </Card>

      {showMunicipios && (
        <Card>
          <CardHeader>
            <CardTitle>Reportes por municipio</CardTitle>
          </CardHeader>
          <CardContent className="h-64 min-h-64 w-full min-w-0">
            {data.porMunicipio.length ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={50}>
                <BarChart data={data.porMunicipio} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="municipio" width={100} tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Bar dataKey="total" fill={SIGEREM_BRAND.colors.secondary} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-muted-foreground">Sin datos.</p>
            )}
          </CardContent>
        </Card>
      )}

      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Tiempo promedio de atencion</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{data.tiempoPromedioAtencionDias.toFixed(1)} dias</p>
        </CardContent>
      </Card>
    </div>
  );
}
