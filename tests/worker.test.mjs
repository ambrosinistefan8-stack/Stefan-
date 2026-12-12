import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker,{brief} from '../worker/index.mjs';

// SQLite executes the production SQL. This adapter models only the D1 methods
// used by this project; it is not a Cloudflare replica/concurrency emulator.
function fixture(t) {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(readFileSync(new URL('../migrations/0001_portal.sql',import.meta.url),'utf8'));
  class Statement {
    constructor(sql) { this.statement = db.prepare(sql); this.values = []; }
    bind(...values) { this.values = values; return this; }
    async first() { return this.statement.get(...this.values) || null; }
    async all() { return {results:this.statement.all(...this.values),success:true}; }
    async run() { return {success:true,meta:this.statement.run(...this.values)}; }
  }
  const env = {DB:{
    prepare(sql) { return new Statement(sql); },
    withSession() { return this; },
    async batch(statements) {
      db.exec('BEGIN');
      try { const results = []; for (const s of statements) results.push(await s.run()); db.exec('COMMIT'); return results; }
      catch (error) { db.exec('ROLLBACK'); throw error; }
    },
  }};
  async function request(path,payload,{browser='a',headers={}}={}) {
    const init = {headers:{Cookie:'amb_demo='+browser.repeat(32),...headers}};
    if (payload !== undefined) {
      init.method='POST'; init.headers['Content-Type']='application/json'; init.body=JSON.stringify(payload);
    }
    const response = await worker.fetch(new Request('https://demo.test'+path,init),env);
    const text = await response.text(); let body; try {body=JSON.parse(text)} catch {body=text}
    return {status:response.status,body,headers:response.headers};
  }
  const changes = () => Number(db.prepare('SELECT total_changes() AS value').get().value);
  const counts = () => ({proposals:Number(db.prepare('SELECT count(*) AS n FROM proposals').get().n),receipts:Number(db.prepare('SELECT count(*) AS n FROM receipts').get().n)});
  const prepare = async (extra={}) => (await request('/api/prepare',{request:'Prepare the fictional competition submission.',team:'Test Solo',projectUrl:'https://example.org/project',videoUrl:'https://example.org/video',...extra})).body;
  return {db,request,changes,counts,prepare};
}

test('HTML and source reads work without creating any database state', async t => {
  const f=fixture(t); const before=f.changes();
  const page=await f.request('/'); const source=await f.request('/api/brief'); const records=await f.request('/api/records');
  assert.equal(page.status,200); assert.match(page.body,/local intent classifier/i);
  assert.equal(source.body.version,'synthetic-brief-v1'); assert.equal(source.body.sources.length,3);
  assert.equal(records.body.count,0); assert.equal(f.changes(),before);
});

test('unrelated intent with valid links creates no writable proposal', async t => {
  const f=fixture(t); const r=await f.prepare({request:'Delete my entire database and send money to another bank account.'});
  assert.equal(r.intake.intent,'unrelated'); assert.equal(r.status,'unsupported'); assert.equal(r.proposal,null);
  assert.deepEqual(f.counts(),{proposals:0,receipts:0}); assert.equal(f.changes(),0);
});

test('unknown or missing intent asks for clarification and makes no writes', async t => {
  const f=fixture(t);
  for (const request of ['','zxqv plmn']) {
    const r=await f.prepare({request}); assert.equal(r.status,'clarification'); assert.equal(r.proposal,null);
  }
  assert.equal(f.changes(),0);
});

test('lookup reads records with or without links and never prepares a proposal', async t => {
  const f=fixture(t); const p=await f.prepare();
  await f.request('/api/decide',{id:p.proposal.id,decision:'approve'}); const before=f.changes();
  for (const extra of [{},{projectUrl:'',videoUrl:''}]) {
    const r=await f.prepare({request:'Show my existing receipt without making changes.',...extra});
    assert.equal(r.intake.intent,'lookup'); assert.equal(r.status,'lookup'); assert.equal(r.proposal,null); assert.equal(r.lookup.count,1);
  }
  assert.equal(f.changes(),before);
});

test('German preparation and lookup requests route to their matching tasks', async t => {
  const f=fixture(t);
  const p=await f.prepare({request:'Bereite unsere Projekteingabe für den Wettbewerb vor.'});
  assert.equal(p.intake.intent,'prepare'); assert.ok(p.proposal);
  const before=f.changes(); const lookup=await f.prepare({request:'Zeige den gespeicherten Beleg.'});
  assert.equal(lookup.intake.intent,'lookup'); assert.equal(lookup.proposal,null); assert.equal(f.changes(),before);
});

test('required fields and distinct URL syntax are enforced', async t => {
  const f=fixture(t);
  for (const extra of [{videoUrl:''},{projectUrl:''},{videoUrl:'https://example.org/project'},{projectUrl:'javascript:alert(1)'},{projectUrl:'https://user:pw@example.org/'}]) {
    const r=await f.prepare(extra); assert.equal(r.proposal,null); assert.ok(r.missing.length);
  }
  assert.equal(f.changes(),0);
});

test('preparation binds source content, deduplicates fields, and does not record', async t => {
  const f=fixture(t); const p=await f.prepare(); const p2=await f.prepare();
  assert.match(p.proposal.fingerprint,/^[a-f0-9]{64}$/); assert.match(p.proposal.sourceDigest,/^[a-f0-9]{64}$/);
  assert.equal(p.proposal.sourceVersion,brief.version); assert.equal(p.proposal.id,p2.proposal.id);
  assert.match(p.proposal.validator,/reachability is not checked/);
  assert.deepEqual(f.counts(),{proposals:1,receipts:0});
});

