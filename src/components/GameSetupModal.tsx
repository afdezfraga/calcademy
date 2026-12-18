import React, { useState } from 'react';
import { Link2, Play, X } from 'lucide-react';
import { STAT_LABELS, tr } from '../data/locales';
import { GAME_CATALOG } from '../data/regulations';
import { DIFFICULTY_PROFILES, DIFFICULTY_RULE_KEY } from '../engine/difficulty';
import { randomSeedNonce } from '../engine/prng';
import { buildChallengeUrl } from '../state/storage';
import {
  Difficulty,
  GameId,
  KnowledgeLayer,
  PlayMode,
  QuestionConfig,
  StatDuelMetric,
  UserSettings,
} from '../types/calcademy';

interface GameSetupModalProps {
  gameId: GameId;
  settings: UserSettings;
  initialNewArrivals?: boolean;
  onClose: () => void;
  onStart: (config: QuestionConfig) => void;
}

const STAT_METRICS: StatDuelMetric[] = [
  'spe',
  'hp',
  'atk',
  'def',
  'spa',
  'spd',
  'bst',
  'physBulk',
  'specBulk',
  'megaGain',
];

export const GameSetupModal: React.FC<GameSetupModalProps> = ({
  gameId,
  settings,
  initialNewArrivals = false,
  onClose,
  onStart,
}) => {
  const lang = settings.language;
  const game = GAME_CATALOG.find((g) => g.id === gameId)!;
  const [mode, setMode] = useState<PlayMode>('classic');
  const [layer, setLayer] = useState<KnowledgeLayer>(
    settings.defaultDifficulty === 'easy'
      ? 'L1'
      : settings.defaultDifficulty === 'hard'
      ? 'L3'
      : 'L2'
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(settings.defaultDifficulty);
  const [metric, setMetric] = useState<StatDuelMetric>('spe');
  const [uniformPool, setUniformPool] = useState(false);
  const [newArrivalsOnly, setNewArrivalsOnly] = useState(initialNewArrivals);
  const [useMyTeam, setUseMyTeam] = useState(false);
  const [copied, setCopied] = useState(false);

  const hasTeam = settings.myTeamSpecies.length > 0;
  const showLayers = gameId !== 'meta-duel';
  const showModes = gameId !== 'type-blitz';

  const buildConfig = (seed = randomSeedNonce()): QuestionConfig => ({
    regulation: settings.regulation,
    layer: showLayers ? layer : 'L2',
    difficulty,
    mode: gameId === 'type-blitz' ? 'blitz' : mode,
    metric: gameId === 'stat-duel' ? metric : undefined,
    uniformPool,
    newArrivalsOnly,
    useMyTeam: hasTeam && useMyTeam,
    seed,
  });

  const handleChallenge = async () => {
    const cfg = buildConfig();
    const url = buildChallengeUrl({
      gameId,
      regulation: cfg.regulation,
      layer: cfg.layer,
      difficulty: cfg.difficulty,
      mode: cfg.mode,
      metric: cfg.metric,
      seed: cfg.seed,
    });
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                fontWeight: 700,
                color: '#B8281C',
              }}
            >
              {game.dexNo} · Reg {settings.regulation}
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              {lang === 'es' ? game.nameEs : game.nameEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              width: 36,
              height: 36,
              borderRadius: 999,
              background: '#EAF2F7',
              color: '#14212E',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mode selector */}
        {showModes && (
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#4E6072',
                marginBottom: 6,
                textTransform: 'uppercase',
              }}
            >
              {tr(lang, 'setupMode')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(['classic', 'streak', 'blitz'] as PlayMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  style={{
                    padding: '9px 8px',
                    borderRadius: 12,
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 13,
                    border: mode === m ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
                    background: mode === m ? '#EAF2F7' : '#FFFFFF',
                    color: mode === m ? '#0A6FA0' : '#14212E',
                  }}
                >
                  {m === 'classic'
                    ? tr(lang, 'modeClassic')
                    : m === 'streak'
                    ? tr(lang, 'modeStreak')
                    : tr(lang, 'modeBlitz')}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Knowledge Layer */}
        {showLayers && (
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#4E6072',
                marginBottom: 6,
                textTransform: 'uppercase',
              }}
            >
              {tr(lang, 'setupLayer')}
            </div>
            <div style={{ fontSize: 12, color: '#4E6072', margin: '-2px 0 6px' }}>
              {tr(lang, 'setupLayerHelp')}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
              {(['L1', 'L2', 'L3'] as KnowledgeLayer[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLayer(l)}
                  style={{
                    padding: '8px',
                    borderRadius: 12,
                    textAlign: 'left',
                    border: layer === l ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
                    background: layer === l ? '#EAF2F7' : '#FFFFFF',
                    color: '#14212E',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: 13,
                      color: layer === l ? '#0A6FA0' : '#14212E',
                    }}
                  >
                    {l} · {tr(lang, `layer${l}`)}
                  </div>
                  <div style={{ fontSize: 11, color: '#4E6072', marginTop: 2 }}>
                    {tr(lang, `layer${l}Desc`)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Difficulty */}
        <div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              color: '#4E6072',
              marginBottom: 6,
              textTransform: 'uppercase',
            }}
          >
            {tr(lang, 'setupDifficulty')}
          </div>
          <div style={{ fontSize: 12, color: '#4E6072', margin: '-2px 0 6px' }}>
            {tr(lang, 'setupDifficultyHelp')}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {(['easy', 'standard', 'hard'] as Difficulty[]).map((d) => {
              const profile = DIFFICULTY_PROFILES[d];
              const isBlitzRound = gameId === 'type-blitz' || mode === 'blitz';
              const timerLine = isBlitzRound
                ? tr(lang, 'diffTimerRound', { s: profile.blitzSeconds })
                : settings.timerEnabled
                ? tr(lang, 'diffTimerPerQuestion', { s: profile.questionSeconds })
                : tr(lang, 'diffTimerOff');
              const mult = lang === 'es'
                ? String(profile.pointsMultiplier).replace('.', ',')
                : String(profile.pointsMultiplier);
              const selected = difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDifficulty(d)}
                  aria-pressed={selected}
                  style={{
                    padding: '8px',
                    borderRadius: 12,
                    textAlign: 'left',
                    border: selected ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
                    background: selected ? '#EAF2F7' : '#FFFFFF',
                    color: '#14212E',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: 13,
                      color: selected ? '#0A6FA0' : '#14212E',
                    }}
                  >
                    {d === 'easy'
                      ? tr(lang, 'diffEasy')
                      : d === 'standard'
                      ? tr(lang, 'diffStandard')
                      : tr(lang, 'diffHard')}
                  </span>
                  <span style={{ fontSize: 11, color: '#4E6072', lineHeight: 1.3 }}>
                    {tr(lang, `${DIFFICULTY_RULE_KEY[gameId]}_${d}`)}
                  </span>
                  <span style={{ fontSize: 11, color: '#4E6072', lineHeight: 1.3 }}>
                    {timerLine}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#0A6FA0', lineHeight: 1.3 }}>
                    {tr(lang, 'diffPoints', { mult })}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Stat picker for Stat Duel */}
        {gameId === 'stat-duel' && (
          <div>
            <div
              style={{
                fontSize: 12,
                fontWeight: 800,
                color: '#4E6072',
                marginBottom: 6,
                textTransform: 'uppercase',
              }}
            >
              {tr(lang, 'setupMetric')}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {STAT_METRICS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetric(m)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 12,
                    border: metric === m ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
                    background: metric === m ? '#0A6FA0' : '#FFFFFF',
                    color: metric === m ? '#FFFFFF' : '#14212E',
                  }}
                >
                  {lang === 'es' ? STAT_LABELS[m].es : STAT_LABELS[m].en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Pool & Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            onClick={() => setUniformPool(!uniformPool)}
            style={{
              padding: '6px 12px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              border: '1.5px solid #C6D5E2',
              background: uniformPool ? '#EAF2F7' : '#FFFFFF',
              color: '#14212E',
            }}
          >
            {tr(lang, 'setupPool')}:{' '}
            {uniformPool ? tr(lang, 'poolUniform') : tr(lang, 'poolWeighted')}
          </button>

          <button
            type="button"
            onClick={() => setNewArrivalsOnly(!newArrivalsOnly)}
            style={{
              padding: '6px 12px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              border: newArrivalsOnly ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
              background: newArrivalsOnly ? '#EAF2F7' : '#FFFFFF',
              color: newArrivalsOnly ? '#0A6FA0' : '#14212E',
            }}
          >
            {tr(lang, 'filterNewArrivals', { reg: settings.regulation })}
          </button>

          <button
            type="button"
            disabled={!hasTeam}
            onClick={() => setUseMyTeam(!useMyTeam)}
            title={!hasTeam ? tr(lang, 'filterMyTeamHint') : undefined}
            style={{
              padding: '6px 12px',
              borderRadius: 10,
              fontSize: 12,
              fontWeight: 700,
              border: useMyTeam ? '2px solid #0A6FA0' : '1.5px solid #C6D5E2',
              background: useMyTeam ? '#EAF2F7' : '#FFFFFF',
              color: '#14212E',
            }}
          >
            {tr(lang, 'filterMyTeam')} {!hasTeam && `(${tr(lang, 'filterMyTeamHint')})`}
          </button>
        </div>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
          <button
            type="button"
            className="hw-btn hw-btn-secondary"
            style={{ flex: 1 }}
            onClick={handleChallenge}
          >
            <Link2 size={16} />
            <span>{copied ? tr(lang, 'challengeCopied') : tr(lang, 'challengeFriend')}</span>
          </button>
          <button
            type="button"
            className="hw-btn hw-btn-primary"
            style={{ flex: 1 }}
            onClick={() => onStart(buildConfig())}
          >
            <Play size={16} fill="currentColor" />
            <span>{tr(lang, 'startGame')}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
