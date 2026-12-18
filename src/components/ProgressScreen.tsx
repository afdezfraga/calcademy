import React from 'react';
import { Award, Flame, RotateCw, TrendingUp } from 'lucide-react';
import { formatNumber, getRankInfo, tr } from '../data/locales';
import { GAME_CATALOG } from '../data/regulations';
import {
  GameId,
  RegulationProgress,
  SkillCategory,
  UserSettings,
} from '../types/calcademy';

interface ProgressScreenProps {
  settings: UserSettings;
  regProgress: RegulationProgress;
  dailyStreak: number;
  onStartWeakestGame: (gameId: GameId) => void;
  onStartRematch: () => void;
}

const ACHIEVEMENTS = [
  { id: 'first-drill', en: 'First Drill', es: 'Primer entreno', descEn: 'Complete 1 round', descEs: 'Completa 1 ronda' },
  { id: 'daily-player', en: 'Daily Challenger', es: 'Diario activo', descEn: 'Finish a Daily Calc', descEs: 'Completa un Calc del Día' },
  { id: 'perfect-10', en: 'Perfect 10', es: 'Pleno 10/10', descEn: '10/10 in Classic', descEs: '10/10 en Clásico' },
  { id: 'clockwork', en: 'Clockwork', es: 'Relojero', descEn: 'Perfect Turn Order', descEs: 'Orden de Turno perfecto' },
  { id: 'streak-3', en: '3-Day Charge', es: 'Racha de 3 días', descEn: '3-day Daily streak', descEs: 'Racha de 3 días' },
  { id: 'streak-7', en: '7-Day Voltage', es: 'Racha de 7 días', descEn: '7-day Daily streak', descEs: 'Racha de 7 días' },
];

