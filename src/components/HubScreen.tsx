import React from 'react';
import { BarChart3, ChevronDown, ChevronRight, Sparkles, Sun, Zap } from 'lucide-react';
import { SPECIES_LIST, isSpeciesLegalInReg } from '../data/championsRoster';
import { formatNumber, getRankInfo, tr } from '../data/locales';
import { GAME_CATALOG } from '../data/regulations';
import { DailyChallengeSet } from '../engine/generators';
import { getDailyResetCountdown } from '../engine/prng';
import {
  GameId,
  RegulationProgress,
  RotomFaceState,
  UserSettings,
} from '../types/calcademy';
import { PokemonArtwork } from './PokemonArtwork';
import { RotomFace } from './RotomFace';

interface HubScreenProps {
  settings: UserSettings;
  regProgress: RegulationProgress;
  dailyStreak: number;
  dailySet: DailyChallengeSet;
  activeTab: 'train' | 'progress' | 'settings';
  onTabChange: (tab: 'train' | 'progress' | 'settings') => void;
  onToggleLanguage: () => void;
  onCycleRegulation: () => void;
  onStartDaily: () => void;
  onStartRematch: () => void;
  onOpenGameSetup: (gameId: GameId) => void;
  onStartNewArrivals: () => void;
  rotomState: RotomFaceState;
  children?: React.ReactNode; // Used when rendering Progress or Settings inside the same shell
}

