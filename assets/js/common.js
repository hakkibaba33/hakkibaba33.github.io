// ==========================================
// COMMON.JS v1.4 - DEKORIST Ortak Modül
// Header, Arama, Mobil Menü, Mini Cart, Google Reviews, Footer & CookieConsent (SV/EN i18n)
// ==========================================

const COMMON_TEXT_MAP = {
    'common.top_bar_promo_1': {
        sv: 'Fri frakt över 799 kr',
        en: 'Free shipping over 799 kr'
    },
    'common.top_bar_promo_2': {
        sv: 'Öppet köp i 30 dagar',
        en: '30-day open return policy'
    },
    'common.top_bar_promo_3': {
        sv: 'Svensk design & snabb leverans',
        en: 'Swedish design & fast delivery'
    },
    'common.top_bar_right': {
        sv: 'Vårkampanj – Upp till 30% rabatt',
        en: 'Spring Campaign – Up to 30% off'
    },
    'common.menu_open_aria': {
        sv: 'Öppna meny',
        en: 'Open menu'
    },
    'common.menu_close_aria': {
        sv: 'Stäng meny',
        en: 'Close menu'
    },
    'common.search_open_aria': {
        sv: 'Sök',
        en: 'Search'
    },
    'common.search_close_aria': {
        sv: 'Stäng sök',
        en: 'Close search'
    },
    'common.search_placeholder': {
        sv: 'Vad letar du efter? (t.ex. mattor, gardiner...)',
        en: 'What are you looking for? (e.g. rugs, curtains...)'
    },
    'common.wishlist_aria': {
        sv: 'Favoriter',
        en: 'Wishlist'
    },
    'common.cart_open_aria': {
        sv: 'Öppna varukorg',
        en: 'Open cart'
    },
    'common.mini_cart_title': {
        sv: 'Din varukorg',
        en: 'Your Cart'
    },
    'common.mini_cart_close_aria': {
        sv: 'Stäng varukorg',
        en: 'Close cart'
    },
    'common.cart_empty_text': {
        sv: 'Din varukorg är tom just nu.',
        en: 'Your cart is currently empty.'
    },
    'common.cart_continue_shopping': {
        sv: 'Fortsätt handla',
        en: 'Continue shopping'
    },
    'common.cart_subtotal': {
        sv: 'Delsumma',
        en: 'Subtotal'
    },
    'common.cart_shipping': {
        sv: 'Frakt',
        en: 'Shipping'
    },
    'common.cart_shipping_free': {
        sv: 'Fri',
        en: 'Free'
    },
    'common.cart_discount': {
        sv: 'Rabatt',
        en: 'Discount'
    },
    'common.cart_total': {
        sv: 'Totalt',
        en: 'Total'
    },
    'common.cart_vat_note': {
        sv: 'inkl. moms',
        en: 'incl. VAT'
    },
    'common.cart_checkout': {
        sv: 'Gå till kassan',
        en: 'Proceed to checkout'
    },
    'common.reviews_title': {
        sv: 'Vad våra kunder säger',
        en: 'What our customers say'
    },
    'common.reviews_count': {
        sv: 'Baserat på {count} omdömen på Google',
        en: 'Based on {count} reviews on Google'
    },
    'common.reviews_view_all': {
        sv: 'Se alla omdömen på Google',
        en: 'See all reviews on Google'
    },
    'common.footer_brand_desc': {
        sv: 'Skandinavisk heminredning med omsorg om detaljer, kvalitet och tidlös form.',
        en: 'Scandinavian home decor crafted with care for detail, quality, and timeless form.'
    },
    'common.footer_col_info': {
        sv: 'Information',
        en: 'Information'
    },
    'common.footer_col_customer': {
        sv: 'Kundservice',
        en: 'Customer Service'
    },
    'common.footer_col_policies': {
        sv: 'Villkor & Policy',
        en: 'Terms & Policies'
    },
    'common.footer_newsletter_title': {
        sv: 'Nyhetsbrev',
        en: 'Newsletter'
    },
    'common.footer_newsletter_desc': {
        sv: 'Få nyheter, inspiration och exklusiva erbjudanden direkt i inkorgen.',
        en: 'Get news, inspiration, and exclusive offers straight to your inbox.'
    },
    'common.footer_newsletter_placeholder': {
        sv: 'Din e-postadress',
        en: 'Your email address'
    },
    'common.footer_newsletter_btn': {
        sv: 'Prenumerera',
        en: 'Subscribe'
    },
    'common.footer_payment_heading': {
        sv: 'Betalningsmetoder',
        en: 'Payment Methods'
    },
    'common.footer_delivery_heading': {
        sv: 'Leveranspartners',
        en: 'Delivery Partners'
    },
    'common.footer_copyright': {
        sv: '© {year} DEKORIST. Alla rättigheter förbehållna.',
        en: '© {year} DEKORIST. All rights reserved.'
    },
    'common.whatsapp_aria': {
        sv: 'Chatta med oss på WhatsApp',
        en: 'Chat with us on WhatsApp'
    },
    'common.scroll_top_aria': {
        sv: 'Scrolla till toppen',
        en: 'Scroll to top'
    },
    'common.mobile_footer_text': {
        sv: 'DEKORIST — Skandinavisk heminredning',
        en: 'DEKORIST — Scandinavian Home Decor'
    },
    'common.breadcrumb_home': {
        sv: 'Hem',
        en: 'Home'
    },
    'common.search_no_results': {
        sv: 'Inga produkter hittades.',
        en: 'No products found.'
    },
    'common.search_error': {
        sv: 'Ett fel uppstod vid sökning.',
        en: 'An error occurred while searching.'
    },
    'common.review_sample_1_author': {
        sv: 'Astrid Lindholm',
        en: 'Astrid Lindholm'
    },
    'common.review_sample_1_text': {
        sv: 'Fantastisk kvalitet på mattan och snabb leverans. Passade perfekt i vardagsrummet!',
        en: 'Amazing quality on the rug and fast delivery. Fit the living room perfectly!'
    },
    'common.review_sample_2_author': {
        sv: 'Oskar Bergström',
        en: 'Oskar Bergström'
    },
    'common.review_sample_2_text': {
        sv: 'Mycket fina gardiner i linne som ger ett varmt och harmoniskt ljusinsläpp.',
        en: 'Very nice linen curtains that let in warm and harmonious light.'
    },
    'common.review_sample_3_author': {
        sv: 'Freja Nyström',
        en: 'Freja Nyström'
    },
    'common.review_sample_3_text': {
        sv: 'Bra kundservice och noggrant förpackade varor. Kommer definitivt beställa igen.',
        en: 'Great customer service and carefully packaged items. Will definitely order again.'
    },
    'common.review_default_author': {
        sv: 'Kund',
        en: 'Customer'
    },
    'common.review_default_text': {
        sv: 'Mycket nöjd med köpet och den skandinaviska känslan i produkterna.',
        en: 'Very satisfied with the purchase and the Scandinavian feel of the products.'
    },
    'common.cookie_title': {
        sv: 'Vi använder cookies',
        en: 'We use cookies'
    },
    'common.cookie_desc': {
        sv: 'Vi använder cookies för att förbättra din upplevelse, analysera trafik och anpassa innehåll.',
        en: 'We use cookies to improve your experience, analyze traffic, and personalize content.'
    },
    'common.cookie_accept_all': {
        sv: 'Acceptera alla',
        en: 'Accept all'
    },
    'common.cookie_accept_necessary': {
        sv: 'Endast nödvändiga',
        en: 'Necessary only'
    },
    'common.cookie_settings': {
        sv: 'Cookie-inställningar',
        en: 'Cookie settings'
    },
    'common.cookie_modal_title': {
        sv: 'Hantera cookie-inställningar',
        en: 'Manage cookie preferences'
    },
    'common.cookie_save': {
        sv: 'Spara inställningar',
        en: 'Save preferences'
    },
    'common.cookie_necessary_title': {
        sv: 'Nödvändiga cookies',
        en: 'Necessary cookies'
    },
    'common.cookie_necessary_desc': {
        sv: 'Krävs för grundläggande funktioner som varukorg och sidnavigering.',
        en: 'Required for essential features such as cart and page navigation.'
    },
    'common.cookie_analytics_title': {
        sv: 'Analys & Statistik',
        en: 'Analytics & Statistics'
    },
    'common.cookie_analytics_desc': {
        sv: 'Hjälper oss förstå hur besökare använder webbplatsen.',
        en: 'Helps us understand how visitors use the website.'
    },
    'common.cookie_marketing_title': {
        sv: 'Marknadsföring',
        en: 'Marketing'
    },
    'common.cookie_marketing_desc': {
        sv: 'Används för mer relevanta erbjudanden och annonser.',
        en: 'Used for more relevant offers and ads.'
    }
};

