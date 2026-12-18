import { RegulationId, RegulationMeta } from '../types/calcademy';

export const REGULATIONS: RegulationMeta[] = [
  {
    id: 'M-D',
    status: 'current',
    datesEn: '2 Dec 2026 – 3 Mar 2027',
    datesEs: '2 dic 2026 – 3 mar 2027',
    startDateUtc: '2026-12-02',
    highlightEn: 'Heatran, Latias, Latios, Dondozo, Tatsugiri & new Megas',
    highlightEs: 'Heatran, Latias, Latios, Dondozo, Tatsugiri y nuevas Megas',
    smogonCutoff: 1630,
    smogonMonth: 'Dec 2026',
  },
  {
    id: 'M-C',
    status: 'archived',
    datesEn: '9 Sep – 2 Dec 2026',
    datesEs: '9 sep – 2 dic 2026',
    startDateUtc: '2026-09-09',
    highlightEn: 'Excadrill, Chandelure, Clefable, Hawlucha & Froslass Megas',
    highlightEs: 'Megas de Excadrill, Chandelure, Clefable, Hawlucha y Froslass',
    smogonCutoff: 1630,
    smogonMonth: 'Nov 2026',
  },
  {
    id: 'M-B',
    status: 'archived',
    datesEn: '17 Jun – 9 Sep 2026 · Worlds 2026',
    datesEs: '17 jun – 9 sep 2026 · Mundial 2026',
    startDateUtc: '2026-06-17',
    highlightEn: 'Archaludon, Ursaluna, Dragapult & Dragonite-Mega',
    highlightEs: 'Archaludon, Ursaluna, Dragapult y Mega-Dragonite',
    smogonCutoff: 1760,
    smogonMonth: 'Aug 2026',
  },
  {
    id: 'M-A',
    status: 'archived',
    datesEn: '8 Apr – 17 Jun 2026',
    datesEs: '8 abr – 17 jun 2026',
    startDateUtc: '2026-04-08',
    highlightEn: 'Launch Champions VGC pool with classic Megas',
    highlightEs: 'Pool inicial de Champions VGC con Megas clásicas',
    smogonCutoff: 1630,
    smogonMonth: 'May 2026',
  },
];

export const REGULATION_MAP: Record<RegulationId, RegulationMeta> = Object.fromEntries(
  REGULATIONS.map((r) => [r.id, r])
) as Record<RegulationId, RegulationMeta>;

export const GAME_CATALOG = [
  {
    id: 'stat-duel' as const,
    dexNo: 'No. 001',
    mascotHomeId: 445, // Garchomp
    skill: 'speed' as const,
    skillEn: 'Speed',
    skillEs: 'Velocidad',
    nameEn: 'Stat Duel',
    nameEs: 'Duelo de Stats',
    subtitleEn: 'Two Pokémon. One stat.',
    subtitleEs: 'Dos Pokémon. Una stat.',
    unlocked: true,
  },
  {
    id: 'ko-or-not' as const,
    dexNo: 'No. 002',
    mascotHomeId: 485, // Heatran
    skill: 'damage' as const,
    skillEn: 'Damage',
    skillEs: 'Daño',
    nameEn: 'KO or Not',
    nameEs: '¿Hace KO?',
    subtitleEn: 'Read the calc first.',
    subtitleEs: 'Lee el calc antes.',
    unlocked: true,
  },
  {
    id: 'turn-order' as const,
    dexNo: 'No. 003',
    mascotHomeId: 381, // Latios
    skill: 'speed' as const,
    skillEn: 'Speed',
    skillEs: 'Velocidad',
    nameEn: 'Turn Order',
    nameEs: 'Orden de Turno',
    subtitleEn: 'Who moves first?',
    subtitleEs: '¿Quién mueve primero?',
    unlocked: true,
  },
  {
    id: 'type-blitz' as const,
    dexNo: 'No. 004',
    mascotHomeId: 978, // Tatsugiri
    skill: 'types' as const,
    skillEn: 'Types',
    skillEs: 'Tipos',
    nameEn: 'Type Blitz',
    nameEs: 'Tipos Relámpago',
    subtitleEn: '60 s of multipliers.',
    subtitleEs: '60 s de multiplicadores.',
    unlocked: true,
  },
  {
    id: 'meta-duel' as const,
    dexNo: 'No. 005',
    mascotHomeId: 727, // Incineroar
    skill: 'meta' as const,
    skillEn: 'Meta',
    skillEs: 'Meta',
    nameEn: 'Meta Duel',
    nameEs: 'Duelo de Meta',
    subtitleEn: 'Which is more popular?',
    subtitleEs: '¿Cuál es más popular?',
    unlocked: true,
  },
];
