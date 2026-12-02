// ==========================================
// CLOUDFLARE PAGES FUNCTIONS - SPA ROUTING & SEO INFRASTRUCTURE
// ==========================================

const PRIMARY_HOST = 'www.dekorist.se';
const BASE_URL = `https://${PRIMARY_HOST}`;

const MAIN_CATEGORY_SLUGS = [
  'alla-produkter',
  'mattor',
  'soffor',
  'gardiner',
  'bord-stolar',
  'erbjudande'
];

const STATIC_SITEMAP_PATHS = [
  '/',
  '/alla-produkter/',
  '/mattor/',
  '/soffor/',
  '/gardiner/',
  '/bord-stolar/',
  '/erbjudande/',
  '/kopvillkor/',
  '/integritetspolicy/',
  '/kontakt/'
];

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchActiveRows(env, tableName, selectCols) {
  const supabaseUrl = env?.SUPABASE_URL || 'https://mowyhsssmpjrwxzvelax.supabase.co';
  const supabaseKey = env?.SUPABASE_ANON_KEY || '';
  if (!supabaseUrl || !supabaseKey) return [];

  const endpoint = new URL(`${supabaseUrl}/rest/v1/${tableName}`);
  endpoint.searchParams.set('select', selectCols);
  endpoint.searchParams.set('active', 'eq.true');

  const res = await fetch(endpoint.toString(), {
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

async function buildDynamicSitemap(env) {
  const urls = new Map();
  const addUrl = (loc, lastmod = null) => {
    const cleanLoc = loc.startsWith('http') ? loc : `${BASE_URL}${loc}`;
    if (!urls.has(cleanLoc)) {
      urls.set(cleanLoc, { loc: cleanLoc, lastmod });
    }
  };

  STATIC_SITEMAP_PATHS.forEach((p) => addUrl(p));

  try {
    const [categories, products] = await Promise.all([
      fetchActiveRows(env, 'categories', 'slug,updated_at'),
      fetchActiveRows(env, 'products', 'slug,updated_at')
    ]);

    categories.forEach((cat) => {
      const slug = String(cat?.slug || '').trim();
      if (slug) {
        const lastmod = cat.updated_at ? String(cat.updated_at).slice(0, 10) : null;
        addUrl(`/${encodeURIComponent(slug)}/`, lastmod);
      }
    });

    products.forEach((prod) => {
      const slug = String(prod?.slug || '').trim();
      if (slug) {
        const lastmod = prod.updated_at ? String(prod.updated_at).slice(0, 10) : null;
        addUrl(`/produkt/${encodeURIComponent(slug)}`, lastmod);
      }
    });
  } catch (err) {
    console.error('Sitemap Supabase hatasi:', err);
  }

  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...Array.from(urls.values()).map((item) => {
      const lastmodTag = item.lastmod ? `\n    <lastmod>${escapeXml(item.lastmod)}</lastmod>` : '';
      return `  <url>\n    <loc>${escapeXml(item.loc)}</loc>${lastmodTag}\n  </url>`;
    }),
    '</urlset>'
  ].join('\n');

  return new Response(body, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname === 'dekorist.se') {
      url.hostname = PRIMARY_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    if (path === '/robots.txt') {
      const robotsTxt = [
        'User-agent: *',
        'Allow: /',
        'Disallow: /favoriter/',
        'Disallow: /kassa/',
        '',
        `Sitemap: ${BASE_URL}/sitemap.xml`
      ].join('\n');

      return new Response(robotsTxt, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=3600'
        }
      });
    }

    if (path === '/sitemap.xml') {
      return buildDynamicSitemap(env);
    }

    // 1. Statik dosyaları olduğu gibi serve et
    if (path.match(/\.(css|js|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|eot)$/)) {
      return env.ASSETS.fetch(request);
    }

    // 2. Statik sayfalar
    if (path === '/kopvillkor' || path === '/kopvillkor/' || path === '/kopvillkor/index.html') {
      return env.ASSETS.fetch(new URL('/kopvillkor/index.html', request.url));
    }

    if (path === '/integritetspolicy' || path === '/integritetspolicy/' || path === '/integritetspolicy/index.html') {
      return env.ASSETS.fetch(new URL('/integritetspolicy/index.html', request.url));
    }

    if (path === '/kontakt' || path === '/kontakt/' || path === '/kontakt/index.html') {
      return env.ASSETS.fetch(new URL('/kontakt/index.html', request.url));
    }

    // 3. /produkt/slug-adi -> /produkt/index.html
    if (path.startsWith('/produkt/') && path !== '/produkt/' && path !== '/produkt/index.html') {
      return env.ASSETS.fetch(new URL('/produkt/index.html', request.url));
    }

    // 4. Güncel ana kategorilerin alt yolları -> /<kategori>/index.html
    for (const catSlug of MAIN_CATEGORY_SLUGS) {
      const prefix = `/${catSlug}/`;
      const indexFile = `${prefix}index.html`;
      if (path.startsWith(prefix) && path !== prefix && path !== indexFile) {
        return env.ASSETS.fetch(new URL(indexFile, request.url));
      }
    }

    return env.ASSETS.fetch(request);
  }
};