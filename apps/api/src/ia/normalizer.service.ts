import { Injectable } from '@nestjs/common';

const STOPWORDS = new Set([
  'el', 'la', 'de', 'que', 'y', 'en', 'un', 'una', 'los', 'las', 'del', 'al', 'por', 'con',
  'para', 'es', 'se', 'su', 'sus', 'lo', 'como', 'mas', 'pero', 'muy', 'sin', 'sobre',
]);

@Injectable()
export class NormalizerService {
  normalize(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  tokenize(text: string): string[] {
    const normalized = this.normalize(text);
    return normalized
      .split(/[^a-z0-9]+/)
      .map((t) => this.lematizeBasic(t))
      .filter((t) => t.length > 2 && !STOPWORDS.has(t));
  }

  lematizeBasic(token: string): string {
    if (token.endsWith('cion')) return token;
    if (token.endsWith('ando')) return token.slice(0, -4) + 'ar';
    if (token.endsWith('iendo')) return token.slice(0, -5) + 'er';
    if (token.endsWith('ado')) return token.slice(0, -3) + 'ar';
    if (token.endsWith('ido')) return token.slice(0, -3) + 'er';
    return token;
  }
}
