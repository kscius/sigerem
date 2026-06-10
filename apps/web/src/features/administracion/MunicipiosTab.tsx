import { useEffect, useMemo, useState } from 'react';
import type { Municipio } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { updateAdminMunicipio } from '@/lib/api';
import { toast } from 'sonner';

const PAGE_SIZE = 20;

interface MunicipiosTabProps {
  municipios: Municipio[];
  onRefresh: () => void;
}

export function MunicipiosTab({ municipios, onRefresh }: MunicipiosTabProps) {
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [edit, setEdit] = useState<Municipio | null>(null);
  const [form, setForm] = useState({ nombre: '', clave_inegi: '', region: '', poblacion: '' });

  const filtered = useMemo(
    () =>
      municipios.filter(
        (m) => !search || m.nombre.toLowerCase().includes(search.toLowerCase()),
      ),
    [municipios, search],
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const openEdit = (m: Municipio) => {
    setEdit(m);
    setForm({
      nombre: m.nombre,
      clave_inegi: m.claveInegi,
      region: m.region ?? '',
      poblacion: m.poblacion != null ? String(m.poblacion) : '',
    });
  };

  const save = async () => {
    if (!edit) return;
    try {
      await updateAdminMunicipio(edit.id, {
        nombre: form.nombre,
        clave_inegi: form.clave_inegi,
        region: form.region || undefined,
        poblacion: form.poblacion ? Number(form.poblacion) : undefined,
      });
      toast.success('Municipio actualizado');
      setEdit(null);
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-4">
      <Input
        placeholder="Buscar municipio..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="max-w-sm"
        aria-label="Buscar municipios"
      />
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Clave INEGI</TableHead>
              <TableHead>Nombre</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Rezago</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.map((m) => (
              <TableRow key={m.id}>
                <TableCell className="font-mono text-xs">{m.claveInegi}</TableCell>
                <TableCell>{m.nombre}</TableCell>
                <TableCell>{m.region ?? '—'}</TableCell>
                <TableCell>{m.nivelRezago.replace(/_/g, ' ')}</TableCell>
                <TableCell>
                  <Button size="sm" variant="ghost" onClick={() => openEdit(m)}>Editar</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Pagina {currentPage} de {totalPages} ({filtered.length} municipios)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              Siguiente
            </Button>
          </div>
        </div>
      )}

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar municipio</DialogTitle>
            <DialogDescription className="sr-only">
              Formulario para editar datos de un municipio.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div><Label htmlFor="mn">Nombre</Label><Input id="mn" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
            <div><Label htmlFor="ci">Clave INEGI</Label><Input id="ci" value={form.clave_inegi} onChange={(e) => setForm({ ...form, clave_inegi: e.target.value })} /></div>
            <div><Label htmlFor="rg">Region</Label><Input id="rg" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} /></div>
            <div><Label htmlFor="po">Poblacion</Label><Input id="po" type="number" value={form.poblacion} onChange={(e) => setForm({ ...form, poblacion: e.target.value })} /></div>
            <Button onClick={() => void save()}>Guardar</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