export const ProgressScreen: React.FC<ProgressScreenProps> = ({
  settings,
  regProgress,
  dailyStreak,
  onStartWeakestGame,
  onStartRematch,
}) => {
  const lang = settings.language;
  const rank = getRankInfo(regProgress.xp, lang);

  const skills: { id: SkillCategory; en: string; es: string; gameId: GameId }[] = [
    { id: 'speed', en: 'Speed', es: 'Velocidad', gameId: 'stat-duel' },
    { id: 'damage', en: 'Damage', es: 'Daño', gameId: 'ko-or-not' },
    { id: 'types', en: 'Types', es: 'Tipos', gameId: 'type-blitz' },
    { id: 'meta', en: 'Meta', es: 'Meta', gameId: 'meta-duel' },
  ];

  // Find weakest tracked skill
  let weakest = skills[0];
  let weakestScore = 999;
  for (const s of skills) {
    const val = regProgress.skillSamples[s.id] > 0 ? regProgress.skillAccuracy[s.id] : 0;
    if (val < weakestScore) {
      weakestScore = val;
      weakest = s;
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Rank & Streak */}
      <section className="surface-card">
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
              Reg {settings.regulation}
            </div>
            <h2
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {rank.title} · Lv {rank.level}
            </h2>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sub)' }}>
              {formatNumber(regProgress.xp, lang)} XP · {regProgress.gamesPlayed}{' '}
              {lang === 'es' ? 'rondas' : 'rounds'}
            </div>
          </div>
          <div
            style={{
              background: '#121722',
              color: '#FFD84D',
              borderRadius: 14,
              padding: '8px 12px',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
            }}
          >
            <Flame size={17} />
            <span>{dailyStreak}d</span>
          </div>
        </div>
      </section>

      {/* Skill Mastery */}
      <section className="surface-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 10,
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>
            {tr(lang, 'masteryTitle')}
          </span>
          <TrendingUp size={16} color="#0A6FA0" />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          {skills.map((s) => {
            const samples = regProgress.skillSamples[s.id];
            const acc = regProgress.skillAccuracy[s.id];
            return (
              <div
                key={s.id}
                style={{
                  background: 'var(--screen-bg)',
                  borderRadius: 12,
                  padding: '9px 10px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 13,
                    marginBottom: 5,
                  }}
                >
                  <span>{lang === 'es' ? s.es : s.en}</span>
                  <span>{samples > 0 ? `${acc}%` : '—'}</span>
                </div>
                <div className="xp-track" style={{ height: 7 }}>
                  <div className="xp-fill" style={{ width: `${samples > 0 ? acc : 0}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          className="hw-btn hw-btn-primary"
          style={{ width: '100%', marginTop: 12, fontSize: 14, minHeight: 40 }}
          onClick={() => onStartWeakestGame(weakest.gameId)}
        >
          {tr(lang, 'weakestCta', {
            skill: lang === 'es' ? weakest.es : weakest.en,
          })}
        </button>
      </section>

      {/* Personal Bests */}
      <section className="surface-card">
        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 8,
          }}
        >
          {tr(lang, 'bestsTitle')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {GAME_CATALOG.map((g) => {
            const classicBest = regProgress.bestScores[`${g.id}:classic`] ?? 0;
            const streakBest = regProgress.bestScores[`${g.id}:streak`] ?? 0;
            const blitzBest = regProgress.bestScores[`${g.id}:blitz`] ?? 0;
            return (
              <div
                key={g.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 13,
                  padding: '5px 0',
                  borderBottom: '1px solid var(--card-border)',
                }}
              >
                <span style={{ fontWeight: 700 }}>
                  {lang === 'es' ? g.nameEs : g.nameEn}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    color: 'var(--text-sub)',
                  }}
                >
                  C:{classicBest || '—'} · S:{streakBest || '—'} · B:{blitzBest || '—'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Rematch Queue */}
      <section className="surface-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 6,
          }}
        >
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16 }}>
            {tr(lang, 'rematchQueueTitle')} ({regProgress.rematchQueue.length})
          </span>
          <RotateCw size={15} color="#0A6FA0" />
        </div>
        {regProgress.rematchQueue.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--text-sub)', fontWeight: 600 }}>
            {tr(lang, 'rematchEmptySub')}
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginBottom: 10 }}>
              {regProgress.rematchQueue.slice(0, 4).map((q) => (
                <div
                  key={q.id}
                  style={{
                    fontSize: 12,
                    background: 'var(--screen-bg)',
                    padding: '6px 9px',
                    borderRadius: 10,
                  }}
                >
                  <strong>{q.summaryTitle}</strong> — {q.summaryDetail}
                </div>
              ))}
            </div>
            <button
              type="button"
              className="hw-btn hw-btn-secondary"
              style={{ width: '100%', fontSize: 14, minHeight: 40 }}
              onClick={onStartRematch}
            >
              {tr(lang, 'startRematch')}
            </button>
          </>
        )}
      </section>

      {/* Achievements */}
      <section className="surface-card">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 16,
            marginBottom: 8,
          }}
        >
          <Award size={17} color="#C97A00" />
          <span>{tr(lang, 'achievementsTitle')}</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {ACHIEVEMENTS.map((a) => {
            const unlocked = regProgress.achievements.includes(a.id);
            return (
              <div
                key={a.id}
                style={{
                  borderRadius: 12,
                  padding: '8px 10px',
                  border: unlocked ? '1.5px solid #0E9549' : '1.5px dashed var(--card-border)',
                  opacity: unlocked ? 1 : 0.6,
                  background: unlocked ? 'rgba(14, 149, 73, 0.08)' : 'transparent',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 700,
                    fontSize: 13,
                  }}
                >
                  {unlocked ? '✓ ' : ''}
                  {lang === 'es' ? a.es : a.en}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-sub)', fontWeight: 600 }}>
                  {lang === 'es' ? a.descEs : a.descEn}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div style={{ fontSize: 11, textAlign: 'center', color: 'var(--text-sub)', fontWeight: 600 }}>
        {tr(lang, 'localNote')}
      </div>
    </div>
  );
};
