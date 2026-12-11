import type { BiomeId } from './types';

export interface BiomePalette {
  id: BiomeId;
  nameFa: string;
  nameEn: string;
  ruinStyle: 'ANCIENT_MOSS' | 'SANDSTONE' | 'FROST_MARBLE' | 'BASALT_EMBER' | 'RUNIC_OBSIDIAN';
  groundBg: string;
  turfPatchA: string;
  turfPatchB: string;
  flagstoneFill: string;
  flagstoneStroke: string;
  flagstoneCrack: string;
  grassBladeA: string;
  grassBladeB: string;
  pebbleColor: string;
  accentSpotColor: string;
  rockBase: string;
  rockMid: string;
  rockHighlight: string;
  mossColor: string;
  ruinBase: string;
  ruinCap: string;
  ruinJoint: string;
  ruinGlowColor?: string;
  treeTrunk: string;
  treeRoot: string;
  treeCanopyDark: string;
  treeCanopyMid: string;
  treeCanopyLight: string;
  treeBlossomColor: string;
  bushDark: string;
  bushMid: string;
  bushLight: string;
  snowColorRgb: string;
  dustColorRgb: string;
  mistAlphaMult: number;
}

export const BIOMES: BiomePalette[] = [
  {
    id: 'MEADOW',
    nameFa: 'دشت خزه‌پوش',
    nameEn: 'Mossy Meadow',
    ruinStyle: 'ANCIENT_MOSS',
    groundBg: '#1b241e',
    turfPatchA: '#233027',
    turfPatchB: '#1f2b23',
    flagstoneFill: '#27302a',
    flagstoneStroke: 'rgba(15, 20, 17, 0.55)',
    flagstoneCrack: '#18201b',
    grassBladeA: '#2d3f33',
    grassBladeB: '#33483a',
    pebbleColor: '#323c36',
    accentSpotColor: '#6b7d65',
    rockBase: '#3f4742',
    rockMid: '#4c5650',
    rockHighlight: '#545f58',
    mossColor: '#3e6135',
    ruinBase: '#373f3a',
    ruinCap: '#505b54',
    ruinJoint: '#252c27',
    treeTrunk: '#3b2618',
    treeRoot: '#4a301e',
    treeCanopyDark: '#1e3a23',
    treeCanopyMid: '#294c2c',
    treeCanopyLight: '#3a6a3d',
    treeBlossomColor: '#eab308',
    bushDark: '#244028',
    bushMid: '#2c5231',
    bushLight: '#3d6b3f',
    snowColorRgb: '232, 240, 248',
    dustColorRgb: '182, 198, 184',
    mistAlphaMult: 1,
  },
  {
    id: 'AUTUMN_WOODS',
    nameFa: 'جنگل پاییزی',
    nameEn: 'Autumn Woods',
    ruinStyle: 'SANDSTONE',
    groundBg: '#231c16',
    turfPatchA: '#302419',
    turfPatchB: '#281f17',
    flagstoneFill: '#3b2f24',
    flagstoneStroke: 'rgba(26, 18, 12, 0.6)',
    flagstoneCrack: '#211912',
    grassBladeA: '#6b4d24',
    grassBladeB: '#855f2c',
    pebbleColor: '#45382c',
    accentSpotColor: '#d97706',
    rockBase: '#54463a',
    rockMid: '#635345',
    rockHighlight: '#736151',
    mossColor: '#6d5824',
    ruinBase: '#4f3f30',
    ruinCap: '#6b5642',
    ruinJoint: '#33271d',
    treeTrunk: '#3f2515',
    treeRoot: '#52321d',
    treeCanopyDark: '#5c2814',
    treeCanopyMid: '#9a3412',
    treeCanopyLight: '#d97706',
    treeBlossomColor: '#fde047',
    bushDark: '#4a2b14',
    bushMid: '#7c3f18',
    bushLight: '#b45309',
    snowColorRgb: '253, 224, 178',
    dustColorRgb: '217, 158, 92',
    mistAlphaMult: 0.9,
  },
  {
    id: 'FROST_WASTES',
    nameFa: 'سرزمین یخ‌زده',
    nameEn: 'Frost Wastes',
    ruinStyle: 'FROST_MARBLE',
    groundBg: '#162028',
    turfPatchA: '#1e2c36',
    turfPatchB: '#19252e',
    flagstoneFill: '#293945',
    flagstoneStroke: 'rgba(10, 18, 26, 0.6)',
    flagstoneCrack: '#17232c',
    grassBladeA: '#3b586b',
    grassBladeB: '#4e738a',
    pebbleColor: '#364a57',
    accentSpotColor: '#7dd3fc',
    rockBase: '#435563',
    rockMid: '#546a7a',
    rockHighlight: '#6b8394',
    mossColor: '#568599',
    ruinBase: '#3c4e5c',
    ruinCap: '#597285',
    ruinJoint: '#24323d',
    ruinGlowColor: 'rgba(125, 211, 252, 0.28)',
    treeTrunk: '#2e2b2e',
    treeRoot: '#3b373b',
    treeCanopyDark: '#1b3640',
    treeCanopyMid: '#284d59',
    treeCanopyLight: '#497987',
    treeBlossomColor: '#bae6fd',
    bushDark: '#213d47',
    bushMid: '#315763',
    bushLight: '#5c8a99',
    snowColorRgb: '236, 248, 255',
    dustColorRgb: '186, 220, 240',
    mistAlphaMult: 1.25,
  },
  {
    id: 'ASHEN_RUINS',
    nameFa: 'ویرانه‌های خاکستری',
    nameEn: 'Ashen Ruins',
    ruinStyle: 'BASALT_EMBER',
    groundBg: '#1b1819',
    turfPatchA: '#262021',
    turfPatchB: '#201b1c',
    flagstoneFill: '#2b2526',
    flagstoneStroke: 'rgba(10, 8, 9, 0.72)',
    flagstoneCrack: '#7c2d12',
    grassBladeA: '#4a3a35',
    grassBladeB: '#634336',
    pebbleColor: '#383031',
    accentSpotColor: '#f97316',
    rockBase: '#332d2e',
    rockMid: '#40383a',
    rockHighlight: '#4f4547',
    mossColor: '#9a3412',
    ruinBase: '#2c2628',
    ruinCap: '#3f3638',
    ruinJoint: '#1a1516',
    ruinGlowColor: 'rgba(249, 115, 22, 0.42)',
    treeTrunk: '#241b18',
    treeRoot: '#33241e',
    treeCanopyDark: '#292224',
    treeCanopyMid: '#3d2f2e',
    treeCanopyLight: '#593b32',
    treeBlossomColor: '#fb923c',
    bushDark: '#292224',
    bushMid: '#40302e',
    bushLight: '#5c3c31',
    snowColorRgb: '214, 206, 202',
    dustColorRgb: '249, 146, 86',
    mistAlphaMult: 1.05,
  },
  {
    id: 'CRIMSON_ABYSS',
    nameFa: 'سرزمین نفرین‌شده',
    nameEn: 'Crimson Abyss',
    ruinStyle: 'RUNIC_OBSIDIAN',
    groundBg: '#191321',
    turfPatchA: '#241b30',
    turfPatchB: '#1e1729',
    flagstoneFill: '#292036',
    flagstoneStroke: 'rgba(12, 7, 18, 0.72)',
    flagstoneCrack: '#6b21a8',
    grassBladeA: '#4a3161',
    grassBladeB: '#653f85',
    pebbleColor: '#392c47',
    accentSpotColor: '#c084fc',
    rockBase: '#332a40',
    rockMid: '#423652',
    rockHighlight: '#534366',
    mossColor: '#7e22ce',
    ruinBase: '#2c2238',
    ruinCap: '#413252',
    ruinJoint: '#1b1324',
    ruinGlowColor: 'rgba(192, 132, 252, 0.44)',
    treeTrunk: '#211829',
    treeRoot: '#2e2138',
    treeCanopyDark: '#271738',
    treeCanopyMid: '#3b2154',
    treeCanopyLight: '#58317a',
    treeBlossomColor: '#e879f9',
    bushDark: '#2a1a3b',
    bushMid: '#42275c',
    bushLight: '#633887',
    snowColorRgb: '233, 213, 255',
    dustColorRgb: '192, 132, 252',
    mistAlphaMult: 1.15,
  },
];

export function getBiomeById(id: BiomeId): BiomePalette {
  return BIOMES.find((b) => b.id === id) ?? BIOMES[0];
}

export function getBiomeForWave(wave: number): BiomePalette {
  const index = Math.floor((Math.max(1, Math.floor(wave)) - 1) / 2) % BIOMES.length;
  return BIOMES[index];
}
