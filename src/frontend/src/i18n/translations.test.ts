import { describe, it, expect } from 'vitest';
import { getTranslations } from './translations';

describe('getTranslations', () => {
  it('returns English dict for en-US', () => {
    const dict = getTranslations('en-US');
    expect(dict.yourEstimate).toBe('Your Estimate');
    expect(dict.noVotesYet).toBe('No votes yet. Be the first to estimate!');
  });

  it('returns Portuguese dict for pt-BR', () => {
    const dict = getTranslations('pt-BR');
    expect(dict.yourEstimate).toBe('Sua Estimativa');
    expect(dict.noVotesYet).toBe('Nenhum voto ainda. Seja o primeiro a estimar!');
  });

  it('returns Portuguese dict for pt-PT (prefix normalization)', () => {
    const dict = getTranslations('pt-PT');
    expect(dict.yourEstimate).toBe('Sua Estimativa');
  });

  it('falls back to English for unknown locale fr-FR', () => {
    const dict = getTranslations('fr-FR');
    expect(dict.yourEstimate).toBe('Your Estimate');
  });

  it('consensusReached contains {value} placeholder in both locales', () => {
    expect(getTranslations('en-US').consensusReached).toContain('{value}');
    expect(getTranslations('pt-BR').consensusReached).toContain('{value}');
  });

  it('yourEstimate is correct in each locale', () => {
    expect(getTranslations('en-US').yourEstimate).toBe('Your Estimate');
    expect(getTranslations('pt-BR').yourEstimate).toBe('Sua Estimativa');
  });
});
