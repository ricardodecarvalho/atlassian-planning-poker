import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import React from 'react';
import { useTranslation, LocaleContext } from './index';

describe('useTranslation', () => {
  it('t() returns correct string for default locale (en-US)', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.t('yourEstimate')).toBe('Your Estimate');
  });

  it('t() interpolates {value} in consensusReached', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.t('consensusReached', { value: '5' })).toBe('Consensus reached: 5 points');
  });

  it('t() interpolates {value} in voteAriaLabel', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.t('voteAriaLabel', { value: '13' })).toBe('Vote 13 story points');
  });

  it('plural() returns singular for n=1 in en', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.plural(1, 'vote', 'votes')).toBe('vote');
  });

  it('plural() returns plural for n=2 in en', () => {
    const { result } = renderHook(() => useTranslation());
    expect(result.current.plural(2, 'vote', 'votes')).toBe('votes');
  });

  it('plural() returns singular for n=1 in pt', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(LocaleContext.Provider, { value: 'pt-BR' }, children);
    const { result } = renderHook(() => useTranslation(), { wrapper });
    expect(result.current.plural(1, 'voto', 'votos')).toBe('voto');
  });

  it('plural() returns plural for n=2 in pt', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(LocaleContext.Provider, { value: 'pt-BR' }, children);
    const { result } = renderHook(() => useTranslation(), { wrapper });
    expect(result.current.plural(2, 'voto', 'votos')).toBe('votos');
  });

  it('locale from LocaleContext.Provider is respected', () => {
    const wrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(LocaleContext.Provider, { value: 'pt-BR' }, children);
    const { result } = renderHook(() => useTranslation(), { wrapper });
    expect(result.current.t('yourEstimate')).toBe('Sua Estimativa');
    expect(result.current.locale).toBe('pt-BR');
  });
});
