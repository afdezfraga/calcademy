import React from 'react';
import { X } from 'lucide-react';
import { formatNumber } from '../data/locales';
import {
  Language,
  RotomFaceState,
  RotomReactionMode,
  InsetTheme,
} from '../types/calcademy';
import { RotomFace } from './RotomFace';

interface GameShellProps {
  title: string;
  subtitle: string;
  multiplier: number;
  score: number;
  lang: Language;
  insetTheme: InsetTheme;
  rotomState: RotomFaceState;
  rotomReactions: RotomReactionMode;
  rotomCompact?: boolean;
  lookDirection?: 'left' | 'right' | 'center';
  bubbleTitle: string;
  bubbleSubtitle?: string;
  layerChip?: string;
  pointsPop?: number | null;
  progressDots?: ('pending' | 'current' | 'correct' | 'wrong' | 'partial')[];
  shakeScreen?: boolean;
  onQuit: () => void;
  children: React.ReactNode;
  /** Timer bar shown right on top of the question, so time sits next to what it counts. */
  hud?: React.ReactNode;
  belowScreen?: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  title,
  subtitle,
  multiplier,
  score,
  lang,
  insetTheme,
  rotomState,
  rotomReactions,
  rotomCompact = false,
  lookDirection = 'center',
  bubbleTitle,
  bubbleSubtitle,
  layerChip,
  pointsPop,
  progressDots,
  shakeScreen = false,
  onQuit,
  children,
  hud,
  belowScreen,
}) => {
  const allowMotion = rotomReactions === 'full';

  return (
    // .is-game locks the round to the viewport: only the question screen scrolls.
    <div className={`dex-shell-root is-game inset-${insetTheme}`}>
      <div className="dex-device wide-desktop">
        {/* Top bar + LEDs */}
        <div className="dex-top-zone">
          <header className="game-topbar">
            <div className="game-topbar-left">
              <button
                type="button"
                className="icon-quit-btn"
                onClick={onQuit}
                aria-label="Quit round"
              >
                <X size={20} />
              </button>
              <div className="game-title-stack">
                <span className="game-title-main">{title}</span>
                <span className="game-title-sub">{subtitle}</span>
              </div>
            </div>
            <div className="game-topbar-right">
              <span className="mult-pill">×{formatNumber(Math.round(multiplier * 100) / 100, lang)}</span>
              <span className="score-readout">{formatNumber(score, lang)}</span>
            </div>
          </header>

          {progressDots && progressDots.length > 0 && (
            <div
              className="progress-leds"
              style={{
                gridTemplateColumns: `repeat(${progressDots.length}, 1fr)`,
              }}
            >
              {progressDots.map((status, idx) => (
                <div
                  key={idx}
                  className={`progress-led ${status === 'pending' ? '' : status}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Left column: Rotom + Speech Bubble */}
        <div className="dex-left-col">
          <div className={`rotom-stage ${rotomCompact ? 'compact-row' : ''}`}>
            <RotomFace
              state={rotomState}
              size={rotomCompact ? 'compact' : 'full'}
              lookDirection={lookDirection}
              reactions={rotomReactions}
            />
            <div
              className={`speech-bubble ${rotomCompact ? 'tail-left' : 'tail-top'}`}
            >
              <div className="bubble-top-row">
                <div className="bubble-headline">{bubbleTitle}</div>
                {layerChip && <span className="layer-chip">{layerChip}</span>}
              </div>
              {bubbleSubtitle && <div className="bubble-sub">{bubbleSubtitle}</div>}
              {pointsPop !== undefined && pointsPop !== null && pointsPop > 0 && (
                <div className="points-pop-pill">+{pointsPop}</div>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Inset Screen + Below Screen Hardware Controls */}
        <div className="dex-right-col">
          {hud}
          <main className={`inset-screen ${shakeScreen && allowMotion ? 'shake' : ''}`}>
            {children}
          </main>
          {belowScreen && <div className="below-screen">{belowScreen}</div>}
        </div>
      </div>
    </div>
  );
};
