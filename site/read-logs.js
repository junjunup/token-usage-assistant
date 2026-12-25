// Reads the dropped folder in this browser tab. Same rules as the command: only .jsonl session logs, and of those only
// the records of rejected requests and the times of the other answers, found by the same code (limit-checkup.js is that
// file, unchanged). Only where to look differs: the command reads its fixed folders, this reads what was dropped.
import { HEAD, firstTimeIn, periodStart, rejectionReader, summarize } from './limit-checkup.js';

const PIECE = 4 << 20;
const ONE_BYTE = new TextDecoder('latin1'); // one character per byte, as the command reads them
const text = async (blob) => ONE_BYTE.decode(await blob.arrayBuffer());

async function readOne(file, from) {
  const head = await text(file.slice(0, HEAD)),
    first = firstTimeIn(head);
  // A file last written before the period cannot hold a record of it.
  if (file.lastModified < from) return { first, records: [], replies: [] };
  const reader = rejectionReader();
  for (let at = 0; at < file.size; at += PIECE) reader.push(await text(file.slice(at, at + PIECE)));
  return { first, records: reader.end(), replies: reader.replies };
}

export async function readLogs(files, { days = 30, now = Date.now(), onProgress = () => {} } = {}) {
  const from = periodStart(days, now),
    records = [],
    replies = [],
    queue = [...files];
  let logsFrom = null,
    unreadable = 0,
    done = 0;
  const worker = async () => {
    for (let file; (file = queue.pop());) {
      try {
        const one = await readOne(file, from);
        if (one.first !== null && (logsFrom === null || one.first < logsFrom)) logsFrom = one.first;
        records.push(...one.records);
        for (const at of one.replies) if (at >= from) replies.push(at);
      } catch {
        unreadable++;
      }
      onProgress(++done, files.length);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  return summarize({ records, replies, files: files.length, unreadable, logsFrom, days, now });
}

// Of what was chosen, the session logs: everything under projects/ when there is such a folder. Beside it lies
// history.jsonl, which holds prompts and no limits: it is never opened.
export function sessionLogs(entries) {
  const logs = entries.filter((e) => e.path.endsWith('.jsonl') && !/(^|\/)history\.jsonl$/.test(e.path)),
    inside = logs.filter((e) => /(^|\/)projects\//.test(e.path));
  return (inside.length ? inside : logs).map((e) => e.file);
}

const children = async (dir) => {
  const reader = dir.createReader(),
    all = [];
  for (;;) {
    const some = await new Promise((ok, no) => reader.readEntries(ok, no)); // at most 100 at a time
    if (!some.length) return all;
    all.push(...some);
  }
};
async function walk(entry, out) {
  if (entry.isFile) {
    if (entry.name.endsWith('.jsonl'))
      out.push({ path: entry.fullPath, file: await new Promise((ok, no) => entry.file(ok, no)) });
    return;
  }
  const inside = await children(entry),
    projects = inside.find((e) => e.isDirectory && e.name === 'projects');
  for (const e of projects ? [projects] : inside) await walk(e, out);
}
export async function fromDrop(transfer) {
  // The entries must be taken before the first await: the browser empties the list afterwards.
  const roots = [...transfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean),
    out = [];
  for (const root of roots) await walk(root, out);
  return sessionLogs(out);
}
export const fromInput = (list) =>
  sessionLogs([...list].map((file) => ({ path: file.webkitRelativePath || file.name, file })));
