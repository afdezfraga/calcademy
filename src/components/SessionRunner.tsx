import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronRight, Lightbulb, RotateCw } from 'lucide-react';
import {
  formatPercent,
  formatSpeciesName,
  STAT_LABELS,
  tr,
} from '../data/locales';
import { GAME_CATALOG } from '../data/regulations';
import {
  evaluateTurnOrder,
  generateKoOrNotBatch,
  generateMetaDuelBatch,
  generateStatDuelBatch,
  generateTurnOrderBatch,
  generateTypeBlitzBatch,
} from '../engine/generators';
import { randomSeedNonce } from '../engine/prng';
import { formatMult } from '../engine/typeChart';
import {
  AnswerRecord,
  AnyQuestion,
  EffectivenessValue,
  GameId,
  QuestionConfig,
  RotomFaceState,
  UserSettings,
} from '../types/calcademy';
import { playRotomBlip } from '../utils/sound';
import { GameShell } from './GameShell';
import { KoOrNotView } from './games/KoOrNotView';
import { MetaDuelView } from './games/MetaDuelView';
import { StatDuelView } from './games/StatDuelView';
import { TurnOrderView } from './games/TurnOrderView';
import { TypeBlitzView } from './games/TypeBlitzView';

interface SessionItem {
  gameId: GameId;
  question: AnyQuestion;
}

interface SessionRunnerProps {
  settings: UserSettings;
  sessionKind: GameId | 'daily' | 'rematch';
  config: QuestionConfig;
  initialItems?: SessionItem[];
  dailyDayNumber?: number;
  onQuit: () => void;
  onFinish: (result: {
    records: AnswerRecord[];
    totalScore: number;
    bestStreak: number;
    elapsedSeconds: number;
    xpEarned: number;
    manualRematchIds: Set<string>;
  }) => void;
}

function generateItemsForGame(
  gameId: GameId,
  config: QuestionConfig,
  count: number,
  myTeam: string[]
): SessionItem[] {
  switch (gameId) {
    case 'stat-duel':
      return generateStatDuelBatch(config, count, myTeam).map((q) => ({
        gameId,
        question: q,
      }));
    case 'ko-or-not':
      return generateKoOrNotBatch(config, count, myTeam).map((q) => ({
        gameId,
        question: q,
      }));
    case 'turn-order':
      return generateTurnOrderBatch(config, count, myTeam).map((q) => ({
        gameId,
        question: q,
      }));
    case 'type-blitz':
      return generateTypeBlitzBatch(config, count).map((q) => ({
        gameId,
        question: q,
      }));
    case 'meta-duel':
      return generateMetaDuelBatch(config, count).map((q) => ({
        gameId,
        question: q,
      }));
  }
}

