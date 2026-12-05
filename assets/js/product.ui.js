if (window.__productPageInitialized) {
    console.log("product.ui.js zaten calistirilmis, atlaniyor.");
} else {
    window.__productPageInitialized = true;

    let currentProduct = null;
    let productImages = [];
    let currentImages = [];
    let currentVariants = [];
    let currentFilteredVariants = [];
    let selectedVariant = null;
    let selectedColor = null;
    let selectedImageIndex = 0;
    let isZoomed = false;
    let isPanning = false;
    let hasDragged = false;
    let panStartX = 0;
    let panStartY = 0;
    let panX = 0;
    let panY = 0;
    const ZOOM_SCALE = 2;
    let isMobile = window.innerWidth <= 768;

    let touchStartX = 0;
    let touchCurrentX = 0;
    let isDragging = false;

    const SUPABASE_URL = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.URL : '';
    const SUPABASE_KEY = (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE) ? CONFIG.SUPABASE.ANON_KEY : '';

    window.addEventListener('resize', () => {
        isMobile = window.innerWidth <= 768;
    }, { passive: true });

    async function supabaseGet(endpoint, params, options) {
        if (!SUPABASE_URL || !SUPABASE_KEY) {
            throw new Error('Supabase CONFIG tanimli degil');
        }

        const url = new URL(SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/' + endpoint);
        if (params) {
            Object.keys(params).forEach(key => {
                if (params[key] !== undefined && params[key] !== null) {
                    url.searchParams.append(key, params[key]);
                }
            });
        }

        const headers = {
            'apikey': SUPABASE_KEY,
            'Authorization': 'Bearer ' + SUPABASE_KEY,
            'Content-Type': 'application/json'
        };

        if (options && options.limit) {
            headers['Range'] = '0-' + (options.limit - 1);
            headers['Prefer'] = 'count=exact';
        }

        const res = await fetch(url.toString(), { headers });
        if (!res.ok) {
            const errText = await res.text();
            console.error('Supabase hata detayi:', errText);
            throw new Error('Supabase GET hatasi: ' + res.status);
        }
        return res.json();
    }

    const COLOR_MAP = {
        'rod': '#D32F2F', 'roed': '#D32F2F', 'röd': '#D32F2F', 'red': '#D32F2F',
        'bla': '#1976D2', 'blaa': '#1976D2', 'blå': '#1976D2', 'blue': '#1976D2',
        'gron': '#388E3C', 'groen': '#388E3C', 'grön': '#388E3C', 'green': '#388E3C',
        'salviagrön': '#8A9A86',
        'gul': '#FBC02D', 'yellow': '#FBC02D',
        'orange': '#F57C00',
        'terrakotta': '#C66B49', 'terracotta': '#C66B49',
        'rosa': '#E91E63', 'pink': '#E91E63',
        'lila': '#7B1FA2', 'purple': '#7B1FA2',
        'svart': '#212121', 'black': '#212121',
        'vit': '#FAFAFA', 'white': '#FAFAFA',
        'graa': '#9E9E9E', 'grå': '#9E9E9E', 'gra': '#9E9E9E', 'grey': '#9E9E9E', 'gray': '#9E9E9E',
        'ljusgrå': '#C8CCD0',
        'antracit': '#383E42', 'anthracite': '#383E42',
        'brun': '#5D4037', 'brown': '#5D4037',
        'beige': '#D7CCC8',
        'kashmir': '#D6CFC7',
        'travertin': '#D8CFC0', 'traventin': '#D8CFC0',
        'atlantek': '#A47551', 'atlantic': '#A47551',
        'ek': '#B08956',
        'ljus ek': '#C8A26E',
        'mörk ek': '#6F4E2E',
        'valnöt': '#5C4033',
        'mörkbrun': '#3E2723',
        'turkos': '#00BCD4', 'turquoise': '#00BCD4',
        'guld': '#D4AF37', 'gold': '#D4AF37',
        'silver': '#C0C0C0',
        'krom': '#BFC5CA', 'chrome': '#BFC5CA',
        'bronze': '#CD7F32', 'brons': '#CD7F32',
        'krem': '#FFF8E1', 'cream': '#FFF8E1',
        'oliv': '#556B2F', 'olive': '#556B2F',
        'marin': '#1A237E', 'navy': '#1A237E', 'marinblaa': '#1F3044', 'marinblå': '#1F3044',
        'mint': '#98FF98',
        'korall': '#FF7F50', 'coral': '#FF7F50',
        'vinrod': '#722F37', 'vinröd': '#722F37', 'bordo': '#722F37', 'burgundy': '#722F37',
        'taupe': '#483C32',
        'mullvad': '#8B7355',
        'flerfargad': 'linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4)',
        'flerfaergad': 'linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4)',
        'flerfärgad': 'linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4)',
        'multicolor': 'linear-gradient(135deg, #FF6B6B, #4ECDC4, #45B7D1, #96CEB4)',
        'randig': 'repeating-linear-gradient(90deg, #fff 0px, #fff 10px, #333 10px, #333 20px)',
        'striped': 'repeating-linear-gradient(90deg, #fff 0px, #fff 10px, #333 10px, #333 20px)',
        'prickig': 'radial-gradient(circle, #333 2px, transparent 2px)',
        'dotted': 'radial-gradient(circle, #333 2px, transparent 2px)',
        'blommig': 'linear-gradient(45deg, #FFB6C1, #FFF0F5)',
        'floral': 'linear-gradient(45deg, #FFB6C1, #FFF0F5)',
        'transparent': 'rgba(200,200,200,0.3)'
    };

    const CATEGORY_TITLE_MAP = {
        'mattor': 'Mattor',
        'metervara': 'Metervara',
        'gangmattor': 'Gångmattor',
        'badrumsmattor': 'Badrumsmattor',
        'gardiner': 'Gardiner',
        'soffor': 'Soffor',
        'bord-stolar': 'Bord & Stolar',
        'rea': 'REA'
    };

    function normalizeColorKey(val) {
        const cleaned = String(val || '').trim().toLowerCase();
        if (!cleaned) return '';
        const aliases = {
            'traventin': 'travertin',
            'travertin ': 'travertin',
            'atlantek ': 'atlantek',
            'atlantic': 'atlantek',
            'white': 'vit',
            'black': 'svart',
            'grey': 'grå',
            'gray': 'grå',
            'anthracite': 'antracit',
            'gold': 'guld',
            'chrome': 'krom',
            'terracotta': 'terrakotta',
            'navy': 'marinblå'
        };
        return aliases[cleaned] || cleaned;
    }

    function slugifyColorQueryValue(colorName) {
        return String(colorName || '')
            .toLowerCase()
            .trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/å/g, 'a')
            .replace(/ä/g, 'a')
            .replace(/ö/g, 'o')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }

    function syncColorToUrl(colorName) {
        if (!window.history || !window.history.replaceState) return;
        try {
            const url = new URL(window.location.href);
            const slugVal = slugifyColorQueryValue(colorName);
            if (slugVal) {
                url.searchParams.set('color', slugVal);
            } else {
                url.searchParams.delete('color');
            }
            const nextUrl = `${url.pathname}${url.search}${url.hash}`;
            const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
            if (nextUrl !== currentUrl) {
                window.history.replaceState(window.history.state, '', nextUrl);
            }
        } catch (e) {}
    }

    function getQueryColorKey() {
        try {
            const params = new URLSearchParams(window.location.search);
            const raw = params.get('color');
            if (!raw) return '';
            return normalizeColorKey(raw.replace(/-/g, ' '));
        } catch (e) {
            return '';
        }
    }

    function formatDisplayColor(rawColor) {
        const key = normalizeColorKey(rawColor);
        if (!key) return '';
        return key.charAt(0).toUpperCase() + key.slice(1);
    }

    function getGalleryImageAlt(index, fallbackLabel = '') {
        const alts = Array.isArray(currentProduct?.image_alts) ? currentProduct.image_alts : [];
        const customAlt = alts[index] ? String(alts[index]).trim() : '';
        if (customAlt) return customAlt;
        const baseName = String(currentProduct?.name || 'Produkt').trim();
        const activeColorLabel = formatDisplayColor(selectedColor);
        const label = fallbackLabel || activeColorLabel || String(index + 1);
        return `${baseName} - ${label}`;
    }

    function getVariantImageAlt(variant, fallbackSize = '') {
        const customAlt = variant?.variant_alt ? String(variant.variant_alt).trim() : '';
        if (customAlt) return customAlt;
        const parts = [
            String(currentProduct?.name || 'Produkt').trim(),
            variant?.color ? formatDisplayColor(variant.color) : '',
            variant?.size || fallbackSize || ''
        ].filter(Boolean);
        return parts.join(' - ');
    }

    function hasValidDiscount(discountPrice, basePrice) {
        if (discountPrice === null || discountPrice === undefined || discountPrice === '') return false;
        const disc = Number(discountPrice);
        const base = Number(basePrice);
        return !Number.isNaN(disc) && disc > 0 && (Number.isNaN(base) || disc < base);
    }

    function parseProductCategories(rawCategories) {
        if (!rawCategories) return [];
        if (Array.isArray(rawCategories)) return rawCategories.map(c => String(c).trim()).filter(Boolean);
        if (typeof rawCategories === 'string') {
            const trimmed = rawCategories.trim();
            if (!trimmed) return [];
            if (trimmed.startsWith('[')) {
                try {
                    const parsed = JSON.parse(trimmed);
                    if (Array.isArray(parsed)) return parsed.map(c => String(c).trim()).filter(Boolean);
                } catch (e) {}
            }
            return trimmed.replace(/^\{|\}$/g, '').split(',').map(c => c.replace(/^"+|"+$/g, '').trim()).filter(Boolean);
        }
        return [];
    }

    function getColorStyle(colorName) {
        if (!colorName) return '#ccc';
        const normalized = normalizeColorKey(colorName);
        if (COLOR_MAP[normalized]) return COLOR_MAP[normalized];
        for (const [key, value] of Object.entries(COLOR_MAP)) {
            if (normalized.includes(key) || key.includes(normalized)) return value;
        }
        if (/^#[0-9A-F]{6}$/i.test(normalized)) return normalized;
        return '#ccc';
    }

    function normalizeVariantImages(v) {
        const list = [];
        if (!v) return list;
        if (Array.isArray(v.variant_images)) {
            v.variant_images.forEach(item => {
                if (typeof item === 'string') {
                    item.split(',').forEach(part => {
                        const clean = part.trim();
                        if (clean && !list.includes(clean)) list.push(clean);
                    });
                }
            });
        } else if (typeof v.variant_images === 'string') {
            v.variant_images.split(',').forEach(part => {
                const clean = part.trim();
                if (clean && !list.includes(clean)) list.push(clean);
            });
        }
        if (typeof v.variant_image === 'string') {
            v.variant_image.split(',').forEach(part => {
                const clean = part.trim();
                if (clean && !list.includes(clean)) list.push(clean);
            });
        }
        return list;
    }

    function getColorGalleryImages(colorVariants) {
        const imgs = [];
        (colorVariants || []).forEach(v => {
            normalizeVariantImages(v).forEach(u => {
                if (!imgs.includes(u)) imgs.push(u);
            });
        });
        return imgs;
    }

    function applyColorGallery(colorVariants, shouldResetIndex = true) {
        const colorImgs = getColorGalleryImages(colorVariants);
        const finalGallery = colorImgs.length > 0 ? colorImgs : [...(productImages || [])];
        if (!finalGallery.length) return;

        currentImages = finalGallery;
        if (shouldResetIndex || selectedImageIndex >= currentImages.length) {
            selectedImageIndex = 0;
        }

        if (isMobile) {
            renderMobileGallery();
            const track = document.getElementById('mobile-gallery-track');
            if (track) {
                track.style.transition = 'none';
                track.style.transform = `translateX(-${selectedImageIndex * 100}%)`;
                requestAnimationFrame(() => { track.style.transition = ''; });
            }
            updateMobileCounter();
        } else {
            renderDesktopGallery();
            if (typeof renderLightboxThumbnails === 'function') {
                renderLightboxThumbnails();
            }
        }
    }

    let mainGalleryActive = false;

    function resetToMainGallery() {
        if (!Array.isArray(productImages) || productImages.length === 0) return;

        mainGalleryActive = true;
        currentImages = [...productImages];
        selectedImageIndex = 0;

        document.querySelectorAll('#color-swatches .color-swatch-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.reset === 'main');
        });

        const activeColorLabel = formatDisplayColor(selectedColor) || 'Standard';
        const colorNameEl = document.getElementById('selected-color-name');
        if (colorNameEl) {
            colorNameEl.textContent = activeColorLabel;
        }

        const preview = document.getElementById('dropdown-color-preview');
        if (preview) {
            preview.style.backgroundImage = `url("${productImages[0]}")`;
            preview.style.backgroundSize = 'cover';
            preview.style.backgroundPosition = 'center';
            preview.classList.add('visible');
        }

        if (isMobile) {
            renderMobileGallery();
            const track = document.getElementById('mobile-gallery-track');
            if (track) {
                track.style.transition = 'none';
                track.style.transform = 'translateX(0%)';
                requestAnimationFrame(() => { track.style.transition = ''; });
            }
            updateMobileCounter();
        } else {
            renderDesktopGallery();
            if (typeof renderLightboxThumbnails === 'function') {
                renderLightboxThumbnails();
            }
        }
    }

    function renderColorSwatches(variants, initialVariant = null) {
        const container = document.getElementById('color-selector');
        const swatchesContainer = document.getElementById('color-swatches');
        if (!container || !swatchesContainer) return;

        const colorMap = new Map();
        (variants || []).forEach(v => {
            const rawColor = String(v.color || '').trim();
            if (!rawColor) return;

            const key = normalizeColorKey(rawColor);
            const displayLabel = formatDisplayColor(key);
            const vImgs = normalizeVariantImages(v);
            const vAlt = v.variant_alt ? String(v.variant_alt).trim() : `${currentProduct?.name || ''} - ${displayLabel}`.trim();

            if (!colorMap.has(key)) {
                colorMap.set(key, {
                    color: key,
                    label: displayLabel,
                    hex: v.color_hex || getColorStyle(key),
                    image: vImgs[0] || '',
                    alt: vAlt
                });
            } else {
                const entry = colorMap.get(key);
                if (!entry.image && vImgs[0]) {
                    entry.image = vImgs[0];
                }
            }
        });

        if (colorMap.size === 0 && Array.isArray(currentProduct?.colors)) {
            currentProduct.colors.forEach(cName => {
                const clean = normalizeColorKey(cName);
                if (!clean) return;
                if (!colorMap.has(clean)) {
                    colorMap.set(clean, {
                        color: clean,
                        label: formatDisplayColor(clean),
                        hex: getColorStyle(clean),
                        image: '',
                        alt: formatDisplayColor(clean)
                    });
                }
            });
        }

        const colors = Array.from(colorMap.values());
        const hasMainImages = Array.isArray(productImages) && productImages.length > 0;

        if (colors.length === 0) {
            container.style.display = 'none';
            container.classList.remove('active');
            currentFilteredVariants = [...(variants || [])];
            renderVariantDrawerFiltered(currentFilteredVariants);
            selectVariantFromFiltered(0, false);
            return;
        }

        container.style.display = 'block';
        container.classList.add('active');

        const initialColorKey = (initialVariant && initialVariant.color)
            ? normalizeColorKey(initialVariant.color)
            : '';
        const matchedIndex = initialColorKey
            ? colors.findIndex(c => normalizeColorKey(c.color) === initialColorKey)
            : 0;
        const activeIndex = matchedIndex >= 0 ? matchedIndex : 0;
        const defaultColorObj = colors[activeIndex];

        mainGalleryActive = false;

        const colorNameEl = document.getElementById('selected-color-name');
        if (colorNameEl) {
            colorNameEl.textContent = defaultColorObj.label;
        }

        const mainSwatchHtml = hasMainImages ? `
            <button type="button"
                    class="color-swatch-btn has-variant-img main-gallery-swatch"
                    data-reset="main"
                    data-image="${escapeHtml(productImages[0])}"
                    title="Ana Galeri">
                <span class="color-swatch-inner">
                    <img src="${escapeHtml(productImages[0])}" alt="${escapeHtml(getGalleryImageAlt(0, 'Ana Galeri'))}" loading="lazy">
                </span>
            </button>
        ` : '';

        const colorSwatchesHtml = colors.map((c, i) => {
            const hasImg = Boolean(c.image);
            const isActiveByDefault = i === activeIndex;
            return `
                <button type="button"
                        class="color-swatch-btn ${isActiveByDefault ? 'active' : ''} ${hasImg ? 'has-variant-img' : ''}"
                        data-color="${escapeHtml(c.color)}"
                        data-label="${escapeHtml(c.label)}"
                        data-hex="${escapeHtml(c.hex)}"
                        data-image="${escapeHtml(c.image)}"
                        title="${escapeHtml(c.label)}">
                    <span class="color-swatch-inner" style="${hasImg ? '' : `background:${escapeHtml(c.hex)};`}">
                        ${hasImg ? `<img src="${escapeHtml(c.image)}" alt="${escapeHtml(c.alt || c.label)}" loading="lazy">` : ''}
                    </span>
                </button>
            `;
        }).join('');

        swatchesContainer.innerHTML = mainSwatchHtml + colorSwatchesHtml;

        swatchesContainer.querySelectorAll('.color-swatch-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.dataset.reset === 'main') {
                    resetToMainGallery();
                    return;
                }

                mainGalleryActive = false;
                swatchesContainer.querySelectorAll('.color-swatch-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const color = normalizeColorKey(btn.dataset.color);
                const label = btn.dataset.label || formatDisplayColor(color);
                if (colorNameEl) colorNameEl.textContent = label;

                const preview = document.getElementById('dropdown-color-preview');
                if (preview) {
                    if (btn.dataset.image) {
                        preview.style.backgroundImage = `url("${btn.dataset.image}")`;
                        preview.style.backgroundSize = 'cover';
                        preview.style.backgroundPosition = 'center';
                    } else {
                        preview.style.backgroundImage = 'none';
                        preview.style.background = btn.dataset.hex;
                    }
                    preview.classList.add('visible');
                }

                const preferredSize = selectedVariant ? selectedVariant.size : null;
                filterVariantsByColor(color, true, preferredSize);
                syncColorToUrl(color);
            });
        });

        selectedColor = defaultColorObj.color;
        const preferredSize = initialVariant ? initialVariant.size : null;
        filterVariantsByColor(selectedColor, true, preferredSize);
    }

    function filterVariantsByColor(color, changeImage = false, preferredSize = null) {
        selectedColor = normalizeColorKey(color);
        if (!currentVariants) return;

        const colorVariants = currentVariants.filter(
            v => normalizeColorKey(v.color) === selectedColor
        );

        currentFilteredVariants = colorVariants.length > 0 ? colorVariants : [...currentVariants];
        renderVariantDrawerFiltered(currentFilteredVariants);

        if (currentFilteredVariants.length > 0) {
            let targetIdx = 0;
            if (preferredSize) {
                const matchedIdx = currentFilteredVariants.findIndex(
                    v => String(v.size || '').trim().toLowerCase() === String(preferredSize || '').trim().toLowerCase()
                );
                if (matchedIdx !== -1) targetIdx = matchedIdx;
            }
            selectVariantFromFiltered(targetIdx, false);
            if (changeImage && !mainGalleryActive) applyColorGallery(currentFilteredVariants, true);
        } else {
            selectedVariant = null;
            updateAccordionDisplay();
        }
    }

    async function redirectFromIdToSlug(productId) {
        try {
            const products = await supabaseGet('products', { id: 'eq.' + productId, select: 'slug' });
            if (Array.isArray(products) && products.length > 0 && products[0].slug) {
                window.location.replace('/produkt/' + products[0].slug);
            } else {
                window.location.href = '/404.html';
            }
        } catch (e) {
            window.location.href = '/404.html';
        }
    }

    function getDisplayPrice(product, variant) {
        if (!product) return 0;
        if (variant) {
            if (hasValidDiscount(variant.discount_price, variant.price)) return Number(variant.discount_price);
            if (variant.price !== null && variant.price !== undefined && Number(variant.price) > 0) return Number(variant.price);
        }
        if (hasValidDiscount(product.discount_price, product.base_price)) return Number(product.discount_price);
        return Number(product.base_price || 0);
    }

    function getOriginalPrice(product, variant) {
        if (!product) return 0;
        if (variant && variant.price !== null && variant.price !== undefined && Number(variant.price) > 0) {
            return Number(variant.price);
        }
        return Number(product.base_price || 0);
    }

    function hideAllSkeletons() {
        document.querySelectorAll('.skeleton, .skeleton-gallery-grid, .skeleton-slide, .skeleton-card-wrapper, .skeleton-swatches-row').forEach(el => {
            el.style.display = 'none';
        });
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = String(text);
        return div.innerHTML;
    }

    function formatAccordionText(text) {
        if (!text) return '<p>Ingen beskrivning tillgänglig.</p>';
        const trimmed = String(text).trim();
        if (/<(p|div|h[1-6]|ul|ol|li|strong|b|em|i|a|br|table|section|article)\b/i.test(trimmed)) return trimmed;

        const blocks = trimmed.split(/\n\s*\n/).filter(b => b.trim());
        return blocks.map(block => {
            const lines = block.split('\n').map(l => l.trim()).filter(l => l);
            const isList = lines.every(l => l.startsWith('- ') || l.startsWith('• '));
            if (isList && lines.length > 0) {
                return `<ul class="accordion-styled-list">${lines.map(l => `<li>${escapeHtml(l.replace(/^[-•]\s*/, ''))}</li>`).join('')}</ul>`;
            }
            const isKeyValueBlock = lines.length > 0 && lines.every(l => /^[^:]{2,35}:\s+.+$/.test(l));
            if (isKeyValueBlock) {
                return `<div class="accordion-kv-list">${lines.map(l => {
                    const idx = l.indexOf(':');
                    return `<div class="accordion-kv-row"><span class="accordion-kv-key">${escapeHtml(l.slice(0, idx).trim())}</span><span class="accordion-kv-val">${escapeHtml(l.slice(idx + 1).trim())}</span></div>`;
                }).join('')}</div>`;
            }
            return `<p class="accordion-styled-p">${block.replace(/\n/g, '<br>')}</p>`;
        }).join('');
    }

    function formatBreadcrumbProductName(rawName, maxWords = 4) {
        const cleanName = String(rawName || '').trim().replace(/\s+/g, ' ');
        if (!cleanName) return 'Produkt';
        const words = cleanName.split(' ');
        if (words.length <= maxWords) return cleanName;
        return words.slice(0, maxWords).join(' ') + '...';
    }

    async function updateProductBreadcrumb(product) {
        const nav = document.getElementById('breadcrumb-nav') || document.querySelector('.breadcrumb-nav');
        if (!nav || !product) return;

        const cats = parseProductCategories(product.categories);
        const primarySlug = cats[0] || (product.sub_category ? String(product.sub_category).trim() : '');
        const fullProductName = product.name || 'Produkt';
        const shortProductName = formatBreadcrumbProductName(fullProductName, 4);

        if (!primarySlug) {
            nav.innerHTML = `
                <ol class="breadcrumb-list">
                    <li><a href="/">Hem</a></li>
                    <li class="active" id="breadcrumb-product-name" title="${escapeHtml(fullProductName)}">${escapeHtml(shortProductName)}</li>
                </ol>
            `;
            return;
        }

        let categoryLabel = CATEGORY_TITLE_MAP[primarySlug] || primarySlug;
        if (SUPABASE_URL && SUPABASE_KEY) {
            try {
                const matchedCats = await supabaseGet('categories', { select: 'name,slug', slug: 'eq.' + primarySlug });
                if (Array.isArray(matchedCats) && matchedCats.length > 0 && matchedCats[0].name) {
                    categoryLabel = matchedCats[0].name;
                }
            } catch (e) {}
        }

        const categoryHref = `/${primarySlug}/`;
        nav.innerHTML = `
            <ol class="breadcrumb-list">
                <li><a href="/">Hem</a></li>
                <li><a href="${escapeHtml(categoryHref)}" id="breadcrumb-category">${escapeHtml(categoryLabel)}</a></li>
                <li class="active" id="breadcrumb-product-name" title="${escapeHtml(fullProductName)}">${escapeHtml(shortProductName)}</li>
            </ol>
        `;
    }

    async function initProductPage() {
        let slug = null;
        const path = window.location.pathname;
        const parts = path.split('/').filter(p => p);
        const urlParams = new URLSearchParams(window.location.search);

        if (parts.length >= 2 && parts[0] === 'produkt') {
            slug = parts[1];
            if (slug === 'index.html') slug = null;
        }
        if (!slug) slug = urlParams.get('slug');
        if (!slug) {
            const idParam = urlParams.get('id');
            if (idParam) {
                await redirectFromIdToSlug(idParam);
                return;
            }
        }

        const pageContainer = document.querySelector('.product-page');

        if (!slug) {
            hideAllSkeletons();
            if (pageContainer) {
                pageContainer.innerHTML =
                    '<p style="text-align:center;padding:60px;">Produkt hittades inte. <a href="/">Tillbaka till startsidan</a></p>';
            }
            return;
        }

        try {
            const products = await supabaseGet('products', { slug: 'eq.' + slug, select: '*' });
            if (!Array.isArray(products) || products.length === 0) {
                hideAllSkeletons();
                if (pageContainer) {
                    pageContainer.innerHTML =
                        '<p style="text-align:center;padding:60px;">Produkt hittades inte. <a href="/">Tillbaka till startsidan</a></p>';
                }
                return;
            }

            let variants = [];
            try {
                variants = await supabaseGet('product_variants', {
                    product_id: 'eq.' + products[0].id,
                    select: '*'
                });
            } catch (vErr) {
                console.warn('Varyasyonlar cekilemedi, urun ana verisiyle devam ediliyor:', vErr);
                variants = [];
            }

            currentProduct = { ...products[0], product_variants: Array.isArray(variants) ? variants : [] };
            const p = currentProduct;
            const f = {
                Name: p.name,
                Price: p.base_price,
                Description: p.description,
                Product_info: p.product_info || '',
                Delivery_return: p.delivery_return || '',
                Size_tooltip: p.size_tooltip || p.tooltip_content || '',
                Delivery_time: p.delivery_time || '3-7 arbetsdagar',
                Variants: p.product_variants || []
            };

            setText('page-title-product-name', f.Name);
            await updateProductBreadcrumb(p);
            setText('product-main-name-desktop', f.Name);
            setText('product-main-name-mobile', f.Name);

            const sizeDisplayEl = document.getElementById('selected-size-display-desktop');
            const sizeValueEl = document.getElementById('selected-size-value');
            if (sizeDisplayEl) sizeDisplayEl.style.display = 'none';
            if (sizeValueEl) sizeValueEl.textContent = '---';

            setHTML('product-description', formatAccordionText(f.Description));
            setText('delivery-time-display', f.Delivery_time);
            setText('delivery-time-text', 'Leveranstid: ' + f.Delivery_time);
            setHTML('product-specs', f.Product_info ? formatAccordionText(f.Product_info) : '<div class="specs-content-placeholder"><p>Material, skötselråd och övrig produktinformation visas här.</p></div>');
            setHTML('product-delivery', f.Delivery_return ? formatAccordionText(f.Delivery_return) : '<div class="delivery-content-placeholder"><p>Leverans- och returvillkor visas här.</p></div>');

            if (typeof setupSizeDrawer === 'function') setupSizeDrawer(f.Size_tooltip, f.Variants);

            productImages = Array.isArray(p.images) ? p.images.map(u => String(u || '').trim()).filter(Boolean) : [];
            currentVariants = [...f.Variants];

            if (currentVariants.length > 0) {
                currentVariants.sort((a, b) => {
                    const priceA = hasValidDiscount(a.discount_price, a.price) ? Number(a.discount_price) : (Number(a.price) || 999999);
                    const priceB = hasValidDiscount(b.discount_price, b.price) ? Number(b.discount_price) : (Number(b.price) || 999999);
                    return priceA - priceB;
                });
            }

            const queryColorKey = getQueryColorKey();
            const initialVariant = queryColorKey
                ? (currentVariants.find(v => normalizeColorKey(v.color) === queryColorKey) || currentVariants[0] || null)
                : (currentVariants[0] || null);

            const hasMainImages = productImages.length > 0;
            const initialColorKey = initialVariant?.color ? normalizeColorKey(initialVariant.color) : null;
            const initialColorVariants = initialColorKey
                ? currentVariants.filter(v => normalizeColorKey(v.color) === initialColorKey)
                : currentVariants;
            const initialVariantImgs = getColorGalleryImages(initialColorVariants.length > 0 ? initialColorVariants : currentVariants);

            currentImages = hasMainImages ? [...productImages] : [...initialVariantImgs];
            if (currentImages.length > 0) {
                if (isMobile) renderMobileGallery();
                else renderDesktopGallery();
            }

            if (currentVariants.length > 0) {
                renderColorSwatches(currentVariants, initialVariant);
                setupVariantAccordion();
            } else {
                const colorEl = document.getElementById('color-selector');
                if (colorEl) colorEl.style.display = 'none';
                const accordionEl = document.getElementById('variant-accordion-wrapper');
                if (accordionEl) accordionEl.style.display = 'none';
            }

            setupLightbox();

            const isSimpleProduct = p.product_type === 'simple';
            const isVariableProduct = p.product_type === 'variable';
            const isM2Product = !isSimpleProduct && !isVariableProduct && (p.product_type === 'm2_calculator' || p.m2_calculator_active === true);
            const isGardinProduct = !isSimpleProduct && !isVariableProduct && (p.gardin_calculator_active === true);

            if (currentVariants.length === 0) {
                const priceEl = document.getElementById('product-price');
                const hasDiscount = hasValidDiscount(p.discount_price, p.base_price);
                const displayPrice = getDisplayPrice(p, null);
                const basePrice = Number(p.base_price || 0);

                if (priceEl) {
                    if (hasDiscount) {
                        priceEl.innerHTML =
                            '<span class="discount-price">' + displayPrice.toLocaleString('sv-SE') + ' Kr</span>' +
                            '<span class="original-price">' + basePrice.toLocaleString('sv-SE') + ' Kr</span>';
                    } else {
                        priceEl.innerHTML = '<span class="normal-price">' + displayPrice.toLocaleString('sv-SE') + ' Kr</span>';
                    }
                }

                const subtitleEl = document.getElementById('dynamic-product-subtitle');
                if (subtitleEl) {
                    const sizeDisplay = subtitleEl.querySelector('.selected-size-display');
                    if (sizeDisplay) {
                        if (isM2Product && Array.isArray(p.m2_available_widths) && p.m2_available_widths.length > 0) {
                            sizeDisplay.className = 'selected-size-display size-m2';
                            const minWidth = Math.min(...p.m2_available_widths.map(w => parseFloat(w) || 999));
                            sizeDisplay.textContent = 'bredd: ' + minWidth + ' cm';
                        } else if (isGardinProduct && p.gardin_min_width) {
                            sizeDisplay.className = 'selected-size-display gardin-size';
                            sizeDisplay.textContent = 'Min. bredd: ' + p.gardin_min_width + ' cm';
                        } else {
                            sizeDisplay.className = 'selected-size-display normal-size';
                            sizeDisplay.textContent = displayPrice > 0 ? displayPrice.toLocaleString('sv-SE') + ' Kr' : '';
                        }
                    }
                }

                const stockNum = p.stock !== null && p.stock !== undefined ? Number(p.stock) : 10;
                const isOutOfStock = (p.manage_stock !== false && stockNum <= 0) || p.stock_status === 'out_of_stock';
                const stockInfo = document.getElementById('stock-info');
                const stockText = stockInfo?.querySelector('.stock-text');
                const stockDot = stockInfo?.querySelector('.stock-dot');

                if (stockInfo && stockText && stockDot) {
                    stockInfo.classList.add('active');
                    if (isOutOfStock) {
                        stockText.textContent = 'Slutsåld';
                        stockText.className = 'stock-text out';
                        stockDot.className = 'stock-dot out';
                    } else {
                        stockText.textContent = 'I lager';
                        stockText.className = 'stock-text in-stock';
                        stockDot.className = 'stock-dot in-stock';
                    }
                }

                const addBtn = document.getElementById('add-to-cart-btn');
                if (addBtn && !isM2Product && !isGardinProduct) {
                    addBtn.disabled = isOutOfStock;
                    addBtn.textContent = isOutOfStock ? 'Slutsåld' : 'Lägg i Varukorg';
                    addBtn.style.opacity = '1';
                    addBtn.style.pointerEvents = 'auto';
                }
            }

            if (isM2Product || isGardinProduct) {
                const variantAccordion = document.getElementById('variant-accordion-wrapper');
                const colorSelector = document.getElementById('color-selector');
                if (variantAccordion) {
                    variantAccordion.style.display = 'none';
                    variantAccordion.classList.add('hidden-by-calculator');
                }
                if (colorSelector) {
                    colorSelector.style.display = 'none';
                    colorSelector.classList.add('hidden-by-calculator');
                }

                const calcContainer = document.getElementById('calculator-insertion-point');
                if (calcContainer && typeof ProductCalculator !== 'undefined') {
                    calcContainer.style.display = 'block';
                    ProductCalculator.init({ ...p, images: currentImages, delivery_time: f.Delivery_time });
                }
            } else {
                const calcContainer = document.getElementById('calculator-insertion-point');
                if (calcContainer) {
                    calcContainer.innerHTML = '';
                    calcContainer.style.display = 'none';
                }
            }

            if (typeof setupAccordions === 'function') setupAccordions();
            if (typeof setupAddToCart === 'function') setupAddToCart(f);
            setupWishlistButton(f);

            hideAllSkeletons();
            setTimeout(loadRelatedSlider, 500);
            if (typeof updateProductMetaTags === 'function') updateProductMetaTags(p);

        } catch (e) {
            console.error("Hata:", e);
            hideAllSkeletons();
            if (pageContainer) {
                pageContainer.innerHTML =
                    '<p style="text-align:center;padding:60px;">Kunde inte ladda produkten. <a href="/">Tillbaka till startsidan</a></p>';
            }
        }
    }

    function setText(id, text) {
        const el = document.getElementById(id);
        if (el) el.innerText = text || '---';
    }

    function setHTML(id, html) {
        const el = document.getElementById(id);
        if (el) { el.innerHTML = ''; el.innerHTML = html || ''; }
    }

    async function loadRelatedSlider() {
        if (!currentProduct || !currentProduct.id) return;
        const section = document.getElementById('related-products-section');
        if (section) { section.style.display = ''; section.classList.add('active'); }

        try {
            const cats = parseProductCategories(currentProduct.categories);
            const firstCategory = cats[0] || 'mattor';

            let relatedProducts = await supabaseGet('products', {
                categories: 'cs.{"' + firstCategory + '"}',
                id: 'neq.' + currentProduct.id,
                active: 'eq.true',
                select: '*'
            }, { limit: 8 });

            if (!relatedProducts || relatedProducts.length === 0) {
                relatedProducts = await supabaseGet('products', {
                    id: 'neq.' + currentProduct.id,
                    active: 'eq.true',
                    select: '*'
                }, { limit: 8 });
            }

            if (!relatedProducts || relatedProducts.length === 0) {
                if (section) section.style.display = 'none';
                return;
            }

            const productIds = relatedProducts.map(p => p.id);
            const relatedVariants = productIds.length > 0
                ? await supabaseGet('product_variants', { product_id: 'in.(' + productIds.join(',') + ')', select: '*' })
                : [];

            renderRelatedProducts(relatedProducts.map(prod => ({
                ...prod,
                product_variants: relatedVariants.filter(v => v.product_id === prod.id)
            })));
        } catch (e) {
            if (section) section.style.display = 'none';
        }
    }

    function renderRelatedProducts(products) {
        const track = document.getElementById('related-slider-track');
        const section = document.getElementById('related-products-section');
        if (!track || !section || typeof createProductCard !== 'function') return;

        track.innerHTML = products.map(product => {
            const pVariants = product.product_variants || [];
            const firstVariantImg = (() => {
                for (const v of pVariants) {
                    const vImgs = normalizeVariantImages(v);
                    if (vImgs.length > 0) return vImgs[0];
                }
                return '';
            })();

            const cardProduct = {
                id: product.id,
                name: product.name,
                base_price: product.base_price || 0,
                discount_price: product.discount_price || null,
                image: (product.images && product.images[0]) ? product.images[0] : firstVariantImg,
                slug: product.slug || '',
                colors: product.colors || [],
                variants: pVariants.map(v => ({
                    size: v.size || '',
                    color: v.color || null,
                    price: v.price || 0,
                    discount_price: v.discount_price || null,
                    stock: v.stock || 0,
                    variant_image: v.variant_image || null,
                    variant_images: v.variant_images || [],
                    variant_alt: v.variant_alt || null
                })),
                m2_available_widths: product.m2_available_widths || [],
                m2_calculator_active: product.m2_calculator_active || false,
                gardin_calculator_active: product.gardin_calculator_active || false,
                card_badge: product.card_badge || '',
                card_badge_secondary: product.card_badge_secondary || ''
            };
            const isWishlisted = typeof isInWishlist === 'function' ? isInWishlist(product.id) : false;
            return createProductCard(cardProduct, isWishlisted);
        }).join('');

        if (typeof initLazyImages === 'function') initLazyImages();
        if (typeof attachWishlistEvents === 'function') attachWishlistEvents();
        setupSliderNavigation();
    }

    let sliderNavInitialized = false;
    function setupSliderNavigation() {
        const track = document.getElementById('related-slider-track');
        const prevBtn = document.getElementById('related-prev');
        const nextBtn = document.getElementById('related-next');
        if (!track || !prevBtn || !nextBtn || sliderNavInitialized) return;
        sliderNavInitialized = true;

        const getScrollAmount = () => (track.querySelector('.product-card')?.offsetWidth || 280) + 20;
        const updateButtons = () => {
            const scrollLeft = Math.round(track.scrollLeft);
            const maxScroll = Math.round(track.scrollWidth - track.clientWidth);
            prevBtn.disabled = scrollLeft <= 2;
            nextBtn.disabled = scrollLeft >= maxScroll - 2;
            prevBtn.style.opacity = prevBtn.disabled ? '0.35' : '1';
            nextBtn.style.opacity = nextBtn.disabled ? '0.35' : '1';
        };

        prevBtn.onclick = () => track.scrollBy({ left: -getScrollAmount(), behavior: 'smooth' });
        nextBtn.onclick = () => track.scrollBy({ left: getScrollAmount(), behavior: 'smooth' });
        track.addEventListener('scroll', updateButtons, { passive: true });
        window.addEventListener('resize', updateButtons);
        setTimeout(updateButtons, 150);
    }

    function setupWishlistButton(fields) {
        const btn = document.querySelector('.ana-urun-favori-buton');
        if (!btn || !currentProduct) return;
        updateWishlistButtonState(btn, currentProduct.id);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            let wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
            const idx = wishlist.findIndex(item => (typeof item === 'string' ? item : String(item.id)) === String(currentProduct.id));
            const isAdding = idx === -1;

            if (idx > -1) {
                wishlist.splice(idx, 1);
            } else {
                const activeImgs = getActiveCartImages();
                wishlist.push({
                    id: currentProduct.id,
                    name: fields.Name,
                    price: getDisplayPrice(currentProduct, selectedVariant),
                    image: activeImgs[0] || ''
                });
            }
            localStorage.setItem('wishlistItems', JSON.stringify(wishlist));
            updateWishlistButtonState(btn, currentProduct.id);
            if (typeof updateWishlistBadge === 'function') updateWishlistBadge();

            if (isAdding) {
                btn.classList.remove('animating');
                void btn.offsetWidth;
                btn.classList.add('animating');
                setTimeout(() => btn.classList.remove('animating'), 400);
            }
        });
    }

    function updateWishlistButtonState(btn, productId) {
        const wishlist = JSON.parse(localStorage.getItem('wishlistItems')) || [];
        const isWishlisted = wishlist.some(item => (typeof item === 'string' ? item : String(item.id)) === String(productId));
        const svg = btn.querySelector('svg');
        if (svg) svg.setAttribute('fill', isWishlisted ? 'currentColor' : 'none');
        btn.classList.toggle('active', isWishlisted);
        btn.style.color = isWishlisted ? '#D30000' : '';
    }

    function setupSizeDrawer(sizeTooltipHtml, variants) {
        const drawerBody = document.getElementById('drawer-body');
        const toggle = document.getElementById('drawer-toggle');
        const overlay = document.getElementById('drawer-overlay');
        const panel = document.getElementById('drawer-panel');
        const closeBtn = document.getElementById('drawer-close');
        const doneBtn = document.getElementById('drawer-done');
        if (!drawerBody || !toggle || !overlay || !panel) return;

        const cleanTooltip = (sizeTooltipHtml || '').trim();
        if (cleanTooltip) {
            drawerBody.innerHTML = /<[a-z][\s\S]*>/i.test(cleanTooltip) ? cleanTooltip : formatAccordionText(cleanTooltip);
        } else if (variants && variants.length > 0) {
            let html = '<table class="size-table"><thead><tr><th>Storlek</th><th>Pris</th></tr></thead><tbody>';
            variants.forEach(v => {
                const price = getDisplayPrice(currentProduct, v);
                const hasDisc = hasValidDiscount(v.discount_price, v.price);
                const original = hasDisc ? `<s style="color:#999;font-size:12px;margin-right:6px;">${v.price} Kr</s>` : '';
                html += `<tr><td class="size-cell">${escapeHtml(v.size || '-')}</td><td class="price-cell">${original}${price} Kr</td></tr>`;
            });
            drawerBody.innerHTML = html + '</tbody></table>';
        } else {
            drawerBody.innerHTML = '<p>Ingen storleksinformation tillgänglig.</p>';
        }

        const openDrawer = () => {
            overlay.classList.add('active');
            panel.classList.add('active');
            document.body.classList.add('drawer-open');
        };
        const closeDrawer = () => {
            overlay.classList.remove('active');
            panel.classList.remove('active');
            setTimeout(() => {
                if (!panel.classList.contains('active')) document.body.classList.remove('drawer-open');
            }, 500);
        };

        toggle.addEventListener('click', openDrawer);
        toggle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openDrawer();
            }
        });
        overlay.addEventListener('click', closeDrawer);
        closeBtn?.addEventListener('click', closeDrawer);
        doneBtn?.addEventListener('click', closeDrawer);
    }

    function setupAccordions() {
        document.querySelectorAll('.product-accordion-content').forEach(c => {
            if (!c.parentElement?.classList.contains('active')) {
                c.style.display = 'none';
            }
        });

        document.querySelectorAll('.product-accordion-header').forEach(header => {
            if (header.dataset.accordionBound === 'true') return;
            header.dataset.accordionBound = 'true';

            header.addEventListener('click', () => {
                const item = header.parentElement;
                const content = item?.querySelector('.product-accordion-content');
                const icon = header.querySelector('.fa-chevron-down');
                const isOpen = item?.classList.contains('active');

                item?.classList.toggle('active', !isOpen);
                if (content) content.style.display = isOpen ? 'none' : 'block';
                if (icon) icon.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(180deg)';
            });
        });
    }

    function updateProductSubtitle(variant) {
        const subtitleEl = document.getElementById('dynamic-product-subtitle');
        const sizeDisplay = subtitleEl?.querySelector('.selected-size-display');
        if (sizeDisplay && variant) {
            sizeDisplay.textContent = variant.size || 'Välj storlek';
            sizeDisplay.classList.toggle('has-size', !!variant.size);
        }
    }

    function getDesktopGalleryLayoutHtml(startIndex = 0) {
        const uniqueImages = [...new Set((currentImages || []).filter(Boolean))];
        if (!uniqueImages.length) return '';
        const activeIdx = Math.max(0, Math.min(startIndex, uniqueImages.length - 1));
        const cornerBadgeHTML = currentProduct?.card_badge ? `<span class="card-corner-badge">${escapeHtml(currentProduct.card_badge)}</span>` : '';
        const secondaryBadgeHTML = currentProduct?.card_badge_secondary ? `<span class="card-corner-badge-secondary">${escapeHtml(currentProduct.card_badge_secondary)}</span>` : '';
        const mainLeft = uniqueImages[0] || '';
        const mainRight = uniqueImages[1] || '';
        const leftSubs = uniqueImages.slice(2, 4).map((src, idx) => ({ src, index: idx + 2 }));
        const rightSubs = uniqueImages.slice(4, 6).map((src, idx) => ({ src, index: idx + 4 }));
        const extraSubs = uniqueImages.slice(6).map((src, idx) => ({ src, index: idx + 6 }));

        const renderSubSlot = (item) => `
            <div class="gallery-sub-item ${item.index === activeIdx ? 'selected' : ''}" data-index="${item.index}" onclick="selectMainImage(${item.index})">
                <img src="${item.src}" alt="${escapeHtml(getGalleryImageAlt(item.index))}" loading="lazy">
            </div>
        `;

        const extraRowsHtml = [];
        for (let i = 0; i < extraSubs.length; i += 2) {
            const pairChunk = extraSubs.slice(i, i + 2);
            extraRowsHtml.push(`
                <div class="gallery-sub-grid gallery-extra-sub-grid">
                    ${pairChunk.map(renderSubSlot).join('')}
                </div>
            `);
        }

        return `
            <div class="desktop-gallery-columns">
                <div class="gallery-col-pair">
                    <div class="main-image-column ${activeIdx === 0 ? 'selected' : ''}" data-index="0">
                        ${cornerBadgeHTML}${secondaryBadgeHTML}
                        <img src="${mainLeft}" alt="${escapeHtml(getGalleryImageAlt(0))}" class="main-image" onclick="openLightbox(0)">
                    </div>
                    ${leftSubs.length ? `<div class="gallery-sub-grid">${leftSubs.map(renderSubSlot).join('')}</div>` : ''}
                </div>
                <div class="gallery-col-pair">
                    ${mainRight ? `<div class="main-image-column ${activeIdx === 1 ? 'selected' : ''}" data-index="1"><img src="${mainRight}" alt="${escapeHtml(getGalleryImageAlt(1))}" class="main-image" onclick="openLightbox(1)"></div>` : ''}
                    ${rightSubs.length ? `<div class="gallery-sub-grid">${rightSubs.map(renderSubSlot).join('')}</div>` : ''}
                </div>
            </div>
            ${extraRowsHtml.length ? `<div class="gallery-extra-grid">${extraRowsHtml.join('')}</div>` : ''}
        `;
    }

    function renderDesktopGallery() {
        const container = document.getElementById('desktop-gallery');
        const thumbContainer = document.getElementById('gallery-thumbnail-list');
        const mobileGallery = document.getElementById('mobile-gallery');
        if (container) container.style.display = 'block';
        if (thumbContainer) thumbContainer.style.display = 'none';
        if (mobileGallery) mobileGallery.style.display = 'none';
        if (container) container.innerHTML = getDesktopGalleryLayoutHtml(selectedImageIndex);
    }

    window.selectMainImage = function(index) {
        if (!currentImages || !currentImages.length) return;
        selectedImageIndex = Math.max(0, Math.min(index, currentImages.length - 1));
        renderDesktopGallery();
    };

    function renderMobileGallery() {
        const container = document.getElementById('desktop-gallery');
        const thumbContainer = document.getElementById('gallery-thumbnail-list');
        const mobileGallery = document.getElementById('mobile-gallery');
        const track = document.getElementById('mobile-gallery-track');
        if (container) container.style.display = 'none';
        if (thumbContainer) thumbContainer.style.display = 'none';
        if (mobileGallery) mobileGallery.style.display = 'block';
        if (!track) return;

        const cornerBadgeHTML = currentProduct?.card_badge ? `<span class="card-corner-badge">${escapeHtml(currentProduct.card_badge)}</span>` : '';
        const secondaryBadgeHTML = currentProduct?.card_badge_secondary ? `<span class="card-corner-badge-secondary">${escapeHtml(currentProduct.card_badge_secondary)}</span>` : '';

        track.innerHTML = currentImages.map((img, i) => `
            <div class="mobile-gallery-slide" data-index="${i}">
                ${i === 0 ? cornerBadgeHTML : ''}${i === 1 ? secondaryBadgeHTML : ''}
                <img src="${img}" alt="${escapeHtml(getGalleryImageAlt(i))}">
            </div>
        `).join('');
        updateMobileCounter();
        setupMobileSwipe();
    }

    function updateMobileCounter() {
        const counter = document.getElementById('mobile-gallery-counter');
        const thumb = document.getElementById('mobile-scrollbar-thumb');
        const total = currentImages.length;
        if (counter) counter.innerText = `${selectedImageIndex + 1} / ${total}`;
        if (thumb && total > 1) {
            thumb.style.width = `${(1 / total) * 100}%`;
            thumb.style.left = `${(selectedImageIndex / total) * 100}%`;
        }
    }

    function setupMobileSwipe() {
        const track = document.getElementById('mobile-gallery-track');
        if (!track) return;
        track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; touchCurrentX = touchStartX; isDragging = true; }, { passive: true });
        track.addEventListener('touchmove', e => {
            if (!isDragging) return;
            touchCurrentX = e.touches[0].clientX;
            const diff = touchCurrentX - touchStartX;
            track.style.transform = `translateX(${-selectedImageIndex * 100 + (diff / window.innerWidth) * 100}%)`;
        }, { passive: true });
        track.addEventListener('touchend', () => {
            if (!isDragging) return;
            isDragging = false;
            const diff = touchCurrentX - touchStartX;
            if (diff < -50 && selectedImageIndex < currentImages.length - 1) selectedImageIndex++;
            else if (diff > 50 && selectedImageIndex > 0) selectedImageIndex--;
            track.style.transition = 'transform 0.3s ease-out';
            track.style.transform = `translateX(-${selectedImageIndex * 100}%)`;
            setTimeout(() => { track.style.transition = ''; }, 300);
            updateMobileCounter();
        });
    }

    function applyZoomTransform(withTransition = true) {
        const wrapper = document.getElementById('lightbox-img-wrapper');
        const mainImg = document.getElementById('lightbox-main-img');
        const transitionValue = withTransition ? 'transform 0.22s ease-out' : 'none';
        const transformValue = isZoomed
            ? `translate3d(${panX}px, ${panY}px, 0) scale(${ZOOM_SCALE})`
            : 'translate3d(0px, 0px, 0) scale(1)';

        if (wrapper) {
            wrapper.classList.toggle('zoomed', isZoomed);
            wrapper.style.transition = transitionValue;
            wrapper.style.transformOrigin = 'center center';
            wrapper.style.transform = transformValue;
            wrapper.style.cursor = isZoomed ? (isPanning ? 'grabbing' : 'grab') : 'zoom-in';
        }
        if (mainImg) {
            mainImg.style.transition = transitionValue;
            mainImg.style.transformOrigin = 'center center';
            mainImg.style.transform = transformValue;
            mainImg.style.cursor = isZoomed ? (isPanning ? 'grabbing' : 'grab') : 'zoom-in';
        }
    }

    function clampPanOffsets() {
        const container = document.getElementById('lightbox-img-container');
        const target = document.getElementById('lightbox-main-img') || document.getElementById('lightbox-img-wrapper');
        if (!container || !target) {
            panX = 0;
            panY = 0;
            return;
        }

        const containerRect = container.getBoundingClientRect();
        const baseWidth = target.clientWidth || containerRect.width;
        const baseHeight = target.clientHeight || containerRect.height;

        const maxPanX = Math.max(0, ((baseWidth * ZOOM_SCALE) - containerRect.width) / 2 + 40);
        const maxPanY = Math.max(0, ((baseHeight * ZOOM_SCALE) - containerRect.height) / 2 + 40);

        panX = Math.max(-maxPanX, Math.min(maxPanX, panX));
        panY = Math.max(-maxPanY, Math.min(maxPanY, panY));
    }

     function renderLightboxThumbnails() {
        const list = document.getElementById('lightbox-thumb-list');
        if (!list) return;

        const imgs = Array.isArray(currentImages) ? currentImages : [];
        if (imgs.length === 0) {
            list.innerHTML = '';
            return;
        }

        list.innerHTML = imgs.map((img, i) => `
            <div class="lightbox-thumb-item-container ${i === selectedImageIndex ? 'selected' : ''}"
                 data-thumb-index="${i}">
                <img src="${img}" alt="${escapeHtml(getGalleryImageAlt(i))}" class="lightbox-thumbnail-item" loading="lazy">
            </div>
        `).join('');

        list.querySelectorAll('.lightbox-thumb-item-container').forEach((thumb, i) => {
            thumb.addEventListener('click', (e) => {
                e.stopPropagation();
                lightboxSelectThumb(i);
            });
        });
    }

    window.lightboxSelectThumb = function(index) {
        if (!Array.isArray(currentImages) || currentImages.length === 0) return;
        selectedImageIndex = Math.max(0, Math.min(index, currentImages.length - 1));
        if (typeof resetZoomState === 'function') resetZoomState();
        updateLightboxImage();
    };



    let lightboxBound = false;
    function setupLightbox() {
        if (!lightboxBound) {
            lightboxBound = true;
            document.getElementById('lightbox-close')?.addEventListener('click', closeLightbox);
            document.getElementById('lightbox-prev')?.addEventListener('click', (e) => {
                e.stopPropagation();
                navigateLightbox(-1);
            });
            document.getElementById('lightbox-next')?.addEventListener('click', (e) => {
                e.stopPropagation();
                navigateLightbox(1);
            });

            const imgContainer = document.getElementById('lightbox-img-container');
            imgContainer?.addEventListener('mousedown', (e) => {
                if (window.innerWidth <= 768 || e.button !== 0 || e.target.closest('button')) return;
                hasDragged = false;
                if (!isZoomed) return;

                isPanning = true;
                panStartX = e.clientX - panX;
                panStartY = e.clientY - panY;
                applyZoomTransform(false);
                e.preventDefault();
            });

            window.addEventListener('mousemove', (e) => {
                if (!isPanning || !isZoomed) return;
                const nextX = e.clientX - panStartX;
                const nextY = e.clientY - panStartY;
                if (Math.abs(nextX - panX) > 3 || Math.abs(nextY - panY) > 3) {
                    hasDragged = true;
                }
                panX = nextX;
                panY = nextY;
                clampPanOffsets();
                applyZoomTransform(false);
            });

            window.addEventListener('mouseup', () => {
                if (!isPanning) return;
                isPanning = false;
                applyZoomTransform(true);
                setTimeout(() => { hasDragged = false; }, 0);
            });

            imgContainer?.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                if (hasDragged) {
                    hasDragged = false;
                    return;
                }
                toggleZoom(e);
            });

            document.getElementById('custom-lightbox')?.addEventListener('click', (e) => {
                if (e.target.id === 'custom-lightbox') closeLightbox();
            });

            document.addEventListener('keydown', (e) => {
                const overlay = document.getElementById('custom-lightbox');
                if (!overlay || !overlay.classList.contains('active')) return;
                if (e.key === 'Escape') closeLightbox();
                else if (e.key === 'ArrowLeft') navigateLightbox(-1);
                else if (e.key === 'ArrowRight') navigateLightbox(1);
            });
        }
        renderLightboxThumbnails();
    }

    window.openLightbox = function(index) {
        if (window.innerWidth <= 768) return;
        if (!Array.isArray(currentImages) || currentImages.length === 0) return;
        selectedImageIndex = Math.max(0, Math.min(index, currentImages.length - 1));
        resetZoomState();
        updateLightboxImage();
        const overlay = document.getElementById('custom-lightbox');
        if (overlay) {
            overlay.style.display = 'flex';
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    function resetZoomState() {
        isZoomed = false;
        isPanning = false;
        hasDragged = false;
        panX = 0;
        panY = 0;
        applyZoomTransform(false);
    }

    function closeLightbox() {
        const overlay = document.getElementById('custom-lightbox');
        if (overlay) {
            overlay.classList.remove('active');
            overlay.style.display = 'none';
            document.body.style.overflow = '';
        }
        resetZoomState();
    }

    function navigateLightbox(dir) {
        if (!Array.isArray(currentImages) || currentImages.length === 0) return;
        const total = currentImages.length;
        selectedImageIndex = (selectedImageIndex + dir + total) % total;
        resetZoomState();
        updateLightboxImage();
    }

    function updateLightboxImage() {
        const img = document.getElementById('lightbox-main-img');
        const counter = document.getElementById('lightbox-counter');
        const prevBtn = document.getElementById('lightbox-prev');
        const nextBtn = document.getElementById('lightbox-next');
        const total = currentImages.length;

        if (img) {
            img.src = currentImages[selectedImageIndex] || '';
            img.alt = getGalleryImageAlt(selectedImageIndex);
        }
        if (counter) counter.innerText = `${selectedImageIndex + 1} / ${total}`;
        if (prevBtn) prevBtn.style.display = total > 1 ? '' : 'none';
        if (nextBtn) nextBtn.style.display = total > 1 ? '' : 'none';
        document.querySelectorAll('.lightbox-thumb-item-container').forEach((t, i) => t.classList.toggle('selected', i === selectedImageIndex));
    }

    function toggleZoom(event = null) {
        if (window.innerWidth <= 768) return;
        isZoomed = !isZoomed;
        isPanning = false;

        if (!isZoomed) {
            panX = 0;
            panY = 0;
            applyZoomTransform(true);
            return;
        }

        const container = document.getElementById('lightbox-img-container');
        if (event && container) {
            const rect = container.getBoundingClientRect();
            const offsetFromCenterX = (rect.left + rect.width / 2) - event.clientX;
            const offsetFromCenterY = (rect.top + rect.height / 2) - event.clientY;
            panX = offsetFromCenterX * (ZOOM_SCALE - 1) * 0.5;
            panY = offsetFromCenterY * (ZOOM_SCALE - 1) * 0.5;
            clampPanOffsets();
        } else {
            panX = 0;
            panY = 0;
        }

        applyZoomTransform(true);
    }

    function setupVariantAccordion() {
        const btn = document.getElementById('variant-accordion-btn');
        if (!btn) return;
        const newBtn = btn.cloneNode(true);
        btn.parentNode.replaceChild(newBtn, btn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            renderVariantDrawerFiltered(currentFilteredVariants.length ? currentFilteredVariants : currentVariants);
            openVariantDrawer();
        });

        const closeDrawerBtn = document.getElementById('close-variant-drawer');
        if (closeDrawerBtn && !closeDrawerBtn.dataset.boundClose) {
            closeDrawerBtn.dataset.boundClose = 'true';
            closeDrawerBtn.addEventListener('click', closeVariantDrawer);
        }

        const overlay = document.getElementById('variant-drawer-overlay');
        if (overlay && !overlay.dataset.boundClose) {
            overlay.dataset.boundClose = 'true';
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) closeVariantDrawer();
            });
        }
    }

    function updateVariantDrawerHeader(variants) {
        const drawerTitleEl = document.querySelector('#variant-drawer .variant-drawer-header h3');
        if (!drawerTitleEl) return;

        const list = Array.isArray(variants) ? variants : [];
        const hasDimensionLikeSize = list.some(v =>
            /(\d+\s*(cm|mm|m²|m)\b|\d+\s*[x×]\s*\d+)/i.test(String(v?.size || ''))
        );
        const baseLabel = hasDimensionLikeSize ? 'Storlekar' : 'Välj variant';
        const cleanColor = formatDisplayColor(selectedColor);

        drawerTitleEl.textContent = cleanColor && cleanColor.toLowerCase() !== 'standard'
            ? `${baseLabel} – ${cleanColor}`
            : baseLabel;
    }

    function openVariantDrawer() {
        const overlay = document.getElementById('variant-drawer-overlay');
        const drawer = document.getElementById('variant-drawer');
        if (!overlay || !drawer) return;

        updateVariantDrawerHeader(currentFilteredVariants.length ? currentFilteredVariants : currentVariants);

        overlay.style.display = 'block';
        drawer.style.display = 'block';
        requestAnimationFrame(() => {
            overlay.classList.add('open', 'active');
            drawer.classList.add('open', 'active');
            drawer.style.transform = 'translateX(0)';
        });
        document.body.classList.add('drawer-open');
        document.body.style.overflow = 'hidden';
    }

    window.closeVariantDrawer = function() {
        const overlay = document.getElementById('variant-drawer-overlay');
        const drawer = document.getElementById('variant-drawer');
        if (!overlay || !drawer) return;
        drawer.style.transform = 'translateX(100%)';
        overlay.classList.remove('open', 'active');
        drawer.classList.remove('open', 'active');
        setTimeout(() => {
            if (!drawer.classList.contains('active')) {
                overlay.style.display = '';
                drawer.style.display = '';
                document.body.classList.remove('drawer-open');
                document.body.style.overflow = '';
            }
        }, 400);
    };

    function renderVariantDrawerFiltered(variants) {
        const body = document.getElementById('variant-drawer-body');
        if (!body) return;
        if (!variants || variants.length === 0) {
            body.innerHTML = '<div class="variant-drawer-empty">Inga storlekar tillgängliga</div>';
            return;
        }
        const colorDefaultImgs = getColorGalleryImages(variants);

        body.innerHTML = variants.map((variant, index) => {
            const isSelected = selectedVariant && selectedVariant.id === variant.id;
            const displayPrice = getDisplayPrice(currentProduct, variant);
            const originalPrice = getOriginalPrice(currentProduct, variant);
            const hasDisc = hasValidDiscount(variant.discount_price, variant.price);
            const vImgs = normalizeVariantImages(variant);
            const thumbImg = vImgs[0] || colorDefaultImgs[0] || (currentImages[0] || '');

            return `
                <div class="variant-drawer-item ${isSelected ? 'selected' : ''} ${variant.stock <= 0 ? 'out-of-stock' : ''}" onclick="selectVariantFromFiltered(${index})">
                    <div class="variant-drawer-image">
                        <img src="${thumbImg}" alt="${escapeHtml(getVariantImageAlt(variant, variant.size))}" onerror="this.style.display='none'">
                    </div>
                    <div class="variant-drawer-info">
                        <span class="variant-size">${escapeHtml(variant.size || '-')}</span>
                        <span class="variant-price">
                            ${hasDisc
                                ? '<span class="current-price price-discount">' + displayPrice + ' Kr</span> <span class="original-price">' + originalPrice + ' Kr</span>'
                                : '<span class="current-price">' + displayPrice + ' Kr</span>'}
                        </span>
                        <span class="variant-stock ${variant.stock > 0 ? 'in-stock' : 'out'}">
                            ${variant.stock > 0 ? 'I lager' : 'Slutsåld'}
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    }

    function formatCleanSizeForAccordion(rawSize, rawColor) {
        let sizeStr = String(rawSize || '').trim();
        const colorStr = String(rawColor || '').trim();
        if (!sizeStr) return '';

        if (colorStr) {
            const escapedColor = colorStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            sizeStr = sizeStr
                .replace(new RegExp(`\\s*[.,/•·–—-]\\s*${escapedColor}(?:\\s*\\([^)]*\\))?$`, 'i'), '')
                .trim();
        }
        return sizeStr;
    }

    function updateAccordionDisplay() {
        const accordionSubtitle = document.getElementById('selected-variant-display');
        if (!accordionSubtitle) return;

        const cleanColor = formatDisplayColor(selectedColor);
        const cleanSize = selectedVariant && selectedVariant.size
            ? formatCleanSizeForAccordion(selectedVariant.size, cleanColor)
            : '';

        if (cleanSize && cleanColor && cleanSize.toLowerCase() !== cleanColor.toLowerCase()) {
            accordionSubtitle.textContent = cleanSize + ', ' + cleanColor;
        } else {
            accordionSubtitle.textContent = cleanSize || cleanColor || 'Välj storlek';
        }
    }

    window.selectVariantFromFiltered = function(index, closeDrawer = true) {
        selectedVariant = currentFilteredVariants[index];
        if (!selectedVariant) return;

        document.querySelectorAll('.variant-drawer-item').forEach((item, i) => item.classList.toggle('selected', i === index));
        updateAccordionDisplay();
        updateProductSubtitle(selectedVariant);

        const priceEl = document.getElementById('product-price');
        if (priceEl) {
            const hasDisc = hasValidDiscount(selectedVariant.discount_price, selectedVariant.price);
            const displayPrice = getDisplayPrice(currentProduct, selectedVariant);
            const originalPrice = getOriginalPrice(currentProduct, selectedVariant);
            priceEl.innerHTML = hasDisc
                ? '<span class="discount-price">' + displayPrice + ' Kr</span><span class="original-price">' + originalPrice + ' Kr</span>'
                : '<span class="normal-price">' + displayPrice + ' Kr</span>';
        }

        const stockInfo = document.getElementById('stock-info');
        const stockText = stockInfo?.querySelector('.stock-text');
        const stockDot = stockInfo?.querySelector('.stock-dot');
        if (stockInfo && stockText && stockDot) {
            stockInfo.classList.add('active');
            if (selectedVariant.stock <= 0) {
                stockText.textContent = 'Slutsåld';
                stockText.className = 'stock-text out';
                stockDot.className = 'stock-dot out';
            } else if (selectedVariant.stock <= 3) {
                stockText.textContent = 'Endast ' + selectedVariant.stock + ' tillgängliga - Klar för leverans';
                stockText.className = 'stock-text low';
                stockDot.className = 'stock-dot low';
            } else {
                stockText.textContent = 'I lager';
                stockText.className = 'stock-text in-stock';
                stockDot.className = 'stock-dot in-stock';
            }
        }

        const addBtn = document.getElementById('add-to-cart-btn');
        if (addBtn) {
            addBtn.disabled = selectedVariant.stock <= 0;
            addBtn.textContent = selectedVariant.stock > 0 ? 'Lägg i Varukorg' : 'Slutsåld';
            addBtn.style.opacity = '1';
            addBtn.style.pointerEvents = 'auto';
        }

        const sizeDisplayText = document.getElementById('selected-size-display-text');
        if (sizeDisplayText && selectedVariant) {
            sizeDisplayText.textContent = selectedVariant.size || '';
        }

        if (closeDrawer) window.closeVariantDrawer();
    };

    function getActiveCartImages() {
        if (selectedVariant) {
            const vImgs = normalizeVariantImages(selectedVariant);
            if (vImgs.length > 0) return vImgs;
        }
        return (currentImages && currentImages.length > 0) ? currentImages : (productImages || []);
    }

    function resolveProductShippingClass(product = {}) {
        if (['furniture_lg', 'oversized', 'furniture_md', 'standard_99', 'standard', 'free_shipping'].includes(product.shipping_class)) {
            return product.shipping_class;
        }
        const lengthCm = parseFloat(product.pkg_length ?? product.package_length_cm) || 0;
        const widthCm = parseFloat(product.pkg_width ?? product.package_width_cm) || 0;
        const heightCm = parseFloat(product.pkg_height ?? product.package_height_cm) || 0;
        const weightKg = parseFloat(product.weight ?? product.weight_kg) || 0;
        const maxSide = Math.max(lengthCm, widthCm, heightCm);
        const volumeCm3 = (lengthCm > 0 && widthCm > 0 && heightCm > 0) ? (lengthCm * widthCm * heightCm) : 0;

        if (maxSide >= 140 || weightKg >= 25 || volumeCm3 >= 220000) return 'furniture_lg';
        if (maxSide >= 55 || weightKg >= 8 || volumeCm3 >= 55000) return 'furniture_md';
        return 'standard_99';
    }

    function setupAddToCart(fields) {
        const btn = document.getElementById('add-to-cart-btn');
        if (!btn) return;
        const productShippingClass = resolveProductShippingClass(currentProduct);

        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            if (typeof ProductCalculator !== 'undefined' && ProductCalculator.isReady && ProductCalculator.isReady()) {
                const calcItem = ProductCalculator.getCartItem();
                if (calcItem) {
                    const enrichedCalcItem = {
                        ...calcItem,
                        shipping_class: calcItem.shipping_class || productShippingClass,
                        weight: calcItem.weight ?? currentProduct.weight ?? currentProduct.weight_kg ?? null,
                        pkg_length: calcItem.pkg_length ?? currentProduct.pkg_length ?? currentProduct.package_length_cm ?? null,
                        pkg_width: calcItem.pkg_width ?? currentProduct.pkg_width ?? currentProduct.package_width_cm ?? null,
                        pkg_height: calcItem.pkg_height ?? currentProduct.pkg_height ?? currentProduct.package_height_cm ?? null
                    };
                    let cart = JSON.parse(localStorage.getItem('siteCartItems')) || [];
                    const existing = cart.find(item => item.cartItemId === enrichedCalcItem.cartItemId);
                    if (existing) existing.quantity = (existing.quantity || 1) + enrichedCalcItem.quantity;
                    else cart.push(enrichedCalcItem);
                    localStorage.setItem('siteCartItems', JSON.stringify(cart));
                    if (typeof updateCartBadge === 'function') updateCartBadge();
                    if (typeof openMiniCart === 'function') openMiniCart();
                    ProductCalculator.reset();
                    return;
                }
            }

            if (!selectedVariant) {
                const isSimpleNoVariant = currentProduct.product_type === 'simple' && (!currentVariants || currentVariants.length === 0);
                if (!isSimpleNoVariant) {
                    alert('Välj storlek först');
                    return;
                }
            }

            const displayPrice = getDisplayPrice(currentProduct, selectedVariant);
            const originalPrice = getOriginalPrice(currentProduct, selectedVariant);
            const variantLabel = (selectedVariant && selectedVariant.size) || currentProduct.simple_size || 'Standard';
            const colorName = (selectedVariant && selectedVariant.color) || currentProduct.simple_color || selectedColor || 'Standard';
            const activeImgs = getActiveCartImages();
            const cartItemId = `${currentProduct.id}_${variantLabel}_${colorName}`;

            const cartItem = {
                id: currentProduct.id,
                cartItemId,
                name: fields.Name,
                price: displayPrice,
                original_price: originalPrice,
                image: activeImgs[0] || '',
                variants: variantLabel,
                color: colorName,
                shipping_class: productShippingClass,
                weight: currentProduct.weight ?? currentProduct.weight_kg ?? null,
                pkg_length: currentProduct.pkg_length ?? currentProduct.package_length_cm ?? null,
                pkg_width: currentProduct.pkg_width ?? currentProduct.package_width_cm ?? null,
                pkg_height: currentProduct.pkg_height ?? currentProduct.package_height_cm ?? null,
                delivery: fields.Delivery_time || '3-7 arbetsdagar',
                quantity: 1
            };

            let cart = JSON.parse(localStorage.getItem('siteCartItems')) || [];
            const existing = cart.find(item => item.cartItemId === cartItemId);
            if (existing) existing.quantity = (existing.quantity || 1) + 1;
            else cart.push(cartItem);
            localStorage.setItem('siteCartItems', JSON.stringify(cart));
            if (typeof updateCartBadge === 'function') updateCartBadge();
            if (typeof openMiniCart === 'function') openMiniCart();
        });
    }

    function upsertMetaTag(attrName, attrValue, content) {
        let tag = document.querySelector(`meta[${attrName}="${attrValue}"]`);
        if (!tag) {
            tag = document.createElement('meta');
            tag.setAttribute(attrName, attrValue);
            document.head.appendChild(tag);
        }
        tag.setAttribute('content', content || '');
    }

    function normalizeCanonicalUrl(rawCanonical, fallbackPath) {
        const cleanFallbackPath = String(fallbackPath || '/').startsWith('/')
            ? String(fallbackPath || '/')
            : '/' + String(fallbackPath || '');
        const fallbackUrl = 'https://www.dekorist.se' + cleanFallbackPath;

        if (!rawCanonical || !String(rawCanonical).trim()) {
            return fallbackUrl;
        }

        const trimmed = String(rawCanonical).trim();
        try {
            const parsed = trimmed.startsWith('http')
                ? new URL(trimmed)
                : new URL(trimmed.startsWith('/') ? trimmed : '/' + trimmed, 'https://www.dekorist.se');

            if (parsed.hostname === 'dekorist.se' || parsed.hostname === 'www.dekorist.se') {
                parsed.protocol = 'https:';
                parsed.hostname = 'www.dekorist.se';
            }
            return `${parsed.origin}${parsed.pathname}${parsed.search}`;
        } catch (e) {
            return fallbackUrl;
        }
    }
    
    function updateProductMetaTags(product) {
        if (!product) return;

        const productName = String(product.name || 'Produkt').trim();
        const seoTitle = String(product.seo_title || '').trim() || `${productName} | DEKORIST`;
        const plainDesc = String(product.description || '')
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
        const seoDescription = String(product.seo_description || '').trim()
            || (plainDesc ? plainDesc.slice(0, 158) : `Köp ${productName} online hos DEKORIST.`);

        const slugPart = String(product.slug || '').trim();
        const defaultPath = slugPart ? `/produkt/${slugPart}` : window.location.pathname;
        const canonicalUrl = normalizeCanonicalUrl(product.canonical_url, defaultPath);

        const rawOgImage = String(product.og_image || '').trim();
        const firstGalleryImg = Array.isArray(product.images) && product.images.length > 0
            ? String(product.images[0] || '').trim()
            : '';
        const ogImage = rawOgImage || firstGalleryImg;

        const isNoindex = Boolean(
            product.noindex === true ||
            String(product.noindex || '').toLowerCase() === 'true' ||
            String(product.robots || '').toLowerCase().includes('noindex')
        );

        document.title = seoTitle;

        upsertMetaTag('name', 'description', seoDescription);
        if (product.seo_keywords) {
            upsertMetaTag('name', 'keywords', String(product.seo_keywords).trim());
        }
        upsertMetaTag('name', 'robots', isNoindex ? 'noindex, nofollow' : 'index, follow');

        let canonicalEl = document.querySelector('link[rel="canonical"]');
        if (!canonicalEl) {
            canonicalEl = document.createElement('link');
            canonicalEl.setAttribute('rel', 'canonical');
            document.head.appendChild(canonicalEl);
        }
        canonicalEl.setAttribute('href', canonicalUrl);

        upsertMetaTag('property', 'og:type', 'product');
        upsertMetaTag('property', 'og:site_name', 'DEKORIST');
        upsertMetaTag('property', 'og:title', seoTitle);
        upsertMetaTag('property', 'og:description', seoDescription);
        upsertMetaTag('property', 'og:url', canonicalUrl);
        if (ogImage) {
            upsertMetaTag('property', 'og:image', ogImage);
        }

        upsertMetaTag('name', 'twitter:card', ogImage ? 'summary_large_image' : 'summary');
        upsertMetaTag('name', 'twitter:title', seoTitle);
        upsertMetaTag('name', 'twitter:description', seoDescription);
        if (ogImage) {
            upsertMetaTag('name', 'twitter:image', ogImage);
        }

        const displayPrice = getDisplayPrice(product, selectedVariant);
        const variantsList = Array.isArray(product.product_variants) ? product.product_variants : [];
        const hasStock = variantsList.length > 0
            ? variantsList.some(v => Number(v.stock || 0) > 0)
            : (product.stock_status !== 'out_of_stock' && (product.manage_stock === false || Number(product.stock ?? 10) > 0));

        const schemaImages = [...new Set([
            ...(ogImage ? [ogImage] : []),
            ...(Array.isArray(product.images) ? product.images : [])
        ].filter(Boolean))];

        const productSchema = {
            '@context': 'https://schema.org',
            '@type': product.schema_type || 'Product',
            'name': productName,
            'description': seoDescription,
            'image': schemaImages,
            'sku': (selectedVariant && selectedVariant.sku) || product.sku || String(product.id || ''),
            'brand': {
                '@type': 'Brand',
                'name': 'DEKORIST'
            },
            'offers': {
                '@type': 'Offer',
                'url': canonicalUrl,
                'priceCurrency': 'SEK',
                'price': Number(displayPrice || product.base_price || 0),
                'availability': hasStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock'
            }
        };

        const cats = parseProductCategories(product.categories);
        const primaryCatSlug = cats[0] || '';
        const primaryCatName = primaryCatSlug ? (CATEGORY_TITLE_MAP[primaryCatSlug] || primaryCatSlug) : '';

        const breadcrumbItems = [
            {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Hem',
                'item': 'https://www.dekorist.se/'
            }
        ];
        if (primaryCatSlug) {
            breadcrumbItems.push({
                '@type': 'ListItem',
                'position': 2,
                'name': primaryCatName,
                'item': `https://www.dekorist.se/${primaryCatSlug}/`
            });
        }
        breadcrumbItems.push({
            '@type': 'ListItem',
            'position': breadcrumbItems.length + 1,
            'name': productName,
            'item': canonicalUrl
        });

        const breadcrumbSchema = {
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            'itemListElement': breadcrumbItems
        };

        const existingSchema = document.querySelector('script[data-product-schema="true"]');
        if (existingSchema) existingSchema.remove();

        const schemaScript = document.createElement('script');
        schemaScript.setAttribute('type', 'application/ld+json');
        schemaScript.setAttribute('data-product-schema', 'true');
        schemaScript.textContent = JSON.stringify([productSchema, breadcrumbSchema], null, 2);
        document.head.appendChild(schemaScript);
    }

    window.addEventListener('popstate', () => {
        if (!Array.isArray(currentVariants) || currentVariants.length === 0) return;
        const popColorKey = getQueryColorKey();
        if (!popColorKey) return;
        const matchedVariant = currentVariants.find(v => normalizeColorKey(v.color) === popColorKey);
        if (matchedVariant && normalizeColorKey(matchedVariant.color) !== normalizeColorKey(selectedColor)) {
            mainGalleryActive = false;
            renderColorSwatches(currentVariants, matchedVariant);
        }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProductPage);
    } else {
        initProductPage();
    }
}