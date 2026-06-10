import type { HistorialAuditoria } from '@/types';
import { formatDate } from '@/lib/format';

interface ExpedienteHistorialProps {
  historial: HistorialAuditoria[];
}

export function ExpedienteHistorial({ historial }: ExpedienteHistorialProps) {
  if (!historial.length) {
    return <p className="text-sm text-muted-foreground">Sin eventos en el historial.</p>;
  }

  const sorted = [...historial].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());

  return (
    <ol className="relative border-l border-muted pl-6 space-y-4">
      {sorted.map((event) => (
        <li key={event.id} className="relative">
          <span className="absolute -left-[25px] top-1 h-3 w-3 rounded-full bg-primary" aria-hidden />
          <p className="text-sm font-medium">{event.tipoEvento.replace(/_/g, ' ')}</p>
          <p className="text-sm text-muted-foreground">{event.descripcion}</p>
          <p className="text-xs text-muted-foreground mt-1">
            {formatDate(event.fecha)}
            {event.usuarioNombre && ` · ${event.usuarioNombre}`}
          </p>
        </li>
      ))}
    </ol>
  );
}
