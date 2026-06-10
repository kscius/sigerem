import { NormalizerService } from './normalizer.service';

describe('NormalizerService', () => {
  const service = new NormalizerService();

  it('normaliza minusculas y acentos', () => {
    expect(service.normalize('Pavimentación de CALLE')).toBe('pavimentacion de calle');
  });

  it('elimina stopwords al tokenizar', () => {
    const tokens = service.tokenize('la pavimentacion de la calle principal');
    expect(tokens).toContain('pavimentacion');
    expect(tokens).not.toContain('la');
    expect(tokens).not.toContain('de');
  });

  it('filtra tokens cortos', () => {
    const tokens = service.tokenize('el agua y luz');
    expect(tokens.every((t) => t.length > 2)).toBe(true);
  });
});
