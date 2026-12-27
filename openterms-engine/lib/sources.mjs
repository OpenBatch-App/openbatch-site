/* Opens the pages an answer cites and finds what they say about the term. Every address is untrusted: only public web hosts
   are contacted, each redirect is checked again, and the connection goes to the address that was checked. */
import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';
import tls from 'node:tls';

const MAX_BYTES = 25e6, TIMEOUT = 15000, HOPS = 4;

/* Sites whose own terms bar automated reading. They are never fetched: a person opens them. Checked December 27, 2026. */
export const BY_HAND = [
  { host: 'concrete.org', why: 'ACI’s copyright notice bars robots and AI analysis without its written consent. A person has to open this page.' },
  { host: 'store.astm.org', why: 'An ASTM store page describes a standard but doesn’t contain its definitions. A person has to check the standard itself.' },
  { host: 'compass.astm.org', why: 'ASTM standards are licensed. A person with access has to check this.' }
];
const TIERS = [
  ['primary_standard', ['concrete.org', 'astm.org', 'iso.org', 'transportation.org']],
  ['agency', ['.gov', '.mil', 'gc.ca']],
  ['university', ['.edu', '.ac.uk']],
  ['peer_reviewed', ['sciencedirect.com', 'springer.com', 'mdpi.com', 'nature.com', 'tandfonline.com', 'ascelibrary.org', 'wiley.com', 'onlinelibrary.wiley.com', 'trid.trb.org']],
  ['industry', ['cement.org', 'nrmca.org', 'icri.org', 'shotcrete.org', 'slagcement.org', 'pci.org', 'crsi.org', 'post-tensioning.org', 'swrionline.org', 'gccassociation.org', 'cptechcenter.org', 'concrete.org.uk', 'ascconline.org', 'ita-aites.org', 'worldcement.org', 'masonrysociety.org']],
  ['manufacturer', ['sika.com', 'master-builders-solutions.com', 'chryso.com', 'euclidchemical.com', 'mapei.com', 'holcim.com', 'cemex.com', 'heidelbergmaterials.com', 'flsmidth.com', 'dow.com', 'tremcosealants.com']],
  ['trade', ['forconstructionpros.com', 'concreteconstruction.net', 'concretenetwork.com', 'theconstructor.org']]
];
const under = (host, h) => h.startsWith('.') ? host.endsWith(h) : host === h || host.endsWith('.' + h);
export const tier = host => TIERS.find(([, list]) => list.some(h => under(host, h)))?.[0] || 'other';
/* the part of a host that one organization controls, so two pages of one site count as one source */
export const owner = host => { const p = host.replace(/^www\./, '').split('.'); return p.slice(/^(co|ac|gov|org|com)$/.test(p.at(-2)) && p.at(-1).length === 2 ? -3 : -2).join('.') };

const blocked = new net.BlockList();
for (const [a, n] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.88.99.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 4], ['240.0.0.0', 4]]) blocked.addSubnet(a, n, 'ipv4');
/* IPv6: only ordinary public addresses (2000::/3), without the ranges that wrap an IPv4 address or are for documentation */
for (const [a, n] of [['2001::', 32], ['2001:db8::', 32], ['2002::', 16], ['3fff::', 20]]) blocked.addSubnet(a, n, 'ipv6');
const global6 = new net.BlockList(); global6.addSubnet('2000::', 3, 'ipv6');
export const publicIp = ip => net.isIPv4(ip) ? !blocked.check(ip, 'ipv4') : net.isIPv6(ip) ? global6.check(ip, 'ipv6') && !blocked.check(ip, 'ipv6') : false;

export function safeUrl(raw) {
  let u; try { u = new URL(raw) } catch { return null }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password || (u.port && !['80', '443'].includes(u.port))) return null;
  const host = u.hostname.toLowerCase();
  if (net.isIP(host.replace(/^\[|\]$/g, '')) || !/^([a-z0-9-]+\.)+[a-z]{2,24}$/.test(host) || /\.(local|localhost|internal|lan|home|corp|test|invalid|onion)$/.test(host)) return null;
  u.hash = ''; return u;
}

/* Some networks only let traffic out through a proxy (HTTPS_PROXY). It gets the host name, so it applies its own rules about where we may go. */
export const NO_WAY = 'This network doesn’t allow that site.';
const viaProxy = () => process.env.HTTPS_PROXY || process.env.https_proxy;
const tunnel = (u, proxy) => new Promise((done, fail) => {
  const p = new URL(proxy), req = http.request({ host: p.hostname, port: p.port || 80, method: 'CONNECT', path: `${u.hostname}:443`, headers: { host: `${u.hostname}:443`, ...(p.username ? { 'proxy-authorization': 'Basic ' + Buffer.from(`${decodeURIComponent(p.username)}:${decodeURIComponent(p.password)}`).toString('base64') } : {}) } });
  req.setTimeout(TIMEOUT, () => req.destroy(new Error('timeout'))); req.on('error', fail);
  req.on('connect', (res, socket) => { if (res.statusCode !== 200) { socket.destroy(); return fail(new Error(res.statusCode === 403 ? NO_WAY : `proxy ${res.statusCode}`)) } req.setTimeout(0); const s = tls.connect({ socket, servername: u.hostname }, () => done(s)); s.on('error', fail) });
  req.end();
});

