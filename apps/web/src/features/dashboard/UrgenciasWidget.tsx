import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Props {
  critica: number;
  alta: number;
  moderada: number;
}

export function UrgenciasWidget({ critica, alta, moderada }: Props) {
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Urgencias</CardTitle></CardHeader>
      <CardContent className="flex flex-wrap gap-3">
        <Badge variant="destructive" className="text-sm px-3 py-1">Crítica: {critica}</Badge>
        <Badge className="bg-amber-500 text-sm px-3 py-1">Alta: {alta}</Badge>
        <Badge variant="secondary" className="text-sm px-3 py-1">Moderada: {moderada}</Badge>
      </CardContent>
    </Card>
  );
}
