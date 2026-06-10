import { Link } from 'react-router-dom';
import type { Programa } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatCurrency, formatDate } from '@/lib/format';

interface ProgramaCardProps {
  programa: Programa;
}

export function ProgramaCard({ programa }: ProgramaCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base leading-snug">{programa.nombre}</CardTitle>
          <Badge variant={programa.tipo === 'FEDERAL' ? 'default' : 'secondary'}>{programa.tipo}</Badge>
        </div>
        <p className="text-sm text-muted-foreground">{programa.dependencia?.nombre ?? '—'}</p>
      </CardHeader>
      <CardContent className="flex-1 space-y-2 text-sm">
        <p className="line-clamp-2 text-muted-foreground">{programa.descripcion}</p>
        <p>
          <span className="text-muted-foreground">Monto maximo: </span>
          {formatCurrency(programa.montoMaximo)}
        </p>
        <p>
          <span className="text-muted-foreground">Vigencia: </span>
          {formatDate(programa.vigenciaInicio)} — {formatDate(programa.vigenciaFin)}
        </p>
        {programa.categorias && programa.categorias.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {programa.categorias.map((c) => (
              <Badge key={c.id} variant="outline" className="text-xs">
                {c.nombre}
              </Badge>
            ))}
          </div>
        )}
      </CardContent>
      <CardFooter>
        <Button asChild variant="outline" size="sm" className="w-full">
          <Link to={`/programas/${programa.id}`}>Ver detalle</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
