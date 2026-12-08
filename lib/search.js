'use strict';

const { endpoints, normalize } = require('./sources');

async function collect(record, fetchPage = fetch) {
  const { fields, body } = record;
  const words = field => (fields[field] || '').toLowerCase().split(',').map(word => word.trim()).filter(Boolean);
  const include = words('include'), exclude = words('exclude');
  const age = fields.max_age_days?.trim();
  if (age && (!/^\d+$/.test(age) || !Number.isSafeInteger(Number(age)))) throw new Error('sources.md: invalid max_age_days');
  const cutoff = age ? Date.now() - Number(age) * 86400000 : -Infinity;
  const sources = body.split(/\r?\n/).filter(line => line.startsWith('- ')).map(line =>
    ({ source: line.slice(2).trim(), count: 0, leads: [], added: 0 }));
  if (!sources.length) throw new Error('sources.md: no configured sources');
  const queue = sources.values();
  async function worker() {
    for (const result of queue) {
      const [, type, argument = ''] = /^(\S*)\s*(.*)$/.exec(result.source);
      try {
        if (!Object.hasOwn(endpoints, type)) throw new Error('Unknown source type: ' + type);
        if (!!argument !== ['rss', 'himalayas', 'ashby', 'greenhouse', 'lever'].includes(type)) throw new Error('Invalid source argument');
        if (type === 'rss' && (!/^https?:\/\//i.test(argument) || !URL.canParse(argument))) throw new Error('Expected an HTTP(S) feed URL');
        const pages = type === 'himalayas' ? 3 : type === 'lever' ? 2 : 1;
        for (let page = 1; page <= pages; page++) {
          const url = endpoints[type](argument, page);
          const response = await fetchPage(url, { headers: { 'User-Agent': 'FeedReader/1.0' }, signal: AbortSignal.timeout(30000) });
          if (!response.ok) {
            await response.body?.cancel();
            throw new Error('HTTP ' + response.status);
          }
          const { count, leads } = normalize(type, argument, await response.text());
          result.count += leads.length;
          for (const lead of leads) {
            const title = lead.title.toLowerCase();
            if (include.length && !include.some(word => title.includes(word))) continue;
            if (exclude.some(word => title.includes(word)) || (lead.posted && Date.parse(lead.posted) < cutoff)) continue;
            result.leads.push(lead);
          }
          if (count < (type === 'himalayas' ? 20 : 100)) break;
        }
      } catch (error) { result.error = error.message; }
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, sources.length) }, worker));
  return sources;
}

module.exports = { collect };
