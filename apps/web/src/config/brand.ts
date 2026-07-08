export const KRESIS_BRAND = {
  productName: 'KRESIS',
  fullName: 'Sistema de Gestión de Recursos y Oportunidades Municipales',
  institution: 'Gobierno del Estado de Puebla',
  colors: {
    primary: '#2d6a4f',
    primaryLight: '#52b788',
    secondary: '#1b4332',
    accent: '#74c69d',
    surface: '#f0fdf4',
  },
  logoAlt: 'Escudo Puebla',
  tagline: 'Conectando municipios con oportunidades de desarrollo',
  assistantSuggestions: [
    '¿Qué programas federales están vigentes?',
    '¿Cómo registro una necesidad municipal?',
    'Plazos para integrar un expediente',
    '¿Qué documentos requiere un programa?',
    'Contacto de la dependencia estatal',
  ],
} as const;

export function getBrandCssVars(): Record<string, string> {
  const { colors } = KRESIS_BRAND;
  return {
    '--brand-primary': colors.primary,
    '--brand-primary-light': colors.primaryLight,
    '--brand-secondary': colors.secondary,
    '--brand-accent': colors.accent,
    '--brand-surface': colors.surface,
  };
}

export function getChartColors(): string[] {
  const { colors } = KRESIS_BRAND;
  return [colors.primary, colors.primaryLight, colors.secondary, colors.accent, '#38a169', '#d69e2e', '#e53e3e'];
}

export const RIESGO_COLORS: Record<string, string> = {
  VERDE: '#38a169',
  AMBAR: '#d69e2e',
  ROJO: '#e53e3e',
};
