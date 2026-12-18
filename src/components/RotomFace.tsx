import React from 'react';
import { RotomFaceState, RotomReactionMode } from '../types/calcademy';

interface RotomFaceProps {
  state: RotomFaceState;
  size?: 'full' | 'compact';
  lookDirection?: 'left' | 'right' | 'center';
  reactions?: RotomReactionMode;
}

export const RotomFace: React.FC<RotomFaceProps> = ({
  state,
  size = 'full',
  lookDirection = 'center',
  reactions = 'full',
}) => {
  const isGold = state === 'streak' || state === 'celebrating' || state === 'correct';
  const boltColor = isGold ? '#FFD84D' : '#9BEFFF';
  const allowMotion = reactions === 'full';
  const allowSoft = reactions !== 'off';

  const irisShiftX =
    state === 'looking'
      ? lookDirection === 'left'
        ? -6
        : lookDirection === 'right'
        ? 6
        : 0
      : 0;

  const hopClass =
    allowMotion && state === 'correct'
      ? 'rotom-hop'
      : allowMotion && state === 'celebrating'
      ? 'rotom-celebrate'
      : '';

  const renderLeftRightEyes = () => {
    if (state === 'correct') {
      return (
        <>
          <path
            d="M 52 50 Q 67 28 82 50"
            fill="none"
            stroke="#3FD2FF"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d="M 138 50 Q 153 28 168 50"
            fill="none"
            stroke="#3FD2FF"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </>
      );
    }

    if (state === 'wrong') {
      return (
        <>
          <path
            d="M 54 32 L 78 44 L 54 56"
            fill="none"
            stroke="#3FD2FF"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 166 32 L 142 44 L 166 56"
            fill="none"
            stroke="#3FD2FF"
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      );
    }

    if (state === 'scanning') {
      return (
        <>
          <g className={allowSoft ? 'rotom-ring-spin' : ''} style={{ transformOrigin: '70px 44px' }}>
            <circle
              cx="70"
              cy="44"
              r="16"
              fill="none"
              stroke="#0B4F7D"
              strokeWidth="5"
            />
            <path
              d="M 70 28 A 16 16 0 0 1 86 44"
              fill="none"
              stroke="#3FD2FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
          <g className={allowSoft ? 'rotom-ring-spin' : ''} style={{ transformOrigin: '150px 44px' }}>
            <circle
              cx="150"
              cy="44"
              r="16"
              fill="none"
              stroke="#0B4F7D"
              strokeWidth="5"
            />
            <path
              d="M 150 28 A 16 16 0 0 1 166 44"
              fill="none"
              stroke="#3FD2FF"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        </>
      );
    }

    if (state === 'celebrating') {
      return (
        <>
          <g>
            <ellipse cx="70" cy="43" rx="18" ry="22" fill="#0B4F7D" />
            <ellipse cx="70" cy="43" rx="14" ry="18" fill="#3FD2FF" />
            <path
              d="M 70 29 L 73.5 39.5 L 84 43 L 73.5 46.5 L 70 57 L 66.5 46.5 L 56 43 L 66.5 39.5 Z"
              fill="#FFFFFF"
            />
          </g>
          <g>
            <ellipse cx="150" cy="43" rx="18" ry="22" fill="#0B4F7D" />
            <ellipse cx="150" cy="43" rx="14" ry="18" fill="#3FD2FF" />
            <path
              d="M 150 29 L 153.5 39.5 L 164 43 L 153.5 46.5 L 150 57 L 146.5 46.5 L 136 43 L 146.5 39.5 Z"
              fill="#FFFFFF"
            />
          </g>
        </>
      );
    }

    // Idle, Looking, Thinking, Streak
    const blinkClass = allowSoft && state === 'idle' ? 'rotom-blink' : '';
    const slant = state === 'streak' ? 12 : 8;

    return (
      <>
        <g
          className={blinkClass}
          style={{ transform: `rotate(${slant}deg)`, transformOrigin: '70px 44px' }}
        >
          <ellipse cx="70" cy="44" rx="18" ry="23" fill="#0B4F7D" />
          <ellipse
            cx={70 + irisShiftX}
            cy="44"
            rx="14"
            ry="19"
            fill="#3FD2FF"
            style={{ transition: 'cx 180ms ease-out' }}
          />
          <circle
            cx={64 + irisShiftX}
            cy="35"
            r="4.8"
            fill="#FFFFFF"
            style={{ transition: 'cx 180ms ease-out' }}
          />
          {state === 'thinking' && (
            <path d="M 48 20 L 92 28 L 92 40 L 48 34 Z" fill="#121722" />
          )}
        </g>

        <g
          className={blinkClass}
          style={{ transform: `rotate(${-slant}deg)`, transformOrigin: '150px 44px' }}
        >
          <ellipse cx="150" cy="44" rx="18" ry="23" fill="#0B4F7D" />
          <ellipse
            cx={150 + irisShiftX}
            cy="44"
            rx="14"
            ry="19"
            fill="#3FD2FF"
            style={{ transition: 'cx 180ms ease-out' }}
          />
          <circle
            cx={144 + irisShiftX}
            cy="35"
            r="4.8"
            fill="#FFFFFF"
            style={{ transition: 'cx 180ms ease-out' }}
          />
          {state === 'thinking' && (
            <path d="M 128 28 L 172 20 L 172 34 L 128 40 Z" fill="#121722" />
          )}
        </g>
      </>
    );
  };

  const renderMouth = () => {
    if (state === 'correct' || state === 'celebrating') {
      return <path d="M 99 71 Q 110 85 121 71 Z" fill="#3FD2FF" />;
    }
    if (state === 'wrong') {
      return (
        <path
          d="M 96 76 L 103 71 L 110 76 L 117 71 L 124 76"
          fill="none"
          stroke="#3FD2FF"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      );
    }
    if (state === 'thinking') {
      return (
        <line
          x1="101"
          y1="74"
          x2="119"
          y2="74"
          stroke="#3FD2FF"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      );
    }
    if (state === 'scanning') {
      return (
        <circle
          cx="110"
          cy="74"
          r="5"
          fill="none"
          stroke="#3FD2FF"
          strokeWidth="3"
        />
      );
    }
    return (
      <path
        d="M 99 71 Q 110 81 121 71"
        fill="none"
        stroke={state === 'streak' ? '#FFD84D' : '#3FD2FF'}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
    );
  };

  return (
    <div className={`rotom-visor-wrap ${hopClass}`}>
      {size === 'full' && (
        <svg className="rotom-bolt" viewBox="0 0 24 36" aria-hidden="true">
          <path
            d="M 16 2 L 4 19 L 12 19 L 8 34 L 20 15 L 12 15 Z"
            fill={boltColor}
            opacity="0.92"
          />
        </svg>
      )}
      <div
        className={`rotom-visor ${size} ${
          state === 'streak' || state === 'celebrating' ? 'gold-rim' : ''
        }`}
        aria-label={`Rotom (${state})`}
      >
        {state === 'scanning' && allowSoft && <div className="rotom-scan-line" />}
        <svg
          viewBox="0 0 220 92"
          style={{ width: '100%', height: '100%' }}
          aria-hidden="true"
        >
          {renderLeftRightEyes()}
          {renderMouth()}
        </svg>
      </div>
      {size === 'full' && (
        <svg className="rotom-bolt" viewBox="0 0 24 36" aria-hidden="true">
          <path
            d="M 8 2 L 20 19 L 12 19 L 16 34 L 4 15 L 12 15 Z"
            fill={boltColor}
            opacity="0.92"
          />
        </svg>
      )}
    </div>
  );
};
