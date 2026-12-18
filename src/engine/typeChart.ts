import { EffectivenessValue, PokemonType } from '../types/calcademy';

const CHART: Record<PokemonType, Partial<Record<PokemonType, number>>> = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Grass: {
    Fire: 0.5,
    Water: 2,
    Grass: 0.5,
    Poison: 0.5,
    Ground: 2,
    Flying: 0.5,
    Bug: 0.5,
    Rock: 2,
    Dragon: 0.5,
    Steel: 0.5,
  },
  Electric: { Water: 2, Grass: 0.5, Electric: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: {
    Normal: 2,
    Ice: 2,
    Poison: 0.5,
    Flying: 0.5,
    Psychic: 0.5,
    Bug: 0.5,
    Rock: 2,
    Ghost: 0,
    Dark: 2,
    Steel: 2,
    Fairy: 0.5,
  },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Grass: 0.5, Electric: 2, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Grass: 2, Electric: 0.5, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: {
    Fire: 0.5,
    Grass: 2,
    Fighting: 0.5,
    Poison: 0.5,
    Flying: 0.5,
    Psychic: 2,
    Ghost: 0.5,
    Dark: 2,
    Steel: 0.5,
    Fairy: 0.5,
  },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 },
};

export function getTypeOnlyMultiplier(
  moveType: PokemonType,
  defenderTypes: PokemonType[],
  moveName?: string
): EffectivenessValue {
  let mult = 1;
  for (const defType of defenderTypes) {
    if (moveName === 'Freeze-Dry' && defType === 'Water') {
      mult *= 2;
      continue;
    }
    const val = CHART[moveType]?.[defType];
    mult *= val !== undefined ? val : 1;
  }
  return mult as EffectivenessValue;
}

export function getEffectiveMultiplier(
  moveType: PokemonType,
  defenderTypes: PokemonType[],
  opts: { ability?: string; item?: string; moveName?: string; layer?: 'L1' | 'L2' | 'L3' } = {}
): {
  multiplier: EffectivenessValue;
  reasonEn: string;
  reasonEs: string;
} {
  const { ability, item, moveName, layer = 'L2' } = opts;
  const typeMult = getTypeOnlyMultiplier(moveType, defenderTypes, moveName);

  if (layer !== 'L1') {
    if (moveType === 'Ground' && ability === 'Levitate') {
      return {
        multiplier: 0,
        reasonEn: 'Levitate makes it immune to Ground.',
        reasonEs: 'Levitación le da inmunidad a Tierra.',
      };
    }
    if (moveType === 'Ground' && item === 'Air Balloon') {
      return {
        multiplier: 0,
        reasonEn: 'Air Balloon gives Ground immunity.',
        reasonEs: 'Globo Helio da inmunidad a Tierra.',
      };
    }
    if (moveType === 'Fire' && ability === 'Flash Fire') {
      return {
        multiplier: 0,
        reasonEn: 'Flash Fire absorbs Fire moves.',
        reasonEs: 'Absorbe Fuego anula ataques de tipo Fuego.',
      };
    }
    if (
      moveType === 'Water' &&
      (ability === 'Water Absorb' || ability === 'Storm Drain' || ability === 'Dry Skin')
    ) {
      return {
        multiplier: 0,
        reasonEn: `${ability} grants Water immunity.`,
        reasonEs: `${ability} otorga inmunidad a Agua.`,
      };
    }
    if (moveType === 'Grass' && ability === 'Sap Sipper') {
      return {
        multiplier: 0,
        reasonEn: 'Sap Sipper absorbs Grass moves.',
        reasonEs: 'Herbívoro absorbe ataques de tipo Planta.',
      };
    }
    if (moveType === 'Electric' && ability === 'Lightning Rod') {
      return {
        multiplier: 0,
        reasonEn: 'Lightning Rod absorbs Electric moves.',
        reasonEs: 'Pararrayos absorbe ataques Eléctricos.',
      };
    }
    if (moveType === 'Ground' && ability === 'Earth Eater') {
      return {
        multiplier: 0,
        reasonEn: 'Earth Eater absorbs Ground moves.',
        reasonEs: 'Geofagia absorbe ataques de Tierra.',
      };
    }
    if ((moveType === 'Fire' || moveType === 'Ice') && ability === 'Thick Fat') {
      const halved = (typeMult * 0.5) as EffectivenessValue;
      return {
        multiplier: halved,
        reasonEn: `Thick Fat halves ${moveType} effectiveness (×${formatMult(halved)}).`,
        reasonEs: `Sebo reduce a la mitad ${moveType} (×${formatMult(halved)}).`,
      };
    }
  }

  const label = formatMult(typeMult);
  return {
    multiplier: typeMult,
    reasonEn:
      typeMult === 0
        ? `Type immunity: ${moveType} deals ×0.`
        : typeMult > 1
        ? `Super effective: ×${label}.`
        : typeMult < 1
        ? `Resisted: ×${label}.`
        : `Neutral matchup: ×1.`,
    reasonEs:
      typeMult === 0
        ? `Inmunidad de tipo: ${moveType} hace ×0.`
        : typeMult > 1
        ? `Muy eficaz: ×${label}.`
        : typeMult < 1
        ? `Poco eficaz: ×${label}.`
        : `Daño neutro: ×1.`,
  };
}

export function formatMult(m: number): string {
  if (m === 0.25) return '¼';
  if (m === 0.5) return '½';
  return String(m);
}
