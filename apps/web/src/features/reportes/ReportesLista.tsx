import type { ReporteCiudadano } from '@/types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/format';

interface ReportesListaProps {
  reportes: ReporteCiudadano[];
  onAtender: (id: string) => void;
  onVerDetalle: (reporte: ReporteCiudadano) => void;
}

export function ReportesLista({ reportes, onAtender, onVerDetalle }: ReportesListaProps) {
  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Descripcion</TableHead>
            <TableHead>Categoria</TableHead>
            <TableHead>Prioridad</TableHead>
            <TableHead>Estatus</TableHead>
            <TableHead>Fecha</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {reportes.map((r) => (
            <TableRow key={r.id}>
              <TableCell className="max-w-[200px] truncate">{r.descripcion}</TableCell>
              <TableCell>{r.categoria?.nombre ?? '—'}</TableCell>
              <TableCell>{r.prioridad ?? '—'}</TableCell>
              <TableCell>
                <Badge variant="secondary">{r.estatus}</Badge>
              </TableCell>
              <TableCell>{formatDate(r.fechaReporte)}</TableCell>
              <TableCell className="space-x-1">
                <Button size="sm" variant="ghost" onClick={() => onVerDetalle(r)}>
                  Ver
                </Button>
                {r.estatus !== 'ATENDIDO' && r.estatus !== 'CERRADO' && (
                  <Button size="sm" variant="outline" onClick={() => onAtender(r.id)}>
                    Atender
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