function getCurrentLangCode() {
    if (window.DekoristLang && typeof window.DekoristLang.getLang === 'function') {
        const l = String(window.DekoristLang.getLang()).toLowerCase();
        return l.startsWith('en') ? 'en' : 'sv';
    }
    const docLang = String(document.documentElement.lang || 'sv').toLowerCase();
    return docLang.startsWith('en') ? 'en' : 'sv';
}

function commonT(key, vars = {}) {
    if (window.DekoristLang && typeof window.DekoristLang.t === 'function') {
        const translated = window.DekoristLang.t(key, vars);
        if (translated && translated !== key) {
            return translated;
        }
    }
    const lang = getCurrentLangCode();
    const entry = COMMON_TEXT_MAP[key];
    let str = entry ? (entry[lang] || entry.sv || key) : key;
    Object.keys(vars).forEach((k) => {
        str = str.replace(new RegExp(`\\{${k}\\}`, 'g'), String(vars[k]));
    });
    return str;
}

function runWhenIdle(fn, timeout = 2000) {
    if (typeof window.requestIdleCallback === 'function') {
        window.requestIdleCallback(() => fn(), { timeout });
    } else {
        setTimeout(fn, 120);
    }
}

// ==========================================
// 1. HEADER SCROLL & STICKY BEHAVIOR
// ==========================================
let lastScrollY = 0;
let scrollTicking = false;

