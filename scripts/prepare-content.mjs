import { existsSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const checkoutPath = resolve(projectRoot, '.content-source');
const sourceUrl = process.env.MY_BLOG_REPOSITORY ?? 'https://github.com/echohaoran/my-blog.git';
const sourceBranch = process.env.MY_BLOG_BRANCH ?? 'main';
const readToken = process.env.MY_BLOG_READ_TOKEN;

export function run(command, args, options = {}) {
  const result = spawnSync(command, args, { cwd: projectRoot, stdio: 'inherit', ...options });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

export async function prepareContent() {
  await rm(checkoutPath, { recursive: true, force: true });
  const cloneArgs = ['clone', '--depth', '1', '--filter=blob:none', '--sparse', '--branch', sourceBranch];
  if (readToken) {
    const authorization = Buffer.from(`x-access-token:${readToken}`).toString('base64');
    cloneArgs.push('-c', `http.extraheader=AUTHORIZATION: basic ${authorization}`);
  }
  cloneArgs.push(sourceUrl, checkoutPath);
  run('git', cloneArgs, { env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
  run('git', ['sparse-checkout', 'set', 'src/content/posts'], { cwd: checkoutPath });

  const postsPath = resolve(checkoutPath, 'src/content/posts');
  if (!existsSync(postsPath)) {
    console.error(`Source repository has no posts directory: ${postsPath}`);
    process.exit(1);
  }
  return postsPath;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await prepareContent();
