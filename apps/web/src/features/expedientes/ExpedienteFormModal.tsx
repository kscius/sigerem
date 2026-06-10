import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import type { Necesidad, Programa } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createExpediente } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  programa_id: z.string().min(1),
  necesidad_id: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ExpedienteFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programas: Programa[];
  necesidades: Necesidad[];
  onSaved: () => void;
}

export function ExpedienteFormModal({
  open,
  onOpenChange,
  programas,
  necesidades,
  onSaved,
}: ExpedienteFormModalProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await createExpediente(values);
      toast.success('Expediente creado');
      onOpenChange(false);
      form.reset();
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al crear expediente');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo expediente</DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para crear o editar un expediente.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1">
              <Label htmlFor="programa">Programa</Label>
              <Link to="/programas" className="text-xs text-primary underline">
                Buscar programa
              </Link>
            </div>
            <Select value={form.watch('programa_id')} onValueChange={(v) => form.setValue('programa_id', v)}>
              <SelectTrigger id="programa">
                <SelectValue placeholder="Seleccionar programa" />
              </SelectTrigger>
              <SelectContent>
                {programas.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="necesidad">Necesidad (opcional)</Label>
            <Select
              value={form.watch('necesidad_id') ?? '__none__'}
              onValueChange={(v) => form.setValue('necesidad_id', v === '__none__' ? undefined : v)}
            >
              <SelectTrigger id="necesidad">
                <SelectValue placeholder="Sin necesidad vinculada" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Ninguna</SelectItem>
                {necesidades.map((n) => (
                  <SelectItem key={n.id} value={n.id}>
                    {n.titulo}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Crear expediente
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