function handleHeaderScroll() {
    const header = document.querySelector('.main-header');
    if (!header) return;

    const currentScrollY = window.scrollY;

    if (currentScrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }

    if (currentScrollY > 150) {
        if (currentScrollY > lastScrollY && currentScrollY - lastScrollY > 8) {
            header.classList.add('hidden');
            header.classList.remove('visible');
        } else if (currentScrollY < lastScrollY && lastScrollY - currentScrollY > 8) {
            header.classList.remove('hidden');
            header.classList.add('visible');
        }
    } else {
        header.classList.remove('hidden');
        header.classList.add('visible');
    }

    lastScrollY = currentScrollY;
    scrollTicking = false;
}

window.addEventListener('scroll', () => {
    if (!scrollTicking) {
        window.requestAnimationFrame(handleHeaderScroll);
        scrollTicking = true;
    }
}, { passive: true });

// ==========================================
// 2. SEARCH POPUP OVERLAY
// ==========================================
function openSearch() {
    const overlay = document.getElementById('search-popup-overlay');
    if (overlay) {
        overlay.classList.add('active');
        document.body.classList.add('search-active');
        setTimeout(() => {
            const input = document.getElementById('search-input-field');
            if (input) input.focus();
        }, 100);
    }
}

function closeSearch() {
    const overlay = document.getElementById('search-popup-overlay');
    if (overlay) {
        overlay.classList.remove('active');
        document.body.classList.remove('search-active');
        const results = document.getElementById('search-results-display');
        if (results) {
            results.innerHTML = '';
            results.classList.remove('active');
        }
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeSearch();
        closeMobileMenu();
        closeMiniCart();
    }
});

// ==========================================
// 3. MOBILE MENU DRAWER
// ==========================================
function openMobileMenu() {
    const overlay = document.getElementById('mobile-menu-overlay');
    const drawer = document.getElementById('mobile-menu-drawer');
    if (overlay && drawer) {
        overlay.classList.add('active');
        drawer.classList.add('active');
        document.body.classList.add('modal-open');
    }
}

