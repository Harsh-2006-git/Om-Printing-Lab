import { FrameSize, FrameColor, MatBoardOption, GlassType, PrintPaper } from '@/types';

export const FRAME_SIZES: FrameSize[] = [
  { id: '4x6', label: '4 × 6 in (10×15 cm)', widthInches: 4, heightInches: 6, basePrice: 49, multiplier: 1 },
  { id: '5x7', label: '5 × 7 in (13×18 cm)', widthInches: 5, heightInches: 7, basePrice: 65, multiplier: 1.2 },
  { id: '8x10', label: '8 × 10 in (20×25 cm)', widthInches: 8, heightInches: 10, basePrice: 89, multiplier: 1.5 },
  { id: '10x12', label: '10 × 12 in (25×30 cm)', widthInches: 10, heightInches: 12, basePrice: 110, multiplier: 1.8 },
  { id: '12x16', label: '12 × 16 in (30×40 cm)', widthInches: 12, heightInches: 16, basePrice: 145, multiplier: 2.2 },
  { id: '16x20', label: '16 × 20 in (40×50 cm)', widthInches: 16, heightInches: 20, basePrice: 195, multiplier: 2.8 },
  { id: '20x24', label: '20 × 24 in (50×60 cm)', widthInches: 20, heightInches: 24, basePrice: 260, multiplier: 3.5 },
  { id: '24x36', label: '24 × 36 in (60×90 cm)', widthInches: 24, heightInches: 36, basePrice: 340, multiplier: 4.5 },
  { id: 'custom', label: 'Custom Dimension', widthInches: 18, heightInches: 24, basePrice: 220, multiplier: 3.0 },
];

export const FRAME_COLORS: FrameColor[] = [
  {
    id: 'matte-black',
    name: 'Matte Obsidian Black',
    hex: '#141414',
    borderHex: '#262626',
    priceModifier: 0,
  },
  {
    id: 'classic-white',
    name: 'Classic Gallery White',
    hex: '#EBEBE6',
    borderHex: '#D4D4CE',
    priceModifier: 5,
  },
  {
    id: 'natural-oak',
    name: 'Nordic Natural Oak',
    hex: '#B8976C',
    borderHex: '#A08055',
    priceModifier: 25,
  },
  {
    id: 'walnut-brown',
    name: 'American Walnut Brown',
    hex: '#4A3323',
    borderHex: '#382415',
    priceModifier: 30,
  },
  {
    id: 'golden',
    name: 'Florentine Brushed Gold',
    hex: '#C5A059',
    borderHex: '#AA8542',
    priceModifier: 40,
  },
  {
    id: 'silver',
    name: 'Industrial Brushed Silver',
    hex: '#A3A6A8',
    borderHex: '#86888A',
    priceModifier: 30,
  },
  {
    id: 'mahogany',
    name: 'Heritage Deep Mahogany',
    hex: '#3D1C19',
    borderHex: '#2D1412',
    priceModifier: 35,
  },
];

export const MAT_OPTIONS: MatBoardOption[] = [
  { id: 'none', name: 'No Mat Board (Full Bleed)', hex: 'transparent', priceModifier: 0 },
  { id: 'polar-white', name: 'Museum Polar White', hex: '#F8F8F5', priceModifier: 15 },
  { id: 'warm-ivory', name: 'Archival Warm Ivory', hex: '#EFE9DE', priceModifier: 15 },
  { id: 'ebony-black', name: 'Velvet Ebony Black', hex: '#121212', priceModifier: 18 },
  { id: 'charcoal', name: 'Graphite Deep Charcoal', hex: '#2B2B2B', priceModifier: 18 },
];

export const GLASS_OPTIONS: GlassType[] = [
  {
    id: 'standard-acrylic',
    name: 'Gallery Acrylite (Shatterproof)',
    description: 'Optically pure, lightweight, 92% light transmission.',
    priceModifier: 0,
  },
  {
    id: 'archival-uv',
    name: 'True Vue 99% UV Conservation',
    description: 'Blocks 99% of harmful ultraviolet rays. Protects pigment from fading for 100+ years.',
    priceModifier: 30,
  },
  {
    id: 'anti-reflective',
    name: 'UltraVue Non-Glare Glass',
    description: 'Diffused anti-reflective coating reduces glare in brightly lit gallery rooms.',
    priceModifier: 45,
  },
  {
    id: 'museum-clarity',
    name: 'Water White Museum Glass',
    description: 'Zero optical distortion, invisible look with 99% UV protection.',
    priceModifier: 70,
  },
];

export const PRINT_PAPERS: PrintPaper[] = [
  {
    id: 'fine-art-matte',
    name: 'Hahnemühle Photo Rag (308gsm Matte)',
    description: '100% Cotton, smooth velvet finish, archival museum grade.',
    priceModifier: 0,
  },
  {
    id: 'gallery-gloss',
    name: 'Canson Baryta Prestige II (340gsm Satin)',
    description: 'Traditional darkroom silver-halide feel with deep dMax blacks.',
    priceModifier: 20,
  },
  {
    id: 'cotton-rag',
    name: 'German Etching Textured Rag (310gsm)',
    description: 'Distinctive velvety textured surface that adds tactile painterly depth.',
    priceModifier: 25,
  },
  {
    id: 'metallic-pearl',
    name: 'Fuji Crystal Archive Metallic Pearl',
    description: 'High gloss with iridescent pearl effect for dramatic contrast.',
    priceModifier: 35,
  },
];

export const DEFAULT_PRESET_PHOTOS = [
  {
    id: 'p1',
    title: 'Monochrome Monolith in Mist',
    url: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1200&q=85',
    category: 'Architecture',
  },
  {
    id: 'p2',
    title: 'Solitude on Icelandic Coast',
    url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=85',
    category: 'Landscape',
  },
  {
    id: 'p3',
    title: 'Minimalist Portraiture in Shadow',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
    category: 'Portrait',
  },
  {
    id: 'p4',
    title: 'Brutalist Architectural Forms',
    url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=85',
    category: 'Editorial',
  },
];

