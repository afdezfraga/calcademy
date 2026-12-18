import React, { useEffect } from 'react';
import {
  formatDexNumber,
  formatPercent,
  formatSpeciesName,
  tr,
} from '../../data/locales';
import { REGULATION_MAP } from '../../data/regulations';
import { Language, MetaDuelQuestion, RegulationId } from '../../types/calcademy';
import { artPx, PokemonArtwork } from '../PokemonArtwork';
import { TypeBadge } from '../TypeBadge';

interface MetaDuelViewProps {
  question: MetaDuelQuestion;
  regulation: RegulationId;
  lang: Language;
  revealed: boolean;
  chosen: 'left' | 'right' | null;
  onSelect: (choice: 'left' | 'right') => void;
  onHoverCard: (dir: 'left' | 'right' | 'center') => void;
}

export const MetaDuelView: React.FC<MetaDuelViewProps> = ({
  question,
  regulation,
  lang,
  revealed,
  chosen,
  onSelect,
  onHoverCard,
}) => {
  const regMeta = REGULATION_MAP[regulation];

  useEffect(() => {
    if (revealed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1') onSelect('left');
      else if (e.key === '2') onSelect('right');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [revealed, onSelect]);

  const renderSide = (side: 'left' | 'right', usageVal: number) => {
    const species = side === 'left' ? question.left : question.right;
    const isWinner = question.correctChoice === side;
    const wasPicked = chosen === side;

    let stateClass = '';
    let valClass = '';
    if (revealed) {
      if (isWinner) {
        stateClass = 'state-correct';
        valClass = 'val-correct';
      } else if (wasPicked && !isWinner) {
        stateClass = 'state-wrong';
        valClass = 'val-wrong';
      }
    }

    return (
      <button
        type="button"
        disabled={revealed}
        className={`dex-card-btn ${stateClass}`}
        onClick={() => onSelect(side)}
        onMouseEnter={() => !revealed && onHoverCard(side)}
        onMouseLeave={() => !revealed && onHoverCard('center')}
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
            {formatDexNumber(species.dexNum)}
          </span>
          {revealed && isWinner && (
            <span
              style={{
                background: '#0B7A3B',
                color: '#FFF',
                fontSize: 10,
                fontWeight: 700,
                padding: '2px 7px',
                borderRadius: 999,
              }}
            >
              {tr(lang, 'higherTag')}
            </span>
          )}
        </div>

        <div className="sprite-platform" style={{ width: artPx(106), height: artPx(76), margin: '4px 0' }}>
          <PokemonArtwork
            homeId={species.homeId}
            name={formatSpeciesName(species.id, lang)}
            size={84}
          />
        </div>

        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
          {formatSpeciesName(species.id, lang)}
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {species.types.map((tp) => (
            <TypeBadge key={tp} type={tp} lang={lang} compact />
          ))}
        </div>

        <div className="dex-lcd-box" style={{ marginTop: 8 }}>
          <span className="dex-lcd-label">USE</span>
          <span className={`dex-lcd-value ${valClass} ${revealed ? 'stat-pop' : ''}`}>
            {revealed ? formatPercent(usageVal, lang, 1) : '???'}
          </span>
        </div>
      </button>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          fontWeight: 700,
          color: 'var(--text-sub)',
          textAlign: 'center',
        }}
      >
        {regMeta.usageSource !== regulation
          ? tr(lang, 'metaDuelHintProxy', {
              source: regMeta.usageSource,
              month: regMeta.smogonMonth,
              cutoff: regMeta.smogonCutoff,
            })
          : tr(lang, 'metaDuelHint', {
              month: regMeta.smogonMonth,
              cutoff: regMeta.smogonCutoff,
            })}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {renderSide('left', question.leftUsage)}
        {renderSide('right', question.rightUsage)}
      </div>
    </div>
  );
};
