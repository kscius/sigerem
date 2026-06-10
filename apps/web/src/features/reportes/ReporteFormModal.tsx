import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Municipio } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createReporte } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  descripcion: z.string().min(10),
  municipio_id: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface ReporteFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  municipios: Municipio[];
  defaultMunicipioId?: string;
  lockMunicipio?: boolean;
  onSaved: () => void;
}

export function ReporteFormModal({
  open,
  onOpenChange,
  municipios,
  defaultMunicipioId,
  lockMunicipio,
  onSaved,
}: ReporteFormModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { municipio_id: defaultMunicipioId },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await createReporte(values);
      toast.success('Reporte registrado');
      onOpenChange(false);
      form.reset();
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al registrar');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Nuevo reporte ciudadano</DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para crear o editar un reporte de seguimiento.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="descripcion">Descripcion del problema</Label>
            <Textarea id="descripcion" rows={5} {...form.register('descripcion')} />
            {form.formState.errors.descripcion && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.descripcion.message}</p>
            )}
          </div>
          {!lockMunicipio && (
            <div>
              <Label htmlFor="municipio">Municipio</Label>
              <Select
                value={form.watch('municipio_id') ?? ''}
                onValueChange={(v) => form.setValue('municipio_id', v)}
              >
                <SelectTrigger id="municipio">
                  <SelectValue placeholder="Seleccionar municipio" />
                </SelectTrigger>
                <SelectContent>
                  {municipios.map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Registrar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
