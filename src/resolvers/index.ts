import Resolver from '@forge/resolver';
import { kvs } from '@forge/kvs';
import api, { route } from '@forge/api';

type VoteValue = 1 | 2 | 3 | 5 | 8 | 13 | 21 | 34 | 55 | 89 | '?' | '☕';

interface AvatarUrls {
  "48x48": string,
  "24x24": string,
  "16x16": string,
  "32x32": string
}

interface Vote {
  accountId: string;
  displayName: string;
  value: VoteValue | null;
  hasVoted: boolean;
  avatarUrls?: AvatarUrls,
}

interface Session {
  issueId: string;
  votes: Record<string, Vote>;
  revealed: boolean;
  updatedAt: number;
}

interface User {
  accountId: string;
  displayName: string;
  avatarUrls?: AvatarUrls,
}

function sessionKey(issueId: string): string {
  return `session:${issueId}`;
}

async function getOrCreateSession(issueId: string): Promise<Session> {
  const existing = (await kvs.get(sessionKey(issueId))) as Session | undefined;
  if (existing) return existing;
  const fresh: Session = {
    issueId,
    votes: {},
    revealed: false,
    updatedAt: Date.now(),
  };
  await kvs.set(sessionKey(issueId), fresh);
  return fresh;
}

async function saveSession(session: Session): Promise<void> {
  session.updatedAt = Date.now();
  await kvs.set(sessionKey(session.issueId), session);
}

const resolver = new Resolver();

resolver.define('getSession', async (req) => {
  const { issueId } = req.payload as { issueId: string };
  const { accountId } = req.context;
  if (!issueId) throw new Error('issueId is required');

  const session = await getOrCreateSession(issueId);

  if (!session.revealed) {
    const maskedVotes: Record<string, Vote> = {};
    for (const [id, vote] of Object.entries(session.votes)) {
      maskedVotes[id] = { ...vote, value: id === accountId ? vote.value : null };
    }
    return { ...session, votes: maskedVotes };
  }

  return session;
});

async function resolveUser(accountId: string): Promise<User> {
  try {
    const response = await api.asUser().requestJira(route`/rest/api/3/myself`);
    const user = await response.json() as User;
    return user;
  } catch {
    return { accountId, displayName: '' };
  }
}

resolver.define('submitVote', async (req) => {
  const { issueId, value } = req.payload as { issueId: string; value: VoteValue };
  const { accountId } = req.context;
  if (!issueId || value === undefined) throw new Error('issueId and value are required');
  if (!accountId) throw new Error('User is not authenticated');

  const [session, user] = await Promise.all([
    getOrCreateSession(issueId),
    resolveUser(accountId),
  ]);
  if (session.revealed) throw new Error('Cannot change vote after votes have been revealed');

  session.votes[accountId] = { accountId, displayName: user.displayName, value, hasVoted: true };
  await saveSession(session);
  return { success: true, updatedAt: session.updatedAt };
});

resolver.define('revealVotes', async (req) => {
  const { issueId } = req.payload as { issueId: string };
  if (!issueId) throw new Error('issueId is required');
  const session = await getOrCreateSession(issueId);
  if (session.revealed) return session;
  session.revealed = true;
  await saveSession(session);
  return session;
});

resolver.define('resetSession', async (req) => {
  const { issueId } = req.payload as { issueId: string };
  if (!issueId) throw new Error('issueId is required');
  const fresh: Session = {
    issueId,
    votes: {},
    revealed: false,
    updatedAt: Date.now(),
  };
  await kvs.set(sessionKey(issueId), fresh);
  return fresh;
});

resolver.define('getCurrentUser', async (req) => {
  const { accountId } = req.context;
  if (!accountId) throw new Error('User is not authenticated');
  const user = await resolveUser(accountId);
  return user;
});

export const handler = resolver.getDefinitions();
