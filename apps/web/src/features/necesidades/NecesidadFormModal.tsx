import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Categoria, Municipio, Necesidad } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createNecesidad, updateNecesidad } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  titulo: z.string().min(3, 'El título debe tener al menos 3 caracteres'),
  descripcion: z.string().min(10, 'La descripción debe tener al menos 10 caracteres'),
  categoria_id: z.coerce.number().min(1, 'Seleccione una categoría'),
  municipio_id: z.string().min(1, 'Seleccione un municipio'),
  ubicacion_detalle: z.string().optional(),
  prioridad: z.enum(['BAJA', 'MEDIA', 'ALTA'], { message: 'Seleccione una prioridad' }),
  notas: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface NecesidadFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  necesidad?: Necesidad | null;
  categorias: Categoria[];
  municipios: Municipio[];
  defaultValues?: Partial<FormValues>;
  onSaved: () => void;
}

export function NecesidadFormModal({
  open,
  onOpenChange,
  necesidad,
  categorias,
  municipios,
  defaultValues,
  onSaved,
}: NecesidadFormModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: {
      prioridad: 'MEDIA',
      municipio_id: municipios[0]?.id ?? '',
      categoria_id: categorias[0]?.id ?? 1,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (necesidad) {
      form.reset({
        titulo: necesidad.titulo,
        descripcion: necesidad.descripcion,
        categoria_id: necesidad.categoriaId,
        municipio_id: necesidad.municipioId,
        ubicacion_detalle: necesidad.ubicacionDetalle ?? '',
        prioridad: necesidad.prioridad,
        notas: necesidad.notas ?? '',
      });
      return;
    }
    form.reset({
      titulo: '',
      descripcion: '',
      prioridad: 'MEDIA',
      categoria_id: categorias[0]?.id ?? 1,
      municipio_id: defaultValues?.municipio_id ?? municipios[0]?.id ?? '',
      ubicacion_detalle: '',
      notas: '',
      ...defaultValues,
    });
  }, [necesidad, municipios, categorias, defaultValues, form, open]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (necesidad) await updateNecesidad(necesidad.id, values);
      else await createNecesidad(values);
      toast.success(necesidad ? 'Necesidad actualizada' : 'Necesidad registrada');
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar');
    }
  });

  const { errors } = form.formState;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{necesidad ? 'Editar necesidad' : 'Nueva necesidad'}</DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para registrar o editar una necesidad comunitaria.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="titulo">Titulo</Label>
            <Input id="titulo" {...form.register('titulo')} />
            {errors.titulo && (
              <p className="text-sm text-destructive mt-1">{errors.titulo.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="descripcion">Descripcion</Label>
            <Textarea id="descripcion" rows={4} {...form.register('descripcion')} />
            {errors.descripcion && (
              <p className="text-sm text-destructive mt-1">{errors.descripcion.message}</p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="categoria">Categoria</Label>
              <Select
                value={String(form.watch('categoria_id'))}
                onValueChange={(v) => form.setValue('categoria_id', Number(v), { shouldValidate: true })}
              >
                <SelectTrigger id="categoria">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {categorias.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.nombre}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoria_id && (
                <p className="text-sm text-destructive mt-1">{errors.categoria_id.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="prioridad">Prioridad</Label>
              <Select
                value={form.watch('prioridad')}
                onValueChange={(v) =>
                  form.setValue('prioridad', v as FormValues['prioridad'], { shouldValidate: true })
                }
              >
                <SelectTrigger id="prioridad">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BAJA">Baja</SelectItem>
                  <SelectItem value="MEDIA">Media</SelectItem>
                  <SelectItem value="ALTA">Alta</SelectItem>
                </SelectContent>
              </Select>
              {errors.prioridad && (
                <p className="text-sm text-destructive mt-1">{errors.prioridad.message}</p>
              )}
            </div>
          </div>
          <div>
            <Label htmlFor="municipio">Municipio</Label>
            <Select
              value={form.watch('municipio_id')}
              onValueChange={(v) => form.setValue('municipio_id', v, { shouldValidate: true })}
            >
              <SelectTrigger id="municipio">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {municipios.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.municipio_id && (
              <p className="text-sm text-destructive mt-1">{errors.municipio_id.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="ubicacion">Ubicacion detalle</Label>
            <Input id="ubicacion" {...form.register('ubicacion_detalle')} />
          </div>
          <div>
            <Label htmlFor="notas">Notas</Label>
            <Textarea id="notas" rows={2} {...form.register('notas')} />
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
