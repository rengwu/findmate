const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile } = require('node:child_process');
const { createHash } = require('node:crypto');

const executable = path.resolve(__dirname, '../bin/findmate');
const example = ['add', '--company', 'Example Works', '--title', 'Designer', '--url', 'https://roles.example/a/?from=feed#top'];

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'findmate-records-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const run = (...args) => new Promise((resolve, reject) => {
    execFile(executable, args, { env: { ...process.env, FINDMATE_DATA: root } }, (error, stdout, stderr) => {
      if (error && typeof error.code !== 'number') return reject(error);
      resolve({ code: error?.code ?? 0, out: stdout.trimEnd(), err: stderr.trimEnd() });
    });
  });
  return { root, run };
}

function passed(result) {
  assert.equal(result.code, 0, result.err);
  return result.out;
}

function refused(result, ...matches) {
  assert.equal(result.code, 1, result.out);
  for (const match of matches) assert.match(result.err, match);
}

async function shownHash(run, id) {
  const question = JSON.parse(passed(await run('review', id))).questions[0];
  return /^Review hash: ([a-f0-9]{64})$/m.exec(question.context)[1];
}

async function approveReviewed(run, id, quote = 'Approve') {
  passed(await run('approve', id, '--quote', quote, '--hash', await shownHash(run, id)));
}

async function ready(t) {
  const { root, run } = fixture(t);
  const id = passed(await run(...example, 'custom=keep: this=value  '));
  const folder = path.join(root, 'jobs', id);
  const file = path.join(folder, 'job.md');
  const body = '\r\n## Fit\r\n\r\n---\r\nLine two.  \r\n';
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('status: shortlisted', 'status: ready').replaceAll('\n', '\r\n') + body);
  fs.mkdirSync(path.join(folder, 'documents'));
  fs.writeFileSync(path.join(folder, 'documents', 'work.pdf'), Buffer.from([0, 255, 9]));
  fs.writeFileSync(path.join(folder, 'extra.txt'), 'work sample');
  const packet = '---\nattachments: documents/work.pdf, extra.txt\n---\nSubmit these answers.\n';
  fs.writeFileSync(path.join(folder, 'packet.md'), packet);
  return { root, run, id, folder, file, body, packet };
}

test('add refuses both identities, suffixes distinct collisions and lists current fields', async t => {
  const { run } = fixture(t);
  assert.equal(passed(await run('ls')), '');
  const id = passed(await run(...example));
  assert.equal(id, 'example-works--designer');
  refused(await run('add', '--company', 'Other', '--title', 'Writer', '--url', 'https://ROLES.EXAMPLE/a'), new RegExp(id));
  refused(await run('add', '--company', 'example works', '--title', 'DESIGNER', '--url', 'https://roles.example/b'), new RegExp(id));
  assert.equal(passed(await run('add', '--company', 'Example-Works', '--title', 'Designer', '--url', 'https://roles.example/c')), id + '-2');
  const lines = passed(await run('ls', '--status', 'shortlisted')).split('\n');
  assert.equal(lines.length, 2);
  assert.equal(lines[0], id + '\tshortlisted\tExample Works\tDesigner');
  assert.equal(passed(await run('ls', '--status', 'ready')), '');
});

test('add recognizes the same ATS posting under a differently cased board and employer label', async t => {
  const { run } = fixture(t);
  const posting = 'https://board.example/ExampleWorks/27f9e751-8e32-44fa-adb6-a1d9bae3c279';
  const id = passed(await run('add', '--company', 'Example Works', '--title', 'Designer', '--url', posting));
  refused(await run('add', '--company', 'exampleworks', '--title', 'Designer', '--url', posting.toLowerCase()), new RegExp(id));
  assert.equal(passed(await run('ls')).split('\n').length, 1);
});

test('concurrent distinct IDs with the same URL produce only one job', async t => {
  const { run } = fixture(t);
  const results = await Promise.all([run(...example), run('add', '--company', 'Different', '--title', 'Editor', '--url', 'https://roles.example/a')]);
  assert.deepEqual(results.map(r => r.code).sort(), [0, 1]);
  assert.equal(passed(await run('ls')).split('\n').length, 1);
});

