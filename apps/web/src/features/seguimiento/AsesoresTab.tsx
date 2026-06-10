import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import type { AsignacionAsesor, Municipio } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';
import { updateAsignacionAsesor } from '@/lib/api';
import { toast } from 'sonner';
import { AsignacionAsesorModal } from './AsignacionAsesorModal';

interface AsesoresTabProps {
  asignaciones: AsignacionAsesor[];
  asesoresCandidatos: Array<{ id: string; nombre: string }>;
  municipios: Municipio[];
  onRefresh: () => void;
}

export function AsesoresTab({ asignaciones, asesoresCandidatos, municipios, onRefresh }: AsesoresTabProps) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [evaluarId, setEvaluarId] = useState<string | null>(null);
  const [observacion, setObservacion] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const canManage = user?.role === 'ADMIN' || user?.role === 'ESTATAL';

  const asesores = useMemo(() => {
    const map = new Map<string, string>();
    for (const a of asesoresCandidatos) map.set(a.id, a.nombre);
    for (const a of asignaciones) {
      if (a.asesorId && a.asesorNombre) map.set(a.asesorId, a.asesorNombre);
    }
    return [...map.entries()].map(([id, nombre]) => ({ id, nombre }));
  }, [asignaciones, asesoresCandidatos]);

  const handleDesactivar = async (id: string) => {
    try {
      await updateAsignacionAsesor(id, { activo: false });
      toast.success('Asignación desactivada');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al desactivar');
    }
  };

  const handleEvaluarOpen = (id: string) => {
    setEvaluarId(id);
    setObservacion('');
  };

  const handleEvaluarSubmit = async () => {
    if (!evaluarId || !observacion.trim()) {
      toast.error('Ingrese una observación');
      return;
    }
    setSubmitting(true);
    try {
      await updateAsignacionAsesor(evaluarId, { notas_evaluacion: observacion.trim() });
      toast.success('Evaluación registrada');
      setEvaluarId(null);
      setObservacion('');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al evaluar');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Nueva asignacion
        </Button>
      </div>

      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Asesor</TableHead>
              <TableHead>Municipio</TableHead>
              <TableHead>Estatus</TableHead>
              <TableHead>Asignacion</TableHead>
              <TableHead className="text-right">Evaluacion</TableHead>
              {canManage && <TableHead className="text-right">Acciones</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {asignaciones.map((a) => (
              <TableRow key={a.id}>
                <TableCell>{a.asesorNombre}</TableCell>
                <TableCell>{a.municipioNombre}</TableCell>
                <TableCell>
                  <Badge variant={a.activo ? 'default' : 'secondary'}>{a.activo ? 'Activo' : 'Baja'}</Badge>
                </TableCell>
                <TableCell>{formatDate(a.fechaAsignacion)}</TableCell>
                <TableCell className="text-right">{a.evaluacionDesempeno?.toFixed(1) ?? '—'}</TableCell>
                {canManage && (
                  <TableCell className="text-right space-x-1">
                    <Button size="sm" variant="outline" onClick={() => handleEvaluarOpen(a.id)}>
                      Evaluar
                    </Button>
                    {a.activo && (
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="sm" variant="destructive">
                            Desactivar
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Desactivar esta asignación de asesor?</AlertDialogTitle>
                            <AlertDialogDescription>
                              El asesor dejará de estar asignado activamente a este municipio.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => void handleDesactivar(a.id)}>
                              Desactivar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    )}
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AsignacionAsesorModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        municipios={municipios}
        asesores={asesores}
        onSaved={onRefresh}
      />

      <Dialog open={!!evaluarId} onOpenChange={(open) => !open && setEvaluarId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Evaluar asignación</DialogTitle>
            <DialogDescription className="sr-only">
              Registro de observaciones sobre el desempeño del asesor asignado.
            </DialogDescription>
          </DialogHeader>
          <div>
            <Label htmlFor="observacion">Observaciones</Label>
            <Textarea
              id="observacion"
              rows={4}
              value={observacion}
              onChange={(e) => setObservacion(e.target.value)}
              placeholder="Describa el desempeño o hallazgos relevantes..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEvaluarId(null)}>
              Cancelar
            </Button>
            <Button onClick={() => void handleEvaluarSubmit()} disabled={submitting}>
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
