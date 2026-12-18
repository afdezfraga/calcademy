import React, { useEffect, useRef, useState } from 'react';
import { Package } from 'lucide-react';

interface PokemonArtworkProps {
  homeId: number;
  name: string;
  size?: number;
  flipHorizontal?: boolean;
  className?: string;
}

/**
 * A length that follows the `--art` scale: game screens shrink sprites on short
 * viewports (see .is-game in app.css). Outside a game the scale is 1.
 */
export function artPx(px: number): string {
  return `calc(${px}px * var(--art, 1))`;
}

export function getHomeArtworkUrl(homeId: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${homeId}.png`;
}

export function getOfficialFallbackUrl(homeId: number): string {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${homeId}.png`;
}

export const PokemonArtwork: React.FC<PokemonArtworkProps> = ({
  homeId,
  name,
  size = 84,
  flipHorizontal = false,
  className = '',
}) => {
  const [stage, setStage] = useState<'home' | 'official' | 'fallback'>('home');
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setStage('home');
    setLoaded(false);
  }, [homeId]);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [homeId, stage]);

  if (stage === 'fallback') {
    const abbr = name.slice(0, 2).toUpperCase();
    return (
      <div
        className={className}
        style={{
          width: artPx(size),
          height: artPx(size),
          borderRadius: '999px',
          background: 'rgba(10, 111, 160, 0.14)',
          border: '2px solid rgba(10, 111, 160, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-display)',
          fontWeight: 700,
          fontSize: Math.round(size * 0.32),
          color: '#0A6FA0',
        }}
        aria-label={name}
      >
        {abbr}
      </div>
    );
  }

  const src =
    stage === 'home' ? getHomeArtworkUrl(homeId) : getOfficialFallbackUrl(homeId);

  return (
    <img
      ref={imgRef}
      src={src}
      alt={name}
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      onLoad={() => setLoaded(true)}
      onError={() => {
        if (stage === 'home') setStage('official');
        else setStage('fallback');
      }}
      className={className}
      style={{
        width: artPx(size),
        height: artPx(size),
        objectFit: 'contain',
        transform: flipHorizontal ? 'scaleX(-1)' : undefined,
        opacity: loaded ? 1 : 0.35,
        transition: 'opacity 180ms ease-out',
        filter: 'drop-shadow(0 3px 4px rgba(18, 23, 34, 0.18))',
      }}
    />
  );
};

export const ItemIcon: React.FC<{ item: string; size?: number }> = ({
  item,
  size = 18,
}) => {
  const [failed, setFailed] = useState(false);

  const slug = item
    .toLowerCase()
    .replaceAll(' ', '-')
    .replaceAll("'", '');

  useEffect(() => {
    setFailed(false);
  }, [item]);

  if (failed) {
    return <Package size={size - 2} style={{ opacity: 0.75, flexShrink: 0 }} />;
  }

  return (
    <img
      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/${slug}.png`}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      onError={() => setFailed(true)}
      style={{ width: size, height: size, objectFit: 'contain', flexShrink: 0 }}
    />
  );
};
