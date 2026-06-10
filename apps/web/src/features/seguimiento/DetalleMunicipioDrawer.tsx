import { useCallback } from 'react';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { fetchSeguimientoMunicipio } from '@/lib/api';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { EXPEDIENTE_ESTATUS_LABELS, formatPercent } from '@/lib/format';
import { Badge } from '@/components/ui/badge';

interface DetalleMunicipioDrawerProps {
  municipioId: string | null;
  municipioNombre?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DetalleMunicipioDrawer({
  municipioId,
  municipioNombre,
  open,
  onOpenChange,
}: DetalleMunicipioDrawerProps) {
  const loader = useCallback(
    () => (municipioId ? fetchSeguimientoMunicipio(municipioId) : Promise.resolve([])),
    [municipioId],
  );
  const { data, loading, error, reload } = useAsyncData(loader, [municipioId]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="overflow-y-auto sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>{municipioNombre ?? 'Detalle municipio'}</SheetTitle>
        </SheetHeader>
        <div className="mt-6">
          <PageState loading={loading} error={error} onRetry={reload}>
            {data && (
              <div className="space-y-4">
                {data.length === 0 && (
                  <p className="text-sm text-muted-foreground">Sin expedientes activos.</p>
                )}
                {data.map((exp) => (
                  <div key={exp.id} className="rounded-md border p-3 text-sm space-y-1">
                    <p className="font-mono font-medium">{exp.folio}</p>
                    <p>{exp.programa?.nombre}</p>
                    <div className="flex gap-2">
                      <Badge variant="secondary">{EXPEDIENTE_ESTATUS_LABELS[exp.estatus]}</Badge>
                      <span>{formatPercent(exp.porcentajeAvance)}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </PageState>
        </div>
      </SheetContent>
    </Sheet>
  );
}
