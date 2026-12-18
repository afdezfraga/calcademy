import React from 'react';
import {
  formatAbility,
  formatItem,
  formatMove,
  formatNatureShort,
  formatPercent,
  formatSpeciesName,
  tr,
} from '../../data/locales';
import { KoOrNotQuestion, Language, TermDisplay } from '../../types/calcademy';
import { artPx, ItemIcon, PokemonArtwork } from '../PokemonArtwork';
import { TypeBadge } from '../TypeBadge';

interface KoOrNotViewProps {
  question: KoOrNotQuestion;
  lang: Language;
  termDisplay: TermDisplay;
  revealed: boolean;
}

export const KoOrNotView: React.FC<KoOrNotViewProps> = ({
  question,
  lang,
  termDisplay,
  revealed,
}) => {
  const { attacker, attackerSet, defender, defenderSet, move, field } = question;
  const atkSpStr =
    question.layer === 'L1'
      ? tr(lang, 'layerL1')
      : `${formatNatureShort(attackerSet.nature, lang)} · ${
          move.category === 'Special'
            ? `${lang === 'es' ? 'AtE' : 'SpA'} ${attackerSet.sp.spa}`
            : `${lang === 'es' ? 'Atq' : 'Atk'} ${attackerSet.sp.atk}`
        } SP`;

  const hpPctStart = question.defenderHpPct;
  const maxRemPct = Math.max(0, hpPctStart - question.minPct);
  const minRemPct = Math.max(0, hpPctStart - question.maxPct);

  const badgeLabel =
    question.correctChoice === 'ko'
      ? tr(lang, 'ohkoTag')
      : question.correctChoice === 'roll'
      ? tr(lang, 'rollTag')
      : tr(lang, 'survivesTag');

  const badgeBg =
    question.correctChoice === 'ko'
      ? '#C62536'
      : question.correctChoice === 'roll'
      ? '#D98200'
      : '#0B7A3B';

  const fieldChips: string[] = [];
  if (field.intimidate && move.category === 'Physical')
    fieldChips.push(lang === 'es' ? 'Intimidación −1' : 'Intimidate −1');
  if (field.weather) fieldChips.push(field.weather);
  if (field.helpingHand) fieldChips.push(lang === 'es' ? 'Refuerzo ×1.5' : 'Helping Hand ×1.5');
  if (field.reflect && move.category === 'Physical')
    fieldChips.push(lang === 'es' ? 'Reflejo' : 'Reflect');
  if (field.lightScreen && move.category === 'Special')
    fieldChips.push(lang === 'es' ? 'Pantalla Luz' : 'Light Screen');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Move Header Banner */}
      <div className="battle-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <TypeBadge type={move.type} lang={lang} />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 16,
              textTransform: 'uppercase',
            }}
          >
            {formatMove(move.id, lang, termDisplay)}
          </span>
        </div>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            fontWeight: 700,
            color: '#9DB3C9',
          }}
        >
          {move.bp} BP · {move.spread ? tr(lang, 'spreadLabel') : tr(lang, 'singleLabel')}
        </span>
      </div>

      {fieldChips.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {fieldChips.map((chip) => (
            <span
              key={chip}
              style={{
                background: '#0A6FA0',
                color: '#FFFFFF',
                fontSize: 11,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 999,
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      )}

      {/* Classic Battle Stage */}
      <div className="battle-stage">
        {/* Top-left: Defender HP box */}
        <div className="surface-card" style={{ padding: '9px 10px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 4,
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>
              {formatSpeciesName(defender.id, lang)}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-sub)' }}>
              Lv 50
            </span>
          </div>

          <div style={{ display: 'flex', gap: 4, margin: '4px 0 6px' }}>
            {defender.types.map((tp) => (
              <TypeBadge key={tp} type={tp} lang={lang} compact />
            ))}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: 10 }}>
              HP
            </span>
            <div className="hp-bar-track" style={{ flex: 1 }}>
              <div
                className="hp-bar-current"
                style={{
                  width: `${hpPctStart}%`,
                  background: hpPctStart > 50 ? '#0E9549' : '#D98200',
                }}
              />
              {revealed && (
                <div
                  className="hp-damage-band"
                  style={{
                    left: `${minRemPct}%`,
                    width: `${Math.max(4, maxRemPct - minRemPct || Math.min(hpPctStart, question.maxPct))}%`,
                  }}
                />
              )}
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            <span>
              {question.defenderCurrentHp}/{question.defenderMaxHp}
            </span>
            {revealed && (
              <span
                className="stat-pop"
                style={{
                  color:
                    question.correctChoice === 'ko'
                      ? 'var(--wrong)'
                      : question.correctChoice === 'roll'
                      ? 'var(--roll)'
                      : 'var(--correct)',
                }}
              >
                {formatPercent(question.minPct, lang)}–{formatPercent(question.maxPct, lang)}
              </span>
            )}
          </div>

          {question.layer !== 'L1' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 11,
                fontWeight: 700,
                color: 'var(--text-sub)',
                marginTop: 5,
              }}
            >
              <ItemIcon item={defenderSet.item} size={15} />
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {formatItem(defenderSet.item, lang, termDisplay)} ·{' '}
                {formatAbility(defenderSet.ability, lang, termDisplay)}
              </span>
            </div>
          )}
        </div>

        {/* Top-right: Defender HOME artwork */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <div className="sprite-platform" style={{ width: artPx(120), height: artPx(84) }}>
            <PokemonArtwork
              homeId={defender.homeId}
              name={formatSpeciesName(defender.id, lang)}
              size={96}
            />
          </div>
        </div>

        {/* Bottom-left: Attacker HOME artwork + reveal tag */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {revealed && (
            <span
              className="stat-pop"
              style={{
                position: 'absolute',
                top: -6,
                left: 6,
                background: badgeBg,
                color: '#FFFFFF',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                fontSize: 12,
                padding: '3px 10px',
                borderRadius: 999,
                zIndex: 2,
                boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
              }}
            >
              {badgeLabel}
            </span>
          )}
          <div className="sprite-platform" style={{ width: artPx(120), height: artPx(84) }}>
            <PokemonArtwork
              homeId={attacker.homeId}
              name={formatSpeciesName(attacker.id, lang)}
              size={96}
              flipHorizontal
            />
          </div>
        </div>

        {/* Bottom-right: Attacker info box */}
        <div className="surface-card" style={{ padding: '9px 10px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 4,
            }}
          >
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 15 }}>
              {formatSpeciesName(attacker.id, lang)}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-sub)' }}>
              Lv 50
            </span>
          </div>

          {question.layer !== 'L1' && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: 12,
                fontWeight: 700,
                marginTop: 4,
              }}
            >
              <ItemIcon item={attackerSet.item} size={16} />
              <span>{formatItem(attackerSet.item, lang, termDisplay)}</span>
            </div>
          )}

          <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-sub)', marginTop: 4 }}>
            {atkSpStr}
          </div>
        </div>
      </div>
    </div>
  );
};
