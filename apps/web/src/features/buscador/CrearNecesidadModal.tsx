import { useNavigate } from 'react-router-dom';
import type { BuscadorResultado } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { crearNecesidadDesdeBuscador } from '@/lib/api';
import { toast } from 'sonner';
import { useState } from 'react';

interface CrearNecesidadModalProps {
  resultado: BuscadorResultado | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  textoOriginal: string;
  municipioId?: string;
}

export function CrearNecesidadModal({
  resultado,
  open,
  onOpenChange,
  textoOriginal,
  municipioId,
}: CrearNecesidadModalProps) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  const handleConfirm = async () => {
    if (!resultado) return;
    setBusy(true);
    try {
      await crearNecesidadDesdeBuscador({
        texto: textoOriginal,
        programa_id: resultado.programaId,
        municipio_id: municipioId,
        prioridad: resultado.prioridadSugerida,
      });
      toast.success('Necesidad creada');
      onOpenChange(false);
      navigate('/necesidades');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al crear necesidad');
    } finally {
      setBusy(false);
    }
  };

  if (!resultado) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Crear necesidad desde busqueda</DialogTitle>
          <DialogDescription className="sr-only">
            Registrar una nueva necesidad comunitaria desde el buscador.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 text-sm">
          <p>
            Se creara una necesidad vinculada al programa <strong>{resultado.programa.nombre}</strong> con
            prioridad <strong>{resultado.prioridadSugerida}</strong>.
          </p>
          <p className="text-muted-foreground line-clamp-3">{textoOriginal}</p>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={() => void handleConfirm()} disabled={busy}>
              Confirmar
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
