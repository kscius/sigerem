import type { Necesidad } from '@/types';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { formatDate, NECESIDAD_ESTATUS_LABELS, PRIORIDAD_VARIANT } from '@/lib/format';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

interface NecesidadDetalleProps {
  necesidad: Necesidad | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NecesidadDetalle({ necesidad, open, onOpenChange }: NecesidadDetalleProps) {
  if (!necesidad) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{necesidad.titulo}</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-4 text-sm">
          <div className="flex flex-wrap gap-2">
            <Badge variant={PRIORIDAD_VARIANT[necesidad.prioridad]}>{necesidad.prioridad}</Badge>
            <Badge variant="secondary">{NECESIDAD_ESTATUS_LABELS[necesidad.estatus]}</Badge>
          </div>
          <p className="whitespace-pre-wrap">{necesidad.descripcion}</p>
          <dl className="space-y-2">
            <div>
              <dt className="text-muted-foreground">Categoria</dt>
              <dd>{necesidad.categoria?.nombre ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Municipio</dt>
              <dd>{necesidad.municipio?.nombre ?? necesidad.municipioId}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Ubicacion</dt>
              <dd>{necesidad.ubicacionDetalle ?? '—'}</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Registrada</dt>
              <dd>{formatDate(necesidad.fechaRegistro)}</dd>
            </div>
            {necesidad.programaSugerido && (
              <div>
                <dt className="text-muted-foreground">Programa sugerido</dt>
                <dd>{necesidad.programaSugerido.nombre}</dd>
              </div>
            )}
            {necesidad.notas && (
              <div>
                <dt className="text-muted-foreground">Notas</dt>
                <dd className="whitespace-pre-wrap">{necesidad.notas}</dd>
              </div>
            )}
          </dl>
          <Button asChild variant="outline" size="sm">
            <Link to="/expedientes">Ver expedientes relacionados</Link>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