export const SessionRunner: React.FC<SessionRunnerProps> = ({
  settings,
  sessionKind,
  config,
  initialItems,
  dailyDayNumber,
  onQuit,
  onFinish,
}) => {
  const lang = settings.language;
  const isBlitz = config.mode === 'blitz' || sessionKind === 'type-blitz';
  const isStreak = config.mode === 'streak' && sessionKind !== 'daily' && sessionKind !== 'rematch';
  const perQuestionSeconds = config.difficulty === 'hard' ? 10 : 14;

  const [items, setItems] = useState<SessionItem[]>(() => {
    if (initialItems && initialItems.length > 0) return initialItems;
    const gId = sessionKind === 'daily' || sessionKind === 'rematch' ? 'stat-duel' : sessionKind;
    const batchCount = isBlitz ? 30 : isStreak ? 15 : 10;
    return generateItemsForGame(gId, config, batchCount, settings.myTeamSpecies);
  });

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [records, setRecords] = useState<AnswerRecord[]>([]);
  const [manualRematchIds, setManualRematchIds] = useState<Set<string>>(new Set());

  // Per-question UI state
  const [revealed, setRevealed] = useState(false);
  const [chosenChoice, setChosenChoice] = useState<unknown>(null);
  const [lastOutcome, setLastOutcome] = useState<'correct' | 'partial' | 'wrong' | null>(null);
  const [lastPoints, setLastPoints] = useState<number>(0);
  const [bubbleVerdict, setBubbleVerdict] = useState<{ title: string; sub?: string } | null>(null);
  const [lookDir, setLookDir] = useState<'left' | 'right' | 'center'>('center');
  const [hintShown, setHintShown] = useState(false);
  const [shakeScreen, setShakeScreen] = useState(false);

  // Turn Order state
  const [turnOrderIds, setTurnOrderIds] = useState<string[]>([]);

  // Timers
  const [timeLeft, setTimeLeft] = useState<number>(isBlitz ? 60 : perQuestionSeconds);
  const startTimeRef = useRef<number>(Date.now());
  const finishedRef = useRef(false);

  const currentItem = items[index];
  const currentQ = currentItem?.question;

  // Reset Turn Order order when question changes
  useEffect(() => {
    if (currentQ?.kind === 'turn-order') {
      setTurnOrderIds(currentQ.units.map((u) => u.id));
    }
    setHintShown(false);
    setLookDir('center');
    if (!isBlitz) {
      setTimeLeft(perQuestionSeconds);
    }
  }, [index, currentQ, isBlitz, perQuestionSeconds]);

  // Append more questions dynamically if needed in Streak or Blitz
  useEffect(() => {
    if ((isStreak || isBlitz) && index >= items.length - 3 && sessionKind !== 'daily' && sessionKind !== 'rematch') {
      const gId = sessionKind;
      const extra = generateItemsForGame(
        gId,
        { ...config, seed: `${config.seed}-ext-${items.length}-${randomSeedNonce()}` },
        10,
        settings.myTeamSpecies
      );
      setItems((prev) => [...prev, ...extra]);
    }
  }, [index, items.length, isStreak, isBlitz, sessionKind, config, settings.myTeamSpecies]);

  const multiplier = useMemo(() => {
    if (streak >= 5) return 2.0;
    if (streak >= 3) return 1.5;
    if (streak >= 1) return 1.2;
    return 1.0;
  }, [streak]);

  const triggerFinish = useCallback(
    (finalRecords: AnswerRecord[], finalScore: number, finalBestStreak: number) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const xpEarned = Math.max(30, Math.round(finalScore * 0.22));
      playRotomBlip('celebrate', settings.soundEnabled);
      onFinish({
        records: finalRecords,
        totalScore: finalScore,
        bestStreak: finalBestStreak,
        elapsedSeconds,
        xpEarned,
        manualRematchIds,
      });
    },
    [onFinish, manualRematchIds, settings.soundEnabled]
  );

  // Countdown tick
  useEffect(() => {
    if (!settings.timerEnabled && !isBlitz) return;
    if (revealed && !isBlitz) return;

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.timerEnabled, isBlitz, revealed, index]);

  const handleRevealOutcome = useCallback(
    (params: {
      outcome: 'correct' | 'partial' | 'wrong';
      basePoints: number;
      verdictTitle: string;
      verdictSub?: string;
      summaryTitle: string;
      summaryDetail: string;
      leftHomeId?: number;
      rightHomeId?: number;
      chosen: unknown;
    }) => {
      if (revealed || !currentItem) return;
      const nextStreak = params.outcome === 'correct' ? streak + 1 : 0;
      const nextBestStreak = Math.max(bestStreak, nextStreak);
      const earned =
        params.outcome === 'wrong'
          ? 0
          : Math.round(params.basePoints * multiplier);
      const nextScore = score + earned;

      const rec: AnswerRecord = {
        questionId: currentQ.id,
        gameId: currentItem.gameId,
        summaryTitle: params.summaryTitle,
        summaryDetail: params.summaryDetail,
        leftHomeId: params.leftHomeId,
        rightHomeId: params.rightHomeId,
        outcome: params.outcome,
        points: earned,
        question: currentQ,
      };

      const nextRecords = [...records, rec];
      setRecords(nextRecords);
      setStreak(nextStreak);
      setBestStreak(nextBestStreak);
      setScore(nextScore);
      setLastOutcome(params.outcome);
      setLastPoints(earned);
      setChosenChoice(params.chosen);
      setBubbleVerdict({ title: params.verdictTitle, sub: params.verdictSub });
      setRevealed(true);

      if (params.outcome === 'wrong') {
        setShakeScreen(true);
        window.setTimeout(() => setShakeScreen(false), 450);
        playRotomBlip('wrong', settings.soundEnabled);
      } else {
        playRotomBlip('correct', settings.soundEnabled);
      }

      // In Blitz mode, auto-advance quickly after 850ms!
      if (isBlitz) {
        window.setTimeout(() => {
          setRevealed(false);
          setChosenChoice(null);
          setLastOutcome(null);
          setBubbleVerdict(null);
          setIndex((i) => i + 1);
        }, 850);
      }
    },
    [
      revealed,
      currentItem,
      currentQ,
      streak,
      bestStreak,
      multiplier,
      score,
      records,
      settings.soundEnabled,
      isBlitz,
    ]
  );

  // Handle Blitz time up or per-question timeout
  useEffect(() => {
    if (timeLeft !== 0) return;
    if (isBlitz) {
      triggerFinish(records, score, bestStreak);
      return;
    }
    if (settings.timerEnabled && !revealed && currentQ) {
      // Timeout counts as wrong
      handleRevealOutcome({
        outcome: 'wrong',
        basePoints: 0,
        verdictTitle: lang === 'es' ? 'Bzzzt… ¡tiempo agotado!' : "Bzzzt… time's up!",
        verdictSub:
          lang === 'es' ? 'Añadido a tus revanchas.' : 'Queued for a rematch.',
        summaryTitle: formatSummaryTitle(currentQ, lang),
        summaryDetail: lang === 'es' ? 'Tiempo agotado.' : 'Timed out.',
        leftHomeId: getHomeIds(currentQ)[0],
        rightHomeId: getHomeIds(currentQ)[1],
        chosen: null,
      });
    }
  }, [
    timeLeft,
    isBlitz,
    settings.timerEnabled,
    revealed,
    currentQ,
    records,
    score,
    bestStreak,
    triggerFinish,
    handleRevealOutcome,
    lang,
  ]);

  const handleNext = useCallback(() => {
    if (!revealed) return;
    if (isStreak && lastOutcome === 'wrong') {
      triggerFinish(records, score, bestStreak);
      return;
    }
    if (index + 1 >= items.length) {
      triggerFinish(records, score, bestStreak);
      return;
    }
    setRevealed(false);
    setChosenChoice(null);
    setLastOutcome(null);
    setBubbleVerdict(null);
    setIndex((i) => i + 1);
  }, [revealed, isStreak, lastOutcome, index, items.length, records, score, bestStreak, triggerFinish]);

  // Enter key advances after reveal
  useEffect(() => {
    if (!revealed || isBlitz) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') handleNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, isBlitz, handleNext]);

  // Question answer handlers
  const answerStatDuel = useCallback(
    (choice: 'left' | 'right' | 'tie') => {
      if (currentQ?.kind !== 'stat-duel' || revealed) return;
      const isRight = choice === currentQ.correctChoice;
      const lName = formatSpeciesName(currentQ.left.species.id, lang);
      const rName = formatSpeciesName(currentQ.right.species.id, lang);
      const lv = currentQ.left.statValue;
      const rv = currentQ.right.statValue;
      const gap = Math.abs(lv - rv);
      const winner = lv >= rv ? lName : rName;

      const detail =
        lv === rv
          ? lang === 'es'
            ? `Ambos ${lv}: empate.`
            : `Both ${lv}: it was a tie.`
          : lang === 'es'
          ? `${lName} ${lv} vs ${rName} ${rv} (dif. ${gap}).`
          : `${lName} ${lv} vs ${rName} ${rv} (by ${gap}).`;

      const title = isRight
        ? lv === rv
          ? lang === 'es'
            ? `¡Bzzt! Empate clavado en ${lv}.`
            : `Bzzt! Spot-on tie at ${lv}.`
          : lang === 'es'
          ? `¡Bzzt! ${winner} gana por ${gap}.`
          : `Bzzt! ${winner} wins by ${gap}.`
        : lang === 'es'
        ? `Bzzzt… ${lName} ${lv} vs ${rName} ${rv}.`
        : `Bzzzt… ${lName} ${lv} vs ${rName} ${rv}.`;

      handleRevealOutcome({
        outcome: isRight ? 'correct' : 'wrong',
        basePoints: 100,
        verdictTitle: title,
        verdictSub: isRight
          ? undefined
          : lang === 'es'
          ? 'Añadido a tus revanchas.'
          : 'Queued for a rematch.',
        summaryTitle: `${lName} vs ${rName}`,
        summaryDetail: detail,
        leftHomeId: currentQ.left.species.homeId,
        rightHomeId: currentQ.right.species.homeId,
        chosen: choice,
      });
    },
    [currentQ, revealed, lang, handleRevealOutcome]
  );

  const answerKoOrNot = useCallback(
    (choice: 'ko' | 'survives' | 'roll') => {
      if (currentQ?.kind !== 'ko-or-not' || revealed) return;
      const isRight = choice === currentQ.correctChoice;
      const pctText = `${formatPercent(currentQ.minPct, lang)}–${formatPercent(
        currentQ.maxPct,
        lang
      )}`;
      const title = isRight
        ? currentQ.correctChoice === 'ko'
          ? lang === 'es'
            ? '¡Bzzt! OHKO asegurado.'
            : 'Bzzt! Guaranteed OHKO.'
          : currentQ.correctChoice === 'roll'
          ? lang === 'es'
            ? `¡Bzzt! Es roll (${formatPercent(currentQ.koChance, lang)} KO).`
            : `Bzzt! It's a roll (${formatPercent(currentQ.koChance, lang)} KO).`
          : lang === 'es'
          ? `¡Bzzt! Aguanta (${pctText}).`
          : `Bzzt! Survives (${pctText}).`
        : lang === 'es'
        ? `Bzzzt… hace ${pctText}.`
        : `Bzzzt… deals ${pctText}.`;

      const atkName = formatSpeciesName(currentQ.attacker.id, lang);
      const defName = formatSpeciesName(currentQ.defender.id, lang);

      handleRevealOutcome({
        outcome: isRight ? 'correct' : 'wrong',
        basePoints: hintShown ? 50 : 120,
        verdictTitle: title,
        verdictSub: isRight
          ? undefined
          : lang === 'es'
          ? 'Añadido a tus revanchas.'
          : 'Queued for a rematch.',
        summaryTitle: `${atkName} → ${defName}`,
        summaryDetail: `${currentQ.move.id}: ${pctText}`,
        leftHomeId: currentQ.attacker.homeId,
        rightHomeId: currentQ.defender.homeId,
        chosen: choice,
      });
    },
    [currentQ, revealed, lang, hintShown, handleRevealOutcome]
  );

  const answerTurnOrder = useCallback(() => {
    if (currentQ?.kind !== 'turn-order' || revealed) return;
    const ev = evaluateTurnOrder(turnOrderIds, currentQ.expectedGroups);
    const outcome = ev.isPerfect
      ? 'correct'
      : ev.correctPairs >= 4
      ? 'partial'
      : 'wrong';
    const title = ev.isPerfect
      ? lang === 'es'
        ? '¡Bzzt! Orden perfecto (6/6 pares).'
        : 'Bzzt! Clockwork order (6/6 pairs).'
      : lang === 'es'
      ? `${ev.correctPairs}/6 pares en orden.`
      : `${ev.correctPairs}/6 pairs in order.`;

    handleRevealOutcome({
      outcome,
      basePoints: ev.score,
      verdictTitle: title,
      verdictSub:
        outcome === 'wrong'
          ? lang === 'es'
            ? 'Añadido a tus revanchas.'
            : 'Queued for a rematch.'
          : undefined,
      summaryTitle:
        lang === 'es' ? 'Orden de turno (4 Pokémon)' : 'Turn Order (4 Pokémon)',
      summaryDetail: `${ev.correctPairs}/6 ${lang === 'es' ? 'pares' : 'pairs'}`,
      leftHomeId: currentQ.units[0].species.homeId,
      rightHomeId: currentQ.units[1].species.homeId,
      chosen: turnOrderIds,
    });
  }, [currentQ, revealed, turnOrderIds, lang, handleRevealOutcome]);

  const answerTypeBlitz = useCallback(
    (mult: EffectivenessValue) => {
      if (currentQ?.kind !== 'type-blitz' || revealed) return;
      const isRight = mult === currentQ.correctMultiplier;
      const mLabel = `×${formatMult(currentQ.correctMultiplier)}`;
      const title = isRight
        ? lang === 'es'
          ? `¡Bzzt! Exacto: ${mLabel}.`
          : `Bzzt! Clean: ${mLabel}.`
        : lang === 'es'
        ? `Bzzzt… era ${mLabel}.`
        : `Bzzzt… it was ${mLabel}.`;

      handleRevealOutcome({
        outcome: isRight ? 'correct' : 'wrong',
        basePoints: 100,
        verdictTitle: title,
        verdictSub: lang === 'es' ? currentQ.reasonEs : currentQ.reasonEn,
        summaryTitle: `${currentQ.moveName} → ${formatSpeciesName(currentQ.defender.id, lang)}`,
        summaryDetail: `${mLabel} · ${lang === 'es' ? currentQ.reasonEs : currentQ.reasonEn}`,
        leftHomeId: currentQ.defender.homeId,
        chosen: mult,
      });
    },
    [currentQ, revealed, lang, handleRevealOutcome]
  );

  const answerMetaDuel = useCallback(
    (choice: 'left' | 'right') => {
      if (currentQ?.kind !== 'meta-duel' || revealed) return;
      const isRight = choice === currentQ.correctChoice;
      const lName = formatSpeciesName(currentQ.left.id, lang);
      const rName = formatSpeciesName(currentQ.right.id, lang);
      const lPct = formatPercent(currentQ.leftUsage, lang, 1);
      const rPct = formatPercent(currentQ.rightUsage, lang, 1);
      const winner = currentQ.leftUsage >= currentQ.rightUsage ? lName : rName;

      handleRevealOutcome({
        outcome: isRight ? 'correct' : 'wrong',
        basePoints: 100,
        verdictTitle: isRight
          ? lang === 'es'
            ? `¡Bzzt! ${winner} lidera (${lPct} vs ${rPct}).`
            : `Bzzt! ${winner} leads (${lPct} vs ${rPct}).`
          : lang === 'es'
          ? `Bzzzt… ${lName} ${lPct} vs ${rName} ${rPct}.`
          : `Bzzzt… ${lName} ${lPct} vs ${rName} ${rPct}.`,
        summaryTitle: `${lName} vs ${rName}`,
        summaryDetail: `${lPct} vs ${rPct}`,
        leftHomeId: currentQ.left.homeId,
        rightHomeId: currentQ.right.homeId,
        chosen: choice,
      });
    },
    [currentQ, revealed, lang, handleRevealOutcome]
  );

  if (!currentItem || !currentQ) return null;

  // Rotom Face State
  let rotomState: RotomFaceState = 'idle';
  if (revealed) {
    rotomState = lastOutcome === 'wrong' ? 'wrong' : 'correct';
  } else if (settings.timerEnabled && timeLeft <= 3) {
    rotomState = 'thinking';
  } else if (lookDir !== 'center') {
    rotomState = 'looking';
  } else if (streak >= 3) {
    rotomState = 'streak';
  }

  // Title & Subtitle
  const gameMeta = GAME_CATALOG.find((g) => g.id === currentItem.gameId)!;
  const shellTitle =
    sessionKind === 'daily'
      ? tr(lang, 'dailyTitle')
      : sessionKind === 'rematch'
      ? lang === 'es'
        ? 'Revanchas'
        : 'Rematch'
      : lang === 'es'
      ? gameMeta.nameEs
      : gameMeta.nameEn;

  const shellSubtitle =
    sessionKind === 'daily'
      ? tr(lang, 'dailyModeLabel', { num: dailyDayNumber ?? 1, current: index + 1 })
      : isBlitz
      ? tr(lang, 'blitzLabel', { current: records.length })
      : isStreak
      ? tr(lang, 'streakQuestion', { current: index + 1 })
      : sessionKind === 'rematch'
      ? tr(lang, 'rematchModeLabel', { current: index + 1, total: items.length })
      : tr(lang, 'questionProgress', { current: index + 1, total: items.length });

  // Progress LEDs (only for fixed-length rounds)
  const progressDots =
    isBlitz || isStreak
      ? undefined
      : items.map((_, i) => {
          if (i < records.length) return records[i].outcome;
          if (i === index) return 'current';
          return 'pending';
        });

  // Question Prompt in Bubble
  let promptTitle = '';
  let promptSub = '';
  let layerChip = '';
  if (currentQ.kind === 'stat-duel') {
    const statLabel =
      lang === 'es'
        ? STAT_LABELS[currentQ.metric].es
        : STAT_LABELS[currentQ.metric].en;
    promptTitle =
      currentQ.layer === 'L3' && currentQ.metric === 'spe'
        ? tr(lang, 'fasterPrompt')
        : tr(lang, 'higherPrompt', { stat: statLabel });
    promptSub = tr(lang, 'statDuelHint');
    layerChip = `${tr(lang, `layer${currentQ.layer}`)} · ${currentQ.layer}`;
  } else if (currentQ.kind === 'ko-or-not') {
    promptTitle = tr(lang, 'koPrompt');
    promptSub = tr(lang, 'koHint');
    layerChip = `${tr(lang, `layer${currentQ.layer}`)} · ${currentQ.layer}`;
  } else if (currentQ.kind === 'turn-order') {
    promptTitle = tr(lang, 'turnOrderPrompt');
    promptSub = tr(lang, 'turnOrderHint');
    layerChip = `${tr(lang, `layer${currentQ.layer}`)} · ${currentQ.layer}`;
  } else if (currentQ.kind === 'type-blitz') {
    promptTitle = tr(lang, 'typeBlitzPrompt');
    layerChip = `${tr(lang, `layer${currentQ.layer}`)} · ${currentQ.layer}`;
  } else if (currentQ.kind === 'meta-duel') {
    promptTitle = tr(lang, 'metaDuelPrompt', { reg: config.regulation });
  }

  const isInRematch = manualRematchIds.has(currentQ.id) || (revealed && lastOutcome === 'wrong');
  const toggleRematch = () => {
    setManualRematchIds((prev) => {
      const next = new Set(prev);
      if (next.has(currentQ.id)) next.delete(currentQ.id);
      else next.add(currentQ.id);
      return next;
    });
  };

  // Timer LCD bar
  const maxTimer = isBlitz ? 60 : perQuestionSeconds;
  const activeSegments = Math.ceil((timeLeft / maxTimer) * 10);

  const renderBelowScreen = () => {
    const timerStrip =
      settings.timerEnabled || isBlitz ? (
        <div className="lcd-strip lcd-timer-row">
          <span style={{ fontWeight: 700, letterSpacing: '0.06em' }}>
            {tr(lang, 'timeLabel')}
          </span>
          <div className="lcd-segments">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={`lcd-seg ${
                  i < activeSegments ? (timeLeft <= 3 ? 'urgent' : 'active') : ''
                }`}
              />
            ))}
          </div>
          <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
            0:{String(timeLeft).padStart(2, '0')}
          </span>
        </div>
      ) : null;

    if (currentQ.kind === 'type-blitz') {
      const mults: EffectivenessValue[] = [0, 0.25, 0.5, 1, 2, 4];
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {timerStrip}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 8,
            }}
          >
            {mults.map((m) => {
              const isCorrectAns = revealed && m === currentQ.correctMultiplier;
              const isWrongPicked =
                revealed && chosenChoice === m && m !== currentQ.correctMultiplier;
              return (
                <button
                  key={m}
                  type="button"
                  disabled={revealed}
                  className={`hw-btn ${
                    isCorrectAns
                      ? 'hw-btn-correct'
                      : isWrongPicked
                      ? 'hw-btn-wrong'
                      : 'hw-btn-secondary'
                  }`}
                  style={{ fontSize: 18 }}
                  onClick={() => answerTypeBlitz(m)}
                >
                  ×{formatMult(m)}
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (!revealed) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {timerStrip}

          {currentQ.kind === 'stat-duel' && (
            <button
              type="button"
              className="hw-btn hw-btn-secondary"
              style={{ width: '100%' }}
              onClick={() => answerStatDuel('tie')}
            >
              {currentQ.metric === 'spe' ? tr(lang, 'speedTieBtn') : tr(lang, 'tieBtn')}
            </button>
          )}

          {currentQ.kind === 'ko-or-not' && (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: currentQ.allowRollButton ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
                  gap: 8,
                }}
              >
                <button
                  type="button"
                  className="hw-btn hw-btn-secondary"
                  onClick={() => answerKoOrNot('ko')}
                >
                  {tr(lang, 'btnKo')}
                </button>
                <button
                  type="button"
                  className="hw-btn hw-btn-secondary"
                  onClick={() => answerKoOrNot('survives')}
                >
                  {tr(lang, 'btnSurvives')}
                </button>
                {currentQ.allowRollButton && (
                  <button
                    type="button"
                    className="hw-btn hw-btn-secondary"
                    onClick={() => answerKoOrNot('roll')}
                  >
                    {tr(lang, 'btnRoll')}
                  </button>
                )}
              </div>
              {!hintShown ? (
                <button
                  type="button"
                  onClick={() => setHintShown(true)}
                  style={{
                    color: 'rgba(255,255,255,0.88)',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    padding: 4,
                  }}
                >
                  <Lightbulb size={14} />
                  <span>{tr(lang, 'showHint')}</span>
                </button>
              ) : (
                <div className="lcd-strip">
                  {currentQ.modifierTags.join(' · ')}
                </div>
              )}
            </>
          )}

          {currentQ.kind === 'turn-order' && (
            <button
              type="button"
              className="hw-btn hw-btn-primary"
              style={{ width: '100%' }}
              onClick={answerTurnOrder}
            >
              {tr(lang, 'lockOrder')}
            </button>
          )}
        </div>
      );
    }

    // Revealed state below screen
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {/* KO or Not result buttons highlight */}
        {currentQ.kind === 'ko-or-not' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: currentQ.allowRollButton ? 'repeat(3, 1fr)' : 'repeat(2, 1fr)',
              gap: 8,
            }}
          >
            {(['ko', 'survives', ...(currentQ.allowRollButton ? ['roll'] : [])] as const).map(
              (opt) => {
                const isRight = opt === currentQ.correctChoice;
                const isWrongPick = opt === chosenChoice && !isRight;
                const cls = isRight
                  ? 'hw-btn-correct'
                  : isWrongPick
                  ? 'hw-btn-wrong'
                  : 'hw-btn-secondary';
                const label =
                  opt === 'ko'
                    ? tr(lang, 'btnKo')
                    : opt === 'survives'
                    ? tr(lang, 'btnSurvives')
                    : tr(lang, 'btnRoll');
                return (
                  <div key={opt} className={`hw-btn ${cls}`} style={{ cursor: 'default' }}>
                    {isRight && <Check size={16} />}
                    <span>{label}</span>
                  </div>
                );
              }
            )}
          </div>
        )}

        {/* LCD Explanation Box */}
        <div className="lcd-strip">
          {currentQ.kind === 'stat-duel' && (
            <>
              <div>
                {formatSpeciesName(currentQ.left.species.id, lang)}:{' '}
                {currentQ.left.formulaLine}
              </div>
              <div>
                {formatSpeciesName(currentQ.right.species.id, lang)}:{' '}
                {currentQ.right.formulaLine}
              </div>
            </>
          )}
          {currentQ.kind === 'ko-or-not' && (
            <>
              <div style={{ color: '#FFFFFF', fontWeight: 700 }}>{currentQ.calcString}</div>
              <div style={{ marginTop: 4, color: '#7FE3FF' }}>
                {currentQ.modifierTags.join(' · ')}
              </div>
              <div style={{ marginTop: 4, color: '#FFD84D' }}>
                💡 {lang === 'es' ? currentQ.tipEs : currentQ.tipEn}
              </div>
            </>
          )}
          {currentQ.kind === 'turn-order' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {currentQ.expectedGroups.flat().map((id) => {
                const u = currentQ.units.find((x) => x.id === id)!;
                return (
                  <div key={id}>
                    {formatSpeciesName(u.species.id, lang)}:{' '}
                    {u.priority !== 0 ? `Prio ${u.priority > 0 ? `+${u.priority}` : u.priority} · ` : ''}
                    {u.speedFormula}
                  </div>
                );
              })}
            </div>
          )}
          {currentQ.kind === 'meta-duel' && (
            <div>
              {formatSpeciesName(currentQ.left.id, lang)}:{' '}
              {formatPercent(currentQ.leftUsage, lang, 1)} ·{' '}
              {formatSpeciesName(currentQ.right.id, lang)}:{' '}
              {formatPercent(currentQ.rightUsage, lang, 1)}
            </div>
          )}
        </div>

        {/* Add to rematch + Next */}
        {!isBlitz && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              className="hw-btn hw-btn-secondary"
              onClick={toggleRematch}
            >
              <RotateCw size={15} />
              <span>{isInRematch ? tr(lang, 'inRematch') : tr(lang, 'addToRematch')}</span>
            </button>
            <button
              type="button"
              className="hw-btn hw-btn-primary"
              onClick={handleNext}
            >
              <span>
                {(isStreak && lastOutcome === 'wrong') || index + 1 >= items.length
                  ? tr(lang, 'finishRound')
                  : tr(lang, 'nextQuestion')}
              </span>
              <ChevronRight size={17} />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <GameShell
      title={shellTitle}
      subtitle={shellSubtitle}
      multiplier={multiplier}
      score={score}
      lang={lang}
      insetTheme={settings.insetTheme}
      rotomState={rotomState}
      rotomReactions={settings.rotomReactions}
      rotomCompact={currentQ.kind === 'ko-or-not'}
      lookDirection={lookDir}
      bubbleTitle={bubbleVerdict ? bubbleVerdict.title : promptTitle}
      bubbleSubtitle={bubbleVerdict ? bubbleVerdict.sub : promptSub}
      layerChip={bubbleVerdict ? undefined : layerChip}
      pointsPop={revealed ? lastPoints : null}
      progressDots={progressDots}
      shakeScreen={shakeScreen}
      onQuit={onQuit}
      belowScreen={renderBelowScreen()}
    >
      {currentQ.kind === 'stat-duel' && (
        <StatDuelView
          question={currentQ}
          lang={lang}
          termDisplay={settings.termDisplay}
          revealed={revealed}
          chosen={chosenChoice as 'left' | 'right' | 'tie' | null}
          onSelect={answerStatDuel}
          onHoverCard={setLookDir}
        />
      )}
      {currentQ.kind === 'ko-or-not' && (
        <KoOrNotView
          question={currentQ}
          lang={lang}
          termDisplay={settings.termDisplay}
          revealed={revealed}
        />
      )}
      {currentQ.kind === 'turn-order' && (
        <TurnOrderView
          question={currentQ}
          order={turnOrderIds}
          lang={lang}
          termDisplay={settings.termDisplay}
          revealed={revealed}
          onMoveIndex={(from, to) => {
            setTurnOrderIds((prev) => {
              const copy = [...prev];
              const [item] = copy.splice(from, 1);
              copy.splice(to, 0, item);
              return copy;
            });
          }}
        />
      )}
      {currentQ.kind === 'type-blitz' && (
        <TypeBlitzView
          question={currentQ}
          lang={lang}
          termDisplay={settings.termDisplay}
          revealed={revealed}
          chosen={chosenChoice as EffectivenessValue | null}
        />
      )}
      {currentQ.kind === 'meta-duel' && (
        <MetaDuelView
          question={currentQ}
          regulation={config.regulation}
          lang={lang}
          revealed={revealed}
          chosen={chosenChoice as 'left' | 'right' | null}
          onSelect={answerMetaDuel}
          onHoverCard={setLookDir}
        />
      )}
    </GameShell>
  );
};

