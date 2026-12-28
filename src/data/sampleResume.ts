import type {
  AccentColorId,
  DensityId,
  FontPairingId,
  PaperSizeId,
  SectionConfig,
  TemplateId,
} from '../types/resume';

export const DEFAULT_SECTIONS: SectionConfig[] = [
  { key: 'summary', label: 'Summary', visible: true },
  { key: 'experience', label: 'Experience', visible: true },
  { key: 'projects', label: 'Selected Projects', visible: true },
  { key: 'education', label: 'Education', visible: true },
  { key: 'skills', label: 'Skills', visible: true },
];

export const ACCENT_OPTIONS: Array<{
  id: AccentColorId;
  label: string;
  hex: string;
  softBg: string;
  ruleHex: string;
}> = [
  {
    id: 'charcoal',
    label: 'Charcoal',
    hex: '#18181B',
    softBg: '#F4F4F5',
    ruleHex: '#27272A',
  },
  {
    id: 'navy',
    label: 'Deep Navy',
    hex: '#1E3A5F',
    softBg: '#F0F4F8',
    ruleHex: '#1E3A5F',
  },
  {
    id: 'forest',
    label: 'Forest',
    hex: '#1E4638',
    softBg: '#F0F6F3',
    ruleHex: '#1E4638',
  },
  {
    id: 'burgundy',
    label: 'Burgundy',
    hex: '#6B2135',
    softBg: '#F9F1F3',
    ruleHex: '#6B2135',
  },
  {
    id: 'slate',
    label: 'Slate Blue',
    hex: '#2C4A6E',
    softBg: '#F2F5F9',
    ruleHex: '#2C4A6E',
  },
];

export const TEMPLATE_OPTIONS: Array<{
  id: TemplateId;
  name: string;
  description: string;
}> = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Centered editorial header with single-column hairline sections.',
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Left-aligned masthead, crisp section dividers, and strong scannability.',
  },
  {
    id: 'compact',
    name: 'Compact',
    description: 'Space-efficient executive layout pairing education and skills side by side.',
  },
];

export const FONT_PAIRING_OPTIONS: Array<{
  id: FontPairingId;
  name: string;
  detail: string;
}> = [
  {
    id: 'hybrid',
    name: 'Editorial Mix',
    detail: 'Source Serif 4 headings with Plus Jakarta Sans body',
  },
  {
    id: 'serif',
    name: 'Traditional Serif',
    detail: 'Source Serif 4 throughout for classic print authority',
  },
  {
    id: 'sans',
    name: 'Clean Sans',
    detail: 'Plus Jakarta Sans throughout for crisp modern reading',
  },
];

export const PAPER_SIZE_OPTIONS: Array<{
  id: PaperSizeId;
  name: string;
  dimensions: string;
  widthPx: number;
  heightPx: number;
}> = [
  {
    id: 'letter',
    name: 'US Letter',
    dimensions: '8.5 × 11 in',
    widthPx: 816,
    heightPx: 1056,
  },
  {
    id: 'a4',
    name: 'A4',
    dimensions: '210 × 297 mm',
    widthPx: 794,
    heightPx: 1123,
  },
];

export const DENSITY_OPTIONS: Array<{
  id: DensityId;
  name: string;
  paddingClass: string;
  bodySizePx: number;
  lineHeight: number;
  sectionGapPx: number;
  itemGapPx: number;
}> = [
  {
    id: 'compact',
    name: 'Compact',
    paddingClass: 'px-10 py-9',
    bodySizePx: 10.5,
    lineHeight: 1.4,
    sectionGapPx: 14,
    itemGapPx: 9,
  },
  {
    id: 'balanced',
    name: 'Balanced',
    paddingClass: 'px-12 py-11',
    bodySizePx: 11.2,
    lineHeight: 1.48,
    sectionGapPx: 18,
    itemGapPx: 11,
  },
  {
    id: 'airy',
    name: 'Airy',
    paddingClass: 'px-14 py-12',
    bodySizePx: 11.8,
    lineHeight: 1.56,
    sectionGapPx: 22,
    itemGapPx: 14,
  },
];

export function getAccentMeta(accentId: AccentColorId) {
  return ACCENT_OPTIONS.find((item) => item.id === accentId) ?? ACCENT_OPTIONS[1];
}

export function getPaperMeta(paperId: PaperSizeId) {
  return PAPER_SIZE_OPTIONS.find((item) => item.id === paperId) ?? PAPER_SIZE_OPTIONS[0];
}

export function getDensityMeta(densityId: DensityId) {
  return DENSITY_OPTIONS.find((item) => item.id === densityId) ?? DENSITY_OPTIONS[1];
}
