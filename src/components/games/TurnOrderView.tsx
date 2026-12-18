import React from 'react';
import { ArrowDown, ArrowUp, GripVertical } from 'lucide-react';
import {
  formatItem,
  formatMove,
  formatNature,
  formatSpeciesName,
  NATURE_INFO,
  STAT_LABELS,
  tr,
} from '../../data/locales';
import {
  Language,
  NatureName,
  TermDisplay,
  TurnOrderQuestion,
  TurnOrderUnit,
} from '../../types/calcademy';
import { ItemIcon, PokemonArtwork } from '../PokemonArtwork';

interface TurnOrderViewProps {
  question: TurnOrderQuestion;
  order: string[];
  lang: Language;
  termDisplay: TermDisplay;
  revealed: boolean;
  onMoveIndex: (fromIdx: number, toIdx: number) => void;
}

// Only Speed matters here, so show the nature's effect on Speed alone.
function speedNature(nature: NatureName, lang: Language): string {
  const info = NATURE_INFO[nature];
  const spe = lang === 'es' ? STAT_LABELS.spe.shortEs : STAT_LABELS.spe.shortEn;
  const arrow = info?.up === 'spe' ? ` ↑${spe}` : info?.down === 'spe' ? ` ↓${spe}` : '';
  return `${formatNature(nature, lang)}${arrow}`;
}

const oneLine: React.CSSProperties = {
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const TurnOrderView: React.FC<TurnOrderViewProps> = ({
  question,
  order,
  lang,
  termDisplay,
  revealed,
  onMoveIndex,
}) => {
  const unitMap: Record<string, TurnOrderUnit> = Object.fromEntries(
    question.units.map((u) => [u.id, u])
  );

  // When revealed, show expected sorted order with tie labels
  const displayRows: { unit: TurnOrderUnit; rankGroup: number; isTied: boolean }[] = revealed
    ? question.expectedGroups.flatMap((grp, gIdx) =>
        grp.map((id) => ({
          unit: unitMap[id],
          rankGroup: gIdx + 1,
          isTied: grp.length > 1,
        }))
      )
    : order.map((id, idx) => ({
        unit: unitMap[id],
        rankGroup: idx + 1,
        isTied: false,
      }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {/* Field Strip */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {question.tailwindYours && (
          <span
            style={{
              background: '#0A6FA0',
              color: '#FFFFFF',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: 999,
            }}
          >
            {tr(lang, 'tailwindYours')} (×2)
          </span>
        )}
        {question.tailwindOpp && (
          <span
            style={{
              background: '#B8281C',
              color: '#FFFFFF',
              fontSize: 11,
              fontWeight: 700,
              padding: '3px 9px',
              borderRadius: 999,
            }}
          >
            {tr(lang, 'tailwindOpp')} (×2)
          </span>
        )}
        <span
          style={{
            background: question.trickRoom ? '#6858B8' : 'var(--platform-bg)',
            color: question.trickRoom ? '#FFFFFF' : 'var(--text-sub)',
            fontSize: 11,
            fontWeight: 700,
            padding: '3px 9px',
            borderRadius: 999,
          }}
        >
          {question.trickRoom ? tr(lang, 'trickRoomOn') : tr(lang, 'trickRoomOff')}
        </span>
      </div>

      {/* 4 Draggable / Reorderable Mon Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {displayRows.map(({ unit, rankGroup, isTied }, idx) => {
          const isYours = unit.side === 'yours';
          return (
            <div
              key={unit.id}
              draggable={!revealed}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', String(idx));
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                if (revealed) return;
                const fromIdx = Number(e.dataTransfer.getData('text/plain'));
                if (!Number.isNaN(fromIdx) && fromIdx !== idx) {
                  onMoveIndex(fromIdx, idx);
                }
              }}
              className="surface-card"
              style={{
                padding: '6px 8px',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                borderLeft: `5px solid ${isYours ? '#0A6FA0' : '#C62536'}`,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 8,
                  background: '#121722',
                  color: '#7FE3FF',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  fontSize: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {rankGroup}
              </div>

              <PokemonArtwork
                homeId={unit.species.homeId}
                name={formatSpeciesName(unit.species.id, lang)}
                size={40}
              />

              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontWeight: 700,
                      fontSize: 15,
                    }}
                  >
                    {formatSpeciesName(unit.species.id, lang)}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '1px 6px',
                      borderRadius: 6,
                      background: isYours ? 'rgba(10, 111, 160, 0.14)' : 'rgba(198, 37, 54, 0.14)',
                      color: isYours ? '#0A6FA0' : '#C62536',
                    }}
                  >
                    {isYours ? tr(lang, 'sideYours') : tr(lang, 'sideOpp')}
                  </span>
                  {isTied && (
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 800,
                        padding: '1px 6px',
                        borderRadius: 6,
                        background: '#FFCC33',
                        color: '#1E1A12',
                      }}
                    >
                      {tr(lang, 'tieTag')}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                    fontSize: 11,
                    fontWeight: 700,
                    color: 'var(--text-sub)',
                    marginTop: 1,
                    minWidth: 0,
                  }}
                >
                  <span style={oneLine}>{formatMove(unit.move.id, lang, termDisplay)}</span>
                  {unit.priority !== 0 && (
                    <span
                      style={{
                        background: '#0E9549',
                        color: '#FFF',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 10,
                        padding: '0 5px',
                        borderRadius: 5,
                        flexShrink: 0,
                      }}
                    >
                      {unit.priority > 0 ? `+${unit.priority}` : unit.priority}
                    </span>
                  )}
                  {question.layer !== 'L1' && (
                    <>
                      <span>·</span>
                      <ItemIcon item={unit.set.item} size={13} />
                      <span style={oneLine}>{formatItem(unit.set.item, lang, termDisplay)}</span>
                    </>
                  )}
                </div>
                {(question.layer !== 'L1' || unit.paralyzed) && (
                  <div
                    style={{
                      ...oneLine,
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--text-sub)',
                    }}
                  >
                    {question.layer !== 'L1' &&
                      `${speedNature(unit.set.nature, lang)} · ${unit.set.sp.spe} SP`}
                    {unit.paralyzed && (
                      <span style={{ color: '#C97A00', fontWeight: 800 }}>
                        {question.layer !== 'L1' ? ' · ' : ''}PAR
                      </span>
                    )}
                  </div>
                )}
              </div>

              {revealed ? (
                <div
                  className="stat-pop"
                  style={{
                    background: '#13202E',
                    color: '#7FE3FF',
                    fontFamily: 'var(--font-mono)',
                    fontWeight: 700,
                    fontSize: 14,
                    padding: '6px 9px',
                    borderRadius: 10,
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {unit.effectiveSpeed}
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => onMoveIndex(idx, idx - 1)}
                    aria-label="Move up"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: 'var(--platform-bg)',
                      color: 'var(--text-main)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === displayRows.length - 1}
                    onClick={() => onMoveIndex(idx, idx + 1)}
                    aria-label="Move down"
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 8,
                      background: 'var(--platform-bg)',
                      color: 'var(--text-main)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowDown size={14} />
                  </button>
                  <GripVertical size={14} style={{ opacity: 0.4 }} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
