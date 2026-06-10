import { useState } from 'react';
import { Search } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { buscarProgramas } from '@/lib/api';
import type { BuscadorResultado } from '@/types';
import { Empty } from '@/components/ui/empty';
import { BuscadorInput } from './BuscadorInput';
import { BuscadorResultados } from './BuscadorResultados';
import { CrearNecesidadModal } from './CrearNecesidadModal';
import { toast } from 'sonner';

export function BuscadorPage() {
  const { user } = useAuth();
  const [texto, setTexto] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [resultados, setResultados] = useState<BuscadorResultado[]>([]);
  const [modalResultado, setModalResultado] = useState<BuscadorResultado | null>(null);

  const handleSearch = async () => {
    if (!texto.trim()) return;
    setLoading(true);
    try {
      const rows = await buscarProgramas(texto, user?.municipioId ?? undefined);
      setResultados(rows);
      setHasSearched(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error en busqueda');
      setResultados([]);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold">Buscador Inteligente</h2>
        <p className="text-muted-foreground">
          Encuentra programas compatibles con las necesidades de tu municipio
        </p>
      </div>

      <BuscadorInput value={texto} onChange={setTexto} onSearch={() => void handleSearch()} loading={loading} />

      {!hasSearched && !loading && (
        <div className="text-center py-12 text-muted-foreground">
          <Search className="mx-auto h-12 w-12 mb-4 opacity-40" />
          <p className="text-lg font-medium">Busca programas para tu municipio</p>
          <p className="text-sm">Escribe una necesidad o tema y presiona buscar.</p>
        </div>
      )}

      {hasSearched && !loading && resultados.length === 0 && (
        <Empty className="py-12">
          <Search className="mx-auto h-12 w-12 mb-4 opacity-40" aria-hidden />
          <p className="font-medium">No se encontraron programas</p>
          <p className="text-sm text-muted-foreground mt-1">
            Intente con otras palabras clave o revise la ortografia de su busqueda.
          </p>
        </Empty>
      )}

      {resultados.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-4">Resultados ({resultados.length})</h3>
          <BuscadorResultados resultados={resultados} onCrearNecesidad={setModalResultado} />
        </div>
      )}

      <CrearNecesidadModal
        resultado={modalResultado}
        open={!!modalResultado}
        onOpenChange={(o) => !o && setModalResultado(null)}
        textoOriginal={texto}
        municipioId={user?.municipioId ?? undefined}
      />
    </div>
  );
}
