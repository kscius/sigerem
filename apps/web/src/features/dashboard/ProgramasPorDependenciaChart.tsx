import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getChartColors } from '@/config/brand';

interface Props {
  data: Array<{ dependencia: string; total: number }>;
}

export function ProgramasPorDependenciaChart({ data }: Props) {
  if (!data.length) return null;
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Programas por dependencia</CardTitle></CardHeader>
      <CardContent className="h-[280px] min-h-[280px] w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} debounce={50}>
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 8 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" allowDecimals={false} />
            <YAxis type="category" dataKey="dependencia" width={120} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Bar dataKey="total" fill={getChartColors()[0]} radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
