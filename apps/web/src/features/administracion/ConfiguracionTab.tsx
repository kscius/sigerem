import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { ConfiguracionSistema } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { updateConfiguracion } from '@/lib/api';
import { toast } from 'sonner';

interface ConfiguracionTabProps {
  config: ConfiguracionSistema;
  onSaved: () => void;
}

type FormValues = {
  nombre_institucion: string;
  periodo_fiscal: string;
  plazo_alerta_estancado_dias: number;
  plazo_alerta_cierre_dias: number;
  asistente_disponibilidad: 'ACTIVO' | 'EN_MANTENIMIENTO';
  notif_expedientes: boolean;
  notif_reportes: boolean;
  notif_resumen: boolean;
  notif_vencimientos: boolean;
  umbral_necesidad_alta: number;
  umbral_avance_riesgo: number;
};

function toFormValues(config: ConfiguracionSistema): FormValues {
  return {
    nombre_institucion: config.nombreInstitucion,
    periodo_fiscal: config.periodoFiscal,
    plazo_alerta_estancado_dias: config.plazoAlertaEstancadoDias,
    plazo_alerta_cierre_dias: config.plazoAlertaCierreDias,
    asistente_disponibilidad: config.asistenteDisponibilidad,
    notif_expedientes: config.notificaciones.emailAlertasExpedientes,
    notif_reportes: config.notificaciones.emailAlertasReportes,
    notif_resumen: config.notificaciones.emailResumenSemanal,
    notif_vencimientos: config.notificaciones.notificarVencimientos,
    umbral_necesidad_alta: config.umbralPrioridad.necesidadPrioridadAlta,
    umbral_avance_riesgo: config.umbralPrioridad.avanceRiesgoBajo,
  };
}

export function ConfiguracionTab({ config, onSaved }: ConfiguracionTabProps) {
  const form = useForm<FormValues>({ defaultValues: toFormValues(config) });

  useEffect(() => {
    form.reset(toFormValues(config));
  }, [config, form]);

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await updateConfiguracion({
        nombre_institucion: values.nombre_institucion,
        periodo_fiscal: values.periodo_fiscal,
        plazo_alerta_estancado_dias: values.plazo_alerta_estancado_dias,
        plazo_alerta_cierre_dias: values.plazo_alerta_cierre_dias,
        asistente_disponibilidad: values.asistente_disponibilidad,
        notificaciones: {
          email_alertas_expedientes: values.notif_expedientes,
          email_alertas_reportes: values.notif_reportes,
          email_resumen_semanal: values.notif_resumen,
          notificar_vencimientos: values.notif_vencimientos,
        },
        umbral_prioridad: {
          necesidad_prioridad_alta: values.umbral_necesidad_alta,
          avance_riesgo_bajo: values.umbral_avance_riesgo,
        },
      });
      toast.success('Configuracion actualizada');
      onSaved();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error al guardar');
    }
  });

  return (
    <form onSubmit={onSubmit} className="max-w-lg space-y-6">
      <div className="space-y-4">
        <h3 className="text-sm font-semibold">Parametros generales</h3>
        <div>
          <Label htmlFor="inst">Nombre institucion</Label>
          <Input id="inst" {...form.register('nombre_institucion')} />
        </div>
        <div>
          <Label htmlFor="fiscal">Periodo fiscal</Label>
          <Input id="fiscal" {...form.register('periodo_fiscal')} placeholder="2026" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="estancado">Plazo alerta estancado (dias)</Label>
            <Input id="estancado" type="number" {...form.register('plazo_alerta_estancado_dias', { valueAsNumber: true })} />
          </div>
          <div>
            <Label htmlFor="cierre">Plazo alerta cierre (dias)</Label>
            <Input id="cierre" type="number" {...form.register('plazo_alerta_cierre_dias', { valueAsNumber: true })} />
          </div>
        </div>
        <div>
          <Label htmlFor="asistente">Disponibilidad asistente</Label>
          <Select
            value={form.watch('asistente_disponibilidad')}
            onValueChange={(v) => form.setValue('asistente_disponibilidad', v as 'ACTIVO' | 'EN_MANTENIMIENTO')}
          >
            <SelectTrigger id="asistente"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ACTIVO">Activo</SelectItem>
              <SelectItem value="EN_MANTENIMIENTO">En mantenimiento</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold">Umbrales de prioridad</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="umbral-necesidad">Prioridad alta necesidades (%)</Label>
            <Input id="umbral-necesidad" type="number" min={0} max={100} {...form.register('umbral_necesidad_alta', { valueAsNumber: true })} />
          </div>
          <div>
            <Label htmlFor="umbral-avance">Avance riesgo bajo (%)</Label>
            <Input id="umbral-avance" type="number" min={0} max={100} {...form.register('umbral_avance_riesgo', { valueAsNumber: true })} />
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t pt-4">
        <h3 className="text-sm font-semibold">Notificaciones</h3>
        <div className="space-y-3">
          {(
            [
              ['notif_expedientes', 'Alertas por expedientes estancados o en riesgo'],
              ['notif_reportes', 'Alertas por reportes ciudadanos pendientes'],
              ['notif_resumen', 'Resumen semanal por correo'],
              ['notif_vencimientos', 'Avisos de vencimiento de convocatorias'],
            ] as const
          ).map(([field, label]) => (
            <div key={field} className="flex items-center justify-between gap-4">
              <Label htmlFor={field} className="font-normal cursor-pointer">
                {label}
              </Label>
              <Switch
                id={field}
                checked={form.watch(field)}
                onCheckedChange={(v) => form.setValue(field, v)}
              />
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" disabled={form.formState.isSubmitting}>Guardar configuracion</Button>
    </form>
  );
}
