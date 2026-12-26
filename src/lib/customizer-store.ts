import { getDb } from '@/lib/mongodb';
import {
  CUSTOM_FRAME_COLORS,
  CUSTOM_SIZES,
  CustomSizeOption,
  FRAME_DESIGNS,
  FrameColorOption,
  FrameDesignOption,
  MAT_COLORS,
  MatColorOption,
} from '@/data/frameCustomizer';

export interface CustomizerOptionsDoc {
  _id: string;
  designs: FrameDesignOption[];
  colors: FrameColorOption[];
  mats: MatColorOption[];
  sizes: CustomSizeOption[];
  updatedAt: string;
}

export interface CustomizerOptions {
  designs: FrameDesignOption[];
  colors: FrameColorOption[];
  mats: MatColorOption[];
  sizes: CustomSizeOption[];
  updatedAt?: string;
}

const DOC_ID = 'customizer-config';

export function getDefaultCustomizerOptions(): CustomizerOptions {
  return {
    designs: [...FRAME_DESIGNS],
    colors: [...CUSTOM_FRAME_COLORS],
    mats: [...MAT_COLORS],
    sizes: [...CUSTOM_SIZES],
  };
}

export async function getCustomizerOptions(): Promise<CustomizerOptions> {
  try {
    const db = await getDb();
    const col = db.collection<CustomizerOptionsDoc>('customizer_options');
    const doc = await col.findOne({ _id: DOC_ID });
    if (!doc) {
      const defaults = getDefaultCustomizerOptions();
      return defaults;
    }
    return {
      designs: Array.isArray(doc.designs) && doc.designs.length > 0 ? doc.designs : [...FRAME_DESIGNS],
      colors: Array.isArray(doc.colors) && doc.colors.length > 0 ? doc.colors : [...CUSTOM_FRAME_COLORS],
      mats: Array.isArray(doc.mats) && doc.mats.length > 0 ? doc.mats : [...MAT_COLORS],
      sizes: Array.isArray(doc.sizes) && doc.sizes.length > 0 ? doc.sizes : [...CUSTOM_SIZES],
      updatedAt: doc.updatedAt,
    };
  } catch (err) {
    console.error('[customizer-store get]', err);
    return getDefaultCustomizerOptions();
  }
}

export async function saveCustomizerOptions(
  payload: Omit<CustomizerOptions, 'updatedAt'>
): Promise<CustomizerOptions> {
  const db = await getDb();
  const col = db.collection<CustomizerOptionsDoc>('customizer_options');
  const updatedAt = new Date().toISOString();

  await col.updateOne(
    { _id: DOC_ID },
    {
      $set: {
        designs: payload.designs,
        colors: payload.colors,
        mats: payload.mats,
        sizes: payload.sizes,
        updatedAt,
      },
    },
    { upsert: true }
  );

  return {
    ...payload,
    updatedAt,
  };
}
