import { useState } from 'react';
import { Copy, KeyRound, Plus } from 'lucide-react';
import type { AdminUsuario, Municipio, Dependencia } from '@/types';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { UsuarioFormModal } from './UsuarioFormModal';
import { deleteAdminUsuario, resetUsuarioPassword, toggleUsuarioActivo } from '@/lib/api';
import { toast } from 'sonner';

interface UsuariosTabProps {
  usuarios: AdminUsuario[];
  municipios: Municipio[];
  dependencias: Dependencia[];
  onRefresh: () => void;
}

export function UsuariosTab({ usuarios, municipios, dependencias, onRefresh }: UsuariosTabProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editUser, setEditUser] = useState<AdminUsuario | null>(null);
  const [resetUserId, setResetUserId] = useState<string | null>(null);
  const [toggleUserId, setToggleUserId] = useState<string | null>(null);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [tempPasswordOpen, setTempPasswordOpen] = useState(false);

  const handleToggle = async (id: string) => {
    try {
      await toggleUsuarioActivo(id);
      toast.success('Estatus actualizado');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  const handleResetPassword = async () => {
    if (!resetUserId) return;
    try {
      const { passwordTemporal } = await resetUsuarioPassword(resetUserId);
      setResetUserId(null);
      setTempPassword(passwordTemporal);
      setTempPasswordOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al restablecer contraseña');
    }
  };

  const handleCopyPassword = async () => {
    if (!tempPassword) return;
    await navigator.clipboard.writeText(tempPassword);
    toast.success('Contraseña copiada');
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAdminUsuario(id);
      toast.success('Usuario eliminado');
      onRefresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button size="sm" onClick={() => { setEditUser(null); setFormOpen(true); }}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo usuario
        </Button>
      </div>
      <div className="rounded-md border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Usuario</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Rol</TableHead>
              <TableHead>Municipio / Dep.</TableHead>
              <TableHead>Activo</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {usuarios.map((u) => (
              <TableRow key={u.id}>
                <TableCell>{u.nombreCompleto ?? u.username}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell><Badge>{u.role}</Badge></TableCell>
                <TableCell>{u.municipioNombre ?? u.dependenciaNombre ?? '—'}</TableCell>
                <TableCell>
                  <Badge variant={u.isActive ? 'default' : 'secondary'}>{u.isActive ? 'Si' : 'No'}</Badge>
                </TableCell>
                <TableCell className="space-x-1">
                  <Button size="sm" variant="ghost" onClick={() => { setEditUser(u); setFormOpen(true); }}>
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    title="Restablecer contraseña"
                    aria-label="Restablecer contraseña"
                    onClick={() => setResetUserId(u.id)}
                  >
                    <KeyRound className="h-4 w-4" />
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => setToggleUserId(u.id)}>
                    Toggle activo
                  </Button>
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
                        <AlertDialogAction onClick={() => void handleDelete(u.id)}>Eliminar</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <UsuarioFormModal
        open={formOpen}
        onOpenChange={setFormOpen}
        usuario={editUser}
        municipios={municipios}
        dependencias={dependencias}
        onSaved={onRefresh}
      />

      <AlertDialog open={!!toggleUserId} onOpenChange={(open) => !open && setToggleUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Cambiar el estatus activo de este usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              El usuario no podra iniciar sesion mientras este inactivo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (toggleUserId) void handleToggle(toggleUserId);
                setToggleUserId(null);
              }}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!resetUserId} onOpenChange={(open) => !open && setResetUserId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Restablecer la contraseña de este usuario?</AlertDialogTitle>
            <AlertDialogDescription>
              Se generará una contraseña temporal que deberá compartirse con el usuario de forma segura.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void handleResetPassword()}>Restablecer</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={tempPasswordOpen} onOpenChange={setTempPasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contraseña temporal</DialogTitle>
            <DialogDescription className="sr-only">
              Contraseña temporal generada para el usuario.
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Comparta esta contraseña con el usuario. Deberá cambiarla en su primer inicio de sesión.
          </p>
          <div className="rounded-md border bg-muted px-4 py-3 font-mono text-sm select-all">
            {tempPassword}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => void handleCopyPassword()}>
              <Copy className="h-4 w-4 mr-2" />
              Copiar
            </Button>
            <Button onClick={() => setTempPasswordOpen(false)}>Cerrar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
