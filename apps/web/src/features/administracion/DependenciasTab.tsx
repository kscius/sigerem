import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Dependencia } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { createAdminDependencia, deleteAdminDependencia, updateAdminDependencia } from '@/lib/api';
import { toast } from 'sonner';

interface DependenciasTabProps {
  dependencias: Dependencia[];
  onRefresh: () => void;
}

export function DependenciasTab({ dependencias, onRefresh }: DependenciasTabProps) {
  const [nuevo, setNuevo] = useState({ nombre: '', siglas: '', nivel: 'ESTATAL' as 'FEDERAL' | 'ESTATAL' });

  const add = async () => {
    if (!nuevo.nombre.trim() || !nuevo.siglas.trim()) return;
    try {
      await createAdminDependencia(nuevo);
      toast.success('Dependencia creada');
      setNuevo({ nombre: '', siglas: '', nivel: 'ESTATAL' });
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const toggleActivo = async (d: Dependencia) => {
    try {
      await updateAdminDependencia(d.id, { activo: !d.activo });
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const remove = async (id: number) => {
    try {
      await deleteAdminDependencia(id);
      toast.success('Dependencia eliminada');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Input placeholder="Nombre" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className="max-w-[200px]" />
        <Input placeholder="Siglas" value={nuevo.siglas} onChange={(e) => setNuevo({ ...nuevo, siglas: e.target.value })} className="max-w-[120px]" />
        <Select value={nuevo.nivel} onValueChange={(v) => setNuevo({ ...nuevo, nivel: v as 'FEDERAL' | 'ESTATAL' })}>
          <SelectTrigger className="w-[120px]"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="FEDERAL">Federal</SelectItem>
            <SelectItem value="ESTATAL">Estatal</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" onClick={() => void add()}><Plus className="h-4 w-4 mr-1" />Agregar</Button>
      </div>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Siglas</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Nivel</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {dependencias.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-mono">{d.siglas}</TableCell>
                <TableCell>{d.nombre}</TableCell>
                <TableCell>{d.nivel}</TableCell>
                <TableCell>{d.activo ? 'Si' : 'No'}</TableCell>
                <TableCell className="space-x-1">
                  <Button size="sm" variant="outline" onClick={() => void toggleActivo(d)}>Toggle</Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" size="sm">Eliminar</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>¿Eliminar este registro?</AlertDialogTitle>
                        <AlertDialogDescription>Esta acción no se puede deshacer.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction onClick={() => void remove(d.id)}>Eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
