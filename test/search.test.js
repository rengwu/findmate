const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const http = require('node:http');
const { execFile } = require('node:child_process');
const { normalize } = require('../lib/sources');
const { collect } = require('../lib/search');

const url = 'https://jobs.example/1', iso = '2025-01-01T00:00:00.000Z', timestamp = Date.parse(iso);
const title = 'Engineer', company = 'Example Studio', location = 'Coastland';
const body = '<p>Research &amp; design</p>', plain = 'Research & design';
const salary = 'USD 10–20 / year';
const board = 'example-studio';
const cases = [
  ['himalayas', 'design', { jobs: [{ companyName: company, title, guid: url, locationRestrictions: [location], timezoneRestrictions: [8],
    currency: 'USD', minSalary: 10, maxSalary: 20, salaryPeriod: 'year', pubDate: timestamp / 1000, excerpt: body }] },
    company, location, 'remote', salary, 'Listed UTC offsets: 8\n' + plain],
  ['remotive', '', { jobs: [{ company_name: company, title, url, candidate_required_location: location, salary, publication_date: iso, description: body }] },
    company, location, 'remote', salary, plain],
  ['workingnomads', '', [{ company_name: company, title, url, location, pub_date: iso, description: body }], company, location, 'remote', '', plain],
  ['remoteok', '', [{ legal: 'metadata' }, { company, position: title, url, location, epoch: timestamp / 1000, salary_min: 10, salary_max: 20, description: body }],
    company, location, 'remote', '10–20', plain],
  ['ashby', board, { jobs: [{ isListed: false, title, jobUrl: url }, { title, jobUrl: url, location, secondaryLocations: [{ location: 'Northport' }],
    workplaceType: 'Hybrid', compensation: { compensationTierSummary: salary }, publishedAt: iso, descriptionHtml: body }] },
    board, location + ' · Northport', 'hybrid', salary, plain],
  ['greenhouse', board, { jobs: [{ title, company_name: company, absolute_url: url, location: { name: location }, first_published: iso,
    updated_at: '2025-02-01', content: '&lt;p&gt;Research &amp;amp; design&lt;/p&gt;' }] }, company, location, '', '', plain],
  ['lever', board, [{ text: title, hostedUrl: url, categories: { location }, workplaceType: 'onsite', createdAt: timestamp,
    salaryRange: { currency: 'USD', min: 10, max: 20, interval: 'year' }, description: body, lists: [{ text: 'Tasks', content: '<li>Write</li>' }], additionalPlain: 'Benefits' }],
    board, location, 'onsite', salary, plain + '\nTasks\nWrite\nBenefits'],
];

for (const [type, arg, data, employer, place, remote, pay, description] of cases) {
  test(type + ' normalizes the public listing fields', () => {
    const { leads } = normalize(type, arg, JSON.stringify(data));
    assert.deepEqual(leads, [{ source: [type, arg].filter(Boolean).join(' '), company: employer, title, url,
      location: place, remote, salary: pay, posted: iso, description }]);
  });
}

test('RSS tolerates bare ampersands, CDATA and a description before the listing URL', () => {
  const feed = 'https://weworkremotely.com/jobs.rss';
  const xml = '<rss><channel><item><title>Example: Engineer &amp; designer</title><region>Coastland</region>' +
    '<enclosure url="https://sample.example/?a=1&b=2"/><description><![CDATA[<p>A <a href="bad">link</a></p>]]></description>' +
    '<link>/jobs/1?x=1&amp;y=2</link><job:salary>USD 20</job:salary><pubDate>' + iso + '</pubDate></item>' +
    '<item><title>Missing link</title><guid isPermaLink="false">opaque-17</guid></item></channel></rss>';
  assert.deepEqual(normalize('rss', feed, xml).leads, [{ source: 'rss ' + feed, company: 'Example', title: 'Engineer & designer',
    url: 'https://weworkremotely.com/jobs/1?x=1&y=2', location, remote: 'remote', salary: 'USD 20', posted: iso, description: 'A link' }]);
});

