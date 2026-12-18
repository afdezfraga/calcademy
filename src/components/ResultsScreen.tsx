import React, { useState } from 'react';
import { Link2, RotateCcw, Share2, X } from 'lucide-react';
import { formatNumber, getRankInfo, tr } from '../data/locales';
import { GAME_CATALOG } from '../data/regulations';
import { buildChallengeUrl } from '../state/storage';
import {
  AnswerRecord,
  GameId,
  PlayMode,
  QuestionConfig,
  RegulationProgress,
  UserSettings,
} from '../types/calcademy';
import { PokemonArtwork } from './PokemonArtwork';
import { RotomFace } from './RotomFace';

interface ResultsScreenProps {
  settings: UserSettings;
  regProgress: RegulationProgress;
  gameId: GameId | 'daily' | 'rematch';
  config: QuestionConfig;
  records: AnswerRecord[];
  totalScore: number;
  bestStreak: number;
  elapsedSeconds: number;
  xpEarned: number;
  isNewBest: boolean;
  dailyDayNumber?: number;
  onPlayAgain: () => void;
  onBackToHub: () => void;
}

export const ResultsScreen: React.FC<ResultsScreenProps> = ({
  settings,
  regProgress,
  gameId,
  config,
  records,
  totalScore,
  bestStreak,
  elapsedSeconds,
  xpEarned,
  isNewBest,
  dailyDayNumber,
  onPlayAgain,
  onBackToHub,
}) => {
  const lang = settings.language;
  const [shareLabel, setShareLabel] = useState<'idle' | 'copied'>('idle');
  const [challengeLabel, setChallengeLabel] = useState<'idle' | 'copied'>('idle');

  const correctCount = records.filter((r) => r.outcome === 'correct').length;
  const totalCount = records.length;
  const misses = records.filter((r) => r.outcome !== 'correct');
  const rank = getRankInfo(regProgress.xp, lang);
  const xpPct = Math.min(100, Math.round((rank.currentLevelXp / rank.nextLevelXp) * 100));

  const mvpRecord = records.find((r) => r.outcome === 'correct' && r.leftHomeId) ?? records[0];
  const mvpHomeId = mvpRecord?.leftHomeId ?? 445;

  const gameMeta =
    gameId === 'daily'
      ? {
          name: tr(lang, 'dailyTitle'),
          skill: `#${dailyDayNumber ?? 1}`,
        }
      : gameId === 'rematch'
      ? {
          name: lang === 'es' ? 'Revanchas' : 'Rematch',
          skill: `${totalCount}`,
        }
      : (() => {
          const g = GAME_CATALOG.find((x) => x.id === gameId)!;
          return {
            name: lang === 'es' ? g.nameEs : g.nameEn,
            skill: lang === 'es' ? g.skillEs : g.skillEn,
          };
        })();

  const minutes = Math.floor(elapsedSeconds / 60);
  const secs = String(elapsedSeconds % 60).padStart(2, '0');
  const timeFormatted = `${minutes}:${secs}`;

  const handleShare = async () => {
    const emojis = records
      .map((r) => (r.outcome === 'correct' ? '🟩' : r.outcome === 'partial' ? '🟨' : '🟥'))
      .join('');
    const header =
      gameId === 'daily'
        ? `Calcademy · ${tr(lang, 'dailyTitle')} #${dailyDayNumber ?? 1} · ${config.regulation}`
        : `Calcademy · ${gameMeta.name} · ${config.regulation}`;
    const text = `${header}\n${emojis}  ${correctCount}/${totalCount} · ${formatNumber(
      totalScore,
      lang
    )} pts · ${timeFormatted}`;
    try {
      await navigator.clipboard.writeText(text);
      setShareLabel('copied');
      setTimeout(() => setShareLabel('idle'), 2200);
    } catch {
      setShareLabel('copied');
    }
  };

  const handleChallenge = async () => {
    if (gameId === 'daily' || gameId === 'rematch') {
      await handleShare();
      return;
    }
    const url = buildChallengeUrl({
      gameId,
      regulation: config.regulation,
      layer: config.layer,
      difficulty: config.difficulty,
      mode: config.mode as PlayMode,
      metric: config.metric,
      seed: config.seed,
    });
    try {
      await navigator.clipboard.writeText(url);
      setChallengeLabel('copied');
      setTimeout(() => setChallengeLabel('idle'), 2200);
    } catch {
      setChallengeLabel('copied');
    }
  };

  return (
    <div className={`dex-shell-root inset-${settings.insetTheme}`}>
      <div className="dex-device wide-desktop">
        <div className="dex-top-zone">
          <header className="game-topbar">
            <div className="game-topbar-left">
              <button
                type="button"
                className="icon-quit-btn"
                onClick={onBackToHub}
                aria-label="Back to hub"
              >
                <X size={20} />
              </button>
              <span className="game-title-main">{tr(lang, 'roundComplete')}</span>
            </div>
          </header>
        </div>

        {/* Left column */}
        <div className="dex-left-col">
          <div className="rotom-stage">
            <RotomFace
              state={isNewBest || correctCount === totalCount ? 'celebrating' : 'idle'}
              size="full"
              reactions={settings.rotomReactions}
            />
            <div className="speech-bubble tail-top">
              <div className="bubble-headline">
                {isNewBest || correctCount === totalCount
                  ? tr(lang, 'newBestTitle')
                  : tr(lang, 'roundDoneTitle')}
              </div>
              <div className="bubble-sub">
                {gameMeta.name} · {gameMeta.skill} · Reg {config.regulation}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <button
                type="button"
                className="hw-btn hw-btn-secondary"
                onClick={handleShare}
              >
                <Share2 size={16} />
                <span>
                  {shareLabel === 'copied'
                    ? tr(lang, 'shareCopied')
                    : tr(lang, 'shareBtn')}
                </span>
              </button>
              <button
                type="button"
                className="hw-btn hw-btn-secondary"
                onClick={handleChallenge}
              >
                <Link2 size={16} />
                <span>
                  {challengeLabel === 'copied'
                    ? tr(lang, 'challengeCopied')
                    : tr(lang, 'challengeFriend')}
                </span>
              </button>
            </div>
            <button
              type="button"
              className="hw-btn hw-btn-primary"
              style={{ width: '100%' }}
              onClick={gameId === 'daily' ? onBackToHub : onPlayAgain}
            >
              <RotateCcw size={16} />
              <span>
                {gameId === 'daily' ? tr(lang, 'backToHub') : tr(lang, 'playAgain')}
              </span>
            </button>
          </div>
        </div>

        {/* Right column: Inset Screen */}
        <div className="dex-right-col">
          <main className="inset-screen">
            {/* Dark navy scoreboard card */}
            <div
              style={{
                background: '#121722',
                borderRadius: 18,
                padding: '14px 16px',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                overflow: 'hidden',
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#9DB3C9',
                    letterSpacing: '0.06em',
                  }}
                >
                  {tr(lang, 'scoreLabel')}
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 40,
                    lineHeight: 1.05,
                    color: '#FFD84D',
                    fontVariantNumeric: 'tabular-nums',
                    margin: '2px 0 10px',
                  }}
                >
                  {formatNumber(totalScore, lang)}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {records.map((r, i) => (
                    <span
                      key={i}
                      style={{
                        width: 14,
                        height: 10,
                        borderRadius: 3,
                        background:
                          r.outcome === 'correct'
                            ? '#34E39A'
                            : r.outcome === 'partial'
                            ? '#FFCC33'
                            : '#FF6B78',
                      }}
                    />
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  gap: 4,
                }}
              >
                <span
                  style={{
                    background: '#FFCC33',
                    color: '#1E1A12',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 11,
                    padding: '3px 9px',
                    borderRadius: 999,
                  }}
                >
                  {tr(lang, 'mvpRead')}
                </span>
                <PokemonArtwork homeId={mvpHomeId} name="MVP" size={82} />
              </div>
            </div>

            {/* 4 stat tiles */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 8,
              }}
            >
              <div className="surface-card" style={{ padding: '10px 8px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
                  {correctCount}/{totalCount}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)' }}>
                  {tr(lang, 'accuracyLabel')}
                </div>
              </div>
              <div className="surface-card" style={{ padding: '10px 8px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
                  {bestStreak}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)' }}>
                  {tr(lang, 'bestStreakLabel')}
                </div>
              </div>
              <div className="surface-card" style={{ padding: '10px 8px' }}>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
                  {timeFormatted}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)' }}>
                  {tr(lang, 'timeStatLabel')}
                </div>
              </div>
              <div className="surface-card" style={{ padding: '10px 8px' }}>
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 18,
                    color: '#C97A00',
                  }}
                >
                  +{xpEarned}
                </div>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)' }}>
                  {tr(lang, 'xpLabel')}
                </div>
              </div>
            </div>

            {/* XP progress bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '2px 4px',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 700,
                  fontSize: 13,
                  whiteSpace: 'nowrap',
                }}
              >
                {rank.title} Lv {rank.level}
              </span>
              <div className="xp-track" style={{ flex: 1 }}>
                <div className="xp-fill" style={{ width: `${xpPct}%` }} />
              </div>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--text-sub)',
                  whiteSpace: 'nowrap',
                }}
              >
                {formatNumber(rank.currentLevelXp, lang)} / {formatNumber(rank.nextLevelXp, lang)}
              </span>
            </div>

            {/* Misses queued for rematch */}
            <div
              style={{
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 14,
                paddingTop: 2,
              }}
            >
              {misses.length > 0
                ? tr(lang, 'missesQueued', { count: misses.length })
                : tr(lang, 'perfectRound')}
            </div>

            {misses.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {misses.slice(0, 6).map((m, i) => (
                  <div
                    key={`${m.questionId}-${i}`}
                    className="surface-card"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: '9px 12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                      {m.leftHomeId && (
                        <PokemonArtwork homeId={m.leftHomeId} name="A" size={38} />
                      )}
                      {m.rightHomeId && (
                        <div style={{ marginLeft: -10 }}>
                          <PokemonArtwork homeId={m.rightHomeId} name="B" size={38} />
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: 14,
                        }}
                      >
                        {m.summaryTitle}
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-sub)' }}>
                        {m.summaryDetail}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
