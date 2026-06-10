import { useCallback } from 'react';
import { useAuth } from '@/app/AuthProvider';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  fetchDashboardGraficos,
  fetchDashboardResumen,
  fetchMunicipiosPrioritarios,
} from '@/lib/api';
import { DashboardExportActions } from './DashboardExportActions';
import { DashboardKPIs } from './DashboardKPIs';
import { ExpedientesPorEstatusChart } from './ExpedientesPorEstatusChart';
import { MunicipiosPrioritariosTable } from './MunicipiosPrioritariosTable';
import { ProgramasPorDependenciaChart } from './ProgramasPorDependenciaChart';
import { UrgenciasWidget } from './UrgenciasWidget';

export function DashboardPage() {
  const { user } = useAuth();
  const showPrioritarios = user?.role === 'ESTATAL' || user?.role === 'ADMIN';

  const resumenLoader = useCallback(() => fetchDashboardResumen(), []);
  const graficosLoader = useCallback(() => fetchDashboardGraficos(), []);
  const prioritariosLoader = useCallback(
    () => (showPrioritarios ? fetchMunicipiosPrioritarios() : Promise.resolve([])),
    [showPrioritarios],
  );

  const resumen = useAsyncData(resumenLoader, []);
  const graficos = useAsyncData(graficosLoader, []);
  const prioritarios = useAsyncData(prioritariosLoader, [showPrioritarios]);

  const loading = resumen.loading;
  const error = resumen.error;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard ejecutivo</h2>
          <p className="text-muted-foreground">
            Bienvenido, {user?.nombreCompleto ?? user?.email} ({user?.role})
          </p>
        </div>
        <DashboardExportActions />
      </div>

      <PageState loading={loading} error={error} onRetry={resumen.reload}>
        <DashboardKPIs data={resumen.data} loading={loading} />

        <div className="grid gap-4 lg:grid-cols-2">
          {!graficos.error && graficos.data && (
            <>
              <ProgramasPorDependenciaChart data={graficos.data.programasPorDependencia} />
              <ExpedientesPorEstatusChart
                data={
                  graficos.data.expedientesPorEstatus.length
                    ? graficos.data.expedientesPorEstatus
                    : resumen.data?.expedientesPorEstatus.map((r) => ({
                        estatus: r.estatus,
                        total: r.total,
                      })) ?? []
                }
              />
            </>
          )}
        </div>

        {!graficos.error && graficos.data && (
          <UrgenciasWidget
            critica={graficos.data.urgencias.CRITICA}
            alta={graficos.data.urgencias.ALTA}
            moderada={graficos.data.urgencias.MODERADA}
          />
        )}

        {showPrioritarios && !prioritarios.error && (
          <MunicipiosPrioritariosTable data={prioritarios.data ?? []} />
        )}
      </PageState>
    </div>
  );
}
