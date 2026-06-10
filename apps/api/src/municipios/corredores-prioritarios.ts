/** Rutas prioritarias de desarrollo territorial en Puebla (waypoints por nombre de municipio). */
export const CORREDORES_DEFINICION = [
  {
    id: 'metropolitano',
    nombre: 'Corredor Metropolitano',
    descripcion: 'Eje Puebla — Cholula — Atlixco',
    color: '#2563eb',
    municipios: ['Puebla', 'San Pedro Cholula', 'Atlixco'],
  },
  {
    id: 'sur-tehuacan',
    nombre: 'Corredor Sur — Tehuacán',
    descripcion: 'Eje Atlixco — Tehuacán',
    color: '#dc2626',
    municipios: ['Atlixco', 'Tehuacán'],
  },
  {
    id: 'sierra-norte',
    nombre: 'Corredor Sierra Norte',
    descripcion: 'Eje Huauchinango — Teziutlán — Zacatlán',
    color: '#16a34a',
    municipios: ['Huauchinango', 'Teziutlán', 'Zacatlán'],
  },
] as const;

export type CorredorDef = (typeof CORREDORES_DEFINICION)[number];

export function buildCorredores(
  coordsByNombre: Map<string, { lat: number; lng: number }>,
): Array<{
  id: string;
  nombre: string;
  descripcion: string;
  color: string;
  puntos: Array<[number, number]>;
}> {
  return CORREDORES_DEFINICION.map((def) => {
    const puntos: Array<[number, number]> = [];
    for (const nombre of def.municipios) {
      const c = coordsByNombre.get(nombre);
      if (c) puntos.push([c.lat, c.lng]);
    }
    return {
      id: def.id,
      nombre: def.nombre,
      descripcion: def.descripcion,
      color: def.color,
      puntos,
    };
  }).filter((c) => c.puntos.length >= 2);
}
