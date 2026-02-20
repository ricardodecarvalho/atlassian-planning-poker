export type VoteValue = 1 | 2 | 3 | 5 | 8 | 13 | 21 | 34 | 55 | 89 | '?' | '☕';

export const VOTE_VALUES: VoteValue[] = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, '?', '☕'];

interface AvatarUrls {
  "48x48": string,
  "24x24": string,
  "16x16": string,
  "32x32": string
}

export interface Vote {
  accountId: string;
  displayName: string;
  value: VoteValue | null; // null when session unrevealed and not current user
  hasVoted: boolean;
  avatarUrls?: AvatarUrls;
}

export interface Session {
  issueId: string;
  votes: Record<string, Vote>; // keyed by accountId
  revealed: boolean;
  updatedAt: number; // epoch ms
}

export interface CurrentUser {
  accountId: string;
  displayName: string;
  avatarUrls?: AvatarUrls;
}

export interface ForgeContext {
  accountId: string;
  locale: string;
  siteUrl: string;
  timezone: string;
  theme?: { colorMode?: string } | null;
  extension: {
    issue: { id: string; key: string; type: string; typeId: string };
    project: { id: string; key: string };
  };
}
