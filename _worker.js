// ============================================================
// DEKORIST.SE - CLOUDFLARE WORKER (SEO + REDIRECTS + SITEMAP)
// ============================================================

const SUPABASE_URL = "https://mowyhsssmpjrwxzvelax.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1vd3loc3NzbXBqcnd4enZlbGF4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxNTAyODUsImV4cCI6MjA5ODcyNjI4NX0.I6588HFeFQCW7Udzb8ved0erCsLORyNrukXkeKA-O9s";
const SITE_ORIGIN = "https://www.dekorist.se";

const STATIC_301_MAP = {
    "/vardagsrum/soffor/": "/soffor/",
    "/vardagsrum/soffor": "/soffor/",
    "/vardagsrum/bord-stolar/": "/bord-stolar/",
    "/vardagsrum/bord-stolar": "/bord-stolar/",
    "/vardagsrum/": "/",
    "/vardagsrum": "/",
    "/produkt/spegel-med-hylla-svart-60x80-cm/": "/produkt/spegel-med-hylla-svart-60x80-cm",
    "/produkt/spegel-med-hylla-svart-60x80-cm": "/produkt/spegel-med-hylla-svart-60x80-cm",
    "/produkt/spegel-med-hylla-svart-80x100-cm/": "/produkt/spegel-med-hylla-svart-80x100-cm",
    "/produkt/spegel-med-hylla-svart-80x100-cm": "/produkt/spegel-med-hylla-svart-80x100-cm"
};

const CATEGORY_CONFIG = {
    "mattor": {
        templatePath: "/mattor/index.html",
        defaultTitle: "Mattor Online | Köp Stilrena Mattor – DEKORIST",
        defaultDescription: "Utforska vårt breda sortiment av moderna och klassiska mattor. Fri frakt och snabb leverans i hela Sverige."
    },
    "metervara": {
        templatePath: "/mattor/index.html",
        defaultTitle: "Metervara Matta Online | Beställ på Mått – DEKORIST",
        defaultDescription: "Köp mattor på metervara efter dina exakta mått. Hög kvalitet och snabb leverans från DEKORIST."
    },
    "gangmattor": {
        templatePath: "/mattor/index.html",
        defaultTitle: "Gångmattor Online | Smala & Praktiska Mattor – DEKORIST",
        defaultDescription: "Stilrena gångmattor för hall, kök och korridor. Hitta rätt längd och färg hos DEKORIST."
    },
    "badrumsmattor": {
        templatePath: "/mattor/index.html",
        defaultTitle: "Badrumsmattor Online | Mjuka & Snabbtorkande Mattor – DEKORIST",
        defaultDescription: "Sköna och slitstarka badrumsmattor i flera färger och storlekar hos DEKORIST."
    },
    "gardiner": {
        templatePath: "/gardiner/index.html",
        defaultTitle: "Gardiner Online | Måttbeställda & Färdiga Gardiner – DEKORIST",
        defaultDescription: "Skapa rätt känsla i hemmet med eleganta gardiner och måttanpassade lösningar från DEKORIST."
    },
    "soffor": {
        templatePath: "/soffor/index.html",
        defaultTitle: "Soffor Online | Stilrena & Bekväma Soffor – DEKORIST",
        defaultDescription: "Upptäck bekväma och moderna soffor för vardagsrummet hos DEKORIST."
    },
    "bord-stolar": {
        templatePath: "/bord-stolar/index.html",
        defaultTitle: "Bord & Stolar Online | Matbord, Soffbord & Stolar – DEKORIST",
        defaultDescription: "Snygga bord och stolar i skandinavisk design för hem och matplats hos DEKORIST."
    },
    "erbjdande": {
        templatePath: "/erbjdande/index.html",
        defaultTitle: " e rbjudande | Fynda Mattor, Gardiner & Inredning – DEKORIST",
        defaultDescription: "Ta del av aktuella kampanjer och rabatterade priser på utvalda produkter hos DEKORIST."
    }
};

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        let pathname = url.pathname;

        const lowerPath = pathname.toLowerCase();
        if (STATIC_301_MAP[lowerPath]) {
            const target = STATIC_301_MAP[lowerPath];
            return Response.redirect(`${SITE_ORIGIN}${target}${url.search}`, 301);
        }

        if (pathname === "/sitemap.xml") {
            return handleSitemap(request, env);
        }
        if (pathname === "/robots.txt") {
            return handleRobots();
        }

        const cleanPath = pathname.replace(/\/+$/, "") || "/";
        const segments = cleanPath.split("/").filter(Boolean);

        // /produkt/<slug>
        if (segments.length === 2 && segments[0] === "produkt") {
            const slug = decodeURIComponent(segments[1]);
            if (slug && slug !== "index.html") {
                return handleProductPage(request, env, slug, url);
            }
        }

        // /<kategori>/ eller /<kategori>/<underkategori>/
        if (segments.length >= 1 && segments.length <= 2) {
            const topSlug = segments[0].toLowerCase();
            const subSlug = segments.length === 2 ? segments[1].toLowerCase() : null;

            if (CATEGORY_CONFIG[topSlug]) {
                return handleCategoryPage(request, env, topSlug, subSlug, url);
            }
        }

        return env.ASSETS.fetch(request);
    }
};

