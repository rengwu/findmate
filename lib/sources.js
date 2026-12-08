'use strict';

// Field mappings adapted from werk's MIT-licensed backend/sources (see werk-LICENSE.txt).
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’' };
function decode(value) {
  return String(value ?? '').replace(/&(\w+|#\d+|#x[\da-f]+);/gi, (whole, entity) => {
    if (entity[0] !== '#') return Object.hasOwn(entities, entity) ? entities[entity] : whole;
    const code = Number(entity.replace(/^#x/i, '0x').replace(/^#/, ''));
    return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
  });
}

function plain(value) {
  return decode(decode(value).replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<br\s*\/?\s*>|<\/(?:p|div|li|h[1-6])>/gi, '\n').replace(/<\/?[a-z][^>]*>/gi, ''))
    .replace(/[^\S\n]+/g, ' ').replace(/ *\n\s*/g, '\n').trim();
}

function date(value) {
  if (value == null || value === '') return null;
  const when = new Date(/^\d{10}(?:\d{3})?$/.test(value) ? Number(value) * (String(value).length === 10 ? 1000 : 1) : value);
  return Number.isFinite(when.getTime()) ? when.toISOString() : null;
}

function salary(low, high, currency, period) {
  const from = Number(low) > 0, to = Number(high) > 0;
  if (!from && !to) return '';
  const amount = from && to ? (low === high ? low : low + '–' + high) : from ? 'from ' + low : 'up to ' + high;
  return [currency, amount, period && '/ ' + period].filter(Boolean).join(' ');
}

const adapters = {
  himalayas: j => ({
    company: j.companyName, title: j.title, url: j.applicationLink || j.guid, location: j.locationRestrictions?.join(' · '),
    remote: 'Remote', posted: j.pubDate, salary: salary(j.minSalary, j.maxSalary, j.currency, j.salaryPeriod),
    description: [j.timezoneRestrictions?.length && 'Listed UTC offsets: ' + j.timezoneRestrictions.join(', '),
      j.description || j.excerpt].filter(Boolean).join('\n'),
  }),
  remotive: j => ({
    company: j.company_name, title: j.title, url: j.url, location: j.candidate_required_location, remote: 'Remote',
    salary: j.salary, posted: j.publication_date, description: j.description,
  }),
  workingnomads: j => ({
    company: j.company_name, title: j.title, url: j.url, location: j.location, remote: 'Remote', posted: j.pub_date, description: j.description,
  }),
  remoteok: j => ({
    company: j.company, title: j.position, url: j.url, location: j.location, remote: 'Remote',
    salary: salary(j.salary_min, j.salary_max, j.salary_currency, j.salary_period), posted: j.date || j.epoch, description: j.description,
  }),
  ashby: (j, board) => ({
    company: board, title: j.title, url: j.jobUrl, location: [j.location, ...(j.secondaryLocations || []).map(l => l.location)].filter(Boolean).join(' · '),
    remote: j.workplaceType || (j.isRemote && 'Remote'), posted: j.publishedAt, description: j.descriptionPlain || j.descriptionHtml,
    salary: j.compensation?.scrapeableCompensationSalarySummary || j.compensation?.compensationTierSummary,
  }),
  greenhouse: (j, board) => ({
    company: j.company_name || board, title: j.title, url: j.absolute_url, location: j.location?.name,
    posted: j.first_published, description: j.content,
  }),
  lever: (j, board) => ({
    company: board, title: j.text, url: j.hostedUrl, location: j.categories?.location, remote: j.workplaceType, posted: j.createdAt,
    salary: salary(j.salaryRange?.min, j.salaryRange?.max, j.salaryRange?.currency, j.salaryRange?.interval),
    description: [j.descriptionPlain || j.description, ...(j.lists || []).flatMap(l => [l.text, l.content]), j.additionalPlain || j.additional].filter(Boolean).join('\n'),
  }),
};

const endpoints = {
  himalayas: (q, page) => 'https://himalayas.app/jobs/api/search?' + new URLSearchParams({ q, sort: 'recent', page }),
  remotive: () => 'https://remotive.com/api/remote-jobs',
  workingnomads: () => 'https://www.workingnomads.com/api/exposed_jobs/',
  remoteok: () => 'https://remoteok.com/api',
  ashby: board => 'https://api.ashbyhq.com/posting-api/job-board/' + encodeURIComponent(board) + '?includeCompensation=true',
  greenhouse: board => 'https://boards-api.greenhouse.io/v1/boards/' + encodeURIComponent(board) + '/jobs?content=true',
  lever: (board, page) => 'https://api.lever.co/v0/postings/' + encodeURIComponent(board) + '?mode=json&limit=100&skip=' + (page - 1) * 100,
  rss: url => url,
};

function rssRows(xml, base) {
  if (!/<(?:rss|feed)\b/i.test(xml)) throw new Error('Expected an RSS or Atom feed');
  const host = new URL(base).hostname.replace(/^www\./, '');
  const rows = [];
  for (const [, , body] of xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi)) {
    const fields = Object.create(null);
    let link;
    // Read whole child elements so markup inside a description cannot become the listing URL.
    for (const [, name, attrs, content] of body.matchAll(/<([\w:-]+)\b([^>]*?)(?:\s*\/>|>([\s\S]*?)<\/\1\s*>)/gi)) {
      if (name === 'link') {
        const rel = /\brel\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2];
        if (!rel || rel === 'alternate') link ??= /\bhref\s*=\s*(["'])(.*?)\1/i.exec(attrs)?.[2] || content;
      } else fields[name] = content;
    }
    const fallback = plain(fields.guid || fields.id);
    const href = plain(link) || (/^https?:\/\//i.test(fallback) && fallback);
    if (!href || !URL.canParse(href, base)) continue;
    let title = plain(fields.title), company = plain(fields['job:company']);
    const location = plain(fields['job:location'] || fields.region || fields.location);
    const description = plain(fields['content:encoded'] || fields.content || fields.description || fields.summary);
    let remote;
    if (host === 'weworkremotely.com') {
      const split = title.indexOf(': ');
      if (split > 0) { company = title.slice(0, split); title = title.slice(split + 2); }
      remote = 'Remote';
    } else if (host === 'realworkfromanywhere.com') {
      company ||= plain(fields.author);
      if (company && title.endsWith(' at ' + company)) title = title.slice(0, -4 - company.length);
    } else if (host === 'hasjob.co') {
      const [employer, place] = description.split('\n');
      if (place === location && location) company ||= employer;
      if (/^anywhere$/i.test(location)) remote = 'Remote';
    }
    rows.push({ title, company, location, remote, url: new URL(href, base).href, description,
      salary: fields['job:salary'], posted: fields.pubDate || fields.published || fields.updated || fields['dc:date'] });
  }
  return rows;
}

function normalize(type, argument, payload) {
  let rows;
  if (type === 'rss') rows = rssRows(payload, argument);
  else {
    const data = JSON.parse(payload);
    const items = ['himalayas', 'remotive', 'ashby', 'greenhouse'].includes(type) ? data?.jobs : data;
    if (!Array.isArray(items)) throw new Error('Expected a jobs array');
    rows = items.map(j => j && !(type === 'ashby' && j.isListed === false) ? adapters[type](j, argument) : null);
  }
  const leads = [];
  for (const row of rows) {
    if (!row?.title || !/^https?:\/\//i.test(row.url) || !URL.canParse(row.url)) continue;
    const title = plain(row.title), location = plain(row.location);
    if (!title) continue;
    const arrangement = row.remote || location.match(/\b(hybrid|on[- ]?site|remote)\b/i)?.[1] || '';
    leads.push({ source: [type, argument].filter(Boolean).join(' '), company: plain(row.company), title, url: row.url, location,
      remote: String(arrangement).toLowerCase(), salary: plain(row.salary), posted: date(row.posted),
      description: (type === 'rss' ? row.description : plain(row.description)).slice(0, 4000) });
  }
  return { leads, count: rows.length };
}

module.exports = { endpoints, normalize };
