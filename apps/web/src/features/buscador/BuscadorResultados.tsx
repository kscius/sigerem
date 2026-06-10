import type { BuscadorResultado } from '@/types';
import { ResultadoCard } from './ResultadoCard';

interface BuscadorResultadosProps {
  resultados: BuscadorResultado[];
  onCrearNecesidad: (resultado: BuscadorResultado) => void;
}

export function BuscadorResultados({ resultados, onCrearNecesidad }: BuscadorResultadosProps) {
  if (!resultados.length) {
    return <p className="text-sm text-muted-foreground">Sin resultados. Intenta con otra descripcion.</p>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {resultados.map((r) => (
        <ResultadoCard key={r.programaId} resultado={r} onCrearNecesidad={onCrearNecesidad} />
      ))}
    </div>
  );
}