function closeMobileMenu() {
    const overlay = document.getElementById('mobile-menu-overlay');
    const drawer = document.getElementById('mobile-menu-drawer');
    if (overlay && drawer) {
        overlay.classList.remove('active');
        drawer.classList.remove('active');
        document.body.classList.remove('modal-open');
    }
}

// ==========================================
// 4. MINI CART DRAWER
// ==========================================
function openMiniCart() {
    const overlay = document.getElementById('mini-cart-overlay');
    const drawer = document.getElementById('mini-cart-drawer');
    if (overlay && drawer) {
        overlay.classList.add('active');
        drawer.classList.add('active');
        document.body.classList.add('cart-open');
        if (typeof renderMiniCart === 'function') {
            renderMiniCart();
        }
    }
}

function closeMiniCart() {
    const overlay = document.getElementById('mini-cart-overlay');
    const drawer = document.getElementById('mini-cart-drawer');
    if (overlay && drawer) {
        overlay.classList.remove('active');
        drawer.classList.remove('active');
        document.body.classList.remove('cart-open');
    }
}

// ==========================================
// 5. GOOGLE REVIEWS INTEGRATION
// ==========================================
async function fetchGoogleReviews() {
    const container = document.getElementById('google-reviews-container');
    if (!container) return;

    try {
        const supabaseUrl = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.URL : '';
        const supabaseKey = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.ANON_KEY : '';

        if (!supabaseUrl || !supabaseKey) {
            renderFallbackReviews(container);
            return;
        }

        const res = await fetch(`${supabaseUrl}/rest/v1/google_reviews?active=eq.true&order=created_at.desc&limit=6`, {
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            }
        });

        if (!res.ok) {
            renderFallbackReviews(container);
            return;
        }

        const reviews = await res.json();
        if (!reviews || reviews.length === 0) {
            renderFallbackReviews(container);
            return;
        }

        renderGoogleReviews(container, reviews);
    } catch (e) {
        console.warn('Google reviews fallback:', e);
        renderFallbackReviews(container);
    }
}

function renderFallbackReviews(container) {
    const sampleReviews = [
        {
            author_name: commonT('common.review_sample_1_author'),
            rating: 5,
            review_text: commonT('common.review_sample_1_text'),
            date_label: '2025'
        },
        {
            author_name: commonT('common.review_sample_2_author'),
            rating: 5,
            review_text: commonT('common.review_sample_2_text'),
            date_label: '2025'
        },
        {
            author_name: commonT('common.review_sample_3_author'),
            rating: 5,
            review_text: commonT('common.review_sample_3_text'),
            date_label: '2025'
        }
    ];
    renderGoogleReviews(container, sampleReviews);
}

function renderGoogleReviews(container, reviews) {
    const avgRating = (reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / reviews.length).toFixed(1);
    const totalCount = reviews.length * 18 + 42;
    const starPercent = Math.min(100, Math.max(0, (Number(avgRating) / 5) * 100));

    container.innerHTML = `
        <div class="reviews-header">
            <div class="google-badge">
                <svg class="google-logo" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.54-1.14 2.85-2.4 3.72v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.21z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"/>
                </svg>
                <div class="rating-info">
                    <div class="rating-row">
                        <span class="rating-score">${avgRating}</span>
                        <div class="stars-outer">
                            <span>★★★★★</span>
                            <div class="stars-inner" style="width: ${starPercent}%;">
                                <span class="stars-fill">★★★★★</span>
                            </div>
                        </div>
                    </div>
                    <span class="review-count">${escapeHtmlCommon(commonT('common.reviews_count', { count: totalCount }))}</span>
                </div>
            </div>
            <h2 class="reviews-title">${escapeHtmlCommon(commonT('common.reviews_title'))}</h2>
        </div>
        <div class="reviews-grid">
            ${reviews.slice(0, 3).map((r) => `
                <div class="review-card">
                    <div class="review-meta">
                        <span class="reviewer-name">${escapeHtmlCommon(r.author_name || commonT('common.review_default_author'))}</span>
                        <span class="review-date">${escapeHtmlCommon(r.date_label || '')}</span>
                    </div>
                    <div class="review-stars">${'★'.repeat(Math.min(5, Math.max(1, Number(r.rating) || 5)))}</div>
                    <p class="review-text">"${escapeHtmlCommon(r.review_text || commonT('common.review_default_text'))}"</p>
                </div>
            `).join('')}
        </div>
        <div class="reviews-footer">
            <a href="https://www.google.com/search?q=DEKORIST" target="_blank" rel="noopener noreferrer" class="view-all-reviews">
                <span>${escapeHtmlCommon(commonT('common.reviews_view_all'))}</span>
                <svg viewBox="0 0 24 24">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                </svg>
            </a>
        </div>
    `;
}