async function handleProductPage(request, env, slug, url) {
    const templateUrl = new URL("/produkt/index.html", url.origin);
    const assetResponse = await env.ASSETS.fetch(new Request(templateUrl.toString(), request));

    if (!assetResponse.ok) {
        return assetResponse;
    }

    let html = await assetResponse.text();
    const product = await fetchProductBySlug(slug);

    if (!product) {
        return new Response(html, {
            status: assetResponse.status,
            headers: {
                "content-type": "text/html; charset=utf-8",
                "cache-control": "public, max-age=300"
            }
        });
    }

    const variants = await fetchVariantsByProductId(product.id);
    const seoData = buildProductSeoPayload(product, variants, url.pathname);
    html = injectHeadSeo(html, seoData);

    return new Response(html, {
        status: 200,
        headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=600, s-maxage=3600"
        }
    });
}

async function handleCategoryPage(request, env, topSlug, subSlug, url) {
    const config = CATEGORY_CONFIG[topSlug];
    const templateUrl = new URL(config.templatePath, url.origin);
    const assetResponse = await env.ASSETS.fetch(new Request(templateUrl.toString(), request));

    if (!assetResponse.ok) {
        return assetResponse;
    }

    let html = await assetResponse.text();
    const seoRecord = await fetchCategorySeo(topSlug, subSlug);

    const isSub = Boolean(subSlug);
    const fallbackTitle = isSub
        ? `${formatSlugTitle(subSlug)} – ${formatSlugTitle(topSlug)} | DEKORIST`
        : config.defaultTitle;
    const fallbackDesc = isSub
        ? `Utforska ${formatSlugTitle(subSlug).toLowerCase()} inom ${formatSlugTitle(topSlug).toLowerCase()} hos DEKORIST.`
        : config.defaultDescription;

    const title = (seoRecord && seoRecord.seo_title) ? seoRecord.seo_title.trim() : fallbackTitle;
    const description = (seoRecord && seoRecord.seo_description) ? seoRecord.seo_description.trim() : fallbackDesc;
    const canonicalPath = isSub ? `/${topSlug}/${subSlug}/` : `/${topSlug}/`;
    const canonicalUrl = normalizeCanonicalUrl(seoRecord?.canonical_url, canonicalPath);
    const ogImage = (seoRecord && seoRecord.og_image) ? seoRecord.og_image.trim() : `${SITE_ORIGIN}/assets/og-default.jpg`;
    const noindex = Boolean(seoRecord && seoRecord.noindex === true);

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": isSub
            ? [
                { "@type": "ListItem", "position": 1, "name": "Hem", "item": `${SITE_ORIGIN}/` },
                { "@type": "ListItem", "position": 2, "name": formatSlugTitle(topSlug), "item": `${SITE_ORIGIN}/${topSlug}/` },
                { "@type": "ListItem", "position": 3, "name": formatSlugTitle(subSlug), "item": canonicalUrl }
            ]
            : [
                { "@type": "ListItem", "position": 1, "name": "Hem", "item": `${SITE_ORIGIN}/` },
                { "@type": "ListItem", "position": 2, "name": formatSlugTitle(topSlug), "item": canonicalUrl }
            ]
    };

    html = injectHeadSeo(html, {
        title,
        description,
        canonicalUrl,
        ogImage,
        ogType: "website",
        noindex,
        jsonLd: [breadcrumbSchema]
    });

    return new Response(html, {
        status: 200,
        headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=600, s-maxage=3600"
        }
    });
}

