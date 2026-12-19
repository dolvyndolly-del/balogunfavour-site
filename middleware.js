// 1) December offer: link previews show the deal image until 31 Dec 2026 (Lagos time).
// 2) Visitor alerts: each real visit to the homepage sends an email to Favour's Gmail (through FormSubmit).
//    Only country, city, device and where they came from are sent - never IP addresses.
export const config = { matcher: ['/share.jpg', '/'] };

const LEAD_EMAIL = 'balogunfavour2026@gmail.com';
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|curl|wget|python|headless|lighthouse|vercel|monitor|bingpreview|google|bing|yandex|baidu|duckduck|semrush|ahrefs|gpt|claude|perplexity/i;

function visitAlert(request) {
  const ua = request.headers.get('user-agent') || '';
  if (!ua || BOT.test(ua)) return null;
  if (request.method !== 'GET') return null;
  const purpose = (request.headers.get('purpose') || request.headers.get('sec-purpose') || '');
  if (/prefetch|prerender/i.test(purpose)) return null;
  const dec = (v) => { try { return decodeURIComponent(v || ''); } catch (e) { return v || ''; } };
  const country = request.headers.get('x-vercel-ip-country') || '';
  const city = dec(request.headers.get('x-vercel-ip-city'));
  const names = (() => { try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) { return null; } })();
  const countryName = country && names ? (names.of(country) || country) : (country || 'an unknown country');
  const device = /mobile|android|iphone|ipad/i.test(ua) ? 'mobile' : 'computer';
  let from = 'direct visit';
  const ref = request.headers.get('referer') || '';
  if (ref) { try { const h = new URL(ref).hostname.replace(/^www\./, ''); if (!/balogunfavour\.vercel\.app$/.test(h)) from = h; } catch (e) {} }
  const where = city ? city + ', ' + countryName : countryName;
  const when = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Lagos', dateStyle: 'medium', timeStyle: 'short' }) + ' (Lagos time)';
  return fetch('https://formsubmit.co/ajax/' + LEAD_EMAIL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Origin': 'https://balogunfavour.vercel.app', 'Referer': 'https://balogunfavour.vercel.app/' },
    body: JSON.stringify({ _subject: 'New website visitor from ' + where, _template: 'table', _captcha: 'false', visitor_location: where, device: device, came_from: from, time: when })
  }).then(async (r) => { console.log('visit-alert', r.status, (await r.text()).slice(0, 200)); }).catch((e) => { console.log('visit-alert error', String(e)); });
}

export default async function middleware(request, context) {
  const url = new URL(request.url);
  if (url.pathname === '/share.jpg') {
    if (Date.now() < Date.UTC(2026, 11, 31, 23, 0, 0)) {
      return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/assets/share-deal.jpg', request.url).toString() } });
    }
    return;
  }
  const p = visitAlert(request);
  if (p) {
    if (context && typeof context.waitUntil === 'function') context.waitUntil(p);
    else await p;
  }
}