test('Atom uses the alternate link, explicit location, and Hasjob employer header', () => {
  const feed = 'https://hasjob.co/feed';
  const xml = '<feed><entry><title>Designer</title><author><name>Publisher</name></author><link rel="self" href="/feed"/>' +
    "<link href='/job' rel='alternate'/><location>Anywhere</location><published>" + iso + '</published>' +
    '<content type="html">&lt;p&gt;Sample Studio&lt;br/&gt;Anywhere&lt;/p&gt;Design</content></entry></feed>';
  const [lead] = normalize('rss', feed, xml).leads;
  assert.equal(lead.company, 'Sample Studio');
  assert.equal(lead.location, 'Anywhere');
  assert.equal(lead.remote, 'remote');
  assert.equal(lead.url, 'https://hasjob.co/job');
  assert.equal(lead.posted, iso);
  assert.equal(lead.description, 'Sample Studio\nAnywhere\nDesign');
});

test('age includes the exact boundary and undated items, and title filters ignore descriptions', async t => {
  t.mock.method(Date, 'now', () => timestamp + 86400000);
  const config = { fields: { include: 'engineer', max_age_days: '1' }, body: '- himalayas design' };
  const titles = ['Engineer', 'Another Engineer', 'Undated Engineer', 'Writer'];
  const dates = [iso, '2024-12-31T23:59:59.999Z', '', iso];
  let requests = 0;
  const [result] = await collect(config, async () => {
    requests++;
    return Response.json({ jobs: titles.map((title, i) => ({ title, guid: url + i, pubDate: dates[i], description: 'engineer' })) });
  });
  assert.equal(requests, 1);
  assert.deepEqual(result.leads.map(l => l.title), ['Engineer', 'Undated Engineer']);
  await assert.rejects(collect({ ...config, fields: { max_age_days: '-1' } }), /invalid max_age_days/);
});

test('bounded paging, concurrency, timeouts and failure on a later page', async () => {
  const calls = new Map();
  let active = 0, peak = 0;
  const sources = '- himalayas design\n- lever big\n- lever small\n- himalayas partial\n- remotive\n- workingnomads';
  const results = await collect({ fields: {}, body: sources }, async (address, options) => {
    const u = new URL(address);
    const key = u.searchParams.get('q') || u.pathname;
    const hits = (calls.get(key) || 0) + 1;
    calls.set(key, hits);
    assert.equal(options.headers['User-Agent'], 'FeedReader/1.0');
    assert.ok(options.signal instanceof AbortSignal);
    peak = Math.max(++active, peak);
    await new Promise(resolve => setTimeout(resolve, 5));
    active--;
    if (key === 'partial' && hits === 2) return new Response('', { status: 503 });
    if (u.searchParams.has('q')) {
      assert.equal(Number(u.searchParams.get('page')), hits);
      return Response.json({ jobs: Array(20).fill({ title, guid: url }) });
    }
    if (u.host === 'api.lever.co') {
      assert.equal(Number(u.searchParams.get('skip')), (hits - 1) * 100);
      return Response.json(Array(key.endsWith('/small') ? 1 : 100).fill({ text: title, hostedUrl: url }));
    }
    return Response.json(key.endsWith('remote-jobs') ? { jobs: [] } : []);
  });
  assert.equal(peak, 4);
  assert.deepEqual(results.map(r => r.count), [60, 200, 1, 20, 0, 0]);
  assert.match(results[3].error, /503/);
  assert.equal(results.filter(r => r.error).length, 1);
});

