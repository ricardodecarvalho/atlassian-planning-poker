/**
 * Mock implementation of @forge/bridge for local Vite dev server.
 * Only used in development mode (aliased by vite.config.ts).
 */
import type { Session, VoteValue } from '../types';

const MOCK_ACCOUNT_ID = 'mock-user-1';
const MOCK_ISSUE_ID = 'MOCK-1';

// In-memory session state (persists across calls in the same browser session)
let mockSession: Session = {
  issueId: MOCK_ISSUE_ID,
  votes: {},
  revealed: false,
  updatedAt: Date.now(),
};

export const invoke = async (functionName: string, payload?: Record<string, unknown>): Promise<unknown> => {
  console.debug(`[forge/bridge mock] invoke("${functionName}", ${JSON.stringify(payload)})`);

  // Simulate network latency
  await new Promise((r) => setTimeout(r, 150));

  switch (functionName) {
    case 'getSession': {
      if (!mockSession.revealed) {
        const maskedVotes = Object.fromEntries(
          Object.entries(mockSession.votes).map(([id, vote]) => [
            id,
            { ...vote, value: id === MOCK_ACCOUNT_ID ? vote.value : null },
          ])
        );
        return { ...mockSession, votes: maskedVotes };
      }
      return { ...mockSession };
    }

    case 'submitVote': {
      const { value, displayName } = payload as { value: VoteValue; displayName: string };
      mockSession.votes[MOCK_ACCOUNT_ID] = {
        accountId: MOCK_ACCOUNT_ID,
        displayName: displayName || 'You (mock)',
        value,
        hasVoted: true,
      };
      mockSession.updatedAt = Date.now();
      return { success: true, updatedAt: mockSession.updatedAt };
    }

    case 'revealVotes': {
      mockSession.revealed = true;
      mockSession.updatedAt = Date.now();
      return { ...mockSession };
    }

    case 'resetSession': {
      mockSession = {
        issueId: MOCK_ISSUE_ID,
        votes: {},
        revealed: false,
        updatedAt: Date.now(),
      };
      return { ...mockSession };
    }

    case 'getCurrentUser':
      return { accountId: MOCK_ACCOUNT_ID, displayName: 'Mock User' };

    default:
      throw new Error(`[forge/bridge mock] Unknown function: "${functionName}"`);
  }
};

export const view = {
  theme: {
    enable: async () => {},
  },
  getContext: async () => ({
    accountId: MOCK_ACCOUNT_ID,
    locale: 'pt-BR',
    siteUrl: 'https://mock.atlassian.net',
    timezone: 'America/Sao_Paulo',
    extension: {
      issue: { id: MOCK_ISSUE_ID, key: 'MOCK-1', type: 'Story', typeId: '10001' },
      project: { id: 'mock-project-id', key: 'MOCK' },
    },
  }),
};
