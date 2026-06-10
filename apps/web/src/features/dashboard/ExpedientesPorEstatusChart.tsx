import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getChartColors } from '@/config/brand';

interface Props {
  data: Array<{ estatus: string; total: number }>;
}

export function ExpedientesPorEstatusChart({ data }: Props) {
  if (!data.length) return null;
  const colors = getChartColors();
  const chartData = data.map((d) => ({ name: d.estatus.replace(/_/g, ' '), value: d.total }));

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Expedientes por estatus</CardTitle></CardHeader>
      <CardContent className="h-[280px] min-h-[280px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={50}>
          <PieChart>
            <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
              {chartData.map((_, i) => (
                <Cell key={i} fill={colors[i % colors.length]} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
