'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawnSync } = require('node:child_process');

const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
function emphasis(text) {
  const parts = text.split(/(\*+)/);
  const open = [];
  const html = [];
  for (const [i, part] of parts.entries()) {
    if (i % 2 === 0 || part.length > 3) {
      html.push(escape(part).replace(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)+/gu, '<span class="compound">$&</span>'));
      continue;
    }
    let stars = part.length;
    while (/\S$/.test(parts[i - 1]) && open.length && open.at(-1).width <= stars) {
      const { index, width, tag } = open.pop();
      html[index] = '<' + tag + '>';
      html.push('</' + tag + '>');
      stars -= width;
    }
    while (stars && /^\S/.test(parts[i + 1])) {
      const width = Math.min(2, stars);
      open.push({ index: html.length, width, tag: width === 2 ? 'strong' : 'em' });
      html.push('*'.repeat(width));
      stars -= width;
    }
    if (stars) html.push('*'.repeat(stars));
  }
  return html.join('');
}

function columns(line) {
  const links = [];
  // Protect whole links before finding the column separator or formatting emphasis.
  const marked = line.replaceAll('\0', '\uFFFD').replace(/!?\[([^\]\n]+)\]\(((?:[^()\n]|\([^()\n]*\))+)\)/g, (source, label, url) => {
    const valid = !source.startsWith('!') && /^(?:https?:\/\/|mailto:|tel:)/i.test(url) && URL.canParse(url);
    links.push(valid ? '<a href="' + escape(url) + '">' + emphasis(label) + '</a>' : escape(source));
    return '\0' + (links.length - 1) + '\0';
  });
  const split = marked.indexOf(' | ');
  const parts = split === -1 ? [marked] : [marked.slice(0, split), marked.slice(split + 3)];
  return parts.map(part => emphasis(part).replace(/\0(\d+)\0/g, (_, index) => links[index]));
}

function element(tag, parts) {
  if (parts.length === 1) return '<' + tag + '>' + parts[0] + '</' + tag + '>';
  return '<' + tag + ' class="pair"><span>' + parts[0] + '</span><span>' + parts[1] + '</span></' + tag + '>';
}

function markdownToHtml(markdown) {
  const blocks = [];
  let depth = 0;
  let paragraph = [];
  function flush() {
    if (paragraph.length) blocks.push(element('p', [paragraph.join(' ')]));
    paragraph = [];
  }
  function closeTo(level) {
    while (depth > level) { blocks.push('</li></ul>'); depth--; }
  }

  for (const line of markdown.split(/\r?\n/)) {
    if (!line.trim()) { flush(); continue; }
    const bullet = /^( {0,4})[-*] +(.+)$/.exec(line);
    if (bullet) {
      flush();
      const level = bullet[1] && depth ? 2 : 1;
      closeTo(level);
      if (level > depth) { blocks.push('<ul><li>'); depth++; }
      else blocks.push('</li><li>');
      blocks.push(element('p', columns(bullet[2])));
      continue;
    }

    const heading = /^(#{1,2}) +(.+)$/.exec(line);
    if (depth && !/^ {2}/.test(line)) { flush(); closeTo(0); }
    const parts = columns(heading ? heading[2] : line.trim());
    if (heading || parts.length > 1) {
      flush();
      blocks.push(element(heading ? 'h' + heading[1].length : 'p', parts));
    } else paragraph.push(parts[0]);
  }
  flush();
  closeTo(0);
  return blocks.join('\n');
}

function findBrowser() {
  const macApps = ['Google Chrome', 'Chromium', 'Helium', 'Brave Browser', 'Microsoft Edge'];
  const candidates = process.env.FINDMATE_CHROME ? [process.env.FINDMATE_CHROME] : [
    ...macApps.map(name => '/Applications/' + name + '.app/Contents/MacOS/' + name),
    ...(process.env.PATH || '').split(path.delimiter).flatMap(dir => ['google-chrome', 'chromium'].map(name => path.join(dir, name))),
  ];
  for (const file of candidates) {
    try {
      fs.accessSync(file, fs.constants.X_OK);
      if (fs.statSync(file).isFile()) return path.resolve(file);
    } catch { /* Try the next candidate. */ }
  }
  throw new Error('Chromium executable unavailable. Set FINDMATE_CHROME to the browser executable path.');
}

function renderCv(input, out) {
  const source = path.resolve(input);
  const output = path.resolve(out ?? path.join(path.dirname(source), path.parse(source).name + '.pdf'));
  const inputStat = fs.statSync(source);
  const outputStat = fs.statSync(output, { throwIfNoEntry: false });
  if (outputStat && outputStat.dev === inputStat.dev && outputStat.ino === inputStat.ino)
    throw new Error('Choose a PDF output path different from the Markdown source.');
  const content = markdownToHtml(fs.readFileSync(source, 'utf8'));
  const browser = findBrowser();
  const assets = path.join(__dirname, '../assets/cv');
  const html = fs.readFileSync(path.join(assets, 'template.html'), 'utf8')
    .replace(/url\(([^()]+\.ttf)\)/g, (_, name) => 'url(data:font/ttf;base64,' + fs.readFileSync(path.join(assets, 'fonts', name)).toString('base64') + ')')
    .replace('<!--cv-->', () => content);
  const work = fs.mkdtempSync(path.join(path.dirname(output), '.findmate-cv-'));
  try {
    const preview = path.join(work, 'cv.html');
    const pdf = path.join(work, 'cv.pdf');
    fs.writeFileSync(preview, html);
    const result = spawnSync(browser, ['--headless=new', '--no-first-run', '--disable-extensions',
      '--disable-background-networking', '--no-pdf-header-footer', '--user-data-dir=' + path.join(work, 'profile'),
      '--print-to-pdf=' + pdf, pathToFileURL(preview).href], { encoding: 'utf8', timeout: 60000 });
    if (result.error) throw result.error;
    if (result.status !== 0 || !fs.statSync(pdf, { throwIfNoEntry: false })?.size)
      throw new Error('Chromium failed to print the CV. ' + result.stderr.trim());
    fs.renameSync(pdf, output);
    return output;
  } finally { fs.rmSync(work, { recursive: true, force: true }); }
}

module.exports = { markdownToHtml, renderCv };
