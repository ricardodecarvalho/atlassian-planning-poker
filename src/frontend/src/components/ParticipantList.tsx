import React from 'react';
import type { Vote } from '../types';
import { useTranslation } from '../i18n';
import styles from './ParticipantList.module.css';

interface ParticipantListProps {
  votes: Record<string, Vote>;
  revealed: boolean;
  currentAccountId: string;
}

export function ParticipantList({ votes, revealed, currentAccountId }: ParticipantListProps): React.ReactElement {
  const { t } = useTranslation();
  const participants = Object.values(votes);

  return (
    <div>
      <div className={styles.title}>{t('participants')} ({participants.length})</div>
      {participants.length === 0 ? (
        <div className={styles.empty}>{t('noVotesYet')}</div>
      ) : (
        participants.map((vote) => (
          <div key={vote.accountId} className={styles.row}>
            <div className={styles.rowLeft}>
              <span
                className={`${styles.dot} ${vote.hasVoted ? styles.dotVoted : styles.dotWaiting}`}
                title={vote.hasVoted ? t('voted') : t('waiting')}
              />
              <span className={styles.name}>{vote.displayName}</span>
              {vote.accountId === currentAccountId && (
                <span className={styles.you}>{t('you')}</span>
              )}
            </div>
            <div>
              {revealed && vote.hasVoted ? (
                <span className={`${styles.badge} ${styles.badgePrimary}`}>{String(vote.value)}</span>
              ) : vote.hasVoted ? (
                <span className={`${styles.badge} ${styles.badgeDefault}`}>{t('voted')}</span>
              ) : (
                <span className={`${styles.badge} ${styles.badgeDefault}`}>{t('waiting')}</span>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
