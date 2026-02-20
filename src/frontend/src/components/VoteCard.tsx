import React from 'react';
import type { VoteValue } from '../types';
import { useTranslation } from '../i18n';
import styles from './VoteCard.module.css';

interface VoteCardProps {
  value: VoteValue;
  selected: boolean;
  disabled: boolean;
  onSelect: (value: VoteValue) => void;
}

export function VoteCard({ value, selected, disabled, onSelect }: VoteCardProps): React.ReactElement {
  const { t } = useTranslation();
  const handleClick = () => { if (!disabled) onSelect(value); };
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if ((e.key === 'Enter' || e.key === ' ') && !disabled) {
      e.preventDefault();
      onSelect(value);
    }
  };

  const className = [
    styles.card,
    selected ? styles.selected : '',
    disabled ? styles.disabled : '',
  ].filter(Boolean).join(' ');

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-pressed={selected}
      aria-disabled={disabled}
      aria-label={t('voteAriaLabel', { value: String(value) })}
      className={className}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
    >
      {String(value)}
    </div>
  );
}