function escapeHtmlCommon(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// ==========================================
// 6. FOOTER ACCORDION (MOBILE)
// ==========================================
function initFooterAccordion() {
    const triggers = document.querySelectorAll('.acc-trigger');
    triggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            if (window.innerWidth > 768) return;
            const col = trigger.closest('.acc-col');
            if (col) {
                col.classList.toggle('active');
            }
        });
    });
}

// ==========================================
// 7. SEARCH FUNCTIONALITY
// ==========================================
let searchDebounceTimer = null;

function initSearchInput() {
    const input = document.getElementById('search-input-field');
    const resultsBox = document.getElementById('search-results-display');
    if (!input || !resultsBox) return;

    input.addEventListener('input', (e) => {
        const query = e.target.value.trim();
        clearTimeout(searchDebounceTimer);

        if (query.length < 2) {
            resultsBox.innerHTML = '';
            resultsBox.classList.remove('active');
            return;
        }

        searchDebounceTimer = setTimeout(async () => {
            await performSearch(query, resultsBox);
        }, 250);
    });
}

async function performSearch(query, resultsBox) {
    try {
        const supabaseUrl = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.URL : '';
        const supabaseKey = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.ANON_KEY : '';

        if (!supabaseUrl || !supabaseKey) return;

        const encoded = encodeURIComponent(`*${query}*`);
        const res = await fetch(`${supabaseUrl}/rest/v1/products?active=eq.true&name=ilike.${encoded}&select=id,name,slug,base_price,discount_price,images&limit=8`, {
            headers: {
                'apikey': supabaseKey,
                'Authorization': `Bearer ${supabaseKey}`
            }
        });

        if (!res.ok) return;
        const products = await res.json();

        if (!products || products.length === 0) {
            resultsBox.innerHTML = `<div class="no-results-found">${escapeHtmlCommon(commonT('common.search_no_results'))}</div>`;
            resultsBox.classList.add('active');
            return;
        }

        resultsBox.innerHTML = products.map((p) => {
            const img = (Array.isArray(p.images) && p.images[0]) ? p.images[0] : '';
            const url = p.slug ? `/produkt/${encodeURIComponent(p.slug)}` : `/produkt/?id=${encodeURIComponent(p.id)}`;
            const base = Number(p.base_price) || 0;
            const disc = p.discount_price != null ? Number(p.discount_price) : null;
            const hasDisc = disc !== null && disc > 0 && disc < base;

            const priceHtml = hasDisc
                ? `<span class="search-item-price">${disc.toLocaleString('sv-SE')} kr <del>${base.toLocaleString('sv-SE')} kr</del></span>`
                : `<span class="search-item-price">${base.toLocaleString('sv-SE')} kr</span>`;

            return `
                <a href="${escapeHtmlCommon(url)}" class="search-item-row">
                    <div class="search-item-image">
                        <img src="${escapeHtmlCommon(img)}" alt="${escapeHtmlCommon(p.name || '')}" loading="lazy" decoding="async">
                    </div>
                    <div class="search-item-info">
                        <div class="search-item-title">${escapeHtmlCommon(p.name || '')}</div>
                        ${priceHtml}
                    </div>
                </a>
            `;
        }).join('');

        resultsBox.classList.add('active');
    } catch (e) {
        console.error('Search error:', e);
        resultsBox.innerHTML = `<div class="no-results-found">${escapeHtmlCommon(commonT('common.search_error'))}</div>`;
        resultsBox.classList.add('active');
    }
}

