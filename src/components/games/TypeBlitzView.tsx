import React from 'react';
import { ArrowDown } from 'lucide-react';
import {
  formatAbility,
  formatItem,
  formatMove,
  formatSpeciesName,
  tr,
} from '../../data/locales';
import { formatMult } from '../../engine/typeChart';
import {
  EffectivenessValue,
  Language,
  TermDisplay,
  TypeBlitzQuestion,
} from '../../types/calcademy';
import { ItemIcon, PokemonArtwork } from '../PokemonArtwork';
import { TypeBadge } from '../TypeBadge';

interface TypeBlitzViewProps {
  question: TypeBlitzQuestion;
  lang: Language;
  termDisplay: TermDisplay;
  revealed: boolean;
  chosen: EffectivenessValue | null;
}

export const TypeBlitzView: React.FC<TypeBlitzViewProps> = ({
  question,
  lang,
  termDisplay,
  revealed,
  chosen,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      {/* Incoming Move Pill */}
      <div
        className="battle-banner"
        style={{ width: '100%', justifyContent: 'center', gap: 10 }}
      >
        <TypeBadge type={question.moveType} lang={lang} />
        <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18 }}>
          {formatMove(question.moveName, lang, termDisplay)}
        </span>
      </div>

      <ArrowDown size={20} color="#0A6FA0" />

      {/* Defender Card */}
      <div
        className="surface-card"
        style={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          padding: 14,
          border: revealed
            ? chosen === question.correctMultiplier
              ? '2px solid #0E9549'
              : '2px solid #D1293B'
            : undefined,
        }}
      >
        <div className="sprite-platform" style={{ width: 124, height: 90 }}>
          <PokemonArtwork
            homeId={question.defender.homeId}
            name={formatSpeciesName(question.defender.id, lang)}
            size={96}
          />
        </div>

        <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20 }}>
          {formatSpeciesName(question.defender.id, lang)}
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {question.defender.types.map((tp) => (
            <TypeBadge key={tp} type={tp} lang={lang} />
          ))}
        </div>

        {question.layer !== 'L1' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              fontWeight: 700,
              color: 'var(--text-sub)',
              marginTop: 2,
            }}
          >
            <span>{formatAbility(question.defenderAbility, lang, termDisplay)}</span>
            <span>·</span>
            <ItemIcon item={question.defenderItem} size={15} />
            <span>{formatItem(question.defenderItem, lang, termDisplay)}</span>
          </div>
        )}

        {revealed && (
          <div
            className="stat-pop"
            style={{
              marginTop: 4,
              background: '#13202E',
              color: '#7FE3FF',
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 15,
              padding: '6px 14px',
              borderRadius: 10,
            }}
          >
            ×{formatMult(question.correctMultiplier)} ·{' '}
            {lang === 'es' ? question.reasonEs : question.reasonEn}
          </div>
        )}
      </div>

      {!revealed && (
        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-sub)' }}>
          {tr(lang, 'typeBlitzPrompt')}
        </div>
      )}
    </div>
  );
};
