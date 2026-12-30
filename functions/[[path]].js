// The page itself is site/index.html. Only the paths below are passed to the existing IngredienPro server,
// so signups, step tracking and the thank-you page keep working from this address.
const HOME = 'https://getingredienpro.com';
const ALLOWED = /^\/((submit|track|check-domain|verify-email)\.php|thankyou|privacy-policy|anti-spam-policy|assets\/.+)$/;

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (!ALLOWED.test(url.pathname)) return next();
  const headers = new Headers();
  for (const name of ['content-type', 'accept', 'accept-language', 'user-agent', 'cookie']) {
    if (request.headers.has(name)) headers.set(name, request.headers.get(name));
  }
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) headers.set('x-forwarded-for', ip);
  const body = ['GET', 'HEAD'].includes(request.method) ? undefined : await request.arrayBuffer();
  const answer = await fetch(HOME + url.pathname + url.search, { method: request.method, headers, body, redirect: 'manual' });
  const reply = new Response(answer.body, answer);
  reply.headers.set('x-robots-tag', 'noindex');
  return reply;
}
