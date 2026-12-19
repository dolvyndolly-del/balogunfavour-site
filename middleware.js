// 1) December offer: link previews show the deal image until 31 Dec 2026 (Lagos time).
// 2) /visit-geo tells the page the visitor's city and country (from Vercel's location headers, never the IP),
//    so the page can email Favour a "New website visitor" alert.
export const config = { matcher: ['/share.jpg', '/visit-geo'] };

export default function middleware(request) {
  const url = new URL(request.url);
  if (url.pathname === '/share.jpg') {
    if (Date.now() < Date.UTC(2026, 11, 31, 23, 0, 0)) {
      return new Response(null, { headers: { 'x-middleware-rewrite': new URL('/assets/share-deal.jpg', request.url).toString() } });
    }
    return;
  }
  const dec = (v) => { try { return decodeURIComponent(v || ''); } catch (e) { return v || ''; } };
  const country = request.headers.get('x-vercel-ip-country') || '';
  let countryName = country;
  try { countryName = country ? new Intl.DisplayNames(['en'], { type: 'region' }).of(country) || country : ''; } catch (e) {}
  const city = dec(request.headers.get('x-vercel-ip-city'));
  const where = city && countryName ? city + ', ' + countryName : (countryName || 'an unknown location');
  return new Response(JSON.stringify({ where }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
