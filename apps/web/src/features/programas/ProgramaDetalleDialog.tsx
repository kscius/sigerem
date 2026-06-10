import type { Programa } from '@/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/format';
import { Separator } from '@/components/ui/separator';

interface ProgramaDetalleDialogProps {
  programa: Programa | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProgramaDetalleDialog({ programa, open, onOpenChange }: ProgramaDetalleDialogProps) {
  if (!programa) return null;

  const blocks = [
    { label: 'Descripción', value: programa.descripcion },
    { label: 'Requisitos', value: programa.requisitos },
    { label: 'Criterios de elegibilidad', value: programa.criteriosElegibilidad },
    { label: 'Cobertura', value: programa.cobertura },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{programa.nombre}</DialogTitle>
          <div className="flex gap-2 pt-1">
            <StatusBadge value={programa.tipo} />
            <span className="text-sm text-muted-foreground">{programa.dependencia?.nombre}</span>
          </div>
        </DialogHeader>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <p><span className="text-muted-foreground">Monto máximo: </span>{formatCurrency(programa.montoMaximo ?? null)}</p>
          <p><span className="text-muted-foreground">Vigencia: </span>{formatDate(programa.vigenciaInicio)} — {formatDate(programa.vigenciaFin)}</p>
        </div>
        <Separator />
        {blocks.map((b) => b.value && (
          <div key={b.label}>
            <h4 className="font-medium mb-1">{b.label}</h4>
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">{b.value}</p>
          </div>
        ))}
        {programa.documentosRequeridos && programa.documentosRequeridos.length > 0 && (
          <>
            <Separator />
            <div>
              <h4 className="font-medium mb-2">Documentos requeridos</h4>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                {programa.documentosRequeridos.map((d) => (
                  <li key={d.id}>{d.nombre}{d.obligatorio ? ' (obligatorio)' : ''}</li>
                ))}
              </ul>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
