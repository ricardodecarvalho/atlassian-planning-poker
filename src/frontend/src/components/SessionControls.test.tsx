import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionControls } from './SessionControls';
import type { Session, Vote } from '../types';

function makeVote(accountId: string, value: Vote['value'], hasVoted: boolean): Vote {
  return { accountId, displayName: accountId, value, hasVoted };
}

function makeSession(overrides: Partial<Session> = {}): Session {
  return {
    issueId: 'TEST-1',
    votes: {},
    revealed: false,
    updatedAt: Date.now(),
    ...overrides,
  };
}

describe('SessionControls', () => {
  it('Reveal button is disabled when there are no votes', () => {
    render(
      <SessionControls session={makeSession()} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText(/Reveal Votes/)).toBeDisabled();
  });

  it('shows "Waiting for 1 more vote" (singular) when 1 participant has not voted', () => {
    const session = makeSession({
      votes: {
        u1: makeVote('u1', 5, true),
        u2: makeVote('u2', null, false),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText('Waiting for 1 more vote')).toBeInTheDocument();
  });

  it('shows "Waiting for 2 more votes" (plural) when 2 participants have not voted', () => {
    const session = makeSession({
      votes: {
        u1: makeVote('u1', 5, true),
        u2: makeVote('u2', null, false),
        u3: makeVote('u3', null, false),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText('Waiting for 2 more votes')).toBeInTheDocument();
  });

  it('Reveal button is enabled when all participants have voted', () => {
    const session = makeSession({
      votes: {
        u1: makeVote('u1', 5, true),
        u2: makeVote('u2', 8, true),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText(/Reveal Votes/)).not.toBeDisabled();
  });

  it('shows Results panel with correct avg/min/max after reveal ([3,5,5] → 4.3, 3, 5)', () => {
    const session = makeSession({
      revealed: true,
      votes: {
        u1: makeVote('u1', 3, true),
        u2: makeVote('u2', 5, true),
        u3: makeVote('u3', 5, true),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText('4.3')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('shows consensus banner when all numeric votes are equal [5,5,5]', () => {
    const session = makeSession({
      revealed: true,
      votes: {
        u1: makeVote('u1', 5, true),
        u2: makeVote('u2', 5, true),
        u3: makeVote('u3', 5, true),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText('Consensus reached: 5 points')).toBeInTheDocument();
  });

  it('shows "-" for all stats when only non-numeric votes exist (?, ☕)', () => {
    const session = makeSession({
      revealed: true,
      votes: {
        u1: makeVote('u1', '?', true),
        u2: makeVote('u2', '☕', true),
      },
    });
    render(
      <SessionControls session={session} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    const dashes = screen.getAllByText('-');
    expect(dashes.length).toBeGreaterThanOrEqual(3);
  });

  it('shows "New Round" button when revealed', () => {
    render(
      <SessionControls
        session={makeSession({ revealed: true })}
        submitting={false}
        onReveal={vi.fn()}
        onReset={vi.fn()}
      />,
    );
    expect(screen.getByText('New Round')).toBeInTheDocument();
  });

  it('shows "Reset" button when not revealed', () => {
    render(
      <SessionControls session={makeSession()} submitting={false} onReveal={vi.fn()} onReset={vi.fn()} />,
    );
    expect(screen.getByText('Reset')).toBeInTheDocument();
  });

  it('calls onReset when Reset button is clicked', async () => {
    const user = userEvent.setup();
    const onReset = vi.fn();
    render(
      <SessionControls session={makeSession()} submitting={false} onReveal={vi.fn()} onReset={onReset} />,
    );
    await user.click(screen.getByText('Reset'));
    expect(onReset).toHaveBeenCalled();
  });
});
