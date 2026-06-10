import { Pencil, Trash2 } from 'lucide-react';
import type { EstatusNecesidad, Necesidad } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { formatDate, NECESIDAD_ESTATUS_LABELS, PRIORIDAD_VARIANT } from '@/lib/format';

const TRANSICIONES: Partial<Record<EstatusNecesidad, EstatusNecesidad[]>> = {
  IDENTIFICADA: ['EN_ANALISIS'],
  EN_ANALISIS: ['PROGRAMA_SUGERIDO', 'IDENTIFICADA'],
  PROGRAMA_SUGERIDO: ['EN_GESTION'],
  EN_GESTION: ['ATENDIDA'],
};

interface NecesidadCardProps {
  necesidad: Necesidad;
  isAdmin?: boolean;
  onTransicion?: (id: string, estatus: EstatusNecesidad) => void;
  onVerDetalle?: (necesidad: Necesidad) => void;
  onEdit?: (necesidad: Necesidad) => void;
  onDelete?: (id: string) => void;
}

export function NecesidadCard({
  necesidad,
  isAdmin,
  onTransicion,
  onVerDetalle,
  onEdit,
  onDelete,
}: NecesidadCardProps) {
  const next = TRANSICIONES[necesidad.estatus] ?? [];

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-sm font-semibold leading-snug">{necesidad.titulo}</CardTitle>
          <div className="flex items-center gap-1 shrink-0">
            {isAdmin && (
              <>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  aria-label="Editar necesidad"
                  onClick={() => onEdit?.(necesidad)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive hover:text-destructive"
                      aria-label="Eliminar necesidad"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>¿Eliminar esta necesidad?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta acción no se puede deshacer.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDelete?.(necesidad.id)}>
                        Eliminar
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
            <Badge variant={PRIORIDAD_VARIANT[necesidad.prioridad]}>{necesidad.prioridad}</Badge>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p className="text-muted-foreground line-clamp-2">{necesidad.descripcion}</p>
        <div className="flex flex-wrap gap-1">
          <Badge variant="outline">{necesidad.categoria?.nombre ?? '—'}</Badge>
          <Badge variant="secondary">{NECESIDAD_ESTATUS_LABELS[necesidad.estatus]}</Badge>
        </div>
        <p className="text-xs text-muted-foreground">{formatDate(necesidad.fechaRegistro)}</p>
        <div className="flex flex-wrap gap-1 pt-1">
          {onVerDetalle && (
            <Button size="sm" variant="ghost" onClick={() => onVerDetalle(necesidad)}>
              Ver detalle
            </Button>
          )}
          {next.map((est) => (
            <Button key={est} size="sm" variant="outline" onClick={() => onTransicion?.(necesidad.id, est)}>
              → {NECESIDAD_ESTATUS_LABELS[est]}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
