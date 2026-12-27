/* Where answers come from. "mock" reads pilot/fixtures.json and never touches the network. "serpapi_google_ai_mode" asks Google AI Mode
   through SerpApi and costs a search each time. There is no fallback from one to the other. */
import fs from 'node:fs';
import path from 'node:path';

export const PROMPT_VERSION = 'openterms-v1', POLICY_VERSION = 'v1';
export const query = t => `Define "${t.label}"${t.aliases ? ` (${t.aliases})` : ''} specifically as used in cement manufacturing, concrete materials and production, or construction engineering and field practice. Context: ${t.discipline}. Identify the domain and different accepted senses, acronyms, informal usage and unrelated homonyms. Prefer traceable authoritative technical sources. Independently paraphrase a concise definition, return supporting URLs and a verified edition where applicable, aliases and distinctions. If no established meaning can be verified, say so.`;
export const followUp = t => `"${t.label}" definition concrete cement construction NRMCA FHWA university technical source`;

/* kind: retry (try again later), stop (the whole run has to stop) or job (only this term failed) */
export const failure = (kind, code, message, retryAfter) => Object.assign(new Error(message), { kind, code, retryAfter });

export function mock(file = path.join(import.meta.dirname, '../pilot/fixtures.json')) {
  const { terms, pages } = JSON.parse(fs.readFileSync(file, 'utf8'));
  return {
    name: 'mock',
    async search({ term, attempt }) {
      const f = terms[term.id];
      if (f?.fail && attempt <= f.fail.times) throw failure(f.fail.kind, f.fail.code, f.fail.code, f.fail.retryAfter);
      return { id: `sample-${term.id}-${attempt}`, answer: f?.answer || '', references: (f?.references || []).map(link => ({ link, title: pages[link]?.title, source: pages[link]?.organization })) };
    },
    read: async url => pages[url]?.text ? { access_state: 'accessible', final: url, title: pages[url].title, tier: pages[url].tier, text: pages[url].text } : { access_state: pages[url]?.access || 'unavailable', final: url, limitations: pages[url]?.limitations || 'The page couldn’t be opened.', unsafe: pages[url]?.unsafe },
    draft: term => terms[term.id]?.draft ?? { definition: null, notes: 'Practice mode has no sample for this term.' }
  };
}

const block = b => [b.snippet, ...(b.list || []).map(l => typeof l === 'string' ? l : [l.title, l.snippet, ...(l.list || []).map(block)].filter(Boolean).join(' ')), ...(b.table || []).flat()].filter(Boolean).join('\n');
export function serpapi(apiKey, { get = fetch } = {}) {
  if (!apiKey) throw failure('stop', 'no_key', 'SERPAPI_API_KEY is not set.');
  const call = async (page, params) => {
    let r, body;
    try { r = await get(`https://serpapi.com/${page}?${new URLSearchParams({ ...params, api_key: apiKey })}`, { signal: AbortSignal.timeout(90000) }); body = await r.json().catch(() => null) }
    catch (e) { throw failure('retry', e.name === 'TimeoutError' ? 'timeout' : 'network', 'SerpApi did not answer.') } // the address holds the key, so the original error is not passed on
    if (r.status === 429) { const left = /run out|exceed.*plan|searches left/i.test(body?.error || ''); const wait = +r.headers.get('retry-after') || 0;
      if (left) throw failure('stop', 'out_of_searches', 'The SerpApi account has no searches left.');
      if (!wait || wait > 300) throw failure('stop', 'rate_limited', 'SerpApi’s hourly limit is reached. Carry on in an hour.'); // no point in using up tries against a full hour
      throw failure('retry', 'rate_limited', 'SerpApi asked us to slow down.', wait);
    }
    if (r.status === 401 || r.status === 403) throw failure('stop', 'bad_key', 'SerpApi did not accept the key.');
    if (r.status >= 500) throw failure('retry', `http_${r.status}`, 'SerpApi had a problem.');
    if (!r.ok || !body) throw failure('job', `http_${r.status}`, 'SerpApi refused this search.');
    return body;
  };
  return {
    name: 'serpapi_google_ai_mode',
    /* free of charge and not counted; asked before a run starts */
    account: async () => { const a = await call('account.json', {}); return { left: a.total_searches_left, perHour: a.account_rate_limit_per_hour, plan: a.plan_name } },
    async search({ query }) {
      const b = await call('search.json', { engine: 'google_ai_mode', q: query, hl: 'en', gl: 'us' });
      if (b.error && !b.text_blocks) throw failure(/hasn't returned any results/i.test(b.error) ? 'job' : 'retry', 'no_answer', b.error.slice(0, 200));
      return { id: b.search_metadata?.id || null, answer: (b.text_blocks || []).map(block).join('\n'), references: (b.references || []).map(r => ({ link: r.link, title: r.title, source: r.source })) };
    }
  };
}
