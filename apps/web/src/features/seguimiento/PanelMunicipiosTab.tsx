import type { PanelMunicipio } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPercent, riesgoColor } from '@/lib/format';

interface PanelMunicipiosTabProps {
  panel: PanelMunicipio[];
  onSelectMunicipio: (id: string) => void;
}

export function PanelMunicipiosTab({ panel, onSelectMunicipio }: PanelMunicipiosTabProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Municipio</TableHead>
            <TableHead className="text-right">Expedientes</TableHead>
            <TableHead className="text-right">Avance</TableHead>
            <TableHead className="text-right">Alertas</TableHead>
            <TableHead>Asesor</TableHead>
            <TableHead>Riesgo</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {panel.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                Ningun municipio coincide con los filtros.
              </TableCell>
            </TableRow>
          ) : (
            panel.map((row) => (
              <TableRow key={row.municipioId}>
                <TableCell className="font-medium">{row.municipioNombre}</TableCell>
                <TableCell className="text-right">{row.numExpedientes}</TableCell>
                <TableCell className="text-right">{formatPercent(row.porcentajeAvancePromedio)}</TableCell>
                <TableCell className="text-right">
                  {row.alertasActivas > 0 && <Badge variant="destructive">{row.alertasActivas}</Badge>}
                </TableCell>
                <TableCell>{row.asesorNombre ?? '—'}</TableCell>
                <TableCell>
                  {row.indicadorRiesgo && (
                    <span
                      className="inline-block h-3 w-3 rounded-full"
                      style={{ backgroundColor: riesgoColor(row.indicadorRiesgo) }}
                      aria-label={row.indicadorRiesgo}
                    />
                  )}
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="ghost" onClick={() => onSelectMunicipio(row.municipioId)}>
                    Detalle
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
