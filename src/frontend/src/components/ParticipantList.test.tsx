import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ParticipantList } from './ParticipantList';
import { LocaleContext } from '../i18n';
import type { Vote } from '../types';

function makeVote(overrides: Partial<Vote> & Pick<Vote, 'accountId'>): Vote {
  return {
    displayName: 'User',
    value: null,
    hasVoted: false,
    ...overrides,
  };
}

describe('ParticipantList', () => {
  it('shows noVotesYet message when votes are empty', () => {
    render(<ParticipantList votes={{}} revealed={false} currentAccountId="user-1" />);
    expect(screen.getByText('No votes yet. Be the first to estimate!')).toBeInTheDocument();
  });

  it('shows waiting badge when hasVoted=false', () => {
    const votes = { 'user-1': makeVote({ accountId: 'user-1', hasVoted: false }) };
    render(<ParticipantList votes={votes} revealed={false} currentAccountId="other" />);
    expect(screen.getByText('Waiting…')).toBeInTheDocument();
  });

  it('shows voted badge when hasVoted=true and not revealed', () => {
    const votes = { 'user-1': makeVote({ accountId: 'user-1', hasVoted: true, value: 5 }) };
    render(<ParticipantList votes={votes} revealed={false} currentAccountId="other" />);
    expect(screen.getByText('Voted')).toBeInTheDocument();
  });

  it('shows (you) next to the current user', () => {
    const votes = {
      'user-1': makeVote({ accountId: 'user-1', displayName: 'Alice', hasVoted: false }),
    };
    render(<ParticipantList votes={votes} revealed={false} currentAccountId="user-1" />);
    expect(screen.getByText('(you)')).toBeInTheDocument();
  });

  it('shows vote value badge when revealed and hasVoted=true', () => {
    const votes = { 'user-1': makeVote({ accountId: 'user-1', hasVoted: true, value: 8 }) };
    render(<ParticipantList votes={votes} revealed={true} currentAccountId="other" />);
    expect(screen.getByText('8')).toBeInTheDocument();
  });

  it('shows Portuguese texts when locale is pt-BR', () => {
    const votes = { 'user-1': makeVote({ accountId: 'user-1', hasVoted: false }) };
    render(
      <LocaleContext.Provider value="pt-BR">
        <ParticipantList votes={votes} revealed={false} currentAccountId="other" />
      </LocaleContext.Provider>,
    );
    expect(screen.getByText('Aguardando…')).toBeInTheDocument();
  });
});
