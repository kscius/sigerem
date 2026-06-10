import { useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline, Tooltip } from 'react-leaflet';
import type { CorredorPrioritario, MunicipioMapa, NivelRezago, IndicadorRiesgo } from '@/types';
import { riesgoColor } from '@/lib/format';
import { MunicipioPopupContent } from './MunicipioPopup';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import 'leaflet/dist/leaflet.css';

const PUEBLA_CENTER: [number, number] = [19.0414, -98.2063];

interface MapaTerritorialProps {
  municipios: MunicipioMapa[];
  corredores?: CorredorPrioritario[];
}

export function MapaTerritorial({ municipios, corredores = [] }: MapaTerritorialProps) {
  const [filtroRezago, setFiltroRezago] = useState<string>('TODOS');
  const [filtroRiesgo, setFiltroRiesgo] = useState<string>('TODOS');
  const [mostrarCorredores, setMostrarCorredores] = useState(true);

  const filtered = useMemo(() => {
    return municipios.filter((m) => {
      if (filtroRezago !== 'TODOS' && m.nivelRezago !== filtroRezago) return false;
      if (filtroRiesgo !== 'TODOS' && m.indicadorRiesgo !== filtroRiesgo) return false;
      return m.latitud != null && m.longitud != null;
    });
  }, [municipios, filtroRezago, filtroRiesgo]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-4 items-end">
        <div>
          <Label htmlFor="filtro-rezago">Nivel de rezago</Label>
          <Select value={filtroRezago} onValueChange={setFiltroRezago}>
            <SelectTrigger id="filtro-rezago" className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos</SelectItem>
              {(['MUY_BAJO', 'BAJO', 'MEDIO', 'ALTO', 'MUY_ALTO'] as NivelRezago[]).map((n) => (
                <SelectItem key={n} value={n}>
                  {n.replace(/_/g, ' ')}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="filtro-riesgo">Indicador de riesgo</Label>
          <Select value={filtroRiesgo} onValueChange={setFiltroRiesgo}>
            <SelectTrigger id="filtro-riesgo" className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="TODOS">Todos</SelectItem>
              {(['VERDE', 'AMBAR', 'ROJO'] as IndicadorRiesgo[]).map((r) => (
                <SelectItem key={r} value={r}>
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        {corredores.length > 0 && (
          <div className="flex items-center gap-2 pb-1">
            <Switch
              id="corredores"
              checked={mostrarCorredores}
              onCheckedChange={setMostrarCorredores}
              aria-label="Mostrar corredores prioritarios"
            />
            <Label htmlFor="corredores" className="cursor-pointer">
              Corredores prioritarios
            </Label>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-4 text-xs mb-2">
        {(['VERDE', 'AMBAR', 'ROJO'] as IndicadorRiesgo[]).map((r) => (
          <span key={r} className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-full" style={{ backgroundColor: riesgoColor(r) }} />
            {r}
          </span>
        ))}
        {mostrarCorredores &&
          corredores.map((c) => (
            <span key={c.id} className="flex items-center gap-1">
              <span className="h-0.5 w-4 rounded" style={{ backgroundColor: c.color }} />
              {c.nombre}
            </span>
          ))}
      </div>

      <div className="h-[500px] rounded-lg border overflow-hidden z-0">
        <MapContainer center={PUEBLA_CENTER} zoom={8} className="h-full w-full" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {mostrarCorredores &&
            corredores.map((c) => (
              <Polyline
                key={c.id}
                positions={c.puntos}
                pathOptions={{ color: c.color, weight: 4, opacity: 0.85, dashArray: '8 6' }}
              >
                <Tooltip sticky>{c.nombre}</Tooltip>
              </Polyline>
            ))}
          {filtered.map((m) => (
            <CircleMarker
              key={m.id}
              center={[m.latitud!, m.longitud!]}
              radius={Math.max(6, Math.min(20, m.numExpedientes + 4))}
              pathOptions={{
                color: riesgoColor(m.indicadorRiesgo),
                fillColor: riesgoColor(m.indicadorRiesgo),
                fillOpacity: 0.7,
              }}
            >
              <Popup>
                <MunicipioPopupContent municipio={m} />
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
