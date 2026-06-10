import type { Rol } from '@/types';

export interface NavItem {
  path: string;
  label: string;
  roles: Rol[];
}

export const NAV_ITEMS: NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/programas', label: 'Catalogo de Programas', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/buscador', label: 'Buscador Inteligente', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/necesidades', label: 'Necesidades', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/reportes', label: 'Reportes Ciudadanos', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/expedientes', label: 'Expedientes Digitales', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/seguimiento', label: 'Seguimiento Estatal', roles: ['ESTATAL', 'ADMIN'] },
  { path: '/mapa', label: 'Mapa Territorial', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/asistente', label: 'Asistente Virtual', roles: ['MUNICIPAL', 'ESTATAL', 'ADMIN'] },
  { path: '/administracion', label: 'Administracion', roles: ['ADMIN'] },
];

export function navForRole(role: Rol | undefined): NavItem[] {
  if (!role) return [];
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}

export function canAccess(role: Rol | undefined, path: string): boolean {
  return navForRole(role).some((item) => path.startsWith(item.path));
}
