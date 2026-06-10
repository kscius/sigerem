import { describe, expect, it } from 'vitest';
import { normalizeSearchText, tokenizeSearchText } from './normalizer';

describe('normalizer', () => {
  it('removes accents and lowercases', () => {
    expect(normalizeSearchText('  Pavimentación  ')).toBe('pavimentacion');
  });

  it('tokenizes and drops stopwords', () => {
    const tokens = tokenizeSearchText('la pavimentacion de la calle principal');
    expect(tokens).toContain('pavimentacion');
    expect(tokens).not.toContain('la');
    expect(tokens).not.toContain('de');
  });
});
