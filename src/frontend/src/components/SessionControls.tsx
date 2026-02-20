import React from 'react';
import type { Session } from '../types';
import { useTranslation } from '../i18n';
import styles from './SessionControls.module.css';

interface SessionControlsProps {
  session: Session;
  submitting: boolean;
  onReveal: () => void;
  onReset: () => void;
}

function computeStats(session: Session) {
  const numericVotes = Object.values(session.votes)
    .filter((v) => v.hasVoted && typeof v.value === 'number')
    .map((v) => v.value as number);

  if (numericVotes.length === 0) return { average: '-', min: '-', max: '-', consensus: false, consensusValue: '' };

  const sum = numericVotes.reduce((a, b) => a + b, 0);
  const avg = sum / numericVotes.length;
  const min = Math.min(...numericVotes);
  const max = Math.max(...numericVotes);
  const allSame = numericVotes.every((v) => v === numericVotes[0]);

  return {
    average: avg % 1 === 0 ? String(avg) : avg.toFixed(1),
    min: String(min),
    max: String(max),
    consensus: allSame,
    consensusValue: allSame ? String(numericVotes[0]) : '',
  };
}

export function SessionControls({ session, submitting, onReveal, onReset }: SessionControlsProps): React.ReactElement {
  const { t, plural } = useTranslation();
  const voteCount = Object.values(session.votes).filter((v) => v.hasVoted).length;
  const totalParticipants = Object.keys(session.votes).length;
  const allVoted = voteCount > 0 && voteCount === totalParticipants;
  const stats = session.revealed ? computeStats(session) : null;
  const remaining = totalParticipants - voteCount;

  return (
    <div>
      <div className={styles.controls}>
        {submitting && <div className={styles.spinner} />}
        {!session.revealed && (
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            disabled={submitting || !allVoted}
            onClick={onReveal}
          >
            {t('revealVotes')} ({voteCount}/{totalParticipants})
          </button>
        )}
        <button
          className={`${styles.btn} ${session.revealed ? styles.btnPrimary : styles.btnSubtle}`}
          disabled={submitting}
          onClick={onReset}
        >
          {session.revealed ? t('newRound') : t('reset')}
        </button>
        {!session.revealed && !allVoted && voteCount > 0 && (
          <span className={styles.waitingText}>
            {plural(
              remaining,
              t('waitingForVoteSingular', { n: String(remaining) }),
              t('waitingForVotePlural', { n: String(remaining) }),
            )}
          </span>
        )}
      </div>

      {session.revealed && stats && (
        <div className={styles.results}>
          <div className={styles.resultsTitle}>{t('results')}</div>
          <div className={styles.statsGrid}>
            {[
              { label: t('average'), val: stats.average },
              { label: t('min'), val: stats.min },
              { label: t('max'), val: stats.max },
            ].map(({ label, val }) => (
              <div key={label}>
                <div className={styles.statValue}>{val}</div>
                <div className={styles.statLabel}>{label}</div>
              </div>
            ))}
          </div>
          {stats.consensus && (
            <div className={styles.consensus}>
              {t('consensusReached', { value: stats.consensusValue })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
