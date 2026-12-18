import React from 'react';
import { TYPE_STYLES } from '../data/locales';
import { Language, PokemonType } from '../types/calcademy';

interface TypeBadgeProps {
  type: PokemonType;
  lang: Language;
  compact?: boolean;
}

function renderGlyph(type: PokemonType) {
  switch (type) {
    case 'Fire':
      return <path d="M6 1.5C7.8 3.6 9.5 5 9.5 7a3.5 3.5 0 1 1-7 0c0-1.6 1-2.9 2.2-3.8C4.8 4.5 5.4 5 6 5c.2-1.2 0-2.5 0-3.5Z" fill="currentColor" />;
    case 'Water':
      return <path d="M6 1.5S2.5 5.2 2.5 7.4a3.5 3.5 0 0 0 7 0C9.5 5.2 6 1.5 6 1.5Z" fill="currentColor" />;
    case 'Grass':
      return <path d="M9.5 2.5C5.5 2.5 2.5 5.2 2.5 9.5c4.3 0 7-3 7-7Z" fill="currentColor" />;
    case 'Electric':
      return <path d="M6.8 1.3L2.8 6.4h2.8L4.9 10.7l4.3-5.4H6.4l.4-4Z" fill="currentColor" />;
    case 'Ice':
      return <path d="M6 1.5v9M2 3.8l8 4.4M10 3.8l-8 4.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />;
    case 'Fighting':
      return <rect x="2.6" y="3" width="6.8" height="6" rx="2" fill="currentColor" />;
    case 'Poison':
      return <circle cx="6" cy="6" r="3.4" fill="currentColor" />;
    case 'Ground':
      return <path d="M1.5 9.2 4.3 4l2.4 2.7 1.6-2 2.2 4.5H1.5Z" fill="currentColor" />;
    case 'Flying':
      return <path d="M1.8 7.5c2.2-3 5.3-4.2 8.4-3.7-1.4 1.9-3.6 3.5-6.6 4.1l-1.8-.4Z" fill="currentColor" />;
    case 'Psychic':
      return <path d="M1.8 6c1.2-2 2.6-3 4.2-3s3 1 4.2 3c-1.2 2-2.6 3-4.2 3s-3-1-4.2-3Zm4.2-1.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z" fill="currentColor" />;
    case 'Bug':
      return <ellipse cx="6" cy="6.2" rx="2.8" ry="3.6" fill="currentColor" />;
    case 'Rock':
      return <polygon points="6,1.6 9.8,4.6 8.3,9.6 3.7,9.6 2.2,4.6" fill="currentColor" />;
    case 'Ghost':
      return <path d="M6 1.8a3.5 3.5 0 0 0-3.5 3.5v4.5l1.7-1.1L6 9.8l1.8-1.1 1.7 1.1V5.3A3.5 3.5 0 0 0 6 1.8Z" fill="currentColor" />;
    case 'Dragon':
      return <path d="M2.2 8.8 5.2 2.2l1.6 2.4 2.9-1.9L8.5 9.5 6 7.6 2.2 8.8Z" fill="currentColor" />;
    case 'Dark':
      return <path d="M7.6 2A4 4 0 1 0 10 8.5 3.3 3.3 0 0 1 7.6 2Z" fill="currentColor" />;
    case 'Steel':
      return <polygon points="6,1.7 9.6,3.8 9.6,8.2 6,10.3 2.4,8.2 2.4,3.8" fill="none" stroke="currentColor" strokeWidth="1.6" />;
    case 'Fairy':
      return <path d="M6 1.3 7.2 4.8 10.7 6 7.2 7.2 6 10.7 4.8 7.2 1.3 6 4.8 4.8Z" fill="currentColor" />;
    default:
      return <circle cx="6" cy="6" r="3" fill="none" stroke="currentColor" strokeWidth="1.6" />;
  }
}

export const TypeBadge: React.FC<TypeBadgeProps> = ({ type, lang, compact = false }) => {
  const style = TYPE_STYLES[type];
  const label = compact
    ? lang === 'es'
      ? style.shortEs
      : style.shortEn
    : lang === 'es'
    ? style.es
    : style.en;

  return (
    <span className="type-chip" style={{ backgroundColor: style.hex }}>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        {renderGlyph(type)}
      </svg>
      <span>{label}</span>
    </span>
  );
};
