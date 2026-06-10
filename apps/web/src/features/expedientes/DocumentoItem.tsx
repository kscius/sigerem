import type { Documento } from '@/types';
import type { Rol } from '@/types';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';
import {
  deleteDocumento,
  downloadDocumento,
  observarDocumento,
  solicitarRevisionDocumento,
  validarDocumento,
} from '@/lib/api';
import { toast } from 'sonner';
import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const ESTADO_VARIANT: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  PENDIENTE: 'outline',
  CARGADO: 'secondary',
  EN_REVISION: 'default',
  VALIDADO: 'default',
  OBSERVADO: 'destructive',
};

interface DocumentoItemProps {
  documento: Documento;
  role: Rol;
  onChanged: () => void;
}

export function DocumentoItem({ documento, role, onChanged }: DocumentoItemProps) {
  const [obsOpen, setObsOpen] = useState(false);
  const [observacion, setObservacion] = useState('');

  const act = async (fn: () => Promise<unknown>, msg: string) => {
    try {
      await fn();
      toast.success(msg);
      onChanged();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3">
        <div>
          <p className="font-medium text-sm">{documento.nombre}</p>
          <div className="flex flex-wrap gap-2 mt-1">
            <Badge variant={ESTADO_VARIANT[documento.estado] ?? 'outline'}>{documento.estado}</Badge>
            {documento.fechaCarga && (
              <span className="text-xs text-muted-foreground">{formatDate(documento.fechaCarga)}</span>
            )}
          </div>
          {documento.observacion && (
            <p className="text-xs text-destructive mt-1">{documento.observacion}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-1">
          {documento.archivo && (
            <Button size="sm" variant="outline" onClick={() => void act(() => downloadDocumento(documento.id), 'Descargando...')}>
              Descargar
            </Button>
          )}
          {role === 'MUNICIPAL' && documento.estado === 'CARGADO' && (
            <Button size="sm" variant="outline" onClick={() => void act(() => solicitarRevisionDocumento(documento.id), 'Revision solicitada')}>
              Solicitar revision
            </Button>
          )}
          {(role === 'ESTATAL' || role === 'ADMIN') && documento.estado === 'EN_REVISION' && (
            <>
              <Button size="sm" onClick={() => void act(() => validarDocumento(documento.id), 'Documento validado')}>
                Validar
              </Button>
              <Button size="sm" variant="destructive" onClick={() => setObsOpen(true)}>
                Observar
              </Button>
            </>
          )}
          {(role === 'MUNICIPAL' || role === 'ADMIN') && documento.estado !== 'VALIDADO' && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" variant="ghost">
                  Eliminar
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>¿Eliminar este documento?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta accion no se puede deshacer. El archivo sera eliminado del expediente.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => void act(() => deleteDocumento(documento.id), 'Documento eliminado')}
                  >
                    Eliminar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      <Dialog open={obsOpen} onOpenChange={setObsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Observar documento</DialogTitle>
            <DialogDescription className="sr-only">
              Formulario para registrar una observacion sobre el documento.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="obs">Observacion</Label>
              <Textarea id="obs" value={observacion} onChange={(e) => setObservacion(e.target.value)} rows={3} />
            </div>
            <Button
              onClick={() =>
                void act(async () => {
                  await observarDocumento(documento.id, observacion);
                  setObsOpen(false);
                  setObservacion('');
                }, 'Observacion registrada')
              }
              disabled={!observacion.trim()}
            >
              Enviar observacion
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
