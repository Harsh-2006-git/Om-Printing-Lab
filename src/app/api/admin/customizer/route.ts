import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import {
  getCustomizerOptions,
  getDefaultCustomizerOptions,
  saveCustomizerOptions,
} from '@/lib/customizer-store';

export const dynamic = 'force-dynamic';

function slugId(raw: string, fallbackPrefix: string): string {
  const cleaned = String(raw || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export async function GET() {
  const { response } = requireAdmin();
  if (response) return response;

  const options = await getCustomizerOptions();
  return NextResponse.json(options);
}

export async function PUT(req: Request) {
  const { response } = requireAdmin();
  if (response) return response;

  try {
    const body = await req.json();

    if (body?.reset === true) {
      const defaults = getDefaultCustomizerOptions();
      const saved = await saveCustomizerOptions(defaults);
      return NextResponse.json({ options: saved, message: 'Customizer reset to defaults.' });
    }

    const designs = Array.isArray(body?.designs)
      ? body.designs
          .filter((d: any) => d && typeof d.name === 'string' && d.name.trim())
          .map((d: any) => ({
            id: slugId(d.id || d.name, 'design'),
            name: d.name.trim(),
            shortName: (d.shortName || d.name.trim()).trim(),
            defaultColorId: String(d.defaultColorId || 'brown').trim(),
            borderWidthPx: Math.max(8, Math.min(48, Number(d.borderWidthPx) || 20)),
            style: (['classic', 'modern', 'black', 'white', 'gold'].includes(d.style)
              ? d.style
              : 'classic') as 'classic' | 'modern' | 'black' | 'white' | 'gold',
            priceAddon: Math.max(0, Number(d.priceAddon) || 0),
            materialLabel: String(d.materialLabel || 'Handcrafted Hardwood').trim(),
            image: typeof d.image === 'string' && d.image.trim() ? d.image.trim() : undefined,
          }))
      : [];

    const colors = Array.isArray(body?.colors)
      ? body.colors
          .filter((c: any) => c && typeof c.name === 'string' && c.name.trim())
          .map((c: any) => ({
            id: slugId(c.id || c.name, 'color'),
            name: c.name.trim(),
            hex: String(c.hex || '#6E4224').trim(),
            darkHex: String(c.darkHex || c.hex || '#432612').trim(),
            lightHex: String(c.lightHex || c.hex || '#935F3A').trim(),
            woodGrain: Boolean(c.woodGrain),
          }))
      : [];

    const mats = Array.isArray(body?.mats)
      ? body.mats
          .filter((m: any) => m && typeof m.name === 'string' && m.name.trim())
          .map((m: any) => ({
            id: slugId(m.id || m.name, 'mat'),
            name: m.name.trim(),
            hex: m.isNone ? 'transparent' : String(m.hex || '#FFFFFF').trim(),
            bevelHex: m.isNone ? 'transparent' : String(m.bevelHex || '#E5E3DD').trim(),
            paddingPx: m.isNone ? 0 : Math.max(0, Math.min(48, Number(m.paddingPx) || 24)),
            priceAddon: Math.max(0, Number(m.priceAddon) || 0),
            isNone: Boolean(m.isNone),
          }))
      : [];

    const sizes = Array.isArray(body?.sizes)
      ? body.sizes
          .filter((s: any) => s && typeof s.label === 'string' && s.label.trim())
          .map((s: any) => ({
            id: slugId(s.id || s.label, 'size'),
            label: s.label.trim(),
            dimensions: String(s.dimensions || `${s.label.trim()}`).trim(),
            aspectRatio: Math.max(0.35, Math.min(2.8, Number(s.aspectRatio) || 4 / 6)),
            price: Math.max(1, Number(s.price) || 199),
            originalPrice: Math.max(1, Number(s.originalPrice) || Number(s.price) || 299),
          }))
      : [];

    if (designs.length === 0 || colors.length === 0 || mats.length === 0 || sizes.length === 0) {
      return NextResponse.json(
        { error: 'Please keep at least 1 frame design, color, mat background, and size.' },
        { status: 400 }
      );
    }

    const saved = await saveCustomizerOptions({ designs, colors, mats, sizes });
    return NextResponse.json({
      options: saved,
      message: 'Customizer options saved live to MongoDB!',
    });
  } catch (err) {
    console.error('[admin/customizer PUT]', err);
    return NextResponse.json({ error: 'Failed to save customizer options.' }, { status: 500 });
  }
}