export const HubScreen: React.FC<HubScreenProps> = ({
  settings,
  regProgress,
  dailyStreak,
  dailySet,
  activeTab,
  onTabChange,
  onToggleLanguage,
  onCycleRegulation,
  onStartDaily,
  onStartRematch,
  onOpenGameSetup,
  onStartNewArrivals,
  rotomState,
  children,
}) => {
  const lang = settings.language;
  const rank = getRankInfo(regProgress.xp, lang);
  const xpPct = Math.min(100, Math.round((rank.currentLevelXp / rank.nextLevelXp) * 100));
  const dailyDone = regProgress.dailyCompleted[dailySet.dateUtc];
  const resetCountdown = getDailyResetCountdown();
  const rematchCount = regProgress.rematchQueue.length;
  const newArrivalsCount = SPECIES_LIST.filter(
    (s) => s.addedIn === settings.regulation && isSpeciesLegalInReg(s, settings.regulation)
  ).length;

  const bubbleGreeting =
    activeTab === 'train'
      ? dailyDone
        ? tr(lang, 'dailyDoneGreeting')
        : tr(lang, 'dailyGreeting')
      : activeTab === 'progress'
      ? `${rank.title} · Lv ${rank.level}`
      : lang === 'es'
      ? 'Ajustes de la Pokédex Rotom.'
      : 'Rotom Dex hardware & data settings.';

  const rematchSprites =
    rematchCount > 0
      ? [380, 381]
      : [380, 381];

  return (
    <div className={`dex-shell-root inset-${settings.insetTheme}`}>
      <div className="dex-device wide-desktop">
        {/* Top bar */}
        <div className="dex-top-zone">
          <header className="shell-header">
            <div className="brand-wordmark">
              <Zap size={20} fill="#FFCC33" color="#FFCC33" />
              <span>
                <span className="calc-accent">Calc</span>ademy
              </span>
            </div>
            <div className="header-pills">
              <button
                type="button"
                className="pill-reg"
                onClick={onCycleRegulation}
                title={lang === 'es' ? 'Cambiar reglamento' : 'Switch regulation'}
              >
                <span>Reg {settings.regulation}</span>
                <ChevronDown size={14} />
              </button>
              <button
                type="button"
                className="pill-lang"
                onClick={onToggleLanguage}
                aria-label="Toggle language"
              >
                {settings.language.toUpperCase()}
              </button>
            </div>
          </header>
        </div>

        {/* Left column (Rotom + Bubble + Nav on Desktop) */}
        <div className="dex-left-col">
          <div className="rotom-stage">
            <RotomFace
              state={rotomState}
              size="full"
              reactions={settings.rotomReactions}
            />
            <div className="speech-bubble tail-top">
              <div className="bubble-headline">{bubbleGreeting}</div>
              <div className="bubble-sub">
                {tr(lang, 'streakLabel', { count: dailyStreak })} · {rank.title} Lv {rank.level}
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginTop: 8,
                }}
              >
                <div className="xp-track" style={{ flex: 1 }}>
                  <div className="xp-fill" style={{ width: `${xpPct}%` }} />
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    fontWeight: 700,
                    color: '#4E6072',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {formatNumber(rank.currentLevelXp, lang)} / {formatNumber(rank.nextLevelXp, lang)} XP
                </span>
              </div>
            </div>
          </div>

          <nav className="hw-nav-grid" aria-label="Primary navigation">
            <button
              type="button"
              className={`hw-btn hw-nav-btn ${
                activeTab === 'train' ? 'hw-btn-primary' : 'hw-btn-secondary'
              }`}
              onClick={() => onTabChange('train')}
            >
              <Zap size={18} />
              <span>{tr(lang, 'navTrain')}</span>
            </button>
            <button
              type="button"
              className={`hw-btn hw-nav-btn ${
                activeTab === 'progress' ? 'hw-btn-primary' : 'hw-btn-secondary'
              }`}
              onClick={() => onTabChange('progress')}
            >
              <BarChart3 size={18} />
              <span>{tr(lang, 'navProgress')}</span>
            </button>
            <button
              type="button"
              className={`hw-btn hw-nav-btn ${
                activeTab === 'settings' ? 'hw-btn-primary' : 'hw-btn-secondary'
              }`}
              onClick={() => onTabChange('settings')}
            >
              <Sun size={18} />
              <span>{tr(lang, 'navSettings')}</span>
            </button>
          </nav>

          <footer className="fan-footer">{tr(lang, 'disclaimer')}</footer>
        </div>

        {/* Right column (Inset Screen) */}
        <div className="dex-right-col">
          <main className="inset-screen">
            {activeTab !== 'train' && children ? (
              children
            ) : (
              <>
                {/* Daily Calc Hero Card */}
                <section className="surface-card" style={{ padding: 14 }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        background: '#CF2F22',
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                        fontSize: 11,
                        padding: '3px 9px',
                        borderRadius: 999,
                      }}
                    >
                      {tr(lang, 'dailyBadge', { num: dailySet.dayNumber })}
                    </span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        color: 'var(--text-sub)',
                        fontWeight: 600,
                      }}
                    >
                      {tr(lang, 'resetsIn', { time: resetCountdown })}
                    </span>
                  </div>

                  <h1
                    style={{
                      margin: '8px 0 2px',
                      fontFamily: 'var(--font-display)',
                      fontSize: 22,
                      fontWeight: 700,
                    }}
                  >
                    {tr(lang, 'dailyTitle')}
                  </h1>
                  <p
                    style={{
                      margin: 0,
                      fontSize: 13,
                      fontWeight: 600,
                      color: 'var(--text-sub)',
                    }}
                  >
                    {tr(lang, 'dailySubtitle', { reg: settings.regulation })}
                  </p>

                  {/* 5 official Pokémon HOME artworks */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 4,
                      margin: '10px 0 12px',
                      padding: '4px 2px',
                    }}
                  >
                    {dailySet.featuredHomeIds.map((homeId, idx) => (
                      <div
                        key={`${homeId}-${idx}`}
                        style={{
                          flex: 1,
                          display: 'flex',
                          justifyContent: 'center',
                        }}
                      >
                        <PokemonArtwork
                          homeId={homeId}
                          name={`Daily ${idx + 1}`}
                          size={58}
                        />
                      </div>
                    ))}
                  </div>

                  {dailyDone ? (
                    <div
                      style={{
                        background: 'var(--platform-bg)',
                        borderRadius: 12,
                        padding: '10px 12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                      }}
                    >
                      <span style={{ fontSize: 18, letterSpacing: 2 }}>
                        {dailyDone.emojis
                          .map((e) => (e === 'green' ? '🟩' : e === 'yellow' ? '🟨' : '🟥'))
                          .join('')}
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          fontSize: 12,
                          color: 'var(--text-main)',
                        }}
                      >
                        {dailyDone.correctCount}/5 · {dailyDone.elapsedSeconds}s
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="hw-btn hw-btn-primary"
                      style={{ width: '100%' }}
                      onClick={onStartDaily}
                    >
                      <span>{tr(lang, 'playDaily')}</span>
                      <ChevronRight size={18} />
                    </button>
                  )}
                </section>

                {/* Rematch Banner */}
                <button
                  type="button"
                  onClick={onStartRematch}
                  disabled={rematchCount === 0}
                  style={{
                    background: '#121722',
                    color: '#FFFFFF',
                    borderRadius: 16,
                    padding: '10px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    textAlign: 'left',
                    opacity: rematchCount === 0 ? 0.72 : 1,
                    width: '100%',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', marginRight: 2 }}>
                    <PokemonArtwork homeId={rematchSprites[0]} name="Latias" size={40} />
                    <div style={{ marginLeft: -10 }}>
                      <PokemonArtwork homeId={rematchSprites[1]} name="Latios" size={40} />
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: 16,
                      }}
                    >
                      {rematchCount > 0
                        ? tr(lang, 'rematchCount', { count: rematchCount })
                        : tr(lang, 'rematchZero')}
                    </div>
                    <div style={{ fontSize: 12, color: '#A7B8CC', fontWeight: 600 }}>
                      {rematchCount > 0 ? tr(lang, 'rematchSub') : tr(lang, 'rematchEmptySub')}
                    </div>
                  </div>
                  {rematchCount > 0 && <ChevronRight size={18} color="#9BEFFF" />}
                </button>

                {/* Games Section Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '2px 2px 0',
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      fontSize: 12,
                      letterSpacing: '0.06em',
                      color: 'var(--text-sub)',
                    }}
                  >
                    {tr(lang, 'gamesHeader')}
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--text-sub)',
                    }}
                  >
                    {tr(lang, 'gamesUnlocked')}
                  </span>
                </div>

                {/* Dex-entry list of games */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {GAME_CATALOG.map((game) => {
                    const acc = regProgress.skillAccuracy[game.skill] || 0;
                    const samples = regProgress.skillSamples[game.skill] || 0;
                    return (
                      <button
                        key={game.id}
                        type="button"
                        className="surface-card"
                        onClick={() => onOpenGameSetup(game.id)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '10px 12px',
                          textAlign: 'left',
                          width: '100%',
                          transition: 'border-color 140ms, transform 100ms',
                        }}
                      >
                        <div
                          className="sprite-platform"
                          style={{ width: 54, height: 54, flexShrink: 0 }}
                        >
                          <PokemonArtwork
                            homeId={game.mascotHomeId}
                            name={lang === 'es' ? game.nameEs : game.nameEn}
                            size={48}
                          />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              fontSize: 11,
                              color: '#B8281C',
                            }}
                          >
                            {game.dexNo}
                          </div>
                          <div
                            style={{
                              fontFamily: 'var(--font-display)',
                              fontWeight: 700,
                              fontSize: 17,
                              lineHeight: 1.15,
                              color: 'var(--text-main)',
                            }}
                          >
                            {lang === 'es' ? game.nameEs : game.nameEn}
                          </div>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: 'var(--text-sub)',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {lang === 'es' ? game.subtitleEs : game.subtitleEn}
                          </div>
                        </div>
                        <div
                          style={{
                            width: 68,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: 4,
                            flexShrink: 0,
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'var(--font-display)',
                              fontWeight: 700,
                              fontSize: 14,
                              color: 'var(--text-main)',
                            }}
                          >
                            {samples > 0 ? `${acc}%` : '—'}
                          </span>
                          <div className="xp-track" style={{ width: '100%', height: 6 }}>
                            <div
                              className="xp-fill"
                              style={{ width: `${samples > 0 ? acc : 0}%` }}
                            />
                          </div>
                          <span
                            style={{
                              fontSize: 11,
                              fontWeight: 700,
                              color: 'var(--text-sub)',
                            }}
                          >
                            {lang === 'es' ? game.skillEs : game.skillEn}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* New Arrivals Banner */}
                {newArrivalsCount > 0 && (
                  <div
                    style={{
                      background: 'rgba(10, 111, 160, 0.1)',
                      border: '1.5px solid rgba(10, 111, 160, 0.35)',
                      borderRadius: 14,
                      padding: '10px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Sparkles size={18} color="#0A6FA0" />
                      <span
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontWeight: 700,
                          fontSize: 14,
                          color: 'var(--text-main)',
                        }}
                      >
                        {tr(lang, 'newArrivalsBanner', {
                          reg: settings.regulation,
                          count: newArrivalsCount,
                        })}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={onStartNewArrivals}
                      style={{
                        background: '#0A6FA0',
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-display)',
                        fontWeight: 700,
                        fontSize: 12,
                        padding: '6px 10px',
                        borderRadius: 10,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tr(lang, 'drillNewArrivals')}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
