import { TEXT, findings, spanText } from './limit-checkup.js';
import { WORDS } from './words.js';
import { days, isOther, isWeekly, sample, tick } from './wall.js';
import { fromDrop, fromInput, readLogs } from './read-logs.js';
import { drawCard } from './card.js';

const lang = document.documentElement.lang.startsWith('zh') ? 'zh' : 'en',
  w = WORDS[lang],
  x = TEXT[lang],
  $ = (id) => document.getElementById(id),
  SITE = 'junjunup.github.io/token-usage-assistant';
let report, columns, isSample;

const make = (name, props = {}, ...inside) => {
  const node = Object.assign(document.createElement(name), props);
  node.append(...inside);
  return node;
};
const svg = (name, attributes) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, v);
  return node;
};
const time = (at) => new Date(at).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const until = (s) =>
  (new Date(s.resetsAt) < new Date(s.at).setHours(24, 0, 0, 0) ? '' : x.date(s.resetsAt) + ' ') + time(s.resetsAt);
const heldMs = (s) => Math.min(s.heldUntil, report.to) - s.at;
const limitName = (type) => x.names[type] || type;

// ---- the wall ----

const WIDE = 36,
  TALL = 12;
function drawWall() {
  const wall = $('ticks');
  wall.replaceChildren();
  wall.setAttribute('viewBox', `0 0 ${columns.length * WIDE - 5} ${24 * TALL - 3}`);
  wall.setAttribute('aria-label', w.wallLabel(report));
  columns.forEach((d, i) => {
    for (let h = 0; h < 24; h++) {
      const t = tick(d, h),
        at = { x: i * WIDE, width: WIDE - 5 };
      wall.append(svg('rect', { ...at, y: h * TALL, height: t.until * (TALL - 3), class: t.base }));
      for (const hit of t.hits) {
        const part = svg('rect', {
          ...at,
          y: h * TALL + hit.from * (TALL - 3),
          height: (hit.to - hit.from) * (TALL - 3),
          class: 'hit ' + (hit.weekly ? 'week' : 'five'),
        });
        part.style.setProperty('--at', (i + h / 24) / columns.length);
        wall.append(part);
      }
    }
  });
  $('hours').replaceChildren(
    ...[0, 6, 12, 18].map((h) => {
      const label = make('span', { textContent: w.hour(h) });
      label.style.top = `${(h / 24) * 100}%`;
      return label;
    }),
  );
  $('hours').style.height = `${wall.getBoundingClientRect().height}px`;
  const last = columns.length - 1;
  $('dates').replaceChildren(
    ...columns.flatMap((d, i) => {
      if (i !== last && (i % 7 !== 1 || last - i < 4)) return [];
      const label = make('span', {
        textContent: x.date(d.day),
        className: i === last ? 'last' : last - i < 10 ? 'near' : '',
      });
      if (i !== last) label.style.left = `${(i / columns.length) * 100}%`;
      return [label];
    }),
  );
  $('legend-unknown').hidden = columns.every((d) => tick(d, 0).base !== 'unknown');
}
function point(e) {
  const box = $('ticks').getBoundingClientRect(),
    i = Math.min(columns.length - 1, Math.max(0, Math.floor(((e.clientX - box.left) / box.width) * columns.length))),
    d = columns[i],
    earlier = d.blocks.filter((k) => !d.stops.some((s) => s.type === k.type && s.resetsAt === k.resetsAt)),
    what = [
      ...earlier.map((k) => w.waiting(limitName(k.type), x.date(k.resetsAt) + ' ' + time(k.resetsAt))),
      ...d.stops.map((s) => w.stopped(time(s.at), limitName(s.type), until(s))),
    ];
  $('ticks').querySelector('.mark')?.remove();
  $('ticks').append(svg('rect', { x: i * WIDE - 2.5, width: WIDE, y: 0, height: 24 * TALL, class: 'mark' }));
  const [colon, stop] = lang === 'zh' ? ['：', '；'] : [': ', '; '];
  $('readout').textContent = x.date(d.day) + colon + (what.join(stop) || (d.known ? w.noStop : w.noLog));
}

// ---- what it says ----

