import type { AlertaRecurrencia } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';

interface AlertasRecurrentesWidgetProps {
  alertas: AlertaRecurrencia[];
}

export function AlertasRecurrentesWidget({ alertas }: AlertasRecurrentesWidgetProps) {
  if (!alertas.length) {
    return <p className="text-sm text-muted-foreground">No hay alertas de recurrencia activas.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {alertas.map((a) => (
        <Card key={a.id}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-sm">{a.municipioNombre}</CardTitle>
              <Badge variant="destructive">{a.conteo} reportes</Badge>
            </div>
          </CardHeader>
          <CardContent className="text-sm space-y-1">
            <p className="font-medium">{a.categoriaNombre}</p>
            <p className="text-muted-foreground">{a.descripcion}</p>
            <p className="text-xs text-muted-foreground">{formatDate(a.fechaDeteccion)}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
