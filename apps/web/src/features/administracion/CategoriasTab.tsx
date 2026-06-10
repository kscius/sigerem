import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { Categoria } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { createAdminCategoria, deleteAdminCategoria, updateAdminCategoria } from '@/lib/api';
import { toast } from 'sonner';

interface CategoriasTabProps {
  categorias: Categoria[];
  onRefresh: () => void;
}

export function CategoriasTab({ categorias, onRefresh }: CategoriasTabProps) {
  const [nuevo, setNuevo] = useState({ nombre: '', slug: '' });

  const add = async () => {
    if (!nuevo.nombre.trim()) return;
    try {
      await createAdminCategoria({
        nombre: nuevo.nombre,
        slug: nuevo.slug || nuevo.nombre.toLowerCase().replace(/\s+/g, '-'),
      });
      toast.success('Categoria creada');
      setNuevo({ nombre: '', slug: '' });
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const toggleActivo = async (c: Categoria) => {
    try {
      await updateAdminCategoria(c.id, { activo: !c.activo });
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const remove = async (id: number) => {
    try {
      await deleteAdminCategoria(id);
      toast.success('Categoria eliminada');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Input placeholder="Nombre" value={nuevo.nombre} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} className="max-w-[200px]" />
        <Input placeholder="Slug" value={nuevo.slug} onChange={(e) => setNuevo({ ...nuevo, slug: e.target.value })} className="max-w-[200px]" />
        <Button size="sm" onClick={() => void add()}><Plus className="h-4 w-4 mr-1" />Agregar</Button>
      </div>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nombre</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {categorias.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.nombre}</TableCell>
                <TableCell className="font-mono text-xs">{c.slug}</TableCell>
                <TableCell>{c.activo ? 'Si' : 'No'}</TableCell>
                <TableCell className="space-x-1">
                  <Button size="sm" variant="outline" onClick={() => void toggleActivo(c)}>Toggle</Button>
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
                        <AlertDialogAction onClick={() => void remove(c.id)}>Eliminar</AlertDialogAction>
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
