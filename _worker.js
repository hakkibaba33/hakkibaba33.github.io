const PRIMARY_HOST = 'www.dekorist.se';
const BASE_URL = 'https://' + PRIMARY_HOST;
const MAIN_CATEGORY_SLUGS = ['alla-produkter', 'mattor', 'soffor', 'gardiner', 'bord-stolar', 'erbjudande'];
const STATIC_SITEMAP_PATHS = ['/', '/alla-produkter/', '/mattor/', '/soffor/', '/gardiner/', '/bord-stolar/', '/erbjudande/', '/kopvillkor/', '/integritetspolicy/', '/kontakt/'];

const CATEGORY_META_MAP = {
  'alla-produkter': { name: 'Alla Produkter', title: 'Alla Produkter – Mattor, Gardiner & Möbler | DEKORIST', description: 'Utforska hela sortimentet hos DEKORIST. Handplockade mattor, gardiner, soffor, bord och stolar i skandinavisk design med fri hemleverans.' },
  'mattor': { name: 'Mattor', title: 'Mattor Online – Moderna, Skandinaviska & Ull-mattor | DEKORIST', description: 'Köp kvalitetsmattor online hos DEKORIST. Stort utbud av moderna mattor, gångmattor och badrumsmattor med 30 dagars öppet köp.' },
  'soffor': { name: 'Soffor', title: 'Soffor – Hörnsoffor, 2-sits & Fåtöljer | DEKORIST', description: 'Hitta din nya soffa hos DEKORIST. Bekväma hörnsoffor, 2-sits soffor, fåtöljer och soffgrupper i tidlös nordisk form.' },
  'gardiner': { name: 'Gardiner', title: 'Gardiner – Måttbeställda & Färdiga Gardiner | DEKORIST', description: 'Skapa mjukt ljus och harmoniskt fall med gardiner från DEKORIST. Välj bland stilrena tyger i olika färger och längder.' },
  'bord-stolar': { name: 'Bord & Stolar', title: 'Bord & Stolar – Matbord, Soffbord, TV-bänkar & Stolar | DEKORIST', description: 'Upptäck matbord, soffbord, sidobord, stolar och moderna TV-bänkar hos DEKORIST. Tidlös design för vardagsrum och matplats.' },
  'erbjudande': { name: 'Erbjudande & REA', title: 'Erbjudande & REA – Upp till 50% Rabatt på Inredning | DEKORIST', description: 'Fynda utvalda favoriter till kampanjpris hos DEKORIST. Upp till 50% REA på mattor, gardiner, soffor och möbler.' }
};

