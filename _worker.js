// ==========================================
// CLOUDFLARE PAGES FUNCTIONS - SPA ROUTING & EDGE SEO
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

function escapeHtml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtml(html) {
  return String(html || '').replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
}

function getSupabaseConfig(env) {
  return {
    url: env?.SUPABASE_URL || 'https://supabase.co',
    key: env?.SUPABASE_ANON_KEY || ''
  };
}

async function fetchActiveRows(env, tableName, selectCols) {
  const { url, key } = getSupabaseConfig(env);
  if (!url || !key) return [];

  const endpoint = new URL(`${url}/rest/v1/${tableName}`);
  endpoint.searchParams.set('select', selectCols);
  endpoint.searchParams.set('active', 'eq.true');

  const res = await fetch(endpoint.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

async function fetchProductBySlug(env, slug) {
  const { url, key } = getSupabaseConfig(env);
  if (!url || !key || !slug) return null;

  const selectCols = [
    'id', 'name', 'slug', 'description', 'base_price', 'discount_price',
    'images', 'seo_title', 'seo_description', 'canonical_url',
    'og_image', 'noindex', 'sku', 'stock_status', 'stock'
  ].join(',');

  const endpoint = new URL(`${url}/rest/v1/products`);
  endpoint.searchParams.set('select', selectCols);
  endpoint.searchParams.set('slug', `eq.${slug}`);
  endpoint.searchParams.set('active', 'eq.true');
  endpoint.searchParams.set('limit', '1');

  const res = await fetch(endpoint.toString(), {
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    }
  });

  if (!res.ok) return null;
  const rows = await res.json();
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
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
      fetchActiveRows(env, 'products', 'slug,updated_at,noindex')
    ]);

    categories.forEach((cat) => {
      const slug = String(cat?.slug || '').trim();
      if (slug) {
        const lastmod = cat.updated_at ? String(cat.updated_at).slice(0, 10) : null;
        addUrl(`/${encodeURIComponent(slug)}/`, lastmod);
      }
    });

    products.forEach((prod) => {
      if (prod?.noindex === true) return; // noindex ürünleri sitemap'e alma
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
    '<urlset xmlns="http://sitemaps.org">',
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

function injectProductSeo(assetResponse, product, requestUrl) {
  const title = product.seo_title?.trim() || `${product.name} | DEKORIST`;
  const rawDesc = product.seo_description?.trim() || stripHtml(product.description) || `${product.name} – Handplockad inredning hos DEKORIST.`;
  const description = rawDesc.slice(0, 160);
  const canonical = product.canonical_url?.trim() || `${BASE_URL}/produkt/${encodeURIComponent(product.slug)}`;
  const primaryImage = product.og_image?.trim() || (Array.isArray(product.images) && product.images[0]) || `${BASE_URL}/assets/images/hero-bg.webp`;
  const activePrice = product.discount_price && Number(product.discount_price) > 0 ? Number(product.discount_price) : Number(product.base_price || 0);
  const inStock = product.stock_status !== 'outofstock' && (product.stock === null || Number(product.stock) > 0);

  const schemaObj = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: Array.isArray(product.images) && product.images.length > 0 ? product.images : [primaryImage],
    description: description,
    sku: product.sku || String(product.id),
    brand: {
      '@type': 'Brand',
      name: 'DEKORIST'
    },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'SEK',
      price: activePrice > 0 ? activePrice : undefined,
      availability: inStock ? 'https://schema.org' : 'https://schema.org',
      itemCondition: 'https://schema.org'
    }
  };

  const robotsMeta = product.noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">';

  const headTags = `
    ${robotsMeta}
    <meta name="description" content="${escapeHtml(description)}">
    <link rel="canonical" href="${escapeHtml(canonical)}">
    <meta property="og:type" content="product">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:url" content="${escapeHtml(canonical)}">
    <meta property="og:image" content="${escapeHtml(primaryImage)}">
    <script type="application/ld+json">${JSON.stringify(schemaObj)}</script>
  `;

  return new HTMLRewriter()
    .on('title', {
      element(el) {
        el.setInnerContent(title);
      }
    })
    .on('meta[name="description"], link[rel="canonical"], meta[property^="og:"]', {
      element(el) {
        el.remove();
      }
    })
    .on('head', {
      element(el) {
        el.append(headTags, { html: true });
      }
    })
    .on('h1', {
      element(el) {
        el.setInnerContent(product.name);
      }
    })
    .transform(assetResponse);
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

    // 3. /produkt/slug-adi -> Dinamik SEO verileriyle /produkt/index.html
    if (path.startsWith('/produkt/') && path !== '/produkt/' && path !== '/produkt/index.html') {
      const slug = decodeURIComponent(path.replace('/produkt/', '').replace(/\/$/, ''));
      const [assetResponse, product] = await Promise.all([
        env.ASSETS.fetch(new URL('/produkt/index.html', request.url)),
        fetchProductBySlug(env, slug)
      ]);

      if (product) {
        return injectProductSeo(assetResponse, product, url);
      }
      return assetResponse;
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