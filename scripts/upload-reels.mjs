import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { MongoClient } from 'mongodb';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT_DIR, '.env.local');
const OUT_JSON_PATH = path.join(__dirname, 'uploaded-reels.json');
const OUT_TS_PATH = path.join(ROOT_DIR, 'src', 'data', 'reels.ts');

// Load .env.local without extra dependencies
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(ENV_PATH);

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB = process.env.MONGODB_DB || 'om_photo_frames';

if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
  console.error(
    '\n[ERROR] Missing Cloudinary credentials in .env.local (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).\n'
  );
  process.exit(1);
}

// Friendly titles for the 5 showcase reels (you can edit these anytime)
const DEFAULT_TITLES = [
  'Handcrafted Frame Showcase',
  'Custom Framing Studio Reel',
  'Luxury Wall Art Collection',
  'Precision Print & Finish',
  'Om Frames Craftsmanship',
];

const DEFAULT_VIEWS = ['12.4K', '9.8K', '15.2K', '8.6K', '11.3K'];

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function renderProgressBar(pct, width = 26) {
  const filled = Math.round((pct / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled));
}

function buildPosterUrl(secureUrl) {
  // Turn Cloudinary video URL into a crisp JPG thumbnail from second 1
  return secureUrl
    .replace('/video/upload/', '/video/upload/so_1,f_jpg,q_auto:good,w_720/')
    .replace(/\.(mp4|mov|webm|m4v|mkv)$/i, '.jpg');
}

function signCloudinaryParams(params, apiSecret) {
  const toSign = Object.keys(params)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(`${toSign}${apiSecret}`).digest('hex');
}

function uploadVideoWithProgress(filePath, folder, publicId, index, total) {
  return new Promise((resolve, reject) => {
    const fileName = path.basename(filePath);
    const fileSize = fs.statSync(filePath).size;
    const timestamp = Math.floor(Date.now() / 1000);

    const signParams = {
      folder,
      overwrite: 'true',
      public_id: publicId,
      timestamp: String(timestamp),
    };
    const signature = signCloudinaryParams(signParams, API_SECRET);

    const boundary = `----OmFramesBoundary${crypto.randomBytes(12).toString('hex')}`;
    const fields = {
      ...signParams,
      api_key: API_KEY,
      signature,
    };

    const preambleParts = [];
    for (const [k, v] of Object.entries(fields)) {
      preambleParts.push(
        `--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`
      );
    }
    preambleParts.push(
      `--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="${fileName}"\r\nContent-Type: video/mp4\r\n\r\n`
    );

    const preamble = Buffer.from(preambleParts.join(''), 'utf8');
    const epilogue = Buffer.from(`\r\n--${boundary}--\r\n`, 'utf8');
    const totalBytes = preamble.length + fileSize + epilogue.length;

    const req = https.request(
      {
        hostname: 'api.cloudinary.com',
        path: `/v1_1/${CLOUD_NAME}/video/upload`,
        method: 'POST',
        headers: {
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
          'Content-Length': totalBytes,
        },
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => {
          body += chunk.toString();
        });
        res.on('end', () => {
          process.stdout.write('\n');
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve(JSON.parse(body));
            } catch (e) {
              reject(new Error(`Invalid JSON from Cloudinary: ${body.slice(0, 200)}`));
            }
          } else {
            reject(new Error(`Cloudinary HTTP ${res.statusCode}: ${body.slice(0, 400)}`));
          }
        });
      }
    );

    req.on('error', (err) => {
      process.stdout.write('\n');
      reject(err);
    });

    const startedAt = Date.now();
    let uploadedBytes = 0;

    const drawProgress = (forceDone = false) => {
      const pct = forceDone ? 100 : Math.min(99, Math.floor((uploadedBytes / fileSize) * 100));
      const elapsedSec = Math.max(0.1, (Date.now() - startedAt) / 1000);
      const speed = uploadedBytes / elapsedSec;
      const status = forceDone ? 'Processing on Cloudinary...' : `${formatMB(speed)}/s`;
      const line = `  [${index}/${total}] ${fileName}  [${renderProgressBar(pct)}] ${String(pct).padStart(3)}%  ${formatMB(Math.min(uploadedBytes, fileSize))} / ${formatMB(fileSize)}  (${status})`;
      process.stdout.write(`\r${line}   `);
    };

    drawProgress(false);
    req.write(preamble);

    const fileStream = fs.createReadStream(filePath, { highWaterMark: 1024 * 64 });
    fileStream.on('data', (chunk) => {
      uploadedBytes += chunk.length;
      drawProgress(false);
    });
    fileStream.on('error', (err) => {
      req.destroy(err);
      reject(err);
    });
    fileStream.on('end', () => {
      drawProgress(true);
      req.write(epilogue);
      req.end();
    });
    fileStream.pipe(req, { end: false });
  });
}

