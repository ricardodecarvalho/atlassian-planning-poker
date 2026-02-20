import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { VoteCard } from './VoteCard';

describe('VoteCard', () => {
  it('renders the value as visible text', () => {
    render(<VoteCard value={5} selected={false} disabled={false} onSelect={vi.fn()} />);
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('aria-label uses voteAriaLabel translation in English', () => {
    render(<VoteCard value={5} selected={false} disabled={false} onSelect={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Vote 5 story points' })).toBeInTheDocument();
  });

  it('calls onSelect with correct value on click', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<VoteCard value={8} selected={false} disabled={false} onSelect={onSelect} />);
    await user.click(screen.getByRole('button'));
    expect(onSelect).toHaveBeenCalledWith(8);
  });

  it('calls onSelect on Enter key', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<VoteCard value={3} selected={false} disabled={false} onSelect={onSelect} />);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(onSelect).toHaveBeenCalledWith(3);
  });

  it('calls onSelect on Space key', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<VoteCard value={13} selected={false} disabled={false} onSelect={onSelect} />);
    screen.getByRole('button').focus();
    await user.keyboard(' ');
    expect(onSelect).toHaveBeenCalledWith(13);
  });

  it('does not call onSelect when disabled and clicked', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<VoteCard value={5} selected={false} disabled={true} onSelect={onSelect} />);
    await user.click(screen.getByRole('button'));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('does not call onSelect when disabled and Enter pressed', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<VoteCard value={5} selected={false} disabled={true} onSelect={onSelect} />);
    screen.getByRole('button').focus();
    await user.keyboard('{Enter}');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('has aria-pressed="true" when selected', () => {
    render(<VoteCard value={5} selected={true} disabled={false} onSelect={vi.fn()} />);
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });
});