async function fetchProductBySlug(slug) {
    try {
        const endpoint = `${SUPABASE_URL}/rest/v1/products?slug=eq.${encodeURIComponent(slug)}&active=eq.true&select=*&limit=1`;
        const res = await fetch(endpoint, {
            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
            }
        });
        if (!res.ok) return null;
        const rows = await res.json();
        return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    } catch (e) {
        return null;
    }
}

async function fetchVariantsByProductId(productId) {
    try {
        const endpoint = `${SUPABASE_URL}/rest/v1/product_variants?product_id=eq.${encodeURIComponent(productId)}&select=*`;
        const res = await fetch(endpoint, {
            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
            }
        });
        if (!res.ok) return [];
        const rows = await res.json();
        return Array.isArray(rows) ? rows : [];
    } catch (e) {
        return [];
    }
}

async function fetchCategorySeo(topSlug, subSlug) {
    try {
        const targetSlug = subSlug ? `${topSlug}/${subSlug}` : topSlug;
        const endpoint = `${SUPABASE_URL}/rest/v1/seo_content?page_slug=eq.${encodeURIComponent(targetSlug)}&select=*&limit=1`;
        const res = await fetch(endpoint, {
            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
            }
        });
        if (!res.ok) return null;
        const rows = await res.json();
        return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
    } catch (e) {
        return null;
    }
}

