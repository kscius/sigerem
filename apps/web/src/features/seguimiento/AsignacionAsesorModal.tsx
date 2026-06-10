import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Municipio } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { asignarAsesor } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  asesor_id: z.string().min(1, 'Seleccione un asesor'),
  municipio_id: z.string().min(1, 'Seleccione un municipio'),
});

type FormValues = z.infer<typeof schema>;

interface AsesorOption {
  id: string;
  nombre: string;
}

interface AsignacionAsesorModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  municipios: Municipio[];
  asesores: AsesorOption[];
  onSaved: () => void;
}

export function AsignacionAsesorModal({
  open,
  onOpenChange,
  municipios,
  asesores,
  onSaved,
}: AsignacionAsesorModalProps) {
  const form = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await asignarAsesor(values);
      toast.success('Asesor asignado');
      onOpenChange(false);
      form.reset();
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al asignar');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Asignar asesor</DialogTitle>
          <DialogDescription className="sr-only">
            Asignación de asesor técnico a un municipio.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="asesor_id">Asesor</Label>
            <Select value={form.watch('asesor_id')} onValueChange={(v) => form.setValue('asesor_id', v)}>
              <SelectTrigger id="asesor_id">
                <SelectValue placeholder="Seleccionar asesor" />
              </SelectTrigger>
              <SelectContent>
                {asesores.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {form.formState.errors.asesor_id && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.asesor_id.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="municipio_asign">Municipio</Label>
            <Select value={form.watch('municipio_id')} onValueChange={(v) => form.setValue('municipio_id', v)}>
              <SelectTrigger id="municipio_asign">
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
            {form.formState.errors.municipio_id && (
              <p className="text-sm text-destructive mt-1">{form.formState.errors.municipio_id.message}</p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit">Asignar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
