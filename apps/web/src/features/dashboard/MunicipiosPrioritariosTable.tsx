import type { MunicipioPrioritario } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatPercent } from '@/lib/format';

interface Props {
  data: MunicipioPrioritario[];
}

export function MunicipiosPrioritariosTable({ data }: Props) {
  if (!data.length) return null;
  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Municipios prioritarios</CardTitle></CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Municipio</TableHead>
              <TableHead>Rezago</TableHead>
              <TableHead>Expedientes</TableHead>
              <TableHead>Avance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((m) => (
              <TableRow key={m.municipioId}>
                <TableCell className="font-medium">{m.nombre}</TableCell>
                <TableCell><StatusBadge value={m.nivelRezago} /></TableCell>
                <TableCell>{m.expedientesActivos}</TableCell>
                <TableCell>{formatPercent(m.porcentajeAvance)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
