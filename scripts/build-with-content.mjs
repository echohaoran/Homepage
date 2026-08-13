import { resolve } from 'node:path';
import { projectRoot, prepareContent, run } from './prepare-content.mjs';

const postsPath = await prepareContent();

run('astro', ['build'], {
  env: { ...process.env, CONTENT_POSTS_DIR: postsPath },
});
