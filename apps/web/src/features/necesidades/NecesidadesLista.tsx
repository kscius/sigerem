import { Pencil, Trash2 } from 'lucide-react';
import type { Necesidad } from '@/types';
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
import { formatDate, NECESIDAD_ESTATUS_LABELS, PRIORIDAD_VARIANT } from '@/lib/format';

interface NecesidadesListaProps {
  necesidades: Necesidad[];
  isAdmin?: boolean;
  onVerDetalle: (necesidad: Necesidad) => void;
  onEdit?: (necesidad: Necesidad) => void;
  onDelete?: (id: string) => void;
}

export function NecesidadesLista({
  necesidades,
  isAdmin,
  onVerDetalle,
  onEdit,
  onDelete,
}: NecesidadesListaProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Titulo</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Prioridad</TableHead>
            <TableHead>Estatus</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {necesidades.map((n) => (
            <TableRow key={n.id}>
              <TableCell className="font-medium max-w-[200px] truncate">{n.titulo}</TableCell>
              <TableCell>{n.categoria?.nombre ?? '—'}</TableCell>
              <TableCell>
                <Badge variant={PRIORIDAD_VARIANT[n.prioridad]}>{n.prioridad}</Badge>
              </TableCell>
              <TableCell>{NECESIDAD_ESTATUS_LABELS[n.estatus]}</TableCell>
              <TableCell>{formatDate(n.fechaRegistro)}</TableCell>
              <TableCell>
                <div className="flex items-center gap-1">
                  <Button size="sm" variant="ghost" onClick={() => onVerDetalle(n)}>
                    Ver
                  </Button>
                  {isAdmin && (
                    <>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8"
                        aria-label="Editar necesidad"
                        onClick={() => onEdit?.(n)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            aria-label="Eliminar necesidad"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>¿Eliminar esta necesidad?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Esta acción no se puede deshacer.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete?.(n.id)}>
                              Eliminar
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
