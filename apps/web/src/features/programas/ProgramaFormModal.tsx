import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Categoria, Dependencia, Programa } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createPrograma, updatePrograma } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  nombre: z.string().min(3),
  descripcion: z.string().min(10),
  tipo: z.enum(['FEDERAL', 'ESTATAL']),
  dependencia_id: z.coerce.number().min(1),
  monto_maximo: z.coerce.number().optional(),
  vigencia_inicio: z.string().optional(),
  vigencia_fin: z.string().optional(),
  requisitos: z.string().optional(),
  criterios_elegibilidad: z.string().optional(),
  cobertura: z.string().optional(),
  categoria_ids: z.array(z.number()).optional(),
});

type FormValues = z.infer<typeof schema>;

interface ProgramaFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programa?: Programa | null;
  dependencias: Dependencia[];
  categorias: Categoria[];
  onSaved: () => void;
}

export function ProgramaFormModal({
  open,
  onOpenChange,
  programa,
  dependencias,
  categorias: _categorias,
  onSaved,
}: ProgramaFormModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { tipo: 'FEDERAL', dependencia_id: dependencias[0]?.id ?? 1 },
  });

  useEffect(() => {
    if (programa) {
      form.reset({
        nombre: programa.nombre,
        descripcion: programa.descripcion,
        tipo: programa.tipo,
        dependencia_id: programa.dependenciaId,
        monto_maximo: programa.montoMaximo ?? undefined,
        vigencia_inicio: programa.vigenciaInicio?.slice(0, 10),
        vigencia_fin: programa.vigenciaFin?.slice(0, 10),
        requisitos: programa.requisitos ?? '',
        criterios_elegibilidad: programa.criteriosElegibilidad ?? '',
        cobertura: programa.cobertura ?? '',
        categoria_ids: programa.categorias?.map((c) => c.id),
      });
    } else {
      form.reset({ tipo: 'FEDERAL', dependencia_id: dependencias[0]?.id ?? 1 });
    }
  }, [programa, dependencias, form, open]);

  const { errors } = form.formState;

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      ...values,
      monto_maximo: values.monto_maximo == null || Number.isNaN(values.monto_maximo) ? undefined : values.monto_maximo,
      vigencia_inicio: values.vigencia_inicio || undefined,
      vigencia_fin: values.vigencia_fin || undefined,
    };
    try {
      if (programa) await updatePrograma(programa.id, payload);
      else await createPrograma(payload);
      toast.success(programa ? 'Programa actualizado' : 'Programa creado');
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar');
    }
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{programa ? 'Editar programa' : 'Nuevo programa'}</DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para crear o editar un programa.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="nombre">Nombre</Label>
            <Input id="nombre" {...form.register('nombre')} />
            {errors.nombre && (
              <p className="text-sm text-destructive mt-1">{errors.nombre.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="descripcion">Descripcion</Label>
            <Textarea id="descripcion" rows={3} {...form.register('descripcion')} />
            {errors.descripcion && (
              <p className="text-sm text-destructive mt-1">{errors.descripcion.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="tipo">Tipo</Label>
              <Select value={form.watch('tipo')} onValueChange={(v) => form.setValue('tipo', v as FormValues['tipo'])}>
                <SelectTrigger id="tipo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="FEDERAL">Federal</SelectItem>
                  <SelectItem value="ESTATAL">Estatal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="dependencia">Dependencia</Label>
              <Select
                value={String(form.watch('dependencia_id'))}
                onValueChange={(v) => form.setValue('dependencia_id', Number(v))}
              >
                <SelectTrigger id="dependencia">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {dependencias.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.siglas} — {d.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="monto">Monto maximo</Label>
              <Input id="monto" type="number" {...form.register('monto_maximo')} />
            </div>
            <div>
              <Label htmlFor="cobertura">Cobertura</Label>
              <Input id="cobertura" {...form.register('cobertura')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="vigencia_inicio">Vigencia inicio</Label>
              <Input id="vigencia_inicio" type="date" {...form.register('vigencia_inicio')} />
            </div>
            <div>
              <Label htmlFor="vigencia_fin">Vigencia fin</Label>
              <Input id="vigencia_fin" type="date" {...form.register('vigencia_fin')} />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={form.formState.isSubmitting}>
              Guardar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