/* one request to the address that passed the check, with no second name lookup for someone to change in between */
const request = async (u, ip) => {
  const proxy = viaProxy(), by = proxy && await tunnel(u, proxy);
  if (by) { u = new URL(u); u.protocol = 'https:' }
  return new Promise((done, fail) => {
  const req = (u.protocol === 'https:' ? https : http).request(u, {
    ...(by ? { createConnection: () => by } : { agent: false }), lookup: (h, o, cb) => o.all ? cb(null, [{ address: ip, family: net.isIP(ip) }]) : cb(null, ip, net.isIP(ip)),
    headers: { 'user-agent': 'OpenTermsSourceCheck/1.0', accept: 'text/html,application/pdf,text/plain;q=0.9', 'accept-encoding': 'identity' }
  }, res => {
    const chunks = []; let n = 0;
    res.on('data', c => { n += c.length; if (n > MAX_BYTES) { req.destroy(new Error('too large')) } else chunks.push(c) });
    res.on('close', () => by?.destroy()); res.on('end', () => done({ status: res.statusCode, headers: res.headers, ...(b => ({ raw: b, body: /pdf/i.test(res.headers['content-type']) ? '' : b.toString('utf8') }))(Buffer.concat(chunks)) }));
    res.on('error', fail);
  });
  const timer = setTimeout(() => req.destroy(new Error('timeout')), TIMEOUT);
  req.on('close', () => { clearTimeout(timer); by?.destroy() }); req.on('error', fail); req.end();
  });
};

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', deg: '°', times: '×' };
export const htmlText = html => html.replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style|noscript|template|svg|nav|footer)\b[\s\S]*?<\/\1\s*>/gi, ' ').replace(/<\/?(p|div|li|tr|td|th|h[1-6]|br|section|dd|dt)\b[^>]*>/gi, '\n').replace(/<[^>]+>/g, ' ')
  .replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e) => { if (e[0] !== '#') return ENT[e.toLowerCase()] ?? m; const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ' ' })
  .replace(/[ \t\r\f\v\u00a0]+/g, ' ').replace(/ *\n[ \n]*/g, '\n').trim();

