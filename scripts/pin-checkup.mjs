// The checkup's README tells people to download the script from one fixed commit and to compare its SHA-256 before
// running it (T24.1). After committing a change to limit-checkup.cjs, run this and commit the README.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  FILE = 'integrations/limit-checkup/limit-checkup.cjs',
  README = path.join(ROOT, 'integrations', 'limit-checkup', 'README.md');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
if (git('status', '--porcelain', '--', FILE)) throw new Error(`Commit ${FILE} first: the README names that commit.`);
const commit = git('log', '-1', '--format=%H', '--', FILE),
  hash = createHash('sha256')
    .update(fs.readFileSync(path.join(ROOT, FILE)))
    .digest('hex');
const text = fs
  .readFileSync(README, 'utf8')
  .replace(/(token-usage-assistant\/)(?:[0-9a-f]{40}|@@COMMIT@@)(\/integrations\/)/g, `$1${commit}$2`)
  .replace(/`(?:[0-9a-f]{64}|@@HASH@@)`/g, `\`${hash}\``);
fs.writeFileSync(README, text);
console.log(`README names ${commit.slice(0, 7)} and ${hash}`);