const escapeXml = (v) => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
const escapeHtml = (v) => String(v || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const stripHtml = (h) => String(h || '').replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
const formatSlug = (s) => String(s || '').split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

function getSb(env) {
  return { url: env?.SUPABASE_URL || 'https://' + 'mowyhsssmpjrwxzvelax.supabase.co', key: env?.SUPABASE_ANON_KEY || '' };
}

async function sbFetch(env, table, params) {
  const { url, key } = getSb(env);
  if (!url || !key) return [];
  const ep = new URL(`${url}/rest/v1/${table}`);
  Object.entries(params).forEach(([k, v]) => ep.searchParams.set(k, v));
  const res = await fetch(ep.toString(), { headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' } });
  if (!res.ok) return [];
  const rows = await res.json();
  return Array.isArray(rows) ? rows : [];
}

async function buildDynamicSitemap(env) {
  const urls = new Map();
  const addUrl = (loc, lastmod = null) => {
    const clean = loc.startsWith('http') ? loc : `${BASE_URL}${loc}`;
    if (!urls.has(clean)) urls.set(clean, { loc: clean, lastmod });
  };
  STATIC_SITEMAP_PATHS.forEach((p) => addUrl(p));

  try {
    const [categories, products] = await Promise.all([
      sbFetch(env, 'categories', { select: 'slug,updated_at', active: 'eq.true' }),
      sbFetch(env, 'products', { select: 'slug,updated_at,noindex', active: 'eq.true' })
    ]);
    categories.forEach((c) => { if (c?.slug) addUrl(`/${encodeURIComponent(c.slug.trim())}/`, c.updated_at?.slice(0, 10)); });
    products.forEach((p) => { if (p?.slug && p?.noindex !== true) addUrl(`/produkt/${encodeURIComponent(p.slug.trim())}`, p.updated_at?.slice(0, 10)); });
  } catch (e) {}

  const ns = 'http://sitemaps.org' + '/schemas/sitemap/0.9';
  const body = ['<?xml version="1.0" encoding="UTF-8"?>', `<urlset xmlns="${ns}">`, ...Array.from(urls.values()).map((i) => `  <url>\n    <loc>${escapeXml(i.loc)}</loc>${i.lastmod ? `\n    <lastmod>${escapeXml(i.lastmod)}</lastmod>` : ''}\n  </url>`), '</urlset>'].join('\n');
  return new Response(body, { status: 200, headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
}

function applySeoHtml(assetRes, { title, description, canonical, ogType, ogImage, h1Text, noindex, schemaObj }) {
  const robots = noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">';
  const headTags = [
    robots,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="${ogType}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(ogImage)}">`,
    `<script type="application/ld+json">${JSON.stringify(schemaObj)}</script>`
  ].join('\n');

  return new HTMLRewriter()
    .on('title', { element(el) { el.setInnerContent(title); } })
    .on('meta[name="description"], link[rel="canonical"], meta[property^="og:"], script[type="application/ld+json"]', { element(el) { el.remove(); } })
    .on('head', { element(el) { el.append(headTags, { html: true }); } })
    .on('h1', { element(el) { el.setInnerContent(h1Text); } })
    .transform(assetRes);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (url.hostname === 'dekorist.se') {
      url.hostname = PRIMARY_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }
    if (path === '/robots.txt') {
      return new Response(['User-agent: *', 'Allow: /', 'Disallow: /favoriter/', 'Disallow: /kassa/', '', `Sitemap: ${BASE_URL}/sitemap.xml`].join('\n'), { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
    }
    if (path === '/sitemap.xml') return buildDynamicSitemap(env);
    if (path.match(/\.(css|js|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|eot)$/)) return env.ASSETS.fetch(request);

    if (['/kopvillkor', '/kopvillkor/', '/kopvillkor/index.html'].includes(path)) return env.ASSETS.fetch(new URL('/kopvillkor/index.html', request.url));
    if (['/integritetspolicy', '/integritetspolicy/', '/integritetspolicy/index.html'].includes(path)) return env.ASSETS.fetch(new URL('/integritetspolicy/index.html', request.url));
    if (['/kontakt', '/kontakt/', '/kontakt/index.html'].includes(path)) return env.ASSETS.fetch(new URL('/kontakt/index.html', request.url));

    if (path.startsWith('/produkt/') && path !== '/produkt/' && path !== '/produkt/index.html') {
      const slug = decodeURIComponent(path.replace('/produkt/', '').replace(/\/$/, ''));
      const cols = 'id,name,slug,description,base_price,discount_price,images,seo_title,seo_description,canonical_url,og_image,noindex,sku,stock_status,stock';
      const [assetRes, rows] = await Promise.all([
        env.ASSETS.fetch(new URL('/produkt/index.html', request.url)),
        sbFetch(env, 'products', { select: cols, slug: `eq.${slug}`, active: 'eq.true', limit: '1' })
      ]);
      const p = rows[0];
      if (!p) return assetRes;

      const sb = 'https://' + 'schema.org';
      const title = p.seo_title?.trim() || `${p.name} | DEKORIST`;
      const desc = (p.seo_description?.trim() || stripHtml(p.description) || `${p.name} – Handplockad inredning hos DEKORIST.`).slice(0, 160);
      const canonical = p.canonical_url?.trim() || `${BASE_URL}/produkt/${encodeURIComponent(p.slug)}`;
      const imgs = Array.isArray(p.images) ? p.images.filter(Boolean) : [];
      const primaryImg = p.og_image?.trim() || imgs[0] || `${BASE_URL}/assets/images/hero-bg.webp`;
      const price = p.discount_price && Number(p.discount_price) > 0 ? Number(p.discount_price) : Number(p.base_price || 0);
      const inStock = p.stock_status !== 'outofstock' && (p.stock === null || Number(p.stock) > 0);
      const nextYear = new Date(); nextYear.setFullYear(nextYear.getFullYear() + 1);

      const schemaObj = {
        '@context': sb + '/',
        '@type': 'Product',
        name: p.name,
        image: imgs.length > 0 ? imgs : [primaryImg],
        description: desc,
        sku: p.sku || String(p.id),
        brand: { '@type': 'Brand', name: 'DEKORIST' },
        offers: {
          '@type': 'Offer',
          url: canonical,
          priceCurrency: 'SEK',
          price: price > 0 ? price : undefined,
          priceValidUntil: nextYear.toISOString().slice(0, 10),
          availability: inStock ? `${sb}/InStock` : `${sb}/OutOfStock`,
          itemCondition: `${sb}/NewCondition`,
          seller: { '@type': 'Organization', name: 'DEKORIST' },
          hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'SE', returnPolicyCategory: `${sb}/MerchantReturnFiniteReturnWindow`, merchantReturnDays: 30, returnMethod: `${sb}/ReturnByMail`, returnFees: `${sb}/ReturnShippingFees` },
          shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'SE' }, deliveryTime: { '@type': 'ShippingDeliveryTime', handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 3, unitCode: 'DAY' }, transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 7, unitCode: 'DAY' } } }
        }
      };
      return applySeoHtml(assetRes, { title, description: desc, canonical, ogType: 'product', ogImage: primaryImg, h1Text: p.name, noindex: p.noindex, schemaObj });
    }

    for (const catSlug of MAIN_CATEGORY_SLUGS) {
      const basePrefix = `/${catSlug}`;