function getHomeIds(q: AnyQuestion): [number | undefined, number | undefined] {
  if (q.kind === 'stat-duel') return [q.left.species.homeId, q.right.species.homeId];
  if (q.kind === 'ko-or-not') return [q.attacker.homeId, q.defender.homeId];
  if (q.kind === 'meta-duel') return [q.left.homeId, q.right.homeId];
  if (q.kind === 'type-blitz') return [q.defender.homeId, undefined];
  return [q.units[0]?.species.homeId, q.units[1]?.species.homeId];
}

function formatSummaryTitle(q: AnyQuestion, lang: 'en' | 'es'): string {
  if (q.kind === 'stat-duel')
    return `${formatSpeciesName(q.left.species.id, lang)} vs ${formatSpeciesName(q.right.species.id, lang)}`;
  if (q.kind === 'ko-or-not')
    return `${formatSpeciesName(q.attacker.id, lang)} → ${formatSpeciesName(q.defender.id, lang)}`;
  if (q.kind === 'meta-duel')
    return `${formatSpeciesName(q.left.id, lang)} vs ${formatSpeciesName(q.right.id, lang)}`;
  if (q.kind === 'type-blitz')
    return `${q.moveName} → ${formatSpeciesName(q.defender.id, lang)}`;
  return lang === 'es' ? 'Orden de Turno' : 'Turn Order';
}
