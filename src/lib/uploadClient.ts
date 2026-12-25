export interface CloudinaryUploadResult {
  url: string;
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
  bytes: number;
  originalBytes: number;
}

export interface CompressOptions {
  maxDimension?: number;
  maxBytes?: number;
  initialQuality?: number;
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image for resizing.'));
    img.src = src;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), mimeType, quality));
}

/**
 * Resizes and compresses an image client-side (browser canvas) so product photos
 * stay sharp (up to maxDimension px) while staying small (<= maxBytes, default 450 KB).
 */
export async function compressImageForUpload(
  file: File,
  options: CompressOptions = {}
): Promise<File> {
  if (typeof window === 'undefined' || !file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }

  const maxDimension = options.maxDimension ?? 1200;
  const maxBytes = options.maxBytes ?? 450 * 1024; // 450 KB target cap
  let quality = options.initialQuality ?? 0.82;

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadHtmlImage(objectUrl);
    let targetW = img.naturalWidth || img.width;
    let targetH = img.naturalHeight || img.height;

    if (targetW === 0 || targetH === 0) return file;

    // Scale down if larger than maxDimension
    if (Math.max(targetW, targetH) > maxDimension) {
      const ratio = maxDimension / Math.max(targetW, targetH);
      targetW = Math.round(targetW * ratio);
      targetH = Math.round(targetH * ratio);
    }

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'product';
    let bestBlob: Blob | null = null;
    let outMime = 'image/webp';
    let ext = 'webp';

    for (let attempt = 0; attempt < 5; attempt++) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.clearRect(0, 0, targetW, targetH);
      ctx.drawImage(img, 0, 0, targetW, targetH);

      let blob = await canvasToBlob(canvas, 'image/webp', quality);
      if (!blob || blob.type !== 'image/webp') {
        blob = await canvasToBlob(canvas, 'image/jpeg', quality);
        outMime = 'image/jpeg';
        ext = 'jpg';
      }

      if (blob) {
        bestBlob = blob;
        if (blob.size <= maxBytes) break;
      }

      // Reduce quality and slightly tighten dimensions on further attempts
      quality = Math.max(0.45, quality - 0.1);
      if (attempt >= 2) {
        targetW = Math.max(480, Math.round(targetW * 0.82));
        targetH = Math.max(480, Math.round(targetH * 0.82));
      }
    }

    if (!bestBlob) return file;
    // Keep original if somehow smaller and already within limit
    if (bestBlob.size >= file.size && file.size <= maxBytes) {
      return file;
    }

    return new File([bestBlob], `${baseName}.${ext}`, {
      type: outMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export async function uploadImageToCloudinary(
  file: File,
  folder: 'custom-photos' | 'products' | 'general' = 'custom-photos',
  options?: { compress?: boolean; maxDimension?: number; maxBytes?: number }
): Promise<CloudinaryUploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, WEBP, GIF, or HEIC).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Source image must be smaller than 15 MB.');
  }

  const originalBytes = file.size;
  const shouldCompress = options?.compress ?? folder === 'products';
  const fileToUpload = shouldCompress
    ? await compressImageForUpload(file, {
        maxDimension: options?.maxDimension ?? 1200,
        maxBytes: options?.maxBytes ?? 450 * 1024,
      })
    : file;

  if (fileToUpload.size > 10 * 1024 * 1024) {
    throw new Error('Image must be smaller than 10 MB.');
  }

  const formData = new FormData();
  formData.append('file', fileToUpload);
  formData.append('folder', folder);

  const res = await fetch('/api/upload', {
    method: 'POST',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.secureUrl) {
    throw new Error(data?.error || 'Image upload failed. Please try again.');
  }

  return {
    url: data.secureUrl,
    secureUrl: data.secureUrl,
    publicId: data.publicId,
    width: data.width,
    height: data.height,
    format: data.format,
    bytes: data.bytes,
    originalBytes,
  };
}
