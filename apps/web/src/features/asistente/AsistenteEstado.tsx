import type { AsistenteEstado as Estado } from '@/types';
import { Badge } from '@/components/ui/badge';

interface AsistenteEstadoProps {
  estado: Estado | null;
}

export function AsistenteEstadoBadge({ estado }: AsistenteEstadoProps) {
  if (!estado) return null;

  return (
    <Badge variant={estado.disponible ? 'default' : 'secondary'}>
      {estado.disponible ? 'En linea' : 'Mantenimiento'}
      {!estado.disponible && estado.motivo && ` — ${estado.motivo}`}
    </Badge>
  );
}
