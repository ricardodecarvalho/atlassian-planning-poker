import React, { useCallback, useEffect, useRef, useState } from 'react';
import { invoke, view } from '@forge/bridge';
import type { CurrentUser, ForgeContext, Session, VoteValue } from './types';
import { VOTE_VALUES } from './types';
import { VoteCard } from './components/VoteCard';
import { ParticipantList } from './components/ParticipantList';
import { SessionControls } from './components/SessionControls';
import { LocaleContext, useTranslation } from './i18n';
import styles from './App.module.css';

const POLL_INTERVAL_MS = 3000;

export default function App(): React.ReactElement {
  const [session, setSession] = useState<Session | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [issueId, setIssueId] = useState<string>('');
  const [locale, setLocale] = useState<string>('en-US');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { t } = useTranslation();

  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      try {
        const ctx = (await view.getContext()) as unknown as ForgeContext;
        if (cancelled) return;
        const id = ctx.extension.issue.id;
        setIssueId(id);
        setLocale(ctx.locale ?? 'en-US');
        const [userResult, sessionResult] = await Promise.all([
          invoke('getCurrentUser') as Promise<CurrentUser>,
          invoke('getSession', { issueId: id }) as Promise<Session>,
        ]);
        if (!cancelled) { setCurrentUser(userResult); setSession(sessionResult); setLoading(false); }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t('errorLoadSession'));
          setLoading(false);
        }
      }
    }
    bootstrap();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!issueId || loading) return;
    const poll = async () => {
      try {
        const result = (await invoke('getSession', { issueId })) as Session;
        setSession(result);
      } catch { /* silently swallow poll errors */ }
    };
    pollTimerRef.current = setInterval(poll, POLL_INTERVAL_MS);
    return () => { if (pollTimerRef.current !== null) clearInterval(pollTimerRef.current); };
  }, [issueId, loading]);

  const handleVote = useCallback(async (value: VoteValue) => {
    if (!issueId || !currentUser || submitting) return;
    setSubmitting(true);
    try {
      await invoke('submitVote', { issueId, value, displayName: currentUser.displayName });
      const result = (await invoke('getSession', { issueId })) as Session;
      setSession(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('errorSubmitVote'));
    } finally { setSubmitting(false); }
  }, [issueId, currentUser, submitting]);

  const handleReveal = useCallback(async () => {
    if (!issueId || submitting) return;
    setSubmitting(true);
    try {
      const result = (await invoke('revealVotes', { issueId })) as Session;
      setSession(result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('errorRevealVotes'));
    } finally { setSubmitting(false); }
  }, [issueId, submitting]);

  const handleReset = useCallback(async () => {
    if (!issueId || submitting) return;
    setSubmitting(true);
    try {
      const result = (await invoke('resetSession', { issueId })) as Session;
      setSession(result);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t('errorResetSession'));
    } finally { setSubmitting(false); }
  }, [issueId, submitting]);

  if (loading) {
    return (
      <div className={styles.loadingBox}>
        <div className={styles.spinner} />
      </div>
    );
  }

  const myVote = currentUser && session ? session.votes[currentUser.accountId] : null;

  return (
    <LocaleContext.Provider value={locale}>
      <div className={styles.container}>
        {error && <div className={styles.errorBox} role="alert">{error}</div>}

        <div>
          <div className={styles.sectionTitle}><AppSectionTitle /></div>
          <div className={styles.cardGrid}>
            {session && VOTE_VALUES.map((v) => (
              <VoteCard
                key={String(v)}
                value={v}
                selected={myVote?.value === v}
                disabled={submitting || session.revealed}
                onSelect={handleVote}
              />
            ))}
          </div>
        </div>

        {session && (
          <ParticipantList
            votes={session.votes}
            revealed={session.revealed}
            currentAccountId={currentUser?.accountId ?? ''}
          />
        )}

        {session && (
          <SessionControls
            session={session}
            submitting={submitting}
            onReveal={handleReveal}
            onReset={handleReset}
          />
        )}
      </div>
    </LocaleContext.Provider>
  );
}

function AppSectionTitle(): React.ReactElement {
  const { t } = useTranslation();
  return <>{t('yourEstimate')}</>;
}
