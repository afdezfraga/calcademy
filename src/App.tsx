import React, { useEffect, useMemo, useState } from 'react';
import { GameSetupModal } from './components/GameSetupModal';
import { HubScreen } from './components/HubScreen';
import { ProgressScreen } from './components/ProgressScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { SessionRunner } from './components/SessionRunner';
import { SettingsScreen } from './components/SettingsScreen';
import { REGULATIONS } from './data/regulations';
import { generateDailyCalc } from './engine/generators';
import { randomSeedNonce } from './engine/prng';
import {
  loadProgress,
  loadSettings,
  parseChallengeUrl,
  recordSessionResults,
  resetAllProgress,
  saveProgress,
  saveSettings,
} from './state/storage';
import {
  AnswerRecord,
  AnyQuestion,
  AppProgressStore,
  GameId,
  QuestionConfig,
  RegulationId,
  RotomFaceState,
  UserSettings,
} from './types/calcademy';

type ScreenState =
  | { view: 'hub'; tab: 'train' | 'progress' | 'settings' }
  | {
      view: 'playing';
      sessionKind: GameId | 'daily' | 'rematch';
      config: QuestionConfig;
      initialItems?: { gameId: GameId; question: AnyQuestion }[];
      dailyDayNumber?: number;
      dailyDateUtc?: string;
    }
  | {
      view: 'results';
      sessionKind: GameId | 'daily' | 'rematch';
      config: QuestionConfig;
      records: AnswerRecord[];
      totalScore: number;
      bestStreak: number;
      elapsedSeconds: number;
      xpEarned: number;
      isNewBest: boolean;
      dailyDayNumber?: number;
    };

