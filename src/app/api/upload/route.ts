import { NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-auth';
import { deleteCloudinaryAsset, uploadImageBuffer } from '@/lib/cloudinary';

export const runtime = 'nodejs';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
]);

const ALLOWED_FOLDERS = new Map<string, string>([
  ['custom-photos', 'om-frames/custom-photos'],
  ['products', 'om-frames/products'],
  ['general', 'om-frames/uploads'],
]);

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    const folderKey = String(formData.get('folder') || 'custom-photos').trim().toLowerCase();

    const targetFolder = ALLOWED_FOLDERS.get(folderKey);
    if (!targetFolder) {
      return NextResponse.json({ error: 'Invalid upload folder.' }, { status: 400 });
    }

    // Product catalog uploads are restricted to authenticated admins
    if (folderKey === 'products') {
      const { response } = requireAdmin();
      if (response) return response;
    }

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload JPG, PNG, WEBP, GIF, or HEIC.' },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: 'Image must be smaller than 10 MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const result = await uploadImageBuffer(buffer, {
      folder: targetFolder,
      tags: ['om-frames', folderKey],
      ...(folderKey === 'products' ? { maxDimension: 1200 } : {}),
    });

    return NextResponse.json({
      success: true,
      url: result.secure_url,
      secureUrl: result.secure_url,
      publicId: result.public_id,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
    });
  } catch (err) {
    console.error('[upload POST]', err);
    const message =
      err instanceof Error && err.message.includes('Missing Cloudinary')
        ? err.message
        : 'Failed to upload image to Cloudinary. Please try again.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const publicId = searchParams.get('publicId')?.trim();

    if (!publicId || !publicId.startsWith('om-frames/')) {
      return NextResponse.json({ error: 'Invalid publicId.' }, { status: 400 });
    }

    // Only admins can delete product or general assets
    if (!publicId.startsWith('om-frames/custom-photos/')) {
      const { response } = requireAdmin();
      if (response) return response;
    }

    const deleted = await deleteCloudinaryAsset(publicId);
    return NextResponse.json({ success: true, deleted });
  } catch (err) {
    console.error('[upload DELETE]', err);
    return NextResponse.json({ error: 'Failed to delete image.' }, { status: 500 });
  }
}