test('filtering, duplicate identities, interrupted publication and concurrent searches via the CLI', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'findmate-search-test-'));
  const now = new Date().toISOString();
  const old = new Date(Date.now() - 3 * 86400000).toISOString();
  const items = [
    ['Keep', 'UI Engineer', '/keep/?first', now], [' keep ', 'UI ENGINEER', '/copy', now],
    ['Other', 'Engineer', '/keep#alias', now], ['Seen', 'Engineer', '/seen', now],
    ['Past', 'Developer', '/past', old], ['Sales', 'Sales ENGINEER', '/sales', now], ['Writer', 'Writer', '/writer', now],
    ['Old Studio', 'Developer', '/new-url', now], ['Renamed', 'Engineer', '/existing', now],
    ['Undated', 'API Developer', '/undated', ''],
  ];
  const xml = rows => '<rss><channel>' + rows.map(([employer, job, href, day]) =>
    '<item><job:company>' + employer + '</job:company><title>' + job + '</title><link>https://jobs.example' + href + '</link><pubDate>' + day + '</pubDate></item>').join('') + '</channel></rss>';
  const server = http.createServer((req, res) => {
    if (req.url === '/fail') { res.writeHead(502); res.end(); return; }
    res.end(xml(items));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  });
  const base = 'http://127.0.0.1:' + server.address().port;
  const run = (...args) => new Promise(resolve => execFile(path.resolve(__dirname, '../bin/findmate'), args,
    { env: { ...process.env, FINDMATE_DATA: dir } }, (error, out, err) => resolve({ status: error?.code ?? 0, out, err })));
  assert.equal((await run('add', '--company', 'OLD STUDIO', '--title', 'Developer', '--url', 'https://jobs.example/existing?x=1')).status, 0);
  fs.writeFileSync(path.join(dir, 'sources.md'), '---\ninclude: ENGINEER, developer\nexclude: sales\nmax_age_days: 1\n---\nIgnore this prose\n- rss ' + base + '/fail\n- rss ' + base + '/ok\n');
  const seenFile = path.join(dir, 'seen');
  fs.writeFileSync(seenFile, 'https://jobs.example/Seen');
  const leadsDir = path.join(dir, 'leads');
  const runs = await Promise.all([run('search'), run('search')]);
  for (const r of runs) {
    assert.equal(r.status, 0, r.err);
    assert.match(r.out, /error: HTTP 502/);
  }
  assert.deepEqual(runs.map(r => Number(r.out.match(/\((\d+) new\)/)[1])).sort(), [0, 2]);
  const files = fs.readdirSync(leadsDir);
  assert.equal(files.length, 2);
  const output = files.flatMap(f => fs.readFileSync(path.join(leadsDir, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)));
  assert.deepEqual(output.map(l => l.company), ['Keep', 'Undated']);
  assert.equal(output[1].posted, null);
  const ledger = fs.readFileSync(seenFile, 'utf8');
  assert.deepEqual(ledger.trimEnd().split('\n'), ['Seen', 'keep', 'undated'].map(s => 'https://jobs.example/' + s));
  items.reverse();
  const again = await run('search');
  assert.match(again.out, /\(0 new\)/);
  assert.equal(fs.readFileSync(seenFile, 'utf8'), ledger);

  // A missing target directory makes only the seen append fail, even as root.
  items.splice(0, items.length, ['Studio', 'New Engineer', '/interrupted', now]);
  const before = new Set(fs.readdirSync(leadsDir));
  fs.unlinkSync(seenFile);
  fs.symlinkSync('missing/seen', seenFile);
  const failed = await run('search');
  assert.equal(failed.status, 1);
  assert.match(failed.err, /ENOENT.*seen/);
  const batch = fs.readdirSync(leadsDir).filter(name => !before.has(name));
  assert.equal(batch.length, 1);
  assert.match(batch[0], /\.jsonl$/);
  const saved = fs.readFileSync(path.join(leadsDir, batch[0]), 'utf8');
  assert.equal(JSON.parse(saved).url, 'https://jobs.example/interrupted');
  fs.unlinkSync(seenFile);
  fs.writeFileSync(seenFile, ledger);
  const retry = await run('search');
  assert.equal(retry.status, 0, retry.err);
  assert.match(retry.out, /\(1 new\)/);
  assert.equal(fs.readFileSync(seenFile, 'utf8'), ledger + 'https://jobs.example/interrupted\n');
  assert.equal(fs.readFileSync(path.join(leadsDir, batch[0]), 'utf8'), saved);
  assert.match((await run('search')).out, /\(0 new\)/);
});