export const App: React.FC = () => {
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());
  const [progress, setProgress] = useState<AppProgressStore>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenState>({ view: 'hub', tab: 'train' });
  const [setupModal, setSetupModal] = useState<{
    gameId: GameId;
    newArrivals?: boolean;
  } | null>(null);
  const [hubRotomState, setHubRotomState] = useState<RotomFaceState>('idle');

  const regProgress = progress.byRegulation[settings.regulation];

  const dailySet = useMemo(
    () => generateDailyCalc(settings.regulation),
    [settings.regulation]
  );

  // Handle challenge link on first load
  useEffect(() => {
    const challenge = parseChallengeUrl();
    if (challenge) {
      updateSettings({ regulation: challenge.regulation });
      setScreen({
        view: 'playing',
        sessionKind: challenge.gameId,
        config: {
          regulation: challenge.regulation,
          layer: challenge.layer,
          difficulty: challenge.difficulty,
          mode: challenge.mode,
          metric: challenge.metric,
          seed: challenge.seed,
        },
      });
      // Clear query params cleanly without reload
      window.history.replaceState({}, '', window.location.pathname);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateSettings = (patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      saveSettings(next);
      return next;
    });
  };

  const handleCycleRegulation = () => {
    const order: RegulationId[] = ['M-D', 'M-C', 'M-B', 'M-A'];
    const nextReg = order[(order.indexOf(settings.regulation) + 1) % order.length];
    updateSettings({ regulation: nextReg });
    setHubRotomState('scanning');
    window.setTimeout(() => setHubRotomState('idle'), 650);
  };

  const handleStartDaily = () => {
    setScreen({
      view: 'playing',
      sessionKind: 'daily',
      config: {
        regulation: settings.regulation,
        layer: 'L2',
        difficulty: 'standard',
        mode: 'daily',
        seed: `daily-${dailySet.dateUtc}`,
      },
      initialItems: dailySet.items,
      dailyDayNumber: dailySet.dayNumber,
      dailyDateUtc: dailySet.dateUtc,
    });
  };

  const handleStartRematch = () => {
    if (regProgress.rematchQueue.length === 0) return;
    const queueItems = regProgress.rematchQueue.slice(0, 10).map((q) => ({
      gameId: q.gameId,
      question: q.question,
    }));
    setScreen({
      view: 'playing',
      sessionKind: 'rematch',
      config: {
        regulation: settings.regulation,
        layer: 'L2',
        difficulty: 'standard',
        mode: 'rematch',
        seed: randomSeedNonce(),
      },
      initialItems: queueItems,
    });
  };

  const handleFinishSession = (
    playingState: Extract<ScreenState, { view: 'playing' }>,
    result: {
      records: AnswerRecord[];
      totalScore: number;
      bestStreak: number;
      elapsedSeconds: number;
      xpEarned: number;
      manualRematchIds: Set<string>;
    }
  ) => {
    const recorded = recordSessionResults(progress, {
      regulation: playingState.config.regulation,
      gameId: playingState.sessionKind,
      mode: playingState.config.mode,
      records: result.records,
      totalScore: result.totalScore,
      xpEarned: result.xpEarned,
      dailyMeta:
        playingState.sessionKind === 'daily' && playingState.dailyDateUtc
          ? {
              dateUtc: playingState.dailyDateUtc,
              dayNumber: playingState.dailyDayNumber ?? 1,
              elapsedSeconds: result.elapsedSeconds,
            }
          : undefined,
      manualRematchIds: result.manualRematchIds,
    });
    saveProgress(recorded.nextStore);
    setProgress(recorded.nextStore);

    setScreen({
      view: 'results',
      sessionKind: playingState.sessionKind,
      config: playingState.config,
      records: result.records,
      totalScore: result.totalScore,
      bestStreak: result.bestStreak,
      elapsedSeconds: result.elapsedSeconds,
      xpEarned: result.xpEarned,
      isNewBest: recorded.isNewBest,
      dailyDayNumber: playingState.dailyDayNumber,
    });
  };

  if (screen.view === 'playing') {
    return (
      <SessionRunner
        settings={settings}
        sessionKind={screen.sessionKind}
        config={screen.config}
        initialItems={screen.initialItems}
        dailyDayNumber={screen.dailyDayNumber}
        onQuit={() => setScreen({ view: 'hub', tab: 'train' })}
        onFinish={(res) => handleFinishSession(screen, res)}
      />
    );
  }

  if (screen.view === 'results') {
    return (
      <ResultsScreen
        settings={settings}
        regProgress={progress.byRegulation[screen.config.regulation]}
        gameId={screen.sessionKind}
        config={screen.config}
        records={screen.records}
        totalScore={screen.totalScore}
        bestStreak={screen.bestStreak}
        elapsedSeconds={screen.elapsedSeconds}
        xpEarned={screen.xpEarned}
        isNewBest={screen.isNewBest}
        dailyDayNumber={screen.dailyDayNumber}
        onPlayAgain={() => {
          const freshConfig: QuestionConfig = {
            ...screen.config,
            seed: randomSeedNonce(),
          };
          setScreen({
            view: 'playing',
            sessionKind: screen.sessionKind,
            config: freshConfig,
          });
        }}
        onBackToHub={() => setScreen({ view: 'hub', tab: 'train' })}
      />
    );
  }

  const activeTab = screen.tab;
  // Ensure regulation exists
  if (!REGULATIONS.some((r) => r.id === settings.regulation)) {
    updateSettings({ regulation: 'M-D' });
  }

  return (
    <>
      <HubScreen
        settings={settings}
        regProgress={regProgress}
        dailyStreak={progress.dailyStreak}
        dailySet={dailySet}
        activeTab={activeTab}
        onTabChange={(tab) => setScreen({ view: 'hub', tab })}
        onToggleLanguage={() =>
          updateSettings({ language: settings.language === 'en' ? 'es' : 'en' })
        }
        onCycleRegulation={handleCycleRegulation}
        onStartDaily={handleStartDaily}
        onStartRematch={handleStartRematch}
        onOpenGameSetup={(gameId) => setSetupModal({ gameId })}
        onStartNewArrivals={() =>
          setSetupModal({ gameId: 'stat-duel', newArrivals: true })
        }
        rotomState={hubRotomState}
      >
        {activeTab === 'progress' && (
          <ProgressScreen
            settings={settings}
            regProgress={regProgress}
            dailyStreak={progress.dailyStreak}
            onStartWeakestGame={(gameId) => setSetupModal({ gameId })}
            onStartRematch={handleStartRematch}
          />
        )}
        {activeTab === 'settings' && (
          <SettingsScreen
            settings={settings}
            progress={progress}
            onUpdateSettings={updateSettings}
            onImportProgress={(imported) => {
              saveProgress(imported);
              setProgress(imported);
            }}
            onResetProgress={() => {
              const cleared = resetAllProgress();
              setProgress(cleared);
            }}
          />
        )}
      </HubScreen>

      {setupModal && (
        <GameSetupModal
          gameId={setupModal.gameId}
          settings={settings}
          initialNewArrivals={setupModal.newArrivals}
          onClose={() => setSetupModal(null)}
          onStart={(cfg) => {
            const gId = setupModal.gameId;
            setSetupModal(null);
            setScreen({
              view: 'playing',
              sessionKind: gId,
              config: cfg,
            });
          }}
        />
      )}
    </>
  );
};