test('one concurrent claim wins, only its holder can release, and keys stay in claims', async t => {
  const { root, run } = fixture(t);
  const key = 'company:example';
  const sessions = ['first', 'second'];
  const claims = await Promise.all(sessions.map(s => run('claim', key, '--session', s)));
  assert.deepEqual(claims.map(r => r.code).sort(), [0, 1]);
  const winner = claims.findIndex(r => r.code === 0);
  refused(claims[1 - winner], new RegExp(sessions[winner]));
  assert.match(fs.readFileSync(path.join(root, 'claims', key), 'utf8'), /time: \d{4}-/);
  refused(await run('release', key, '--session', sessions[1 - winner]), new RegExp(sessions[winner]));
  passed(await run('release', key, '--session', sessions[winner]));
  passed(await run('claim', key, '--session', sessions[1 - winner]));
  refused(await run('claim', '../escape', '--session', 'first'), /Unsafe key/);
  assert.equal(fs.existsSync(path.join(root, 'escape')), false);
});

test('approval requires ready, a packet and the displayed review hash', async t => {
  const { run, id, folder, file, packet } = await ready(t);
  const args = ['approve', id, '--quote', 'Approve this packet'];
  const original = fs.readFileSync(file, 'utf8');
  const shown = await shownHash(run, id);
  refused(await run(...args), /--hash/);
  refused(await run(...args, '--hash', '  '), /--hash/);
  assert.equal(fs.existsSync(path.join(folder, 'approval.md')), false);
  assert.equal(fs.readFileSync(file, 'utf8'), original);
  fs.writeFileSync(file, original.replace('status: ready', 'status: shortlisted'));
  refused(await run(...args, '--hash', shown), /Expected ready/);
  fs.writeFileSync(file, original);
  fs.unlinkSync(path.join(folder, 'packet.md'));
  refused(await run(...args, '--hash', shown), /packet.md/);
  fs.writeFileSync(path.join(folder, 'packet.md'), packet);
  refused(await run(...args, '--hash', '0'.repeat(64)), /--hash/);
  assert.equal(fs.existsSync(path.join(folder, 'approval.md')), false);
  assert.equal(fs.readFileSync(file, 'utf8'), original);
});

test('approve preserves record content, binds exact bytes and check passes only once', async t => {
  const { run, id, folder, file, body, packet } = await ready(t);
  const digest = createHash('sha256').update(packet).digest('hex');
  const quote = 'Approve this packet.\nInclude both attachments.';
  await approveReviewed(run, id, quote);
  const approval = fs.readFileSync(path.join(folder, 'approval.md'), 'utf8');
  assert.ok(approval.endsWith(quote));
  assert.ok(approval.includes(digest));
  assert.match(approval, /documents\/work\.pdf/);
  assert.match(approval, /extra\.txt/);
  assert.equal(passed(await run('ls', '--status', 'approved')).split('\t')[0], id);
  passed(await run('check', id));
  const saved = fs.readFileSync(file, 'utf8');
  assert.match(saved, /status: submitting/);
  assert.match(saved, /custom: keep: this=value  \n/);
  assert.ok(saved.endsWith(body));
  refused(await run('check', id), /found submitting/);
});

test('check reports each failed condition in a single run and keeps the job intact', async t => {
  const { run, id, folder, file, root } = await ready(t);
  await approveReviewed(run, id);
  fs.appendFileSync(path.join(folder, 'packet.md'), ' ');
  fs.appendFileSync(path.join(folder, 'documents/work.pdf'), Buffer.from([1]));
  fs.unlinkSync(path.join(folder, 'extra.txt'));
  fs.writeFileSync(path.join(folder, 'receipt.md'), 'Receipt');
  const original = fs.readFileSync(file, 'utf8').replace('status: approved', 'status: uncertain');
  fs.writeFileSync(file, original);
  const copy = path.join(root, 'jobs', 'another-id');
  fs.mkdirSync(copy);
  fs.writeFileSync(path.join(copy, 'job.md'), original.replace('status: uncertain', 'status: applied'));
  refused(await run('check', id), /packet\.md/, /work\.pdf/, /extra\.txt/, /receipt\.md exists/, /another-id/, /found uncertain/);
  assert.equal(fs.readFileSync(file, 'utf8'), original);
});

for (const altered of ['packet.md', 'extra.txt', 'documents/work.pdf', 'receipt.md']) {
  test(altered + ' on its own blocks submission', async t => {
    const { run, id, folder, file } = await ready(t);
    await approveReviewed(run, id);
    fs.appendFileSync(path.join(folder, altered), 'x');
    refused(await run('check', id), new RegExp(altered));
    assert.match(fs.readFileSync(file, 'utf8'), /status: approved/);
  });
}

