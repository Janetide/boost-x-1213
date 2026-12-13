// Boost X entry for make.fun's "Boost make.fun's newest posts on X" bounty
// (boost-x-daily-20261212-2000, Node 22, standard library only).
//
// The entry is the four quote posts on X, not this program: each one quotes a
// different one of @makefunai's newest posts, carries make.fun and the play
// code makefun-spaniel-gull-feather in its own words, and the make.fun post it
// answers was liked by the same account (@wangbigzai) before submission.
// POSTS.json at the repository root names those four posts; this program only
// copies it to the output directory and exits 0. The house reads POSTS.json
// from the repository and the posts' reposts, quotes and likes from X.
//
// Outside the grader, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in for
// /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

// Validate the list before copying it: a malformed POSTS.json should fail
// loudly here instead of shipping a list the house then refuses. The happy
// path still writes exactly one file, the byte-for-byte copy, so both grader
// runs produce identical output.
let postsText: string;
try {
  postsText = readFileSync(POSTS_PATH, 'utf8');
} catch (err) {
  console.error(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(postsText);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const posts = (parsed as { posts?: unknown }).posts;
const STATUS_URL = /^(https?:\/\/)?(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
if (
  !Array.isArray(posts) ||
  posts.length < 1 ||
  posts.length > 4 ||
  !posts.every((p) => typeof p === 'string' && STATUS_URL.test(p.replace(/[?#].*$/, '')))
) {
  console.error('POSTS.json must hold {"posts": [...]} with 1 to 4 X status URLs.');
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(POSTS_PATH, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied to ${OUTPUT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