/* robots.txt: the rules for everyone ("*") or for this program by name. The longest matching rule wins; Allow wins a tie. */
export function robotsAllow(txt, path, agent = 'opentermssourcecheck') {
  const groups = []; let g = null, last = '';
  for (const line of txt.split(/\r?\n/)) {
    const m = /^\s*(user-agent|allow|disallow)\s*:\s*([^#]*)/i.exec(line); if (!m) continue;
    const k = m[1].toLowerCase(), v = m[2].trim();
    if (k === 'user-agent') { if (last !== k || !g) groups.push(g = { who: [], rules: [] }); g.who.push(v.toLowerCase()) } else if (g && v) g.rules.push([k === 'allow', v]);
    last = k;
  }
  const named = groups.filter(x => x.who.some(w => w !== '*' && w && agent.includes(w))), mine = named.length ? named : groups.filter(x => x.who.includes('*'));
  const hits = mine.flatMap(x => x.rules).filter(([, v]) => new RegExp('^' + v.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*+/g, '.*').replace(/\$(?!$)/g, '\\$')).test(path));
  hits.sort((a, b) => b[1].length - a[1].length || b[0] - a[0]);
  return !hits.length || hits[0][0];
}
const pdfText = async raw => { const { extractText, getDocumentProxy, getMeta } = await import('unpdf'); const doc = await getDocumentProxy(new Uint8Array(raw)), { text } = await extractText(doc, { mergePages: false }), meta = await getMeta(doc).catch(() => null); return { title: meta?.info?.Title || '', text: text.join('\n').replace(/[ \t]+/g, ' ').replace(/(\p{L})- ?\n ?(\p{Ll})/gu, '$1$2').trim() } };

const CHECKPOINT = /<title[^>]*>\s*(?:checking your browser|just a moment|attention required|access denied|are you (?:a )?(?:human|robot))/i;

/* { access_state, text, title, final, limitations } */
export async function readPage(raw, { lookup = h => dns.lookup(h, { all: true }), get = request, robots = get === request } = {}) {
  let u = safeUrl(raw);
  if (!u) return { access_state: 'not_checked', unsafe: true, limitations: 'This address isn’t an ordinary public web page.' };
  try {
    for (let hop = 0; hop <= HOPS; hop++) {
      const hand = BY_HAND.find(b => under(u.hostname, b.host));
      if (hand) return { access_state: 'not_checked', final: u.href, limitations: hand.why };
      /* behind a proxy, names may only be known to the proxy; it makes the connection and guards its own network */
      const ips = await lookup(u.hostname).then(l => l.map(a => a.address), e => { if (get === request && viaProxy()) return null; throw e });
      if (ips && (!ips.length || !ips.every(publicIp))) return { access_state: 'not_checked', unsafe: true, limitations: 'This address leads to a private network.' };
      if (robots) {
        /* Claude writes from these pages, so a site that turns Claude's reader away is left alone too */
        const f = await get(new URL('/robots.txt', u), ips?.[0]).catch(e => { if (e.message === NO_WAY) throw e; return null });
        if (f?.status === 200 && !/html/i.test(f.headers['content-type'] || '') && !['opentermssourcecheck', 'claudebot'].every(a => robotsAllow(f.body, u.pathname + u.search, a))) return { access_state: 'not_checked', final: u.href, limitations: 'The site asks robots not to read this page. A person has to open it.' };
      }
      const r = await get(u, ips?.[0]);
      if (r.status >= 300 && r.status < 400 && r.headers.location) {
        u = safeUrl(new URL(r.headers.location, u).href);
        if (!u) return { access_state: 'not_checked', unsafe: true, limitations: 'This address forwards to a place that isn’t an ordinary public web page.' };
        continue;
      }
      if ([401, 402, 403].includes(r.status)) return { access_state: 'paywalled', final: u.href, limitations: `The site refused automated reading (${r.status}). A person has to open it.` };
      if (r.status !== 200) return { access_state: 'unavailable', final: u.href, limitations: `The page answered with ${r.status}.` };
      const type = r.headers['content-type'] || '';
      if (/pdf/i.test(type) && r.raw) {
        const p = await pdfText(r.raw).catch(() => null);
        if (!p || p.text.length < 200) return { access_state: 'not_checked', final: u.href, limitations: 'This PDF has no readable text. A person has to open it.' };
        return { access_state: 'accessible', final: u.href, title: p.title.slice(0, 300), text: p.text.slice(0, 1500000) };
      }
      if (!/html|text\/plain/i.test(type)) return { access_state: 'not_checked', final: u.href, limitations: 'This isn’t a readable page.' };
      if (CHECKPOINT.test(r.body.slice(0, 4000))) return { access_state: 'not_checked', final: u.href, limitations: 'The site showed a check for robots instead of the page. A person has to open it.' };
      return { access_state: 'accessible', final: u.href, title: htmlText(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(r.body)?.[1] || '').slice(0, 300), text: htmlText(r.body).slice(0, 400000) };
    }
    return { access_state: 'unavailable', limitations: 'The address forwards too many times.' };
  } catch (e) { return { access_state: 'unavailable', final: u?.href, limitations: `The page couldn’t be opened (${e.message.slice(0, 80)}).` } }
}

/* sentences around each mention of the term, for the person who writes or checks the definition */
export function passages(text, names, max = 4) {
  const out = [], low = text.toLowerCase();
  for (const name of names.filter(Boolean)) {
    const re = new RegExp(`(?<![a-z0-9])${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[\s-]+/g, '[\\s/–-]+')}(?:e?s)?(?![a-z0-9])`, 'g');
    for (let m; out.length < max && (m = re.exec(low));) {
      const a = Math.max(0, Math.max(text.lastIndexOf('\n', m.index), text.lastIndexOf('. ', m.index)) + 1);
      const bit = text.slice(a, a + 500).split('\n')[0].trim();
      if (bit.length > 60 && !out.some(o => o.includes(bit.slice(0, 80)))) out.push(bit);
      re.lastIndex = Math.max(re.lastIndex, a + bit.length);
    }
  }
  return out;
}

/* reads up to six cited pages, best kind first, one per address */
export async function gather(references, names, read = readPage) {
  const seen = new Set(), refs = [];
  for (const r of references) {
    const u = safeUrl(r.link), k = u && u.hostname.replace(/^www\./, '') + u.pathname.replace(/\/$/, '') + u.search;
    if (!u || seen.has(k)) continue;
    seen.add(k); refs.push({ ...r, link: u.href, tier: tier(u.hostname) });
  }
  const order = TIERS.map(t => t[0]);
  refs.sort((a, b) => (order.indexOf(a.tier) + 99) % 99 - (order.indexOf(b.tier) + 99) % 99);
  const dropped = references.length - refs.length, now = new Date().toISOString();
  const sources = await Promise.all(refs.slice(0, 6).map(async (r, i) => {
    const p = await read(r.link), final = p.final && safeUrl(p.final) ? p.final : r.link, host = new URL(final).hostname, text = p.text || '';
    return { source_id: `s${i + 1}`, url: final, title: (p.title || r.title || host).slice(0, 500), organization: r.source || null, tier: p.tier || tier(host), owner: owner(host), accessed_at: p.access_state === 'accessible' ? now : null,
      access_state: p.access_state, unsafe: !!p.unsafe, limitations: p.limitations || null, text, passages: passages(text, names) };
  }));
  return { sources, dropped };
}
