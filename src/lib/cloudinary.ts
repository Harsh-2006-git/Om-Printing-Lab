import { v2 as cloudinary, UploadApiOptions, UploadApiResponse } from 'cloudinary';

function ensureConfigured() {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (!cloud_name || !api_key || !api_secret) {
    throw new Error(
      'Missing Cloudinary configuration. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.local.'
    );
  }

  cloudinary.config({
    cloud_name,
    api_key,
    api_secret,
    secure: true,
  });
}

export async function uploadImageBuffer(
  buffer: Buffer,
  options: {
    folder?: string;
    publicId?: string;
    tags?: string[];
    maxDimension?: number;
  } = {}
): Promise<UploadApiResponse> {
  ensureConfigured();

  const transformation = options.maxDimension
    ? [
        {
          width: options.maxDimension,
          height: options.maxDimension,
          crop: 'limit',
          quality: 'auto:good',
          fetch_format: 'auto',
        },
      ]
    : [{ quality: 'auto:good', fetch_format: 'auto' }];

  const uploadOptions: UploadApiOptions = {
    folder: options.folder || 'om-frames/custom-photos',
    resource_type: 'image',
    overwrite: false,
    unique_filename: true,
    use_filename: false,
    tags: options.tags || ['om-frames'],
    transformation,
  };

  if (options.publicId) {
    uploadOptions.public_id = options.publicId;
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) {
        return reject(error || new Error('Cloudinary upload failed.'));
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

export async function deleteCloudinaryAsset(publicId: string): Promise<boolean> {
  ensureConfigured();
  const res = await cloudinary.uploader.destroy(publicId, { resource_type: 'image' });
  return res?.result === 'ok';
}

export { cloudinary };
