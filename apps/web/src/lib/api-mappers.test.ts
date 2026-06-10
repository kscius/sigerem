import { describe, expect, it } from 'vitest';
import { mapBuscadorResultado, mapUser, mapPrograma, snakeToCamel } from './api-mappers';

describe('api-mappers', () => {
  it('mapUser converts snake_case fields', () => {
    const user = mapUser({
      id: '1',
      username: 'admin',
      email: 'a@test.com',
      role: 'ADMIN',
      is_active: true,
      nombre_completo: 'Admin User',
      municipio_id: null,
    });
    expect(user.nombreCompleto).toBe('Admin User');
    expect(user.isActive).toBe(true);
    expect(user.role).toBe('ADMIN');
  });

  it('mapPrograma maps nested dependencia', () => {
    const p = mapPrograma({
      id: '10',
      nombre: 'Programa X',
      descripcion: 'Desc',
      tipo: 'FEDERAL',
      dependencia_id: 2,
      dependencia: { id: 2, nombre: 'SEDATU', siglas: 'SED', nivel: 'FEDERAL', activo: true },
      activo: true,
    });
    expect(p.dependencia?.siglas).toBe('SED');
  });

  it('mapBuscadorResultado maps flat buscador payload', () => {
    const r = mapBuscadorResultado({
      programaId: '6',
      nombre: 'Caminos Rurales',
      tipo: 'FEDERAL',
      dependencia: { id: 5, nombre: 'SICT', siglas: 'SICT', nivel: 'FEDERAL', activo: true },
      porcentaje: 42,
      categoriasCoincidentes: ['Infraestructura'],
      prioridadSugerida: 'ALTA',
    });
    expect(r.programaId).toBe('6');
    expect(r.programa.nombre).toBe('Caminos Rurales');
    expect(r.porcentaje).toBe(42);
  });

  it('snakeToCamel converts keys', () => {
    expect(snakeToCamel({ foo_bar: 1, nested_key: 'x' })).toEqual({
      fooBar: 1,
      nestedKey: 'x',
    });
  });
});
