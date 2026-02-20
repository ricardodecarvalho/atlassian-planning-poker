export type TranslationKey =
  | 'yourEstimate'
  | 'participants'
  | 'noVotesYet'
  | 'voted'
  | 'waiting'
  | 'you'
  | 'revealVotes'
  | 'newRound'
  | 'reset'
  | 'results'
  | 'average'
  | 'min'
  | 'max'
  | 'consensusReached'
  | 'waitingForVoteSingular'
  | 'waitingForVotePlural'
  | 'voteAriaLabel'
  | 'errorLoadSession'
  | 'errorSubmitVote'
  | 'errorRevealVotes'
  | 'errorResetSession';

type Translations = Record<TranslationKey, string>;

const en: Translations = {
  yourEstimate: 'Your Estimate',
  participants: 'Participants',
  noVotesYet: 'No votes yet. Be the first to estimate!',
  voted: 'Voted',
  waiting: 'Waiting…',
  you: '(you)',
  revealVotes: 'Reveal Votes',
  newRound: 'New Round',
  reset: 'Reset',
  results: 'Results',
  average: 'Average',
  min: 'Min',
  max: 'Max',
  consensusReached: 'Consensus reached: {value} points',
  waitingForVoteSingular: 'Waiting for {n} more vote',
  waitingForVotePlural: 'Waiting for {n} more votes',
  voteAriaLabel: 'Vote {value} story points',
  errorLoadSession: 'Failed to load session',
  errorSubmitVote: 'Failed to submit vote',
  errorRevealVotes: 'Failed to reveal votes',
  errorResetSession: 'Failed to reset session',
};

const pt: Translations = {
  yourEstimate: 'Sua Estimativa',
  participants: 'Participantes',
  noVotesYet: 'Nenhum voto ainda. Seja o primeiro a estimar!',
  voted: 'Votou',
  waiting: 'Aguardando…',
  you: '(você)',
  revealVotes: 'Revelar Votos',
  newRound: 'Nova Rodada',
  reset: 'Reiniciar',
  results: 'Resultados',
  average: 'Média',
  min: 'Mín',
  max: 'Máx',
  consensusReached: 'Consenso alcançado: {value} pontos',
  waitingForVoteSingular: 'Aguardando mais {n} voto',
  waitingForVotePlural: 'Aguardando mais {n} votos',
  voteAriaLabel: 'Votar {value} story points',
  errorLoadSession: 'Falha ao carregar sessão',
  errorSubmitVote: 'Falha ao enviar voto',
  errorRevealVotes: 'Falha ao revelar votos',
  errorResetSession: 'Falha ao reiniciar sessão',
};

const dictionaries: Record<string, Translations> = { en, pt };

export function getTranslations(locale: string): Translations {
  const lang = locale.split('-')[0];
  return dictionaries[lang] ?? dictionaries['en'];
}
