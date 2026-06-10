import { describe, expect, it } from 'vitest';
import { canAccess, navForRole } from './access';

describe('access', () => {
  it('navForRole returns items for each role', () => {
    expect(navForRole('ADMIN').length).toBeGreaterThan(navForRole('MUNICIPAL').length);
    expect(navForRole('ESTATAL').some((i) => i.path === '/seguimiento')).toBe(true);
    expect(navForRole('MUNICIPAL').some((i) => i.path === '/seguimiento')).toBe(false);
  });

  it('canAccess blocks admin routes for municipal', () => {
    expect(canAccess('MUNICIPAL', '/dashboard')).toBe(true);
    expect(canAccess('MUNICIPAL', '/administracion')).toBe(false);
    expect(canAccess('ADMIN', '/administracion')).toBe(true);
  });

  it('canAccess allows nested paths', () => {
    expect(canAccess('MUNICIPAL', '/expedientes/123')).toBe(true);
    expect(canAccess('MUNICIPAL', '/programas/abc')).toBe(true);
  });
});