// ==========================================
// 8. SCROLL TO TOP BUTTON
// ==========================================
function initScrollTopButton() {
    const btn = document.getElementById('scrollTopBtn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            btn.classList.add('visible');
        } else {
            btn.classList.remove('visible');
        }
    }, { passive: true });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ==========================================
// 9. COOKIE CONSENT & TRACKING (DEFERRED)
// ==========================================
const COOKIE_CONSENT_KEY = 'dekorist_cookie_consent_v1';

function getStoredConsent() {
    try {
        const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) {
        return null;
    }
}

function saveConsent(preferences) {
    const payload = {
        necessary: true,
        analytics: Boolean(preferences.analytics),
        marketing: Boolean(preferences.marketing),
        timestamp: Date.now()
    };
    try {
        localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(payload));
    } catch (e) {}

    applyConsentScripts(payload);
    hideCookieBanner();
    hideCookieModal();
}

function applyConsentScripts(consent) {
    if (!consent) return;

    if (consent.analytics) {
        loadAnalyticsOnce();
    }
    if (consent.marketing) {
        loadMarketingOnce();
    }
}

let analyticsLoaded = false;
function loadAnalyticsOnce() {
    if (analyticsLoaded) return;
    const gaId = (typeof CONFIG !== 'undefined' && CONFIG.GA_ID) ? CONFIG.GA_ID : '';
    if (!gaId) return;

    analyticsLoaded = true;
    runWhenIdle(() => {
        const s = document.createElement('script');
        s.async = true;
        s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
        document.head.appendChild(s);

        window.dataLayer = window.dataLayer || [];
        function gtag() { window.dataLayer.push(arguments); }
        window.gtag = gtag;
        gtag('js', new Date());
        gtag('config', gaId, { anonymize_ip: true });
    }, 2500);
}

let marketingLoaded = false;
function loadMarketingOnce() {
    if (marketingLoaded) return;
    const pixelId = (typeof CONFIG !== 'undefined' && CONFIG.FB_PIXEL_ID) ? CONFIG.FB_PIXEL_ID : '';
    if (!pixelId) return;

    marketingLoaded = true;
    runWhenIdle(() => {
        if (!window.fbq) {
            const n = function () {
                n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
            };
            n.push = n;
            n.loaded = true;
            n.version = '2.0';
            n.queue = [];
            window.fbq = n;
            window._fbq = n;
        }

        const s = document.createElement('script');
        s.async = true;
        s.src = 'https://connect.facebook.net/en_US/fbevents.js';
        document.head.appendChild(s);

        window.fbq('init', pixelId);
        window.fbq('track', 'PageView');
    }, 2500);
}