test('other applied or uncertain jobs block by either identity rule', async t => {
  const { run, id, folder, file } = await ready(t);
  await approveReviewed(run, id);
  const other = path.join(folder, '../historical');
  fs.mkdirSync(other);
  const job = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(path.join(other, 'job.md'), job.replace('status: approved', 'status: applied')
    .replace('Example Works', 'Other Name').replace('https://roles.example/a/', 'https://roles.example/A/'));
  refused(await run('check', id), /Duplicate applied job: historical/);
  fs.writeFileSync(path.join(other, 'job.md'), job.replace('status: approved', 'status: uncertain').replace('https://roles.example/a/', 'https://roles.example/other/'));
  refused(await run('check', id), /Duplicate uncertain job: historical/);
});

test('simultaneous checks allow one submission across duplicate job folders', async t => {
  const { run, id, folder } = await ready(t);
  await approveReviewed(run, id);
  const duplicate = 'legacy-job';
  fs.cpSync(folder, path.join(folder, '..', duplicate), { recursive: true });
  const attempts = await Promise.all([run('check', id), run('check', duplicate)]);
  assert.deepEqual(attempts.map(r => r.code).sort(), [0, 1]);
  refused(attempts.find(r => r.code === 1), /Duplicate submitting job/);
});

test('attachment paths must resolve inside the job', async t => {
  const { run, id, folder, root } = await ready(t);
  fs.writeFileSync(path.join(root, 'outside'), 'outside');
  fs.symlinkSync('../../outside', path.join(folder, 'link'));
  const shown = await shownHash(run, id);
  for (const attachment of ['../../outside', 'link', path.join(root, 'outside')]) {
    fs.writeFileSync(path.join(folder, 'packet.md'), '---\nattachments: ' + attachment + '\n---\nDraft');
    refused(await run('approve', id, '--quote', 'Approve', '--hash', shown), /relative attachment|outside job folder/);
  }
});

test('a packet without attachments can pass once, including concurrent checks on the same job', async t => {
  const { run, id, folder } = await ready(t);
  fs.writeFileSync(path.join(folder, 'packet.md'), '---\nattachments:\n---\nSend this answer.\n');
  await approveReviewed(run, id, 'Approve the answer');
  const attempts = await Promise.all([run('check', id), run('check', id)]);
  assert.deepEqual(attempts.map(r => r.code).sort(), [0, 1]);
  refused(attempts.find(r => r.code === 1), /found submitting/);
});

test('incomplete folders are skipped by ls, add and check', async t => {
  const { root, run } = fixture(t);
  const incomplete = path.join(root, 'jobs', 'being-prepared');
  fs.mkdirSync(incomplete, { recursive: true });
  assert.equal(passed(await run('ls')), '');
  const id = passed(await run(...example));
  const folder = path.join(root, 'jobs', id);
  const file = path.join(folder, 'job.md');
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('status: shortlisted', 'status: ready'));
  fs.writeFileSync(path.join(folder, 'packet.md'), 'Fictional packet');
  await approveReviewed(run, id, 'Approve this packet');
  passed(await run('check', id));
  assert.deepEqual(fs.readdirSync(incomplete), []);
});

test('invalid stored URLs use trimmed text for identity while add requires a valid URL', async t => {
  const { run, root, id, file } = await ready(t);
  const legacy = path.join(root, 'jobs', 'legacy');
  fs.mkdirSync(legacy);
  const record = '---\ncompany: Historical Works\ntitle: Editor\nurl:   legacy vacancy  \nstatus: closed\n---\n';
  fs.writeFileSync(path.join(legacy, 'job.md'), record);
  passed(await run('add', '--company', 'Other Works', '--title', 'Writer', '--url', 'https://roles.example/b'));
  refused(await run('add', '--company', 'New Works', '--title', 'Tester', '--url', 'invalid input'), /url/i);

  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/^url: .*$/m, 'url: legacy vacancy'));
  await approveReviewed(run, id);
  const historical = path.join(legacy, 'job.md');
  fs.writeFileSync(historical, record.replace('status: closed', 'status: applied'));
  refused(await run('check', id), /Duplicate applied job: legacy/);
  fs.writeFileSync(historical, fs.readFileSync(historical, 'utf8').replace('legacy vacancy', 'another vacancy'));
  passed(await run('check', id));
});

test('a malformed job reports the file and the frontmatter error', async t => {
  const { run, id, file } = await ready(t);
  fs.writeFileSync(file, '---\nurl: first\nurl: second\n---\n');
  refused(await run('ls'), new RegExp('jobs/' + id + '/job\\.md: Repeated frontmatter key: url'));
});