function writeReelsDataFile(reels) {
  const dir = path.dirname(OUT_TS_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const content = `// Auto-generated by scripts/upload-reels.mjs
export interface ShowcaseReelData {
  id: string;
  title: string;
  views: string;
  videoUrl: string;
  publicId: string;
  poster: string;
  bytes?: number;
  format?: string;
}

export const SHOWCASE_REELS: ShowcaseReelData[] = ${JSON.stringify(reels, null, 2)};
`;
  fs.writeFileSync(OUT_TS_PATH, content, 'utf8');
}

async function saveReelsToMongo(reels) {
  if (!MONGODB_URI) {
    console.log('\n[WARN] MONGODB_URI not found — skipped MongoDB update (saved to src/data/reels.ts).');
    return;
  }
  const client = new MongoClient(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const db = client.db(MONGODB_DB);
    const col = db.collection('reels');
    await col.deleteMany({});
    if (reels.length > 0) {
      await col.insertMany(reels.map((r) => ({ ...r })));
    }
    console.log(`✅ Updated MongoDB collection "${MONGODB_DB}.reels" with ${reels.length} reels.`);
  } finally {
    await client.close();
  }
}

async function main() {
  const videoFiles = fs
    .readdirSync(ROOT_DIR)
    .filter((f) => /\.(mp4|mov|webm|m4v)$/i.test(f))
    .sort();

  if (videoFiles.length === 0) {
    console.error('\n[ERROR] No video files (.mp4/.mov/.webm/.m4v) found in project root.\n');
    process.exit(1);
  }

  console.log('\n============================================================');
  console.log('  Om Frames — Cloudinary Reel Uploader');
  console.log(`  Cloud: ${CLOUD_NAME} | Folder: om-frames/reels`);
  console.log(`  Found ${videoFiles.length} video(s) in project root`);
  console.log('============================================================\n');

  const uploadedReels = [];

  for (let i = 0; i < videoFiles.length; i++) {
    const fileName = videoFiles[i];
    const fullPath = path.join(ROOT_DIR, fileName);
    const baseName = path.basename(fileName, path.extname(fileName)).toLowerCase().replace(/[^a-z0-9-_]+/g, '-');
    const publicId = `reel-${String(i + 1).padStart(2, '0')}-${baseName}`;

    const result = await uploadVideoWithProgress(
      fullPath,
      'om-frames/reels',
      publicId,
      i + 1,
      videoFiles.length
    );

    const reelEntry = {
      id: `reel-${String(i + 1).padStart(2, '0')}`,
      title: DEFAULT_TITLES[i] || `Om Frames Reel ${i + 1}`,
      views: DEFAULT_VIEWS[i] || '10K',
      videoUrl: result.secure_url,
      publicId: result.public_id,
      poster: buildPosterUrl(result.secure_url),
      bytes: result.bytes,
      format: result.format,
    };

    uploadedReels.push(reelEntry);
    console.log(`     ✅ Uploaded: ${result.secure_url}\n`);
  }

  fs.writeFileSync(OUT_JSON_PATH, JSON.stringify(uploadedReels, null, 2), 'utf8');
  writeReelsDataFile(uploadedReels);
  console.log(`✅ Saved JSON log: scripts/uploaded-reels.json`);
  console.log(`✅ Updated data file: src/data/reels.ts`);

  await saveReelsToMongo(uploadedReels);

  console.log('\n==================== UPLOADED REEL LINKS ====================\n');
  uploadedReels.forEach((r, idx) => {
    console.log(`${idx + 1}. ${r.title} (${r.id})`);
    console.log(`   Video : ${r.videoUrl}`);
    console.log(`   Poster: ${r.poster}\n`);
  });
  console.log('=============================================================');
  console.log('Done! Refresh your site to see the 5 new reels in the showcase.\n');
}

main().catch((err) => {
  console.error('\n[UPLOAD FAILED]', err.message || err);
  process.exit(1);
});