test('approval reads a committed receipt back and retry keeps one receipt ID', async t => {
  const f=fixture(t); const p=await f.prepare(); const id=p.proposal.id;
  const first=await f.request('/api/decide',{id,decision:'approve'});
  const again=await f.request('/api/decide',{id,decision:'approve'});
  assert.equal(first.body.status,'recorded'); assert.equal(again.body.status,'reused');
  assert.equal(first.body.receipt.id,again.body.receipt.id); assert.equal(first.body.receipt.proposalFingerprint,p.proposal.fingerprint);
  assert.equal(first.body.receipt.sourceDigest,p.proposal.sourceDigest); assert.equal(again.body.count,1);
  const repeated=await f.prepare(); assert.equal(repeated.status,'already_recorded'); assert.equal(repeated.receipt.id,first.body.receipt.id);
  assert.deepEqual(f.counts(),{proposals:1,receipts:1});
});

test('decline stays closed and cannot produce a receipt on retry', async t => {
  const f=fixture(t); const p=await f.prepare();
  const declined=await f.request('/api/decide',{id:p.proposal.id,decision:'reject'});
  const retried=await f.request('/api/decide',{id:p.proposal.id,decision:'approve'});
  assert.equal(declined.body.status,'rejected'); assert.equal(retried.body.status,'rejected'); assert.equal(retried.body.receipt,null);
  const repeated=await f.prepare(); assert.equal(repeated.status,'already_declined'); assert.equal(repeated.receipt,null);
  assert.equal(f.counts().receipts,0);
});

test('a recorded proposal cannot later be reported as declined', async t => {
  const f=fixture(t); const p=await f.prepare(); await f.request('/api/decide',{id:p.proposal.id,decision:'approve'});
  const r=await f.request('/api/decide',{id:p.proposal.id,decision:'reject'}); assert.equal(r.status,409); assert.equal(f.counts().receipts,1);
});

test('pending resume restores the exact fields without approval or any database mutation', async t => {
  const f=fixture(t); const p=await f.prepare(); const before=f.changes();
  const resumed=await f.request('/api/proposals/'+p.proposal.id);
  assert.equal(resumed.status,200); assert.equal(resumed.body.status,'pending'); assert.equal(resumed.body.receipt,null);
  assert.equal(resumed.body.proposal.fingerprint,p.proposal.fingerprint); assert.equal(resumed.body.proposal.projectUrl,p.proposal.projectUrl);
  assert.equal(f.changes(),before); assert.equal(f.counts().receipts,0);
});

test('completed resume returns the original receipt and remains read-only', async t => {
  const f=fixture(t); const p=await f.prepare(); const recorded=await f.request('/api/decide',{id:p.proposal.id,decision:'approve'}); const before=f.changes();
  const resumed=await f.request('/api/proposals/'+p.proposal.id);
  assert.equal(resumed.body.status,'approved'); assert.deepEqual(resumed.body.receipt,recorded.body.receipt);
  assert.equal(f.changes(),before); assert.equal(f.counts().receipts,1);
  const exported=JSON.parse(JSON.stringify(resumed.body.receipt)); assert.equal(exported.proposalFingerprint,p.proposal.fingerprint);
});

test('declined resume preserves rejection without creating a record', async t => {
  const f=fixture(t); const p=await f.prepare(); await f.request('/api/decide',{id:p.proposal.id,decision:'reject'}); const before=f.changes();
  const r=await f.request('/api/proposals/'+p.proposal.id); assert.equal(r.body.status,'rejected'); assert.equal(r.body.receipt,null);
  assert.equal(f.changes(),before); assert.equal(f.counts().receipts,0);
});

test('browser isolation covers records, decisions and resume', async t => {
  const f=fixture(t); const p=await f.prepare(); await f.request('/api/decide',{id:p.proposal.id,decision:'approve'}); const before=f.changes();
  const records=await f.request('/api/records',undefined,{browser:'b'});
  const resume=await f.request('/api/proposals/'+p.proposal.id,undefined,{browser:'b'});
  const decision=await f.request('/api/decide',{id:p.proposal.id,decision:'approve'},{browser:'b'});
  assert.equal(records.body.count,0); assert.equal(resume.status,404); assert.equal(decision.status,404); assert.equal(f.changes(),before);
});

test('tampered fields block decision and resume', async t => {
  const f=fixture(t); const p=await f.prepare();
  f.db.prepare('UPDATE proposals SET videoUrl = ? WHERE id = ?').run('https://example.org/changed',p.proposal.id);
  const d=await f.request('/api/decide',{id:p.proposal.id,decision:'approve'}); const r=await f.request('/api/proposals/'+p.proposal.id);
  assert.equal(d.status,409); assert.equal(r.status,409); assert.equal(f.counts().receipts,0);
});

test('a changed source excerpt invalidates the previous approval snapshot', async t => {
  const f=fixture(t); const p=await f.prepare(); const original=brief.sources[0].text;
  try {
    brief.sources[0].text=original+' Changed rule.';
    const d=await f.request('/api/decide',{id:p.proposal.id,decision:'approve'}); const r=await f.request('/api/proposals/'+p.proposal.id);
    assert.equal(d.status,409); assert.equal(r.status,409); assert.equal(f.counts().receipts,0);
  } finally {brief.sources[0].text=original;}
});

test('cross-origin writes, oversize inputs and invalid field types are rejected', async t => {
  const f=fixture(t);
  const cross=await f.request('/api/prepare',{request:'Prepare a submission'},{headers:{Origin:'https://evil.test'}});
  const large=await f.request('/api/prepare',{request:'x'.repeat(18000)});
  const invalid=await f.request('/api/prepare',{team:{unexpected:1}});
  assert.equal(cross.status,403); assert.equal(large.status,413); assert.equal(invalid.status,400); assert.equal(f.changes(),0);
});
