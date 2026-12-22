const { parentPort, workerData } = require('node:worker_threads');
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
const { initIndex } = require('./harness-reader.cjs');
const { aggregateTools, exportRecords } = require('./tool-analytics.cjs');
// Per-kind scanning and overlap rules come from desktop/tool-kinds/ (T5.3b).
const { toolKind } = require('./tool-kinds/index.cjs');
const { associateRows } = require('./association-rules.cjs');
const { dedupeAgainstOtlp } = require('./claude-log-reader.cjs');
/**
 * T22.2: drop everything the index holds for sources that are no longer in the list. Every table with a source_id
 * column is covered, so a new reader's cache table needs no code here. Freed pages are overwritten, and the write-ahead
 * log is emptied, so removed session ids do not linger in the file.
 * @param {DatabaseSync} db
 * @param {string[]} keep the ids of every configured source, enabled or not
 */
function pruneIndex(db, keep) {
  const tables = db
    .prepare(
      "SELECT m.name AS name FROM sqlite_master m JOIN pragma_table_info(m.name) c ON c.name='source_id' WHERE m.type='table'",
    )
    .all();
  const marks = keep.map(() => '?').join(',');
  let removed = 0;
  db.exec('PRAGMA secure_delete=ON; BEGIN IMMEDIATE');
  try {
    for (const { name } of tables)
      removed += Number(
        db.prepare(`DELETE FROM "${String(name).replaceAll('"', '""')}" WHERE source_id NOT IN (${marks})`).run(...keep)
          .changes,
      );
    db.exec('COMMIT');
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
  if (removed) db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
  return removed;
}
// timings (optional): per-source diagnostics collected for the main-thread log; never part of the result.
function execute(
  { operation, indexFile, keepSources = null, sources, range, filters, prices, associationRules = [] },
  timings = [],
) {
  let db;
  try {
    fs.mkdirSync(path.dirname(indexFile), { recursive: true });
    db = new DatabaseSync(indexFile, { enableLoadExtension: false });
    initIndex(db);
    // Committed before any scan, so a scan that is stopped later does not undo it.
    if (Array.isArray(keepSources)) pruneIndex(db, keepSources);
    if (operation === 'remove') return { source: 'tools', status: 'ready', summary: null };
    const records = [],
      reports = [],
      zcodeIdentities = new Set(),
      otlpRows = [];
    // T14.1 (D21 ②): session logs are scanned after the launcher's OTLP sources, so the requests both report count
    // once; reports keep the sources' order.
    const ordered = sources
      .map((source, index) => ({ source, index }))
      .sort((a, b) => (a.source.kind === 'claude-code-logs') - (b.source.kind === 'claude-code-logs'));
    for (const { source, index } of ordered) {
      let result, rows;
      const sourceStarted = Date.now();
      try {
        result = toolKind(source.kind).scan(db, source, range);
        rows = result.rows || [];
      } catch {
        result = {
          status: 'schema',
          message: '此来源的用量身份或字段格式无法识别，已停止本次合并；其他来源继续统计。',
        };
        rows = [];
      }
      if (source.kind === 'claude-code') for (const row of rows) otlpRows.push(row);
      let duplicates = 0;
      if (source.kind === 'claude-code-logs' && otlpRows.length && rows.length) {
        const deduped = dedupeAgainstOtlp(rows, otlpRows);
        if (deduped.overlap) {
          rows = [];
          result.status = 'overlap';
          result.message =
            '与 Claude Code 启动脚本来源有无法逐条对应的记录，已暂停合并以免重复计算；可单独查看或停用其中一个来源。';
        } else {
          rows = deduped.rows;
          duplicates = deduped.removed;
          if (duplicates)
            result.message = `${result.message || ''}（与启动脚本来源重复的 ${duplicates} 次请求只算一次）`;
        }
      }
      if (toolKind(source.kind).overlapCheck) {
        const identities = rows.map((r) =>
          JSON.stringify([source.kind, r.requestId, r.sessionId, r.at, r.provider, r.model]),
        );
        if (identities.some((id) => zcodeIdentities.has(id))) {
          rows = [];
          result.status = 'overlap';
          result.message = '与另一同类工具来源存在重叠记录，已暂停合并；可单独查看或移除副本。';
        } else for (const id of identities) zcodeIdentities.add(id);
      }
      const current = rows.filter((r) => r.at >= range.start),
        times = current.map((r) => r.at);
      reports.push({
        index,
        id: source.id,
        kind: source.kind,
        label: source.label,
        status: result.status,
        message: result.message || '',
        ...(result.messageDetail ? { messageDetail: result.messageDetail } : {}),
        harnessVersion: result.harnessVersion || null,
        coverage: {
          start: times.length ? times.reduce((a, b) => Math.min(a, b), Infinity) : null,
          end: times.length ? times.reduce((a, b) => Math.max(a, b), -Infinity) : null,
          complete: false,
        },
        truncated: !!result.truncated,
        partialLine: !!result.partialLine,
        scannedRows: rows.length,
        missingUsage: current.filter((r) => !r.usageReported).length,
        ...(result.contract ? { contract: result.contract, missing: result.missing } : {}),
        ...(Array.isArray(result.fields) ? { fields: result.fields } : {}),
        ...(duplicates ? { duplicates } : {}),
      });
      timings.push({
        kind: source.kind,
        status: result.status,
        count: rows.length,
        durationMs: Date.now() - sourceStarted,
      });
      for (const row of rows) records.push(row);
    }
    reports.sort((a, b) => a.index - b.index);
    for (const report of reports) delete report.index;
    const available = reports.some((s) => ['ready', 'stale'].includes(s.status));
    if (!available)
      return {
        source: 'tools',
        range,
        status: 'unavailable',
        summary: null,
        sourceReports: reports,
        message: '所选工具暂时没有可读取的用量记录，请查看各来源的同步状态。',
      };
    const associated = associateRows(records, associationRules);
    for (const report of reports) {
      const times = associated
        .filter(
          (r) =>
            r.sourceId === report.id &&
            r.at >= range.start &&
            r.at <= range.end &&
            (!filters.billingGroupId ||
              (filters.billingGroupId === 'unlinked' ? !r.accountId : r.accountId === filters.billingGroupId)),
        )
        .map((r) => r.at);
      report.associationCoverage = {
        start: times.length ? times.reduce((a, b) => Math.min(a, b), Infinity) : null,
        end: times.length ? times.reduce((a, b) => Math.max(a, b), -Infinity) : null,
        complete: false,
      };
    }
    // T13.4: the same records as the analysis, for the CSV export (capped like a scan).
    if (operation === 'export') {
      const rows = exportRecords(associated, range, filters, prices);
      return {
        source: 'tools',
        range,
        status: reports.every((s) => s.status === 'ready') ? 'ready' : 'partial',
        rows: rows.slice(0, 100000),
        truncated: rows.length > 100000,
        sourceReports: reports.map(({ id, kind, label, status }) => ({ id, kind, label, status })),
      };
    }
    const report = aggregateTools(associated, range, filters, prices, reports);
    return {
      ...report,
      status: reports.every((s) => s.status === 'ready') ? 'ready' : 'partial',
      updatedAt: Date.now(),
      sourceReports: reports,
      message: reports.some((s) => s.status !== 'ready')
        ? '部分来源未成功同步；合计仅包含可读取的记录。'
        : report.message || '',
    };
  } finally {
    db?.close();
  }
}
if (parentPort) {
  try {
    const timings = [];
    parentPort.postMessage({ ...execute(workerData, timings), timings });
  } catch {
    parentPort.postMessage({
      source: 'tools',
      status: 'error',
      summary: null,
      message: '本机索引或分析无法完成，原始工具记录未修改。',
    });
  }
}
module.exports = { execute };
