// December offer: while the 30% deal runs, link previews show the deal image.
// From 1 January 2027 (Lagos time) /share.jpg serves the normal preview automatically.
export const config = { matcher: '/share.jpg' };

export default function middleware(request) {
  if (Date.now() < Date.UTC(2026, 11, 31, 23, 0, 0)) {
    const url = new URL('/assets/share-deal.jpg', request.url);
    return new Response(null, { headers: { 'x-middleware-rewrite': url.toString() } });
  }
}
