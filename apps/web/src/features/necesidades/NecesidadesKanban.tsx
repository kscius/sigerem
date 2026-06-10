import type { EstatusNecesidad, Necesidad } from '@/types';
import { NECESIDAD_ESTATUS_LABELS } from '@/lib/format';
import { NecesidadCard } from './NecesidadCard';

const COLUMNAS: EstatusNecesidad[] = [
  'IDENTIFICADA',
  'EN_ANALISIS',
  'PROGRAMA_SUGERIDO',
  'EN_GESTION',
  'ATENDIDA',
];

interface NecesidadesKanbanProps {
  necesidades: Necesidad[];
  isAdmin?: boolean;
  onTransicion: (id: string, estatus: EstatusNecesidad) => void;
  onVerDetalle: (necesidad: Necesidad) => void;
  onEdit?: (necesidad: Necesidad) => void;
  onDelete?: (id: string) => void;
}

export function NecesidadesKanban({
  necesidades,
  isAdmin,
  onTransicion,
  onVerDetalle,
  onEdit,
  onDelete,
}: NecesidadesKanbanProps) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {COLUMNAS.map((estatus) => {
        const items = necesidades.filter((n) => n.estatus === estatus);
        return (
          <div key={estatus} className="min-w-[260px] flex-1 rounded-lg border bg-muted/30 p-3">
            <h3 className="mb-3 text-sm font-semibold">
              {NECESIDAD_ESTATUS_LABELS[estatus]}
              <span className="ml-2 text-muted-foreground">({items.length})</span>
            </h3>
            <div className="space-y-3">
              {items.map((n) => (
                <NecesidadCard
                  key={n.id}
                  necesidad={n}
                  isAdmin={isAdmin}
                  onTransicion={onTransicion}
                  onVerDetalle={onVerDetalle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
