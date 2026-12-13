import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const stages = ['presale', 'after_sale', 'other', 'unknown'];
const issues = ['confirmed', 'candidate', 'none', 'unknown'];
const known = s => typeof s === 'string' && s.trim() !== '';
const rate = (n, d) => d ? n / d : null;
const sorted = xs => [...new Set(xs)].sort();

export function audit({scope, sessions}) {
  for (const k of ['period','channel','shop','agent','category','product','coverage']) {
    if (!known(scope?.[k])) throw Error('缺少范围字段 scope.' + k);
  }
  if (!Array.isArray(sessions)) throw Error('sessions 应为数组');
  const unique = new Map();
  const owners = new Map();
  for (const [index, row] of sessions.entries()) {
    const fail = msg => { throw Error('记录 ' + (index+1) + ' ' + msg); };
    if (!known(row?.id) || !stages.includes(row.stage) || !issues.includes(row.issue))
      fail('需提供会话代号、阶段和实际事件复核结果');
    if (!Array.isArray(row.tasks) || !row.tasks.every(known)) fail('任务应为字符串数组');
    if (row.customer != null && !known(row.customer)) fail('客户代号无效');
    if (row.paidOrders !== null && (!Array.isArray(row.paidOrders) || !row.paidOrders.every(known)))
      fail('订单跟踪不全请填写 null，确认未支付才使用 []');
    if (row.issue === 'confirmed' && !known(row.evidence)) fail('实际事件缺少证据索引');
    const record = {stage: row.stage, customer: row.customer ?? null, issue: row.issue,
      evidence: row.evidence ?? null, tasks: sorted(row.tasks),
      paid: row.paidOrders === null ? null : sorted(row.paidOrders)};
    const previous = unique.get(row.id);
    if (previous && JSON.stringify(previous) !== JSON.stringify(record))
      fail('同一会话有冲突，先核对再合并');
    unique.set(row.id, record);
    for (const order of record.paid ?? []) {
      if (!record.customer) continue;
      if (owners.has(order) && owners.get(order) !== record.customer) fail('同一订单关联多个客户');
      owners.set(order, record.customer);
    }
  }
  const all = [...unique.values()];
  const inquiries = all.filter(r => r.stage === 'presale');
  function summarize(rows) {
    const observed = rows.filter(r => r.paid !== null);
    const converted = observed.filter(r => r.paid.length).length;
    return {sessions: rows.length, observable: observed.length, converted,
      missingPayment: rows.length - observed.length,
      observedRate: rate(converted, observed.length),
      fullRate: rows.length === observed.length ? rate(converted, rows.length) : null};
  }
  const tasks = new Map();
  for (const row of inquiries) for (const name of row.tasks) {
    if (!tasks.has(name)) tasks.set(name, []);
    tasks.get(name).push(row);
  }
  const orders = inquiries.flatMap(r => r.paid ?? []);
  const count = (key, values) => Object.fromEntries(values.map(v => [v, all.filter(r => r[key] === v).length]));
  return {
    scope: Object.fromEntries(['period','channel','shop','agent','category','product','coverage'].map(k => [k,scope[k]])),
    status: all.length ? 'reviewed' : 'check_source_and_filters',
    candidates: all.length, duplicateRows: sessions.length - all.length,
    stages: count('stage', stages), issueSessions: count('issue', issues),
    presale: summarize(inquiries),
    knownCustomers: new Set(inquiries.map(r => r.customer).filter(Boolean)).size,
    missingCustomerSessions: inquiries.filter(r => !r.customer).length,
    uniqueLinkedPaidOrders: new Set(orders).size, repeatedOrderLinks: orders.length - new Set(orders).size,
    unclassifiedPresale: inquiries.filter(r => !r.tasks.length).length,
    byTask: Array.from(tasks, ([task, rows]) => ({task, ...summarize(rows)}))
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = process.argv[2];
  if (!file) throw Error('Usage: node scripts/audit_voc.mjs reviewed.json');
  console.log(JSON.stringify(audit(JSON.parse(fs.readFileSync(file,'utf8'))), null, 2));
}
