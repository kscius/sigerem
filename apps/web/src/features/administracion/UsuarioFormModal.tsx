import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { AdminUsuario, Dependencia, Municipio } from '@/types';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createAdminUsuario, updateAdminUsuario } from '@/lib/api';
import { toast } from 'sonner';

const schema = z.object({
  username: z.string().min(3),
  email: z.string().email(),
  password: z.string().min(6).optional(),
  nombre_completo: z.string().optional(),
  rol: z.enum(['MUNICIPAL', 'ESTATAL', 'ADMIN']),
  municipio_id: z.string().optional(),
  dependencia_id: z.coerce.number().optional(),
});

type FormValues = z.infer<typeof schema>;

interface UsuarioFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  usuario?: AdminUsuario | null;
  municipios: Municipio[];
  dependencias: Dependencia[];
  onSaved: () => void;
}

export function UsuarioFormModal({
  open,
  onOpenChange,
  usuario,
  municipios,
  dependencias,
  onSaved,
}: UsuarioFormModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(schema) as never,
    defaultValues: { rol: 'MUNICIPAL' },
  });

  useEffect(() => {
    if (usuario) {
      form.reset({
        username: usuario.username,
        email: usuario.email,
        nombre_completo: usuario.nombreCompleto ?? '',
        rol: usuario.role,
        municipio_id: usuario.municipioId ?? undefined,
        dependencia_id: usuario.dependenciaId ?? undefined,
      });
    } else {
      form.reset({ rol: 'MUNICIPAL' });
    }
  }, [usuario, form, open]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      if (usuario) {
        const { password, ...rest } = values;
        await updateAdminUsuario(usuario.id, password ? values : rest);
      } else {
        if (!values.password) {
          toast.error('La contrasena es requerida');
          return;
        }
        await createAdminUsuario({ ...values, password: values.password! });
      }
      toast.success(usuario ? 'Usuario actualizado' : 'Usuario creado');
      onOpenChange(false);
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar');
    }
  });

  const role = form.watch('rol');
  const { errors } = form.formState;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{usuario ? 'Editar usuario' : 'Nuevo usuario'}</DialogTitle>
          <DialogDescription className="sr-only">
            Formulario para crear o editar un usuario del sistema.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input id="username" {...form.register('username')} />
            {errors.username && (
              <p className="text-sm text-destructive mt-1">{errors.username.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...form.register('email')} />
            {errors.email && (
              <p className="text-sm text-destructive mt-1">{errors.email.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="password">{usuario ? 'Nueva contrasena (opcional)' : 'Contrasena'}</Label>
            <Input id="password" type="password" {...form.register('password')} />
            {errors.password && (
              <p className="text-sm text-destructive mt-1">{errors.password.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="nombre">Nombre completo</Label>
            <Input id="nombre" {...form.register('nombre_completo')} />
          </div>
          <div>
            <Label htmlFor="role">Rol</Label>
            <Select value={role} onValueChange={(v) => form.setValue('rol', v as FormValues['rol'])}>
              <SelectTrigger id="role"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="MUNICIPAL">Municipal</SelectItem>
                <SelectItem value="ESTATAL">Estatal</SelectItem>
                <SelectItem value="ADMIN">Admin</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {role === 'MUNICIPAL' && (
            <div>
              <Label htmlFor="mun">Municipio</Label>
              <Select value={form.watch('municipio_id') ?? ''} onValueChange={(v) => form.setValue('municipio_id', v)}>
                <SelectTrigger id="mun"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {municipios.map((m) => (
                    <SelectItem key={m.id} value={m.id}>{m.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          {role === 'ESTATAL' && (
            <div>
              <Label htmlFor="dep">Dependencia</Label>
              <Select
                value={String(form.watch('dependencia_id') ?? '')}
                onValueChange={(v) => form.setValue('dependencia_id', Number(v))}
              >
                <SelectTrigger id="dep"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {dependencias.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>{d.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button type="submit">Guardar</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