function buildProductSeoPayload(product, variants, requestPathname) {
    const productName = String(product.name || "Produkt").trim();
    const seoTitle = String(product.seo_title || "").trim() || `${productName} | DEKORIST`;

    const plainDesc = String(product.description || "")
        .replace(/<[^>]*>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    const seoDescription = String(product.seo_description || "").trim()
        || (plainDesc ? plainDesc.slice(0, 158) : `Köp ${productName} online hos DEKORIST.`);

    const slug = String(product.slug || "").trim();
    const fallbackPath = slug ? `/produkt/${slug}` : requestPathname;
    const canonicalUrl = normalizeCanonicalUrl(product.canonical_url, fallbackPath);

    const variantImages = [];
    (variants || []).forEach(v => {
        if (Array.isArray(v.variant_images)) {
            v.variant_images.forEach(img => {
                if (typeof img === "string" && img.trim()) variantImages.push(img.trim());
            });
        } else if (typeof v.variant_images === "string" && v.variant_images.trim()) {
            v.variant_images.split(",").forEach(part => {
                if (part.trim()) variantImages.push(part.trim());
            });
        }
        if (typeof v.variant_image === "string" && v.variant_image.trim()) {
            v.variant_image.split(",").forEach(part => {
                if (part.trim()) variantImages.push(part.trim());
            });
        }
    });

    const mainImages = Array.isArray(product.images)
        ? product.images.map(u => String(u || "").trim()).filter(Boolean)
        : [];

    const allImages = [...new Set([
        ...(String(product.og_image || "").trim() ? [String(product.og_image || "").trim()] : []),
        ...mainImages,
        ...variantImages
    ])];

    const ogImage = allImages[0] || `${SITE_ORIGIN}/assets/og-default.jpg`;

    const prices = [];
    const baseNum = Number(product.base_price || 0);
    const discNum = Number(product.discount_price || 0);
    if (discNum > 0 && (baseNum <= 0 || discNum < baseNum)) prices.push(discNum);
    else if (baseNum > 0) prices.push(baseNum);

    (variants || []).forEach(v => {
        const vp = Number(v.price || 0);
        const vdp = Number(v.discount_price || 0);
        if (vdp > 0 && (vp <= 0 || vdp < vp)) prices.push(vdp);
        else if (vp > 0) prices.push(vp);
    });

    const effectivePrice = prices.length > 0 ? Math.min(...prices) : 0;
    const hasStock = (variants || []).length > 0
        ? (variants || []).some(v => Number(v.stock || 0) > 0)
        : (product.stock_status !== "out_of_stock" && (product.manage_stock === false || Number(product.stock ?? 10) > 0));

    const productSchema = {
        "@context": "https://schema.org",
        "@type": "Product",
        "name": productName,
        "description": seoDescription,
        "image": allImages,
        "sku": (variants && variants[0] && variants[0].sku) || product.sku || String(product.id || ""),
        "brand": {
            "@type": "Brand",
            "name": "DEKORIST"
        },
        "offers": {
            "@type": "Offer",
            "url": canonicalUrl,
            "priceCurrency": "SEK",
            "price": effectivePrice,
            "availability": hasStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        }
    };

    const cats = Array.isArray(product.categories) ? product.categories : [];
    const primaryCat = cats[0] ? String(cats[0]).trim() : "";

    const breadcrumbItems = [
        { "@type": "ListItem", "position": 1, "name": "Hem", "item": `${SITE_ORIGIN}/` }
    ];
    if (primaryCat) {
        breadcrumbItems.push({
            "@type": "ListItem",
            "position": 2,
            "name": formatSlugTitle(primaryCat),
            "item": `${SITE_ORIGIN}/${primaryCat}/`
        });
    }
    breadcrumbItems.push({
        "@type": "ListItem",
        "position": breadcrumbItems.length + 1,
        "name": productName,
        "item": canonicalUrl
    });

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": breadcrumbItems
    };

    const isNoindex = Boolean(
        product.noindex === true ||
        String(product.noindex || "").toLowerCase() === "true"
    );

    return {
        title: seoTitle,
        description: seoDescription,
        canonicalUrl,
        ogImage,
        ogType: "product",
        noindex: isNoindex,
        jsonLd: [productSchema, breadcrumbSchema]
    };
}

