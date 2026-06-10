import { getBrandCssVars } from '@/config/brand';

export function applyBrandTheme(): void {
  const root = document.documentElement;
  for (const [key, value] of Object.entries(getBrandCssVars())) {
    root.style.setProperty(key, value);
  }
}
