import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {audit} from '../scripts/audit_voc.mjs';
const {scope, sessions} = JSON.parse(fs.readFileSync(new URL('../templates/reviewed.example.json',import.meta.url)));
const run = rows => audit({scope,sessions:rows});

test('独立统计会话、客户、订单、实际事件和多标签任务', () => {
  const a = run([...sessions,sessions[0]]);
  assert.deepEqual([a.candidates,a.duplicateRows,a.presale.sessions,a.knownCustomers,a.uniqueLinkedPaidOrders],[6,1,4,2,1]);
  assert.deepEqual(a.byTask.map(t=>t.sessions),[2,2]);
  assert.equal(a.repeatedOrderLinks,1);
  assert.equal(a.unclassifiedPresale,1);
  assert.equal(a.issueSessions.confirmed,1);
  assert.equal(a.issueSessions.candidate,1);
  assert.equal(a.presale.observedRate,2/3);
  assert.equal(a.presale.fullRate,null);
  assert.equal(run([sessions[3]]).presale.fullRate,0);
  assert.equal(run([]).status,'check_source_and_filters');
  assert.equal(run([]).presale.fullRate,null);
  assert.ok(!JSON.stringify(a).includes('"u1"'));
});
test('拒绝互相矛盾的去重结果、缺证据事件及含糊支付状态', () => {
  const x=sessions[0];
  assert.throws(()=>run([x,{...x,stage:'other'}]),/冲突/);
  assert.throws(()=>run([x,{...x,id:'z',customer:'u4'}]),/多个客户/);
  assert.throws(()=>run([{...x,issue:'confirmed'}]),/证据/);
  assert.throws(()=>run([{...x,paidOrders:undefined}]),/订单/);
  assert.throws(()=>audit({scope:{},sessions:[]}),/范围/);
});
