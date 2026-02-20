import { describe, it, expect, vi, beforeEach } from 'vitest';

type Req = { payload: Record<string, unknown>; context: Record<string, unknown> };
type HandlerFn = (req: Req) => Promise<unknown>;

const handlers = vi.hoisted(() => ({} as Record<string, HandlerFn>));
const mockKvs = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn() }));
const mockRequestJira = vi.hoisted(() => vi.fn());

vi.mock('@forge/resolver', () => ({
  default: class {
    define(name: string, fn: HandlerFn) {
      handlers[name] = fn;
    }
    getDefinitions() {
      return handlers;
    }
  },
}));

vi.mock('@forge/kvs', () => ({ kvs: mockKvs }));

vi.mock('@forge/api', () => ({
  default: { asUser: () => ({ requestJira: mockRequestJira }) },
  route: (s: TemplateStringsArray) => s.raw.join(''),
}));

// Side-effect import: triggers resolver.define() calls and populates handlers
import './index';

function call(name: string, payload: Record<string, unknown>, context: Record<string, unknown> = {}) {
  return handlers[name]({ payload, context });
}

const ISSUE_ID = 'TEST-1';

describe('getSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockKvs.get.mockResolvedValue(undefined);
    mockKvs.set.mockResolvedValue(undefined);
  });

  it('creates a fresh session when KVS is empty', async () => {
    const result = (await call('getSession', { issueId: ISSUE_ID }, { accountId: 'user-1' })) as {
      votes: Record<string, unknown>;
      revealed: boolean;
    };
    expect(result.votes).toEqual({});
    expect(result.revealed).toBe(false);
  });

  it('masks other users votes when session is not revealed', async () => {
    const existingSession = {
      issueId: ISSUE_ID,
      votes: {
        'user-1': { accountId: 'user-1', displayName: 'User 1', value: 5, hasVoted: true },
        'user-2': { accountId: 'user-2', displayName: 'User 2', value: 8, hasVoted: true },
      },
      revealed: false,
      updatedAt: Date.now(),
    };
    mockKvs.get.mockResolvedValue(existingSession);

    const result = (await call('getSession', { issueId: ISSUE_ID }, { accountId: 'user-1' })) as {
      votes: Record<string, { value: unknown }>;
    };
    expect(result.votes['user-1'].value).toBe(5);
    expect(result.votes['user-2'].value).toBeNull();
  });

  it('does not mask votes after reveal', async () => {
    const existingSession = {
      issueId: ISSUE_ID,
      votes: {
        'user-1': { accountId: 'user-1', displayName: 'User 1', value: 5, hasVoted: true },
        'user-2': { accountId: 'user-2', displayName: 'User 2', value: 8, hasVoted: true },
      },
      revealed: true,
      updatedAt: Date.now(),
    };
    mockKvs.get.mockResolvedValue(existingSession);

    const result = (await call('getSession', { issueId: ISSUE_ID }, { accountId: 'user-1' })) as {
      votes: Record<string, { value: unknown }>;
    };
    expect(result.votes['user-1'].value).toBe(5);
    expect(result.votes['user-2'].value).toBe(8);
  });
});

describe('submitVote', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockKvs.set.mockResolvedValue(undefined);
    mockRequestJira.mockResolvedValue({
      json: vi.fn().mockResolvedValue({ accountId: 'user-1', displayName: 'Test User' }),
    });
  });

  it('registers a vote and calls kvs.set with the correct payload', async () => {
    const existingSession = {
      issueId: ISSUE_ID,
      votes: {},
      revealed: false,
      updatedAt: Date.now(),
    };
    mockKvs.get.mockResolvedValue(existingSession);

    await call('submitVote', { issueId: ISSUE_ID, value: 5 }, { accountId: 'user-1' });

    expect(mockKvs.set).toHaveBeenCalled();
    const savedSession = mockKvs.set.mock.calls[0][1] as { votes: Record<string, unknown> };
    expect(savedSession.votes['user-1']).toMatchObject({
      accountId: 'user-1',
      value: 5,
      hasVoted: true,
    });
  });

  it('throws "Cannot change vote" when voting after reveal', async () => {
    const revealedSession = {
      issueId: ISSUE_ID,
      votes: {},
      revealed: true,
      updatedAt: Date.now(),
    };
    mockKvs.get.mockResolvedValue(revealedSession);

    await expect(
      call('submitVote', { issueId: ISSUE_ID, value: 5 }, { accountId: 'user-1' }),
    ).rejects.toThrow('Cannot change vote');
  });
});

describe('revealVotes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockKvs.set.mockResolvedValue(undefined);
  });

  it('sets revealed=true on the session', async () => {
    const existingSession = {
      issueId: ISSUE_ID,
      votes: {},
      revealed: false,
      updatedAt: Date.now(),
    };
    mockKvs.get.mockResolvedValue(existingSession);

    const result = (await call('revealVotes', { issueId: ISSUE_ID })) as { revealed: boolean };
    expect(result.revealed).toBe(true);
  });
});

describe('resetSession', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockKvs.set.mockResolvedValue(undefined);
  });

  it('returns a fresh session with empty votes and revealed=false', async () => {
    const result = (await call('resetSession', { issueId: ISSUE_ID })) as {
      votes: Record<string, unknown>;
      revealed: boolean;
    };
    expect(result.votes).toEqual({});
    expect(result.revealed).toBe(false);
  });
});
