import type { AlertaSeguimiento } from '@/types';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';

const TIPO_LABELS: Record<AlertaSeguimiento['tipo'], string> = {
  ESTANCADO: 'Estancado',
  MULTIPLES_OBSERVACIONES: 'Multiples observaciones',
  CIERRE_PROXIMO: 'Cierre proximo',
  SIN_EXPEDIENTE: 'Sin expediente',
};

const TIPO_VARIANT: Record<AlertaSeguimiento['tipo'], 'destructive' | 'default' | 'secondary'> = {
  ESTANCADO: 'destructive',
  MULTIPLES_OBSERVACIONES: 'default',
  CIERRE_PROXIMO: 'secondary',
  SIN_EXPEDIENTE: 'destructive',
};

interface AlertasTabProps {
  alertas: AlertaSeguimiento[];
}

export function AlertasTab({ alertas }: AlertasTabProps) {
  if (!alertas.length) {
    return <p className="text-sm text-muted-foreground">No hay alertas activas.</p>;
  }

  return (
    <div className="space-y-3">
      {alertas.map((a) => (
        <div key={a.id} className="rounded-md border p-4 text-sm">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge variant={TIPO_VARIANT[a.tipo]}>{TIPO_LABELS[a.tipo]}</Badge>
            <span className="font-medium">{a.municipioNombre}</span>
            {a.folio && <span className="font-mono text-muted-foreground">{a.folio}</span>}
          </div>
          <p>{a.descripcion}</p>
          <p className="text-xs text-muted-foreground mt-2">{formatDate(a.fecha)}</p>
        </div>
      ))}
    </div>
  );
}