test('review shows exact packets, produces one approval choice and binds attachments before approval', async t => {
  const { run, id, folder, root } = await ready(t);
  const raw = '\uFEFF---\r\nchannel: form\r\ndestination: http://127.0.0.1/apply\r\nattachments: extra.txt\r\n---\r\n## Answer\r\n~~~~~\r\n<script>example</script>  \r\n## Blank\r\n';
  fs.writeFileSync(path.join(folder, 'packet.md'), raw);
  const email = passed(await run('add', '--company', 'Fictional Studio', '--title', 'Writer', '--url', 'https://jobs.example/mail'));
  const emailFolder = path.join(root, 'jobs', email);
  const emailJob = path.join(emailFolder, 'job.md');
  const message = '---\nchannel: email\ndestination: hr@studio.example\nsubject: Writing role\ncc: editor@studio.example\n---\nHello,\n\nHere is my note.';
  fs.writeFileSync(path.join(emailFolder, 'packet.md'), message);
  refused(await run('review', email), /expected ready/);
  assert.deepEqual(JSON.parse(passed(await run('review'))).questions.map(q => q.id), [id]);
  fs.writeFileSync(emailJob, fs.readFileSync(emailJob, 'utf8').replace('status: shortlisted', 'status: ready'));

  const questions = JSON.parse(passed(await run('review', email, id))).questions;
  assert.deepEqual(questions.map(q => q.id), [email, id]);
  const digest = value => createHash('sha256').update(value).digest('hex');
  const fileHash = digest(fs.readFileSync(path.join(folder, 'extra.txt')));
  const formHash = digest(JSON.stringify({ 'packet.md': digest(raw), 'extra.txt': fileHash }));
  const emailHash = digest(JSON.stringify({ 'packet.md': digest(message) }));
  for (const [q, packet, hash] of [[questions[0], message, emailHash], [questions[1], raw, formHash]]) {
    assert.deepEqual(q.options, [{ id: 'approve', label: 'Approve' }]);
    assert.ok(q.context.startsWith('Review hash: ' + hash + '\n'));
    assert.ok(q.context.includes(digest(packet) + '  packet.md'));
    assert.ok(q.context.includes('\npacket.md\n' + packet + '\n'));
  }
  assert.ok(questions[1].context.includes(fileHash + '  extra.txt'));
  assert.ok(questions[1].context.endsWith('\n~~~~~~'));
  refused(await run('approve', email, '--quote', 'Approve email', '--hash', digest(message)), /--hash/);
  passed(await run('approve', email, '--quote', 'Approve email', '--hash', emailHash));
  fs.appendFileSync(path.join(folder, 'extra.txt'), 'x');
  refused(await run('approve', id, '--quote', 'Approve form', '--hash', formHash), /--hash/);
  assert.equal(fs.existsSync(path.join(folder, 'approval.md')), false);
  fs.unlinkSync(path.join(folder, 'extra.txt'));
  refused(await run('review', id), /extra\.txt/);
});

test('ASCII job IDs preserve names, handle empty slugs and work as literal form IDs', async t => {
  const { root, run } = fixture(t);
  refused(await run('review'), /No ready packets/);
  const entries = [['Café', 'Éditor', 'cafe--editor'], ['東京', '研究', 'job'], ['京', '設計', 'job-2']];
  for (const [company, title, id] of entries) {
    assert.equal(passed(await run('add', '--company', company, '--title', title, '--url', 'https://fixture.example/' + id)), id);
    const file = path.join(root, 'jobs', id, 'job.md');
    const record = fs.readFileSync(file, 'utf8');
    assert.ok(record.includes('company: ' + company + '\ntitle: ' + title));
    fs.writeFileSync(file, record.replace('status: shortlisted', 'status: ready'));
    fs.writeFileSync(path.join(path.dirname(file), 'packet.md'), 'Fictional draft.');
  }
  assert.deepEqual(JSON.parse(passed(await run('review'))).questions.map(q => q.id), entries.map(row => row[2]));
});

const assembler = path.resolve(__dirname, '../../jstack/skills/grill-form/scripts/assemble.mjs');
test('installed grill-form assembler accepts the review output verbatim', { skip: !fs.existsSync(assembler) }, async t => {
  const { root, run } = await ready(t);
  const input = path.join(root, 'questions.json');
  const spec = passed(await run('review'));
  fs.writeFileSync(input, spec);
  const { stdout } = await require('node:util').promisify(execFile)(process.execPath, [assembler, '--input', input]);
  const bundle = JSON.parse(stdout);
  t.after(() => fs.rmSync(bundle.directory, { recursive: true, force: true }));
  assert.equal(fs.readFileSync(bundle.input, 'utf8'), spec);
  assert.ok(fs.statSync(bundle.html).size > 0);
});
