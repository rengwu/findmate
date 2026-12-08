const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { markdownToHtml } = require('../lib/cv');

test('headings, paragraph breaks, emphasis and row order', () => {
  assert.equal(markdownToHtml('# Avery | Northport\r\n## Experience\nFirst **bold**\nline with *italic*.\n\nSecond paragraph.'),
    '<h1 class="pair"><span>Avery</span><span>Northport</span></h1>\n<h2>Experience</h2>\n<p>First <strong>bold</strong> line with <em>italic</em>.</p>\n<p>Second paragraph.</p>');
  assert.equal(markdownToHtml('**Title with *emphasis*** and *role with **detail***, then ***both***.'),
    '<p><strong>Title with <em>emphasis</em></strong> and <em>role with <strong>detail</strong></em>, then <strong><em>both</em></strong>.</p>');
  assert.equal(markdownToHtml('2 * 3 and an **unclosed phrase'), '<p>2 * 3 and an **unclosed phrase</p>');
});

test('hard hyphens stay literal inside unbroken words in prose and link labels', () => {
  assert.equal(markdownToHtml('**Well-tested** data | [peer-to-peer](https://example.org/peer-to-peer)'),
    '<p class="pair"><span><strong><span class="compound">Well-tested</span></strong> data</span><span><a href="https://example.org/peer-to-peer"><span class="compound">peer-to-peer</span></a></span></p>');
});

test('links protect literal pipes, preserve visible labels and escape URLs', () => {
  const result = markdownToHtml('**[Field | Notes](https://example.org/a(b)?q=x|y&a=z)** | *Details*');
  assert.equal(result, '<p class="pair"><span><strong><a href="https://example.org/a(b)?q=x|y&amp;a=z">Field | Notes</a></strong></span><span><em>Details</em></span></p>');
  assert.equal(markdownToHtml('[A | B](mailto:cv@example.org)'), '<p><a href="mailto:cv@example.org">A | B</a></p>');
});

test('two-level lists contain continuation lines and close before the next section', () => {
  const html = markdownToHtml('- **Studio** | Town\n  *Engineer* | *2020–2024*\n  - First detail\n  - Second detail\n- Next entry\n\n## Projects');
  assert.equal(html, '<ul><li>\n<p class="pair"><span><strong>Studio</strong></span><span>Town</span></p>\n<p class="pair"><span><em>Engineer</em></span><span><em>2020–2024</em></span></p>\n<ul><li>\n<p>First detail</p>\n</li><li>\n<p>Second detail</p>\n</li></ul>\n</li><li>\n<p>Next entry</p>\n</li></ul>\n<h2>Projects</h2>');
});

test('unsupported markup and non-web destinations stay escaped text', () => {
  assert.equal(markdownToHtml('### <b>"A&B"</b>\n\n![Photo](https://example.org/p.png) [Local](file:///sample)'),
    '<p>### &lt;b&gt;&quot;A&amp;B&quot;&lt;/b&gt;</p>\n<p>![Photo](https://example.org/p.png) [Local](file:///sample)</p>');
});

test('invalid browser override leaves existing PDF and Markdown intact', t => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'findmate-cv-test-'));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  fs.writeFileSync(path.join(work, 'source.md'), '# Fictional');
  fs.writeFileSync(path.join(work, 'existing.pdf'), 'previous');
  const result = spawnSync(path.resolve(__dirname, '../bin/findmate'), ['cv', 'source.md', '--out', 'existing.pdf'], {
    cwd: work, encoding: 'utf8', env: { ...process.env, FINDMATE_CHROME: path.join(work, 'missing') },
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /Set FINDMATE_CHROME/);
  assert.equal(fs.readFileSync(path.join(work, 'existing.pdf'), 'utf8'), 'previous');
  assert.equal(fs.readFileSync(path.join(work, 'source.md'), 'utf8'), '# Fictional');
});

test('an output alias cannot overwrite the Markdown source', t => {
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'findmate-cv-test-'));
  t.after(() => fs.rmSync(work, { recursive: true, force: true }));
  fs.mkdirSync(path.join(work, 'original'));
  fs.symlinkSync('original', path.join(work, 'alias'), 'dir');
  const input = path.join(work, 'original/source.md');
  fs.writeFileSync(input, '# Keep this source');
  const result = spawnSync(path.resolve(__dirname, '../bin/findmate'), ['cv', input, '--out', path.join(work, 'alias/source.md')], { encoding: 'utf8' });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /different from the Markdown source/);
  assert.equal(fs.readFileSync(input, 'utf8'), '# Keep this source');
});
