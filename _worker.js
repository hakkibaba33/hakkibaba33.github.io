// ==========================================
// CLOUDFLARE PAGES FUNCTIONS - SPA ROUTING & EDGE SEO (PRODUCTS + CATEGORIES)
// ==========================================

const PRIMARY_HOST = 'www.dekorist.se';
const BASE_URL = 'https://' + PRIMARY_HOST;

const MAIN_CATEGORY_SLUGS = [
  'alla-produkter',
  'mattor',
  'soffor',
  'gardiner',
  'bord-stolar',
  'erbjudande'
];

const CATEGORY_META_MAP = {
  'alla-produkter': {
    name: 'Alla Produkter',
    title: 'Alla Produkter – Mattor, Gardiner & Möbler | DEKORIST',
    description: 'Utforska hela sortimentet hos DEKORIST. Handplockade mattor, gardiner, soffor, bord och stolar i skandinavisk design med fri hemleverans.'
  },
  'mattor': {
    name: 'Mattor',
    title: 'Mattor Online – Moderna, Skandinaviska & Ull-mattor | DEKORIST',
    description: 'Köp kvalitetsmattor online hos DEKORIST. Stort utbud av moderna mattor, gångmattor och badrumsmattor med 30 dagars öppet köp.'
  },
  'soffor': {
    name: 'Soffor',
    title: 'Soffor – Hörnsoffor, 2-sits & Fåtöljer | DEKORIST',
    description: 'Hitta din nya soffa hos DEKORIST. Bekväma hörnsoffor, 2-sits soffor, fåtöljer och soffgrupper i tidlös nordisk form.'
  },
  'gardiner': {
    name: 'Gardiner',
    title: 'Gardiner – Måttbeställda & Färdiga Gardiner | DEKORIST',
    description: 'Skapa mjukt ljus och harmoniskt fall med gardiner från DEKORIST. Välj bland stilrena tyger i olika färger och längder.'
  },
  'bord-stolar': {
    name: 'Bord & Stolar',
    title: 'Bord & Stolar – Matbord, Soffbord, TV-bänkar & Stolar | DEKORIST',
    description: 'Upptäck matbord, soffbord, sidobord, stolar och moderna TV-bänkar hos DEKORIST. Tidlös design för vardagsrum och matplats.'
  },
  'erbjudande': {
    name: 'Erbjudande & REA',
    title: 'Erbjudande & REA – Upp till 50% Rabatt på Inredning | DEKORIST',
    description: 'Fynda utvalda favoriter till kampanjpris hos DEKORIST. Upp till 50% REA på mattor, gardiner, soffor och möbler.'
  }
};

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

function formatSlugToTitle(slug) {
  return String(slug || '')
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function getSupabaseConfig(env) {
  return {
    url: env?.SUPABASE_URL || 'https://' + 'mowyhsssmpjrwxzvelax.supabase.co',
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

async function fetchCategoryBySlug(env, slug) {
  const { url, key } = getSupabaseConfig(env);
  if (!url || !key || !slug) return null;

  const endpoint = new URL(`${url}/rest/v1/categories`);
  endpoint.searchParams.set('select', 'id,name,slug');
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
      if (prod?.noindex === true) return;
      const slug = String(prod?.slug || '').trim();
      if (slug) {
        const lastmod = prod.updated_at ? String(prod.updated_at).slice(0, 10) : null;
        addUrl(`/produkt/${encodeURIComponent(slug)}`, lastmod);
      }
    });
  } catch (err) {
    console.error('Sitemap Supabase hatasi:', err);
  }

  const sitemapNs = 'http://sitemaps.org' + '/schemas/sitemap/0.9';
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<urlset xmlns="${sitemapNs}">`,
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

function injectProductSeo(assetResponse, product) {
  const schemaBase = 'https://' + 'schema.org';
  const title = product.seo_title?.trim() || `${product.name} | DEKORIST`;
  const rawDesc = product.seo_description?.trim() || stripHtml(product.description) || `${product.name} – Handplockad inredning hos DEKORIST.`;
  const description = rawDesc.slice(0, 160);
  const canonical = product.canonical_url?.trim() || `${BASE_URL}/produkt/${encodeURIComponent(product.slug)}`;
  const validImages = Array.isArray(product.images) ? product.images.filter(Boolean) : [];
  const primaryImage = product.og_image?.trim() || validImages[0] || `${BASE_URL}/assets/images/hero-bg.webp`;
  const activePrice = product.discount_price && Number(product.discount_price) > 0 ? Number(product.discount_price) : Number(product.base_price || 0);
  const inStock = product.stock_status !== 'outofstock' && (product.stock === null || Number(product.stock) > 0);

  const nextYearDate = new Date();
  nextYearDate.setFullYear(nextYearDate.getFullYear() + 1);
  const priceValidUntil = nextYearDate.toISOString().slice(0, 10);

  const schemaObj = {
    '@context': schemaBase + '/',
    '@type': 'Product',
    name: product.name,
    image: validImages.length > 0 ? validImages : [primaryImage],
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
      priceValidUntil: priceValidUntil,
      availability: inStock ? `${schemaBase}/InStock` : `${schemaBase}/OutOfStock`,
      itemCondition: `${schemaBase}/NewCondition`,
      seller: {
        '@type': 'Organization',
        name: 'DEKORIST'
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'SE',
        returnPolicyCategory: `${schemaBase}/MerchantReturnFiniteReturnWindow`,
        merchantReturnDays: 30,
        returnMethod: `${schemaBase}/ReturnByMail`,
        returnFees: `${schemaBase}/ReturnShippingFees`
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingDestination: {
          '@type': 'DefinedRegion',
          addressCountry: 'SE'
        },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: {
            '@type': 'QuantitativeValue',
            minValue: 1,
            maxValue: 3,
            unitCode: 'DAY'
          },
          transitTime: {
            '@type': 'QuantitativeValue',
            minValue: 3,
            maxValue: 7,
            unitCode: 'DAY'
          }
        }
      }
    }
  };

  const robotsMeta = product.noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">';

  const headTags = [
    robotsMeta,
