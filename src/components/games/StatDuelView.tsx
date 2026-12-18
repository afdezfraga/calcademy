import React, { useEffect } from 'react';
import {
  formatDexNumber,
  formatItem,
  formatNatureShort,
  formatSpeciesName,
  STAT_LABELS,
  tr,
} from '../../data/locales';
import {
  Language,
  StatDuelParticipant,
  StatDuelQuestion,
  TermDisplay,
} from '../../types/calcademy';
import { artPx, ItemIcon, PokemonArtwork } from '../PokemonArtwork';
import { TypeBadge } from '../TypeBadge';

interface StatDuelViewProps {
  question: StatDuelQuestion;
  lang: Language;
  termDisplay: TermDisplay;
  revealed: boolean;
  chosen: 'left' | 'right' | 'tie' | null;
  onSelect: (choice: 'left' | 'right' | 'tie') => void;
  onHoverCard: (dir: 'left' | 'right' | 'center') => void;
}

export const StatDuelView: React.FC<StatDuelViewProps> = ({
  question,
  lang,
  termDisplay,
  revealed,
  chosen,
  onSelect,
  onHoverCard,
}) => {
  const metricShort =
    lang === 'es'
      ? STAT_LABELS[question.metric].shortEs
      : STAT_LABELS[question.metric].shortEn;

  // Keyboard play: 1 = left, 2 = right, T = tie
  useEffect(() => {
    if (revealed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onSelect('left');
      else if (e.key === '2') onSelect('right');
      else if (e.key.toLowerCase() === 't') onSelect('tie');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, onSelect]);

  const renderCard = (side: 'left' | 'right', p: StatDuelParticipant) => {
    const isCorrectSide =
      question.correctChoice === side || question.correctChoice === 'tie';
    const isWinner = question.correctChoice === side;
    const wasPicked = chosen === side;

    let stateClass = '';
    let valueClass = '';
    if (revealed) {
      if (isCorrectSide && (wasPicked || isWinner || question.correctChoice === 'tie')) {
        stateClass = 'state-correct';
        valueClass = 'val-correct';
      } else if (wasPicked && !isCorrectSide) {
        stateClass = 'state-wrong';
        valueClass = 'val-wrong';
      }
    }

    const spVal =
      question.metric === 'hp' ||
      question.metric === 'atk' ||
      question.metric === 'def' ||
      question.metric === 'spa' ||
      question.metric === 'spd' ||
      question.metric === 'spe'
        ? p.set.sp[question.metric]
        : null;

    return (
      <button
        type="button"
        disabled={revealed}
        className={`dex-card-btn ${stateClass}`}
        onClick={() => onSelect(side)}
        onMouseEnter={() => !revealed && onHoverCard(side)}
        onMouseLeave={() => !revealed && onHoverCard('center')}
        onFocus={() => !revealed && onHoverCard(side)}
        onBlur={() => !revealed && onHoverCard('center')}
      >
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 700,
              color: 'var(--text-sub)',
            }}
          >
            {formatDexNumber(p.species.dexNum)}
          </span>
          {revealed && isWinner && (
            <span
              style={{
                background: '#0B7A3B',
                color: '#FFFFFF',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 10,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              {question.metric === 'spe' ? tr(lang, 'fasterTag') : tr(lang, 'higherTag')}
            </span>
          )}
          {revealed && question.correctChoice === 'tie' && (
            <span
              style={{
                background: '#0A6FA0',
                color: '#FFFFFF',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 10,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              {tr(lang, 'tieTag')}
            </span>
          )}
        </div>

        <div className="sprite-platform" style={{ width: artPx(106), height: artPx(76), margin: '4px 0' }}>
          <PokemonArtwork
            homeId={p.species.homeId}
            name={formatSpeciesName(p.species.id, lang)}
            size={84}
          />
        </div>

        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 18,
            lineHeight: 1.1,
          }}
        >
          {formatSpeciesName(p.species.id, lang)}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 4 }}>
          {p.species.types.map((tp) => (
            <TypeBadge key={tp} type={tp} lang={lang} compact />
          ))}
        </div>

        {question.layer !== 'L1' ? (
          <>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12,
                fontWeight: 700,
                color: 'var(--text-main)',
                marginTop: 2,
              }}
            >
              <ItemIcon item={p.set.item} size={17} />
              <span>{formatItem(p.set.item, lang, termDisplay)}</span>
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sub)' }}>
              {formatNatureShort(p.set.nature, lang)}
              {spVal !== null ? ` · ${metricShort} ${spVal} SP` : ''}
            </div>
          </>
        ) : (
          <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text-sub)', marginTop: 4 }}>
            {tr(lang, 'layerL1')}
          </div>
        )}

        {/* L3 In-Battle status chips */}
        {question.layer === 'L3' && (p.tailwind || p.paralyzed || (p.stage && p.stage !== 0)) && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
            {p.tailwind && (
              <span
                style={{
                  background: '#0A6FA0',
                  color: '#FFF',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                {lang === 'es' ? 'Viento Afín ×2' : 'Tailwind ×2'}
              </span>
            )}
            {p.paralyzed && (
              <span
                style={{
                  background: '#C97A00',
                  color: '#FFF',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                PAR ×0.5
              </span>
            )}
            {p.stage && p.stage !== 0 && (
              <span
                style={{
                  background: '#6858B8',
                  color: '#FFF',
                  fontSize: 10,
                  fontWeight: 700,
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
              >
                {p.stage > 0 ? `+${p.stage}` : p.stage} {metricShort}
              </span>
            )}
          </div>
        )}

        <div className="dex-lcd-box" style={{ marginTop: 'auto' }}>
          <span className="dex-lcd-label">{metricShort}</span>
          <span
            className={`dex-lcd-value ${valueClass} ${revealed ? 'stat-pop' : ''}`}
          >
            {revealed ? p.statValue : '???'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {question.trickRoom && (
        <div
          style={{
            background: '#6858B8',
            color: '#FFFFFF',
            fontFamily: 'var(--font-display)',
            fontWeight: 700,
            fontSize: 12,
            padding: '5px 10px',
            borderRadius: 10,
            textAlign: 'center',
          }}
        >
          {lang === 'es'
            ? 'Espacio Raro activo: ¡el más lento mueve primero!'
            : 'Trick Room active: slower Pokémon moves first!'}
        </div>
      )}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 10,
          alignItems: 'stretch',
        }}
      >
        {renderCard('left', question.left)}
        {renderCard('right', question.right)}
      </div>
    </div>
  );
};
