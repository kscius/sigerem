import { Link } from 'react-router-dom';
import type { MunicipioMapa } from '@/types';
import { Button } from '@/components/ui/button';
import { formatPercent } from '@/lib/format';

interface MunicipioPopupProps {
  municipio: MunicipioMapa;
}

export function MunicipioPopupContent({ municipio }: MunicipioPopupProps) {
  return (
    <div className="text-sm space-y-2 min-w-[180px]">
      <p className="font-semibold">{municipio.nombre}</p>
      {municipio.poblacion != null && <p>Poblacion: {municipio.poblacion.toLocaleString('es-MX')}</p>}
      <p>Rezago: {municipio.nivelRezago.replace(/_/g, ' ')}</p>
      <p>Expedientes: {municipio.numExpedientes}</p>
      <p>Avance: {formatPercent(municipio.porcentajeAvance)}</p>
      <Button asChild size="sm" variant="outline" className="w-full mt-2">
        <Link to="/expedientes">Ver expedientes</Link>
      </Button>
    </div>
  );
}