function injectHeadSeo(html, { title, description, canonicalUrl, ogImage, ogType = "website", noindex = false, jsonLd = [] }) {
    const robotsContent = noindex ? "noindex, nofollow" : "index, follow";
    const schemaScript = jsonLd.length > 0
        ? `\n<script type="application/ld+json" data-worker-seo="true">${JSON.stringify(jsonLd)}</script>`
        : "";

    const seoBlock = [
        `<title>${escapeHtml(title)}</title>`,
        `<meta name="description" content="${escapeAttr(description)}">`,
        `<meta name="robots" content="${robotsContent}">`,
        `<link rel="canonical" href="${escapeAttr(canonicalUrl)}">`,
        `<meta property="og:type" content="${escapeAttr(ogType)}">`,
        `<meta property="og:site_name" content="DEKORIST">`,
        `<meta property="og:title" content="${escapeAttr(title)}">`,
        `<meta property="og:description" content="${escapeAttr(description)}">`,
        `<meta property="og:url" content="${escapeAttr(canonicalUrl)}">`,
        ogImage ? `<meta property="og:image" content="${escapeAttr(ogImage)}">` : "",
        `<meta name="twitter:card" content="${ogImage ? "summary_large_image" : "summary"}">`,
        `<meta name="twitter:title" content="${escapeAttr(title)}">`,
        `<meta name="twitter:description" content="${escapeAttr(description)}">`,
        ogImage ? `<meta name="twitter:image" content="${escapeAttr(ogImage)}">` : "",
        schemaScript
    ].filter(Boolean).join("\n");

    let cleanedHtml = html
        .replace(/<title>[\s\S]*?<\/title>/i, "")
        .replace(/<meta\s+name=["']description["'][^>]*>/gi, "")
        .replace(/<meta\s+name=["']robots["'][^>]*>/gi, "")
        .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "")
        .replace(/<meta\s+property=["']og:[^"']+["'][^>]*>/gi, "")
        .replace(/<meta\s+name=["']twitter:[^"']+["'][^>]*>/gi, "");

    if (/<head[^>]*>/i.test(cleanedHtml)) {
        return cleanedHtml.replace(/<head([^>]*)>/i, `<head$1>\n${seoBlock}`);
    }
    return seoBlock + "\n" + cleanedHtml;
}

async function handleSitemap(request, env) {
    const urls = [
        { loc: `${SITE_ORIGIN}/`, priority: "1.0", changefreq: "daily" },
        ...Object.keys(CATEGORY_CONFIG).map(slug => ({
            loc: `${SITE_ORIGIN}/${slug}/`,
            priority: "0.9",
            changefreq: "daily"
        }))
    ];

    try {
        const endpoint = `${SUPABASE_URL}/rest/v1/products?active=eq.true&select=slug,updated_at,noindex`;
        const res = await fetch(endpoint, {
            headers: {
                "apikey": SUPABASE_ANON_KEY,
                "Authorization": `Bearer ${SUPABASE_ANON_KEY}`
            }
        });
        if (res.ok) {
            const products = await res.json();
            (products || []).forEach(p => {
                if (!p.slug || p.noindex === true) return;
                urls.push({
                    loc: `${SITE_ORIGIN}/produkt/${p.slug}`,
                    lastmod: p.updated_at ? String(p.updated_at).slice(0, 10) : undefined,
                    priority: "0.8",
                    changefreq: "weekly"
                });
            });
        }
    } catch (e) {}

    const xmlItems = urls.map(item => [
        "  <url>",
        `    <loc>${escapeHtml(item.loc)}</loc>`,
        item.lastmod ? `    <lastmod>${item.lastmod}</lastmod>` : "",
        `    <changefreq>${item.changefreq}</changefreq>`,
        `    <priority>${item.priority}</priority>`,
        "  </url>"
    ].filter(Boolean).join("\n")).join("\n");

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlItems}\n</urlset>`;

    return new Response(xml, {
        status: 200,
        headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600"
        }
    });
}

function handleRobots() {
    const content = [
        "User-agent: *",
        "Allow: /",
        "Disallow: /admin/",
        "Disallow: /checkout/",
        `Sitemap: ${SITE_ORIGIN}/sitemap.xml`
    ].join("\n");

    return new Response(content, {
        status: 200,
        headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "public, max-age=86400"
        }
    });
}

function normalizeCanonicalUrl(rawCanonical, fallbackPath) {
    const cleanFallback = String(fallbackPath || "/").startsWith("/")
        ? String(fallbackPath || "/")
        : "/" + String(fallbackPath || "");
    const fallbackUrl = `${SITE_ORIGIN}${cleanFallback}`;

    if (!rawCanonical || !String(rawCanonical).trim()) {
        return fallbackUrl;
    }

    const trimmed = String(rawCanonical).trim();
    try {
        const parsed = trimmed.startsWith("http")
            ? new URL(trimmed)
            : new URL(trimmed.startsWith("/") ? trimmed : "/" + trimmed, SITE_ORIGIN);

        if (parsed.hostname === "dekorist.se" || parsed.hostname === "www.dekorist.se") {
            parsed.protocol = "https:";
            parsed.hostname = "www.dekorist.se";
        }
        return `${parsed.origin}${parsed.pathname}${parsed.search}`;
    } catch (e) {
        return fallbackUrl;
    }
}

function formatSlugTitle(slug) {
    return String(slug || "")
        .split("-")
        .filter(Boolean)
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");
}

function escapeHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function escapeAttr(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}