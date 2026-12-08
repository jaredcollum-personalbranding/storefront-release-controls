import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';

const products = [
  { slug: 'field-notebook', name: 'Field Notebook', state: 'published', release: '2030-04-03T09:00:00Z' },
  { slug: 'studio-tray', name: 'Studio Tray', state: 'published', release: '2030-04-05T09:00:00Z' },
  { slug: 'desk-tile', name: 'Desk Tile', state: 'draft', release: '2030-04-01T09:00:00Z' },
];

export function isPublic(product, now) {
  const release = Date.parse(product.release);
  return product.state === 'published' && Number.isFinite(release) && release <= now;
}

const productPath = product => `/products/${product.slug}`;
const escapeMarkup = value => value.replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function page(title, content) {
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title>
<style>
body{margin:0;background:#f6eedf;color:#332111;font:1.1rem/1.6 system-ui}
main{max-width:42rem;margin:12vh auto;padding:0 1.5rem}h1{font:600 clamp(2.5rem,8vw,4.4rem)/1 Georgia,serif}
a{color:#79371a;text-underline-offset:.22em}li{padding:.75rem 0;border-bottom:1px solid #bda891}
</style><main><h1>${title}</h1>${content}</main></html>`;
}

export function handleRequest(path, now, origin) {
  const visible = products.filter(product => isPublic(product, now));
  if (path === '/') {
    const links = visible.map(product => `<li><a href="${productPath(product)}">${escapeMarkup(product.name)}</a></li>`);
    return [200, 'text/html', page('Workshop Catalogue', `<ul>${links.join('')}</ul><a href="/sitemap.xml">Sitemap</a>`)];
  }
  if (path === '/sitemap.xml') {
    const urls = ['/', ...visible.map(productPath)].map(route => {
      const location = escapeMarkup(new URL(route, origin).href);
      return `<url><loc>${location}</loc></url>`;
    });
    return [200, 'application/xml', `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`];
  }
  const product = visible.find(item => productPath(item) === path);
  const back = '<a href="/">Back to catalogue</a>';
  if (product) return [200, 'text/html', page(escapeMarkup(product.name), back)];
  return [404, 'text/html', page('Page unavailable', back)];
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const origin = 'http://localhost:8080';
  const demoTime = Date.parse('2030-04-04T12:00:00Z');
  createServer((request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const path = request.url.split('?')[0];
    const [status, type, body] = handleRequest(path, demoTime, origin);
    response.writeHead(status, { 'Content-Type': `${type}; charset=utf-8` });
    response.end(request.method === 'HEAD' ? undefined : body);
  }).listen(8080, 'localhost', () => console.log(origin));
}