function show(next, own) {
  report = next;
  isSample = !own;
  columns = days(report);
  drawWall();
  $('readout').textContent = '';
  $('tag').textContent = own ? w.yoursTag : w.sampleTag;
  $('week').textContent = report.stops.some((s) => isOther(s.type)) ? w.weekOrOther : w.week;
  // Each clause stays in one piece, so a narrow heading breaks between them.
  const clauses = w.total(report.stops.length, report.days, spanText(report.heldMs, lang)).split(/(?<=，)|(?<=,) /);
  $('total').replaceChildren(
    ...clauses.flatMap((c, i) => [i && lang !== 'zh' ? ' ' : '', make('span', { textContent: c })]),
  );
  $('limits').replaceChildren(
    ...report.limits.flatMap((l) => {
      const head = make('dt', {
        className: l.stops ? (isWeekly(l.type) ? 'week' : 'five') : '',
        textContent: `${limitName(l.type)}${lang === 'zh' ? '' : ' '}${x.count(l.stops)}`,
      });
      const held = l.stops ? x.held(spanText(l.heldMs, lang), l.stops > 1 && spanText(l.longestMs, lang)) : '';
      return [head, make('dd', { textContent: held })];
    }),
  );
  $('notes').replaceChildren(
    ...[...findings(report, lang), ...(report.stops.length ? x.counted : []), ...(own ? [x.scope] : [])].map((note) =>
      make('p', { textContent: note }),
    ),
  );
  $('actions').hidden = !own;
  $('stops').replaceChildren(
    ...report.stops.map((s) =>
      make(
        'tr',
        {},
        ...[x.date(s.at), time(s.at), until(s), spanText(heldMs(s), lang), limitName(s.type)].map((c) =>
          make('td', { textContent: c }),
        ),
      ),
    ),
  );
}

// ---- your folder ----

function say(words, state) {
  $('over').hidden = !words;
  $('over').textContent = words || '';
  $('wall').classList.toggle('over', state === 'over');
  $('wall').classList.toggle('reading', state === 'reading');
}
async function use(getFiles) {
  $('problem').hidden = true;
  const progress = (done, all) => say(w.reading.replace('{done}', done).replace('{all}', all), 'reading');
  try {
    const files = await getFiles;
    if (!files.length) throw new Error('empty');
    progress(0, files.length);
    const own = await readLogs(files, { onProgress: progress });
    if (own.unreadable === own.files) throw new Error('unreadable');
    show(own, true);
    $('wall').scrollIntoView({ block: 'nearest' });
  } catch (e) {
    $('problem').textContent = e.message === 'empty' ? w.notLogs : w.failed;
    $('problem').hidden = false;
    $('problem').scrollIntoView({ block: 'center' });
  } finally {
    say('');
  }
}
let inside = 0;
const holdsFiles = (e) => [...(e.dataTransfer?.types || [])].includes('Files');
addEventListener('dragenter', (e) => {
  if (!holdsFiles(e)) return;
  inside++;
  say(w.drop, 'over');
});
addEventListener('dragleave', (e) => {
  if (holdsFiles(e) && --inside <= 0) say('');
});
addEventListener('dragover', (e) => holdsFiles(e) && e.preventDefault());
// Anywhere on the page counts: a folder that misses the wall must not make the browser leave the page.
addEventListener('drop', (e) => {
  if (!holdsFiles(e)) return;
  e.preventDefault();
  inside = 0;
  use(fromDrop(e.dataTransfer));
});
$('folder').addEventListener('change', (e) => {
  const chosen = fromInput(e.target.files);
  e.target.value = '';
  use(chosen);
});

$('ticks').addEventListener('pointermove', point);
$('ticks').addEventListener('pointerdown', point);
$('ticks').addEventListener('pointerleave', (e) => {
  if (e.pointerType !== 'mouse') return;
  $('ticks').querySelector('.mark')?.remove();
  $('readout').textContent = '';
});
$('reset').addEventListener('click', () => show(sample(), false));
$('save').addEventListener('click', async () => {
  const canvas = document.createElement('canvas');
  await Promise.all([400, 500, 600].map((weight) => document.fonts.load(`${weight} 30px Geist`)));
  drawCard(canvas, report, lang, { site: SITE, isSample });
  const blob = await new Promise((ok) => canvas.toBlob(ok, 'image/png')),
    link = make('a', { href: URL.createObjectURL(blob), download: 'claude-limits.png' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
});

// ---- the steps, and the demo ----

function pick(system) {
  for (const b of $('systems').children) b.setAttribute('aria-pressed', b.dataset.system === system);
  for (const list of document.querySelectorAll('.how ol')) list.hidden = list.dataset.system !== system;
}
$('systems').addEventListener('click', (e) => e.target.dataset.system && pick(e.target.dataset.system));
const agent = navigator.userAgent;
pick(/Windows/.test(agent) ? 'windows' : /Linux|X11/.test(agent) && !/Android/.test(agent) ? 'linux' : 'mac');
document.addEventListener('click', async (e) => {
  const from = e.target.dataset?.copy;
  if (!from) return;
  try {
    await navigator.clipboard.writeText($(from).textContent);
    e.target.textContent = w.copied;
    setTimeout(() => (e.target.textContent = w.copy), 1600);
  } catch {
    getSelection().selectAllChildren($(from));
  }
});
// The live app needs room; a phone keeps the picture, which opens the demo.
if (matchMedia('(min-width: 1000px)').matches) {
  const dark = matchMedia('(prefers-color-scheme: dark)').matches ? '&theme=dark' : '';
  $('demo').replaceChildren(make('iframe', { loading: 'lazy', title: w.demoAlt, src: $('demo').dataset.src + dark }));
}
addEventListener('resize', () => ($('hours').style.height = `${$('ticks').getBoundingClientRect().height}px`));
show(sample(), false);
