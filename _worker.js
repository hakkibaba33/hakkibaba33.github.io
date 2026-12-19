with open('worker_source.js', 'w', encoding='utf-8') as f:
    f.write(r'''// ==========================================
// CLOUDFLARE PAGES FUNCTIONS - GSC & SEO INFRASTRUCTURE
// ==========================================

const PRIMARY_HOST = 'www.dekorist.se';
const BASE_URL = `https://${PRIMARY_HOST}`;
const SITE_NAME = 'DEKORIST';

const DEFAULT_SUPABASE_URL = 'https://mowyhsssmpjrwxzvelax.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_Fp4Nstc2lpCPNL-5OHPU8w_KD0AC6xf';

const MAIN_CATEGORY_SLUGS = [
  'alla-produkter',
  'mattor',
  'soffor',
  'gardiner',
  'bord-stolar',
  'erbjudande'
];

const DEFAULT_CATEGORY_META = {
  'alla-produkter': {
    title: 'Alla Produkter | DEKORIST',
    description: 'Utforska hela vårt sortiment av mattor, gardiner, möbler och heminredning online hos DEKORIST.'
  },
  'mattor': {
    title: 'Mattor | DEKORIST',
    description: 'Köp mattor i olika storlekar, färger och material online hos DEKORIST.'
  },
  'soffor': {
    title: 'Soffor | DEKORIST',
    description: 'Stilrena och bekväma soffor för vardagsrummet hos DEKORIST.'
  },
  'gardiner': {
    title: 'Gardiner | DEKORIST',
    description: 'Måttanpassade och färdiga gardiner för ett varmt och ombonat hem hos DEKORIST.'
  },
  'bord-stolar': {
    title: 'Bord & Stolar | DEKORIST',
    description: 'Matbord, soffbord och stolar i modern och tidlös design hos DEKORIST.'
  },
  'erbjudande': {
    title: 'Erbjudanden & Kampanjer | DEKORIST',
    description: 'Aktuella erbjudanden och kampanjpriser på mattor, gardiner och heminredning hos DEKORIST.'
  }
};

// Eski WordPress URL'lerini yeni statik adreslere 301 yönlendirmek için buraya ekleyebilirsin:
// Örnek: '/gammal-wp-url/': '/produkt/ny-slug'
const LEGACY_REDIRECTS = {};

const STATIC_TRAILING_SLASH_PATHS = [
  '/kopvillkor',
  '/integritetspolicy',
  '/kontakt'
];

const NOINDEX_PREFIXES = [
  '/favoriter',
  '/kassa',
  '/tack'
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

const PAGE_SIZE = 1000;
const MAX_PAGES = 20;

function getSupabaseConfig(env) {
  return {
    url: (env?.SUPABASE_URL || DEFAULT_SUPABASE_URL).replace(/\/+$/, ''),
    key: env?.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY
  };
}

function escapeXml(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function stripHtml(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLastmod(value) {
  if (!value) return null;
  const raw = String(value).trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  const parsed = new Date(`${match[1]}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? null : match[1];
}

async function fetchJson(url, key, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json'
      }
    });
    if (!res.ok) return { ok: false, data: null };
    const data = await res.json();
    return { ok: true, data };
  } catch (_) {
    return { ok: false, data: null };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchActiveRows(env, tableName, selectCols) {
  const { url: supabaseUrl, key: supabaseKey } = getSupabaseConfig(env);
  if (!supabaseUrl || !supabaseKey) {
    return { ok: false, rows: [] };
  }

  const allRows = [];

  for (let page = 0; page < MAX_PAGES; page++) {
    const offset = page * PAGE_SIZE;
    const endpoint = new URL(`${supabaseUrl}/rest/v1/${tableName}`);
    endpoint.searchParams.set('select', selectCols);
    endpoint.searchParams.set('active', 'eq.true');
    endpoint.searchParams.set('order', 'slug.asc');
    endpoint.searchParams.set('limit', String(PAGE_SIZE));
    endpoint.searchParams.set('offset', String(offset));

    const { ok, data } = await fetchJson(endpoint.toString(), supabaseKey);
    if (!ok || !Array.isArray(data)) {
      return { ok: false, rows: allRows };
    }

    allRows.push(...data);
    if (data.length < PAGE_SIZE) {
      break;
    }
  }

  return { ok: true, rows: allRows };
}

async function buildDynamicSitemap(env) {
  const urls = new Map();
  const addUrl = (loc, lastmod = null) => {
    const cleanLoc = loc.startsWith('http') ? loc : `${BASE_URL}${loc}`;
    const validLastmod = normalizeLastmod(lastmod);
    const existing = urls.get(cleanLoc);

    if (!existing) {
      urls.set(cleanLoc, { loc: cleanLoc, lastmod: validLastmod });
    } else if (!existing.lastmod && validLastmod) {
      existing.lastmod = validLastmod;
    }
  };

  STATIC_SITEMAP_PATHS.forEach((p) => addUrl(p));

  const [categoriesResult, productsResult] = await Promise.all([
    fetchActiveRows(env, 'categories', 'slug,updated_at'),
    fetchActiveRows(env, 'products', 'slug,updated_at')
  ]);

  categoriesResult.rows.forEach((cat) => {
    const slug = String(cat?.slug || '').trim();
    if (slug) {
      addUrl(`/${encodeURIComponent(slug)}/`, cat.updated_at);
    }
  });

  productsResult.rows.forEach((prod) => {
    const slug = String(prod?.slug || '').trim();
    if (slug) {
      addUrl(`/produkt/${encodeURIComponent(slug)}`, prod.updated_at);
    }
  });

  const allFetchedOk = categoriesResult.ok && productsResult.ok;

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
      'Cache-Control': allFetchedOk
        ? 'public, max-age=3600, s-maxage=3600'
        : 'public, max-age=60, s-maxage=60'
    }
  });
}

function isNoindexPath(pathname) {
  return NOINDEX_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function getRobotsTxt() {
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /favoriter/',
    'Disallow: /kassa/',
    'Disallow: /tack/',
    '',
    `Sitemap: ${BASE_URL}/sitemap.xml`
  ].join('\n');
}

async function resolveCategoryAsset(request, env, categorySlug) {
  const categoryAssetUrl = new URL(`/${encodeURIComponent(categorySlug)}/index.html`, request.url);
  const categoryRes = await env.ASSETS.fetch(categoryAssetUrl);
  if (categoryRes && categoryRes.status === 200) {
    return categoryRes;
  }
  return env.ASSETS.fetch(new URL('/index.html', request.url));
}

function injectSeoIntoHtml(response, seoPayload, statusOverride = null) {
  const {
    title,
    description,
    canonical,
    ogType = 'website',
    ogImage = '',
    noindex = false,
    jsonLdObjects = []
  } = seoPayload;

  let hasOgImageTag = false;
  const jsonLdScriptHtml = jsonLdObjects
    .filter(Boolean)
    .map((obj) => `<script type="application/ld+json" data-worker-seo="true">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`)
    .join('\n');

  const transformed = new HTMLRewriter()
    .on('title', {
      element(el) {
        if (title) el.setInnerContent(title);
      }
    })
    .on('meta[name="description"]', {
      element(el) {
        if (description) el.setAttribute('content', description);
      }
    })
    .on('meta[name="robots"]', {
      element(el) {
        el.setAttribute('content', noindex ? 'noindex, nofollow' : 'index, follow');
      }
    })
    .on('link[rel="canonical"]', {
      element(el) {
        if (canonical) el.setAttribute('href', canonical);
      }
    })
    .on('meta[property="og:type"]', {
      element(el) {
        el.setAttribute('content', ogType);
      }
    })
    .on('meta[property="og:title"]', {
      element(el) {
        if (title) el.setAttribute('content', title);
      }
    })
    .on('meta[property="og:description"]', {
      element(el) {
        if (description) el.setAttribute('content', description);
      }
    })
    .on('meta[property="og:url"]', {
      element(el) {
        if (canonical) el.setAttribute('content', canonical);
      }
    })
    .on('meta[property="og:image"]', {
      element(el) {
        hasOgImageTag = true;
        if (ogImage) el.setAttribute('content', ogImage);
      }
    })
    .on('head', {
      element(el) {
        if (ogImage && !hasOgImageTag) {
          el.append(`<meta property="og:image" content="${escapeHtmlAttr(ogImage)}">`, { html: true });
        }
        if (jsonLdScriptHtml) {
          el.append(jsonLdScriptHtml, { html: true });
        }
      }
    })
    .transform(response);

  const headers = new Headers(transformed.headers);
  if (noindex) {
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }

  return new Response(transformed.body, {
    status: statusOverride || transformed.status,
    statusText: transformed.statusText,
    headers
  });
}

async function handleProductRequest(request, env, path) {
  const parts = path.split('/').filter(Boolean);
  const slug = parts[1] && parts[1] !== 'index.html' ? decodeURIComponent(parts[1]) : null;
  const assetResponse = await env.ASSETS.fetch(new URL('/produkt/index.html', request.url));

  if (!slug) {
    return injectSeoIntoHtml(assetResponse, {
      title: `Produkt | ${SITE_NAME}`,
      description: `Köp inredning och mattor online hos ${SITE_NAME}.`,
      canonical: `${BASE_URL}/alla-produkter/`,
      noindex: true
    }, 404);
  }

  const { url: supabaseUrl, key: supabaseKey } = getSupabaseConfig(env);
  const endpoint = new URL(`${supabaseUrl}/rest/v1/products`);
  endpoint.searchParams.set('select', '*');
  endpoint.searchParams.set('slug', `eq.${slug}`);
  endpoint.searchParams.set('active', 'eq.true');

  const { data: rows } = await fetchJson(endpoint.toString(), supabaseKey);
  const product = Array.isArray(rows) && rows[0] ? rows[0] : null;

  if (!product) {
    return injectSeoIntoHtml(assetResponse, {
      title: `Produkten hittades inte | ${SITE_NAME}`,
      description: `Den begärda produkten kunde inte hittas hos ${SITE_NAME}.`,
      canonical: `${BASE_URL}/produkt/${encodeURIComponent(slug)}`,
      noindex: true
    }, 404);
  }

  const canonicalUrl = product.canonical_url
    ? String(product.canonical_url).trim()
    : `${BASE_URL}/produkt/${encodeURIComponent(product.slug)}`;

  const cleanDesc = product.seo_description || stripHtml(product.description).slice(0, 160);
  const title = product.seo_title || `${product.name} | ${SITE_NAME}`;

  // Görsel listesi: önce product.images, boşsa og_image, o da yoksa varyasyon görsellerine bak
  let imagesList = Array.isArray(product.images)
    ? product.images.map((u) => String(u || '').trim()).filter(Boolean)
    : [];

  if (imagesList.length === 0 && product.og_image) {
    imagesList = [String(product.og_image).trim()];
  }

  if (imagesList.length === 0 && product.id) {
    const varEndpoint = new URL(`${supabaseUrl}/rest/v1/product_variants`);
    varEndpoint.searchParams.set('select', 'variant_image,variant_images');
    varEndpoint.searchParams.set('product_id', `eq.${product.id}`);
    const { data: varRows } = await fetchJson(varEndpoint.toString(), supabaseKey);
    if (Array.isArray(varRows)) {
      const collected = [];
      for (const v of varRows) {
        if (Array.isArray(v.variant_images)) {
          v.variant_images.forEach((u) => {
            if (u && String(u).trim()) collected.push(String(u).trim());
          });
        }
        if (v.variant_image && String(v.variant_image).trim()) {
          collected.push(String(v.variant_image).trim());
        }
      }
      imagesList = Array.from(new Set(collected));
    }
  }

  const ogImage = product.og_image || imagesList[0] || '';
  const price = product.discount_price || product.base_price || 0;
  const priceValidUntil = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: imagesList,
    description: cleanDesc,
    sku: String(product.sku || product.id),
    brand: { '@type': 'Brand', name: SITE_NAME },
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'SEK',
      price: String(price),
      priceValidUntil,
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: SITE_NAME },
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
            minValue: 2,
            maxValue: 7,
            unitCode: 'DAY'
          }
        }
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'SE',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 14,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn'
      }
    }
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Hem', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: product.name, item: canonicalUrl }
    ]
  };

  return injectSeoIntoHtml(assetResponse, {
    title,
    description: cleanDesc,
    canonical: canonicalUrl,
    ogType: 'product',
    ogImage,
    noindex: Boolean(product.noindex),
    jsonLdObjects: [productSchema, breadcrumbSchema]
  });
}

async function handleCategoryRequest(request, env, url, categorySlug) {
  const assetResponse = await resolveCategoryAsset(request, env, categorySlug);
  const subCategory = url.searchParams.get('kategori');
  const hasFilterParams = Array.from(url.searchParams.keys()).some((k) => k !== 'kategori');

  const { url: supabaseUrl, key: supabaseKey } = getSupabaseConfig(env);
  const seoEndpoint = new URL(`${supabaseUrl}/rest/v1/seo_content`);
  seoEndpoint.searchParams.set('select', '*');
  seoEndpoint.searchParams.set('page_slug', `eq.${categorySlug}`);
  seoEndpoint.searchParams.set('active', 'eq.true');

  const { data: seoRows } = await fetchJson(seoEndpoint.toString(), supabaseKey);
  const seoItem = Array.isArray(seoRows) && seoRows[0] ? seoRows[0] : null;

  const fallbackMeta = DEFAULT_CATEGORY_META[categorySlug] || {
    title: `${categorySlug.replace(/-/g, ' ')} | ${SITE_NAME}`,
    description: `Köp ${categorySlug.replace(/-/g, ' ')} online hos ${SITE_NAME}.`
  };

  const baseCanonical = seoItem?.canonical_url
    ? String(seoItem.canonical_url).trim()
    : `${BASE_URL}/${encodeURIComponent(categorySlug)}/`;

  const title = seoItem?.title || fallbackMeta.title;
  const description = seoItem?.meta_description || fallbackMeta.description;
  const ogImage = seoItem?.og_image || '';
  const shouldNoindex = Boolean(seoItem?.noindex || hasFilterParams || subCategory);

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': seoItem?.schema_type || 'CollectionPage',
    name: title,
    description,
    url: baseCanonical
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Hem', item: `${BASE_URL}/` },
      { '@type': 'ListItem', position: 2, name: title, item: baseCanonical }
    ]
  };

  return injectSeoIntoHtml(assetResponse, {
    title,
    description,
    canonical: baseCanonical,
    ogType: 'website',
    ogImage,
    noindex: shouldNoindex,
    jsonLdObjects: [collectionSchema, breadcrumbSchema]
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Apex domain -> www HTTPS 301
    if (url.hostname === 'dekorist.se' || url.protocol === 'http:') {
      url.hostname = PRIMARY_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.toString(), 301);
    }

    // 2. Tanımlı eski WordPress URL 301 yönlendirmeleri
    if (Object.prototype.hasOwnProperty.call(LEGACY_REDIRECTS, path)) {
      const target = LEGACY_REDIRECTS[path];
      const targetUrl = target.startsWith('http') ? target : `${BASE_URL}${target}`;
      return Response.redirect(targetUrl, 301);
    }

    // 3. robots.txt & sitemap.xml
    if (path === '/robots.txt') {
      return new Response(getRobotsTxt(), {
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

    // 4. Statik dosyalar
    if (path.match(/\.(css|js|png|jpg|jpeg|webp|gif|svg|ico|woff|woff2|ttf|eot|xml|txt|json)$/i)) {
      return env.ASSETS.fetch(request);
    }

    // 5. Statik sayfalarda trailing slash zorunluluğu (301)
    if (STATIC_TRAILING_SLASH_PATHS.includes(path)) {
      url.pathname = `${path}/`;
      return Response.redirect(url.toString(), 301);
    }

    // 6. Noindex tutulacak işlem/favori sayfaları
    if (isNoindexPath(path)) {
      const res = await env.ASSETS.fetch(request);
      const headers = new Headers(res.headers);
      headers.set('X-Robots-Tag', 'noindex, nofollow');
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    }

    // 7. Ürün sayfaları (/produkt/<slug>)
    if (path.startsWith('/produkt/') && path !== '/produkt/' && path !== '/produkt/index.html') {
      return handleProductRequest(request, env, path);
    }

    // 8. Kategori yolları
    const cleanParts = path.split('/').filter(Boolean);
    const firstSegment = cleanParts[0] || '';
    if (firstSegment && MAIN_CATEGORY_SLUGS.includes(firstSegment)) {
      if (cleanParts.length === 1 && !path.endsWith('/')) {
        url.pathname = `${path}/`;
        return Response.redirect(url.toString(), 301);
      }
      return handleCategoryRequest(request, env, url, firstSegment);
    }

    return env.ASSETS.fetch(request);
  }
};
''')
print('Saved worker_source.js')

