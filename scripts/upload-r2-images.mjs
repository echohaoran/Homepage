import { createReadStream, promises as fs } from 'node:fs';
import { basename, extname, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { S3Client, HeadObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3';

const required = ['R2_ACCOUNT_ID', 'R2_ACCESS_KEY_ID', 'R2_SECRET_ACCESS_KEY', 'R2_BUCKET', 'R2_PUBLIC_URL'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length) throw new Error(`Missing environment variables: ${missing.join(', ')}`);
const source = resolve(process.argv[2] ?? 'public/images');
const prefix = (process.argv[3] ?? 'my-blog').replace(/^\/+|\/+$/g, '');
const publicUrl = process.env.R2_PUBLIC_URL.replace(/\/$/, '');
const client = new S3Client({ region: 'auto', endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
const types = { '.avif': 'image/avif', '.gif': 'image/gif', '.jpeg': 'image/jpeg', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
async function files(directory) { const entries = await fs.readdir(directory, { withFileTypes: true }); return (await Promise.all(entries.map(async entry => entry.isDirectory() ? files(resolve(directory, entry.name)) : [resolve(directory, entry.name)]))).flat(); }
let uploaded = 0, skipped = 0;
for (const file of await files(source)) {
  const key = `${prefix}/${relative(source, file).split('\\').join('/')}`;
  const body = await fs.readFile(file); const digest = createHash('sha256').update(body).digest('hex');
  try { const existing = await client.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key })); if (existing.Metadata?.sha256 === digest) { skipped++; continue; } } catch (error) { if (error.name !== 'NotFound' && error.$metadata?.httpStatusCode !== 404) throw error; }
  await client.send(new PutObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key, Body: createReadStream(file), ContentType: types[extname(file).toLowerCase()] ?? 'application/octet-stream', CacheControl: 'public, max-age=31536000, immutable', Metadata: { sha256: digest, source: basename(file) } }));
  uploaded++; console.log(`uploaded  ${publicUrl}/${key}`);
}
console.log(`Done: ${uploaded} uploaded, ${skipped} unchanged.`);