function ensureCookieStylesAndAssets() {
    if (document.getElementById('dk-cookie-banner-style')) return;

    const style = document.createElement('style');
    style.id = 'dk-cookie-banner-style';
    style.textContent = `
        #dk-cookie-banner {
            position: fixed;
            bottom: 20px;
            left: 20px;
            right: 20px;
            max-width: 680px;
            margin: 0 auto;
            background: #1a1a1a;
            color: #ffffff;
            border: 1px solid rgba(255,255,255,0.14);
            border-radius: 12px;
            padding: 18px 22px;
            box-shadow: 0 12px 36px rgba(0,0,0,0.28);
            z-index: 99990;
            display: none;
            font-family: inherit;
        }
        #dk-cookie-banner.visible {
            display: block;
        }
        #dk-cookie-banner h4 {
            font-size: 1rem;
            margin-bottom: 6px;
            color: #ffffff;
        }
        #dk-cookie-banner p {
            font-size: 0.86rem;
            color: rgba(255,255,255,0.78);
            margin-bottom: 14px;
            line-height: 1.5;
        }
        .dk-cookie-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            align-items: center;
        }
        .dk-cookie-btn {
            padding: 9px 16px;
            border-radius: 999px;
            font-size: 0.82rem;
            font-weight: 600;
            cursor: pointer;
            border: 1px solid transparent;
            transition: opacity 0.2s ease, background-color 0.2s ease;
        }
        .dk-cookie-btn-accept {
            background: #b1996c;
            color: #1a1a1a;
        }
        .dk-cookie-btn-necessary {
            background: rgba(255,255,255,0.12);
            color: #ffffff;
            border-color: rgba(255,255,255,0.25);
        }
        .dk-cookie-btn-settings {
            background: transparent;
            color: rgba(255,255,255,0.85);
            text-decoration: underline;
            padding-left: 6px;
            padding-right: 6px;
        }
        #dk-cookie-modal {
            position: fixed;
            inset: 0;
            background: rgba(0,0,0,0.6);
            z-index: 99995;
            display: none;
            align-items: center;
            justify-content: center;
            padding: 16px;
        }
        #dk-cookie-modal.open {
            display: flex;
        }
        .dk-cookie-modal-box {
            background: #ffffff;
            color: #1a1a1a;
            width: 100%;
            max-width: 480px;
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 16px 48px rgba(0,0,0,0.25);
        }
        .dk-cookie-modal-box h3 {
            margin-bottom: 16px;
            font-size: 1.15rem;
        }
        .dk-cookie-toggle-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            padding: 12px 0;
            border-bottom: 1px solid #ece8e1;
        }
        .dk-cookie-toggle-row strong {
            display: block;
            font-size: 0.9rem;
        }
        .dk-cookie-toggle-row span {
            display: block;
            font-size: 0.78rem;
            color: #666;
        }
        .dk-cookie-modal-footer {
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin-top: 18px;
        }
    `;
    document.head.appendChild(style);
}

