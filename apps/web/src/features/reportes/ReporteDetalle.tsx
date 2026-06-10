import type { ReporteCiudadano } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { formatDate } from '@/lib/format';

interface ReporteDetalleProps {
  reporte: ReporteCiudadano | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ReporteDetalle({ reporte, open, onOpenChange }: ReporteDetalleProps) {
  if (!reporte) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Detalle del reporte</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p className="whitespace-pre-wrap">{reporte.descripcion}</p>
          <div className="flex flex-wrap gap-2">
            <Badge>{reporte.estatus}</Badge>
            {reporte.prioridad != null && <Badge variant="outline">Prioridad {reporte.prioridad}</Badge>}
          </div>
          {reporte.clasificadoPorIa && (
            <div className="rounded-md bg-muted p-3">
              <p className="font-medium">Clasificacion IA</p>
              <p>Categoria: {reporte.categoria?.nombre ?? '—'}</p>
              <p>Confianza: {reporte.confianzaIa != null ? `${(reporte.confianzaIa * 100).toFixed(0)}%` : '—'}</p>
            </div>
          )}
          <dl className="space-y-1">
            <div>
              <dt className="text-muted-foreground">Municipio</dt>
              <dd>{reporte.municipio?.nombre ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Fecha reporte</dt>
              <dd>{formatDate(reporte.fechaReporte)}</dd>
            </div>
            {reporte.fechaAtencion && (
              <div>
                <dt className="text-muted-foreground">Fecha atencion</dt>
                <dd>{formatDate(reporte.fechaAtencion)}</dd>
              </div>
            )}
          </dl>
        </div>
      </DialogContent>
    </Dialog>
  );
}
