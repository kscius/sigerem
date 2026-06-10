import { Link } from 'react-router-dom';
import type { BuscadorResultado } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { compatibilidadColor, formatCurrency, formatDate } from '@/lib/format';

interface ResultadoCardProps {
  resultado: BuscadorResultado;
  onCrearNecesidad: (resultado: BuscadorResultado) => void;
}

export function ResultadoCard({ resultado, onCrearNecesidad }: ResultadoCardProps) {
  const { programa, porcentaje } = resultado;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{programa.nombre}</CardTitle>
          <Badge style={{ backgroundColor: compatibilidadColor(porcentaje), color: '#fff' }}>
            {porcentaje.toFixed(0)}% compatible
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{programa.dependencia?.nombre}</p>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex flex-wrap gap-1">
          {resultado.categoriasCoincidentes.map((c) => (
            <Badge key={c} variant="outline">
              {c}
            </Badge>
          ))}
        </div>
        <p>
          Prioridad sugerida: <strong>{resultado.prioridadSugerida}</strong>
        </p>
        <p>Monto maximo: {formatCurrency(programa.montoMaximo)}</p>
        <p>
          Vigencia: {formatDate(programa.vigenciaFin)}
        </p>
      </CardContent>
      <CardFooter className="gap-2">
        <Button asChild variant="outline" size="sm">
          <Link to={`/programas/${programa.id}`}>Ver programa</Link>
        </Button>
        <Button size="sm" onClick={() => onCrearNecesidad(resultado)}>
          Crear necesidad
        </Button>
      </CardFooter>
    </Card>
  );
}