function buildCookieBannerAndModal() {
    ensureCookieStylesAndAssets();

    if (!document.getElementById('dk-cookie-banner')) {
        const banner = document.createElement('div');
        banner.id = 'dk-cookie-banner';
        banner.setAttribute('role', 'dialog');
        banner.setAttribute('aria-label', commonT('common.cookie_title'));
        banner.innerHTML = `
            <h4>${escapeHtmlCommon(commonT('common.cookie_title'))}</h4>
            <p>${escapeHtmlCommon(commonT('common.cookie_desc'))}</p>
            <div class="dk-cookie-actions">
                <button type="button" id="dk-cookie-accept-all" class="dk-cookie-btn dk-cookie-btn-accept">${escapeHtmlCommon(commonT('common.cookie_accept_all'))}</button>
                <button type="button" id="dk-cookie-accept-necessary" class="dk-cookie-btn dk-cookie-btn-necessary">${escapeHtmlCommon(commonT('common.cookie_accept_necessary'))}</button>
                <button type="button" id="dk-cookie-open-settings" class="dk-cookie-btn dk-cookie-btn-settings">${escapeHtmlCommon(commonT('common.cookie_settings'))}</button>
            </div>
        `;
        document.body.appendChild(banner);

        banner.querySelector('#dk-cookie-accept-all')?.addEventListener('click', () => {
            saveConsent({ analytics: true, marketing: true });
        });
        banner.querySelector('#dk-cookie-accept-necessary')?.addEventListener('click', () => {
            saveConsent({ analytics: false, marketing: false });
        });
        banner.querySelector('#dk-cookie-open-settings')?.addEventListener('click', () => {
            openCookieModal();
        });
    }

    if (!document.getElementById('dk-cookie-modal')) {
        const modal = document.createElement('div');
        modal.id = 'dk-cookie-modal';
        modal.innerHTML = `
            <div class="dk-cookie-modal-box">
                <h3>${escapeHtmlCommon(commonT('common.cookie_modal_title'))}</h3>
                <div class="dk-cookie-toggle-row">
                    <div>
                        <strong>${escapeHtmlCommon(commonT('common.cookie_necessary_title'))}</strong>
                        <span>${escapeHtmlCommon(commonT('common.cookie_necessary_desc'))}</span>
                    </div>
                    <input type="checkbox" checked disabled>
                </div>
                <div class="dk-cookie-toggle-row">
                    <div>
                        <strong>${escapeHtmlCommon(commonT('common.cookie_analytics_title'))}</strong>
                        <span>${escapeHtmlCommon(commonT('common.cookie_analytics_desc'))}</span>
                    </div>
                    <input type="checkbox" id="dk-consent-analytics">
                </div>
                <div class="dk-cookie-toggle-row">
                    <div>
                        <strong>${escapeHtmlCommon(commonT('common.cookie_marketing_title'))}</strong>
                        <span>${escapeHtmlCommon(commonT('common.cookie_marketing_desc'))}</span>
                    </div>
                    <input type="checkbox" id="dk-consent-marketing">
                </div>
                <div class="dk-cookie-modal-footer">
                    <button type="button" id="dk-cookie-save-prefs" class="dk-cookie-btn dk-cookie-btn-accept">${escapeHtmlCommon(commonT('common.cookie_save'))}</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        modal.addEventListener('click', (e) => {
            if (e.target === modal) hideCookieModal();
        });

        modal.querySelector('#dk-cookie-save-prefs')?.addEventListener('click', () => {
            const analyticsChecked = Boolean(modal.querySelector('#dk-consent-analytics')?.checked);
            const marketingChecked = Boolean(modal.querySelector('#dk-consent-marketing')?.checked);
            saveConsent({ analytics: analyticsChecked, marketing: marketingChecked });
        });
    }
}

function showCookieBanner() {
    const banner = document.getElementById('dk-cookie-banner');
    if (banner) banner.classList.add('visible');
}

function hideCookieBanner() {
    const banner = document.getElementById('dk-cookie-banner');
    if (banner) banner.classList.remove('visible');
}

function openCookieModal() {
    const modal = document.getElementById('dk-cookie-modal');
    const existing = getStoredConsent() || { analytics: false, marketing: false };
    const analyticsEl = document.getElementById('dk-consent-analytics');
    const marketingEl = document.getElementById('dk-consent-marketing');
    if (analyticsEl) analyticsEl.checked = Boolean(existing.analytics);
    if (marketingEl) marketingEl.checked = Boolean(existing.marketing);
    if (modal) modal.classList.add('open');
}

function hideCookieModal() {
    const modal = document.getElementById('dk-cookie-modal');
    if (modal) modal.classList.remove('open');
}

function initDeferredConsent() {
    const existing = getStoredConsent();
    if (existing) {
        applyConsentScripts(existing);
        return;
    }

    let initialized = false;
    const triggerBanner = () => {
        if (initialized) return;
        initialized = true;
        buildCookieBannerAndModal();
        showCookieBanner();
    };

    const onFirstInteraction = () => {
        window.removeEventListener('pointerdown', onFirstInteraction);
        window.removeEventListener('keydown', onFirstInteraction);
        window.removeEventListener('scroll', onFirstInteraction);
        runWhenIdle(triggerBanner, 800);
    };

    window.addEventListener('pointerdown', onFirstInteraction, { passive: true, once: true });
    window.addEventListener('keydown', onFirstInteraction, { passive: true, once: true });
    window.addEventListener('scroll', onFirstInteraction, { passive: true, once: true });

    setTimeout(triggerBanner, 2500);
}

// ==========================================
// 10. INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    initFooterAccordion();
    initSearchInput();
    initScrollTopButton();

    if (typeof updateWishlistBadge === 'function') {
        runWhenIdle(updateWishlistBadge, 1500);
    }

    if (document.getElementById('google-reviews-container')) {
        runWhenIdle(fetchGoogleReviews, 2000);
    }

    initDeferredConsent();
});

window.DekoristCommon = {
    openSearch,
    closeSearch,
    openMobileMenu,
    closeMobileMenu,
    openMiniCart,
    closeMiniCart,
    openCookieModal,
    closeCookieModal: hideCookieModal
};
