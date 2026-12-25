// Builds the website (site/) into dist/site: the page in both languages, the checkup's own code, and the app's
// interface with sample data under demo/. Plain files; the page's scripts are the ones in site/, unbundled.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'),
  SITE = path.join(ROOT, 'site'),
  CHECKUP = path.join(ROOT, 'integrations', 'limit-checkup', 'limit-checkup.cjs');
export const SITE_URL = 'https://junjunup.github.io/token-usage-assistant/';
// The terminal command is the one in the checkup's README: one fixed commit, and the SHA-256 to compare.
const CHECKUP_README = fs.readFileSync(path.join(path.dirname(CHECKUP), 'README.md'), 'utf8'),
  COMMAND = /```bash\n(curl [\s\S]*?)\n```/.exec(CHECKUP_README.replace(/\r\n/g, '\n'))[1],
  HASH = /`([0-9a-f]{64})`/.exec(CHECKUP_README)[1];
const FOLDERS = { mac: '~/.claude', windows: '%USERPROFILE%\\.claude', linux: '~/.claude' };
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The command's file as a browser module, unchanged: what it asks of Node is only used when it reads files itself.
export function checkupModule(source = fs.readFileSync(CHECKUP, 'utf8')) {
  const names = [
    'TEXT',
    'HEAD',
    'midnight',
    'periodStart',
    'rejectionReader',
    'firstTimeIn',
    'summarize',
    'findings',
    'spanText',
  ];
  return [
    '// Generated from integrations/limit-checkup/limit-checkup.cjs, the same file the command runs.',
    'const checkup = ((module, require) => {',
    source.replace(/^#!.*\n/, ''),
    'return module.exports;',
    '})({ exports: {} }, () => ({}));',
    `export const { ${names.join(', ')} } = checkup;`,
    '',
  ].join('\n');
}

export function page(template, words, lang) {
  const w = words[lang],
    other = lang === 'zh' ? 'en' : 'zh',
    root = lang === 'zh' ? '' : '../';
  const steps = Object.entries(FOLDERS)
    .map(([system, folder]) => {
      const copy = `<code id="path-${system}">${escape(folder)}</code> <button type="button" data-copy="path-${system}">${w.copy}</button>`,
        items = w[system + 'Steps'].map((s) => `<li>${escape(s).replace('{path}', copy)}</li>`).join('');
      return `<ol data-system="${system}"${system === 'mac' ? '' : ' hidden'}>${items}</ol>`;
    })
    .join('\n            ');
  const values = {
    ...w,
    lang,
    root,
    htmlLang: lang === 'zh' ? 'zh-CN' : 'en',
    otherHtmlLang: other === 'zh' ? 'zh-CN' : 'en',
    otherHref: lang === 'zh' ? 'en/' : '../',
    siteUrl: SITE_URL,
    pageUrl: SITE_URL + (lang === 'zh' ? '' : 'en/'),
    command: COMMAND,
    terminalHint: escape(w.terminalHint).replace('{hash}', `<code>${HASH}</code>`),
    steps,
    before: w.before.map((s) => `<li>${escape(s)}</li>`).join('\n              '),
  };
  const value = (key) => {
    if (typeof values[key] !== 'string') throw new Error(`No text for ${key} (${lang})`);
    return values[key];
  };
  return template
    .replace(/\{\{\{(\w+)\}\}\}/g, (_, key) => value(key))
    .replace(/\{\{(\w+)\}\}/g, (_, key) => escape(value(key)));
}

// The demo is the app's own interface on sample data. It may not connect anywhere either, and takes no keys.
export function demoPage(html) {
  const policy =
    "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; connect-src 'none'; base-uri 'none'; form-action 'none'";
  const out = html.replace(
    '<head>',
    `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />\n    <meta name="robots" content="noindex" />\n    <script src="./no-keys.js"></script>`,
  );
  if (out === html) throw new Error('demo page has no <head>');
  return out;
}

export async function build(out = path.join(ROOT, 'dist', 'site'), { withDemo = true } = {}) {
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'en'), { recursive: true });
  fs.mkdirSync(path.join(out, 'fonts'));
  const { WORDS } = await import(pathToFileURL(path.join(SITE, 'words.js')).href),
    template = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  fs.writeFileSync(path.join(out, 'index.html'), page(template, WORDS, 'zh'));
  fs.writeFileSync(path.join(out, 'en', 'index.html'), page(template, WORDS, 'en'));
  fs.writeFileSync(path.join(out, 'limit-checkup.js'), checkupModule());
  fs.writeFileSync(path.join(out, '.nojekyll'), '');
  for (const name of ['site.css', 'site.js', 'words.js', 'wall.js', 'read-logs.js', 'card.js'])
    fs.copyFileSync(path.join(SITE, name), path.join(out, name));
  fs.copyFileSync(path.join(ROOT, 'desktop', 'assets', 'brand-mark.svg'), path.join(out, 'mark.svg'));
  for (const [family, file] of [
    ['geist', 'geist-latin-400-normal'],
    ['geist', 'geist-latin-500-normal'],
    ['geist', 'geist-latin-600-normal'],
    ['geist-mono', 'geist-mono-latin-400-normal'],
  ])
    fs.copyFileSync(
      path.join(ROOT, 'node_modules', '@fontsource', family, 'files', file + '.woff2'),
      path.join(out, 'fonts', file + '.woff2'),
    );
  for (const theme of ['light', 'dark']) {
    fs.copyFileSync(
      path.join(ROOT, 'docs', 'readme', `overview-${theme}.png`),
      path.join(out, `overview-zh-${theme}.png`),
    );
    fs.copyFileSync(
      path.join(ROOT, 'docs', 'readme', `overview-en-${theme}.png`),
      path.join(out, `overview-en-${theme}.png`),
    );
  }
  for (const lang of ['zh', 'en']) {
    fs.copyFileSync(path.join(SITE, `og-${lang}.png`), path.join(out, `og-${lang}.png`));
  }

  if (!withDemo) return out;

  const demo = path.join(out, 'demo');
  for (const args of [
    [path.join(ROOT, 'scripts', 'prepare-analytics-preview.mjs')],
    [
      path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'),
      'build',
      '--base=./',
      '--outDir',
      demo,
      '--emptyOutDir',
      '--logLevel=error',
    ],
  ])
    if (spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' }).status !== 0)
      throw new Error('demo build failed');
  const index = path.join(demo, 'index.html');
  fs.writeFileSync(index, demoPage(fs.readFileSync(index, 'utf8')));
  fs.copyFileSync(path.join(SITE, 'no-keys.js'), path.join(demo, 'no-keys.js'));
  return out;
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  console.log(`Site built in ${await build()}`);
}
