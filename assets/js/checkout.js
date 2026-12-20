// ==========================================
// CHECKOUT.JS - v4.6 (Adres Girilince Guncellenen Frakt + Odeme Sonrasi Siparis + Variant Label Fix + Rabatt)
// ==========================================

document.addEventListener('DOMContentLoaded', () => {

// ==========================================
// STOK KONTROL FONKSIYONLARI (Fallback)
// ==========================================
if (typeof fetchProductStock === 'undefined') {
    async function fetchProductStock(productId, variantLabel, itemData) {
        try {
            const product = await supabaseGetOne('products', { id: 'eq.' + productId });
            if (!product) return { stock: 999 };

            if (itemData && itemData.isM2 && product.m2_stock_per_width) {
                let stockData;
                try {
                    stockData = typeof product.m2_stock_per_width === 'string'
                        ? JSON.parse(product.m2_stock_per_width)
                        : product.m2_stock_per_width;
                } catch (e) {
                    stockData = {};
                }

                const widthCm = String(Math.round(parseFloat(itemData.en) || 0));
                const availableMeters = stockData[widthCm];

                if (availableMeters !== undefined && availableMeters !== null) {
                    const widthMeters = parseFloat(widthCm) / 100;
                    const totalM2 = Math.floor(availableMeters * widthMeters);
                    return { stock: totalM2, type: 'm2', rawStock: availableMeters, unit: 'm' };
                }
                return { stock: 0, type: 'm2', rawStock: 0, unit: 'm' };
            }

            if (variantLabel && variantLabel !== 'Standard') {
                const variants = await supabaseGet('product_variants', {
                    product_id: 'eq.' + productId,
                    select: '*'
                });
                if (variants && variants.length > 0) {
                    const variant = variants.find(v => {
                        const vSize = (v.size || '').trim().toLowerCase();
                        const vLabelField = (v.variant_label || '').trim().toLowerCase();
                        const target = (variantLabel || '').trim().toLowerCase();
                        return (vSize && vSize === target) || (vLabelField && vLabelField === target);
                    });
                    if (variant && variant.stock !== undefined && variant.stock !== null) {
                        return { stock: parseInt(variant.stock) || 0 };
                    }
                }
            }

            const stock = product.stock !== undefined && product.stock !== null
                ? parseInt(product.stock) : 999;
            return { stock: stock };

        } catch (err) {
            console.error('[Stock] fetchProductStock hatasi:', err);
            return { stock: 999 };
        }
    }
}

if (typeof showStockWarning === 'undefined') {
    function showStockWarning(message) {
        let toast = document.getElementById('stock-warning-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'stock-warning-toast';
            toast.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: #e54d42;
                color: #fff;
                padding: 14px 20px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                z-index: 99999;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                transform: translateX(120%);
                transition: transform 0.3s ease;
                max-width: 320px;
                line-height: 1.4;
            `;
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        requestAnimationFrame(() => { toast.style.transform = 'translateX(0)'; });
        clearTimeout(toast._hideTimer);
        toast._hideTimer = setTimeout(() => { toast.style.transform = 'translateX(120%)'; }, 4000);
    }
}

function saveCustomerToLocalStorage() {
    const customerData = {
        firstName: document.getElementById('billing_first_name')?.value?.trim() || '',
        lastName: document.getElementById('billing_last_name')?.value?.trim() || '',
        email: document.getElementById('billing_email')?.value?.trim() || '',
        phone: document.getElementById('billing_phone')?.value?.trim() || '',
        address: document.getElementById('billing_address_1')?.value?.trim() || '',
        postcode: document.getElementById('billing_postcode')?.value?.trim() || '',
        city: document.getElementById('billing_city')?.value?.trim() || ''
    };
    localStorage.setItem('DEKORIST_checkout_customer', JSON.stringify(customerData));
}

let stripe = null;
let elements = null;
let paymentElement = null;
let currentClientSecret = null;
let currentPaymentIntentId = null;
let isSubmitting = false;
let isInitializingPayment = false;
let lastPaymentPayloadKey = '';

if (typeof Stripe !== 'undefined' && CONFIG?.STRIPE?.PUBLISHABLE_KEY) {
    stripe = Stripe(CONFIG.STRIPE.PUBLISHABLE_KEY);
    console.log('Stripe baslatildi');
} else {
    console.error('Stripe.js yuklenemedi veya config eksik!');
}

const checkoutContainer = document.getElementById('checkout-content-root');
const emptyCartMessage = document.getElementById('empty-cart-message-box');
const productListContainer = document.querySelector('.summary-product-list');
const subtotalDisplay = document.getElementById('subtotal-display');
const grandTotalDisplay = document.getElementById('grand-total-display');
const confirmBtn = document.getElementById('confirm-payment-btn');
const statusMessage = document.getElementById('checkout-validation-error');
const paymentSection = document.getElementById('payment-section');
const paymentElementContainer = document.getElementById('payment-element');
const addressForm = document.getElementById('address-form');

function getCart() {
    try {
        return JSON.parse(localStorage.getItem('siteCartItems')) || [];
    } catch (e) {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem('siteCartItems', JSON.stringify(cart));
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function isPlaceholderVariantLabel(val) {
    const norm = String(val ?? '').trim().toLowerCase();
    return !norm || ['standard', 'std', 'default', 'ingen', 'none', 'n/a', '-'].includes(norm);
}

function formatCheckoutVariantText(item) {
    const rawVariant = String(item?.variants || '').trim();
    const parts = rawVariant
        .split(/\s*[·/]\s*/)
        .map(p => p.trim())
        .filter(p => p && !isPlaceholderVariantLabel(p));

    const uniqueParts = [];
    parts.forEach(p => {
        if (!uniqueParts.some(u => u.toLowerCase() === p.toLowerCase())) {
            uniqueParts.push(p);
        }
    });

    const baseText = uniqueParts.join(' · ') || (!isPlaceholderVariantLabel(rawVariant) ? rawVariant : '');
    const colorText = String(item?.color || '').trim();
    const showColor = colorText && !isPlaceholderVariantLabel(colorText) && colorText.toLowerCase() !== baseText.toLowerCase();

    if (baseText && showColor) return `${baseText} (${colorText})`;
    return baseText || (showColor ? colorText : '');
}

// ==========================================
// KARGO (FRAKT) HESAPLAMA FONKSIYONLARI
// ==========================================
function normalizeSwedishPostcode(raw) {
    const digits = String(raw || '').replace(/\D/g, '');
    return digits.length === 5 ? digits : '';
}

function isRemoteSwedishRegion(postcode5) {
    if (!postcode5) return false;
    const prefix = parseInt(postcode5.slice(0, 2), 10);
    return (prefix >= 80 && prefix <= 98) || prefix === 62;
}

function resolveItemShippingClass(item = {}) {
    if (
        item.shipping_class === 'furniture_lg' ||
        item.shipping_class === 'oversized' ||
        item.shipping_class === 'furniture_md' ||
        item.shipping_class === 'standard_99' ||
        item.shipping_class === 'free_shipping'
    ) {
        return item.shipping_class;
    }

    const lengthCm = parseFloat(item.pkg_length ?? item.length_cm) || 0;
    const widthCm = parseFloat(item.pkg_width ?? item.width_cm) || 0;
    const heightCm = parseFloat(item.pkg_height ?? item.height_cm) || 0;
    const weightKg = parseFloat(item.weight) || 0;
    const maxSide = Math.max(lengthCm, widthCm, heightCm);
    const volumeCm3 = (lengthCm > 0 && widthCm > 0 && heightCm > 0)
        ? (lengthCm * widthCm * heightCm)
        : 0;

    if (maxSide >= 140 || weightKg >= 25 || volumeCm3 >= 220000) {
        return 'furniture_lg';
    }
    if (maxSide >= 55 || weightKg >= 8 || volumeCm3 >= 55000) {
        return 'furniture_md';
    }
    return 'standard_99';
}

function calculateCartShipping(cart, rawPostcode) {
    if (!cart || cart.length === 0) {
        return {
            ready: false,
            fee: 0,
            tier: 'none',
            label: 'Ange leveransadress',
            methodName: 'Standardfrakt',
            postcode: ''
        };
    }

    const postcode = normalizeSwedishPostcode(rawPostcode);
    const addressVal = document.getElementById('billing_address_1')?.value?.trim() || '';
    const cityVal = document.getElementById('billing_city')?.value?.trim() || '';
    const hasAddressDetails = Boolean(postcode && (addressVal.length >= 2 || cityVal.length >= 2));

    let highestTier = 'standard_99';
    let totalUnits = 0;
    let hasFreeShippingItem = false;

    cart.forEach(item => {
        const qty = parseInt(item.quantity, 10) || 1;
        totalUnits += qty;

        const cls = resolveItemShippingClass(item);
        if (cls === 'free_shipping') {
            hasFreeShippingItem = true;
        } else if (cls === 'furniture_lg' || cls === 'oversized') {
            highestTier = 'furniture_lg';
        } else if (cls === 'furniture_md' && highestTier !== 'furniture_lg') {
            highestTier = 'furniture_md';
        }
    });

    if (!postcode) {
        return {
            ready: false,
            fee: 0,
            tier: hasFreeShippingItem ? 'free_shipping' : highestTier,
            label: 'Ange leveransadress',
            methodName: 'Leveransadress saknas',
            postcode: ''
        };
    }

    if (hasFreeShippingItem) {
        return {
            ready: hasAddressDetails || Boolean(postcode),
            fee: 0,
            tier: 'free_shipping',
            label: 'Fri frakt (0 SEK)',
            methodName: 'Fri frakt',
            postcode
        };
    }

    const isRemote = isRemoteSwedishRegion(postcode);
    let fee = 99;
    let methodName = 'Paketleverans';

    if (highestTier === 'furniture_lg') {
        fee = isRemote ? 649 : 499;
        if (totalUnits > 1) fee += (totalUnits - 1) * 99;
        methodName = isRemote ? 'Hemleverans (Tillagg Norrland/Gotland)' : 'Hemleverans';
    } else if (highestTier === 'furniture_md') {
        fee = isRemote ? 399 : 299;
        if (totalUnits > 1) fee += (totalUnits - 1) * 99;
        methodName = isRemote ? 'Hemleverans (Tillagg Norrland/Gotland)' : 'Hemleverans';
    } else {
        fee = 99;
        methodName = 'Paketleverans';
    }

    return {
        ready: hasAddressDetails || Boolean(postcode),
        fee,
        tier: highestTier,
        label: `${fee.toLocaleString('sv-SE')} SEK`,
        methodName,
        postcode
    };
}

function ensureShippingSummaryRow() {
    let shippingValEl = document.getElementById('shipping-display');
    if (shippingValEl) return shippingValEl;

    const subtotalRow = subtotalDisplay?.closest('.total-line, .summary-row, .total-row, div');
    if (!subtotalRow || !subtotalRow.parentElement) return null;

    const row = subtotalRow.cloneNode(true);
    row.id = 'shipping-summary-row';
    const spans = row.querySelectorAll('span, p, strong');
    if (spans.length >= 2) {
        spans[0].textContent = 'Frakt:';
        spans[1].id = 'shipping-display';
        spans[1].textContent = 'Ange leveransadress';
    }
    subtotalRow.parentElement.insertBefore(row, subtotalRow.nextSibling);
    return document.getElementById('shipping-display');
}

function resolveItemOriginalPrice(item, currentPrice) {
    const candidates = [
        item?.originalPrice,
        item?.original_price,
        item?.compareAtPrice,
        item?.compare_at_price,
        item?.regularPrice,
        item?.regular_price,
        item?.basePrice,
        item?.base_price,
        item?.oldPrice,
        item?.old_price
    ];

    for (const raw of candidates) {
        if (raw === null || raw === undefined || raw === '') continue;
        const parsed = parseFloat(raw);
        if (!Number.isNaN(parsed) && parsed > currentPrice) {
            return parsed;
        }
    }
    return 0;
}

function renderCheckoutItems() {
    const cart = getCart();

    if (cart.length === 0) {
        checkoutContainer.style.display = 'none';
        emptyCartMessage.style.display = 'flex';
        return;
    }

    checkoutContainer.style.display = 'grid';
    emptyCartMessage.style.display = 'none';

    productListContainer.innerHTML = '';
    let total = 0;
    let originalSubtotal = 0;

    cart.forEach((item, index) => {
        const qty = item.quantity || 1;
        const price = parseFloat(item.price) || 0;
        const itemTotal = price * qty;
        total += itemTotal;

        const compareUnit = resolveItemOriginalPrice(item, price);
        const hasItemDiscount = compareUnit > price;
        const compareTotal = hasItemDiscount ? compareUnit * qty : itemTotal;
        originalSubtotal += compareTotal;

        let variantDisplay = (item.isM2 || item.isGardin) && item.size
            ? escapeHtml(item.size)
            : escapeHtml(formatCheckoutVariantText(item));

        if (item.isGardin && item.note && item.note.trim() !== '') {
            variantDisplay += '<br><span style="color:#666;font-size:12px;font-style:italic;">' + escapeHtml(item.note) + '</span>';
        }

        const deliveryText = String(item.delivery || '').toLowerCase().replace(/[–—]/g, '-');
        const isBestallningsvara =
            Boolean(item.is_bestallningsvara) ||
            deliveryText.includes('4-8') ||
            deliveryText.includes('beställningsvara') ||
            deliveryText.includes('bestallningsvara');

        const checkoutStockLabel = isBestallningsvara ? 'Beställningsvara' : 'I lager';
        const checkoutStockColor = isBestallningsvara ? '#b45309' : '#15803d';

        const originalPriceHtml = hasItemDiscount
            ? `<span class="item-original-price" style="font-size:12px;color:#888;text-decoration:line-through;">${compareTotal.toLocaleString('sv-SE')} SEK</span>`
            : '';

        const productEl = document.createElement('div');
        productEl.className = 'summary-item';
        productEl.innerHTML = `
            <a href="${item.url || '#'}" class="item-thumb-link">
            <img src="${item.image || ''}" alt="${item.name || ''}" class="item-thumb" onerror="this.style.display='none'">
            </a>
            <div class="item-details-wrapper">
                <div class="item-info-left">
                    <p class="item-name">${item.name || 'Urun'}</p>
                    <p class="item-variant">${variantDisplay}</p>
                    <p class="item-stock-status" style="font-size:12px;margin:2px 0 4px;color:${checkoutStockColor};">${escapeHtml(checkoutStockLabel)}</p>
                    <div class="quantity-control">
                        <button class="qty-btn minus" data-index="${index}">-</button>
                        <input type="text" class="qty-display" value="${qty}" readonly>
                        <button class="qty-btn plus" data-index="${index}">+</button>
                    </div>
                </div>
                <div class="item-actions">
                    <span class="item-price">${itemTotal.toLocaleString('sv-SE')} SEK</span>
                    ${originalPriceHtml}
                    <button class="remove-btn" data-index="${index}">Ta bort</button>
                </div>
            </div>
        `;
        productListContainer.appendChild(productEl);
    });

    const discountAmount = Math.max(0, originalSubtotal - total);
    const savingsEl = document.getElementById('savings-display');
    const savingsRow = savingsEl?.closest('.total-line');

    if (savingsEl && savingsRow) {
        if (discountAmount > 0) {
            savingsEl.textContent = `-${discountAmount.toLocaleString('sv-SE')} SEK`;
            savingsRow.style.display = 'flex';
        } else {
            savingsRow.style.display = 'none';
        }
    }

    const postcodeVal = document.getElementById('billing_postcode')?.value || '';
    const shippingInfo = calculateCartShipping(cart, postcodeVal);
    const shippingEl = ensureShippingSummaryRow();

    if (shippingEl) {
        shippingEl.innerText = shippingInfo.label;
        shippingEl.style.color = shippingInfo.ready ? '#181818' : '#6b7280';
        shippingEl.style.fontWeight = '600';
    }

    const grandTotal = total + shippingInfo.fee;

    subtotalDisplay.innerText = `${total.toLocaleString('sv-SE')} SEK`;
    grandTotalDisplay.innerText = `${grandTotal.toLocaleString('sv-SE')} SEK`;

    attachItemEvents();
}

function attachItemEvents() {
    document.querySelectorAll('.qty-btn.plus').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const index = parseInt(e.target.dataset.index);
            let cart = getCart();
            const item = cart[index];
            const currentQty = item.quantity || 1;
            const newQty = currentQty + 1;

            btn.disabled = true;
            btn.style.opacity = '0.5';

            try {
                const variantLabel = (item.isM2 || item.isGardin) && item.size
                    ? item.size
                    : (item.variants || 'Standard');

                const stockInfo = await fetchProductStock(item.id, variantLabel, item);
                const maxStock = stockInfo.stock;

                let totalNeeded;
                if (item.isM2 && item.m2) {
                    totalNeeded = newQty * parseFloat(item.m2);
                } else {
                    totalNeeded = newQty;
                }

                if (totalNeeded > maxStock) {
                    const maxAllowed = item.isM2 && item.m2
                        ? Math.floor(maxStock / parseFloat(item.m2))
                        : maxStock;

                    const unitLabel = item.isM2 ? 'm2' : 'st';
                    showStockWarning(`Endast ${maxStock} ${unitLabel} i lager for "${item.name}" (max ${maxAllowed} st)`);

                    btn.disabled = false;
                    btn.style.opacity = '1';
                    return;
                }

                item.quantity = newQty;
                saveCart(cart);
                renderCheckoutItems();
                initPaymentForm();

            } catch (err) {
                console.error('[Checkout] Stok kontrol hatasi:', err);
                item.quantity = newQty;
                saveCart(cart);
                renderCheckoutItems();
                initPaymentForm();
            } finally {
                btn.disabled = false;
                btn.style.opacity = '1';
            }
        });
    });

    document.querySelectorAll('.qty-btn.minus').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            let cart = getCart();
            cart[index].quantity = (cart[index].quantity || 1) - 1;
            if (cart[index].quantity <= 0) cart.splice(index, 1);
            saveCart(cart);
            renderCheckoutItems();
            initPaymentForm();
        });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            let cart = getCart();
            cart.splice(index, 1);
            saveCart(cart);
            renderCheckoutItems();
            initPaymentForm();
        });
    });
}

function validateForm() {
    const terms = document.getElementById('accept-terms');

    if (!addressForm.checkValidity()) {
        statusMessage.style.display = 'block';
        statusMessage.innerText = 'Vanligen fyll i alla obligatoriska falt korrekt.';
        addressForm.querySelectorAll('input[required]').forEach(input => {
            input.classList.toggle('input-error', !input.value.trim());
        });
        return false;
    }

    if (!terms.checked) {
        statusMessage.style.display = 'block';
        statusMessage.innerText = 'Vanligen godkann kopvillkoren for att fortsatta.';
        return false;
    }

    const cart = getCart();
    if (cart.length === 0) {
        statusMessage.style.display = 'block';
        statusMessage.innerText = 'Din varukorg ar tom.';
        return false;
    }

    statusMessage.style.display = 'none';
    return true;
}

function checkFormValidity() {
    const terms = document.getElementById('accept-terms');
    const isValid = addressForm.checkValidity() && terms.checked && getCart().length > 0;

    if (isValid) {
        confirmBtn.disabled = false;
        confirmBtn.classList.remove('btn-disabled');
        confirmBtn.innerText = 'Betala nu';
    } else {
        confirmBtn.disabled = true;
        confirmBtn.classList.add('btn-disabled');
        confirmBtn.innerText = 'Fyll i leveransadressen forst';
    }
    return isValid;
}

// ==========================================
// Payment Intent olustur (SADECE Stripe)
// ==========================================
async function initPaymentForm(forceRecreate = false) {
    console.log('initPaymentForm basladi...');

    if (!stripe) {
        console.error('Stripe yok!');
        if (paymentElementContainer) {
            paymentElementContainer.innerHTML = '<p style="color:#e54d42; padding:20px;">Betalningssystemet ar inte tillgangligt.</p>';
        }
        return false;
    }

    const cart = getCart();

    if (cart.length === 0) {
        if (paymentElement) {
            try { paymentElement.unmount(); } catch (_) {}
            paymentElement = null;
        }
        elements = null;
        currentClientSecret = null;
        currentPaymentIntentId = null;
        lastPaymentPayloadKey = '';
        if (paymentElementContainer) {
            paymentElementContainer.innerHTML = '<p style="color:#666; padding:20px; text-align:center;">Lagg till produkter i varukorgen for att se betalningsalternativ.</p>';
        }
        return false;
    }

    if (isInitializingPayment) {
        return false;
    }

    const formattedItems = cart.map(item => {
        const resolvedClass = resolveItemShippingClass(item);
        const cleanVariant = formatCheckoutVariantText({ ...item, color: null }) || item.variants || 'Standard';
        const baseItem = {
            id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity || 1,
            image: item.image || '',
            shipping_class: resolvedClass,
            weight: item.weight ?? null,
            pkg_length: item.pkg_length ?? null,
            pkg_width: item.pkg_width ?? null,
            pkg_height: item.pkg_height ?? null,
            original_variant: cleanVariant
        };

        if (item.isM2) {
            const widthCm = item.en || item.calc_width_cm || item.width_cm || 0;
            const lengthCm = item.boy || item.calc_length_cm || item.length_cm || 0;
            const m2Value = item.m2 || item.calc_m2 || ((widthCm / 100) * (lengthCm / 100)) || 0;
            const formValue = item.form || item.calc_form || 'Rektangular';

            return {
                ...baseItem,
                calculatorType: 'm2',
                calc_width_cm: widthCm,
                calc_length_cm: lengthCm,
                calc_m2: m2Value,
                calc_form: formValue,
                variant: item.size || `${widthCm}x${lengthCm} cm (${formValue})`,
                calculator_data: {
                    width_cm: widthCm,
                    length_cm: lengthCm,
                    m2: m2Value,
                    form: formValue,
                    is_square: formValue === 'Kare' || formValue === 'Rund' || (widthCm === lengthCm)
                }
            };
        }

        if (item.isGardin) {
            const widthCm = item.en || item.calc_width_cm || 0;
            const lengthCm = item.boy || item.calc_length_cm || 0;
            const metreValue = item.metre || item.calc_meters || ((widthCm / 100) * (item.pileRatio || 3.0)) || 0;
            const suspensionValue = item.suspension || item.calc_suspension || 'Gardinskena (Veckband)';

            return {
                ...baseItem,
                calculatorType: 'gardin',
                calc_width_cm: widthCm,
                calc_length_cm: lengthCm,
                calc_meters: metreValue,
                calc_suspension: suspensionValue,
                calc_note: item.note || item.calc_note || null,
                variant: item.size || `${widthCm}x${lengthCm} cm | ${metreValue.toFixed(2)} m`,
                calculator_data: {
                    width_cm: widthCm,
                    length_cm: lengthCm,
                    meters: metreValue,
                    suspension: suspensionValue,
                    note: item.note || null
                }
            };
        }

        return {
            ...baseItem,
            variant: cleanVariant,
            color: item.color || null
        };
    });

    const postcodeVal = document.getElementById('billing_postcode')?.value || '';
    const shippingInfo = calculateCartShipping(cart, postcodeVal);
    const shippingPayload = {
        postcode: shippingInfo.postcode,
        fee: shippingInfo.ready ? shippingInfo.fee : 0,
        tier: shippingInfo.tier,
        methodName: shippingInfo.methodName
    };

    const payloadKey = JSON.stringify({ items: formattedItems, shipping: shippingPayload });
    if (!forceRecreate && payloadKey === lastPaymentPayloadKey && paymentElement && currentClientSecret) {
        checkFormValidity();
        return true;
    }

    isInitializingPayment = true;

    try {
        console.log('Payment Intent istegi gonderiliyor...', shippingPayload);

        const response = await fetch(CONFIG.API.PAYMENT_INTENT, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                items: formattedItems,
                shipping: shippingPayload
            })
        });

        console.log('Response status:', response.status);

        if (!response.ok) {
            let errorMessage = 'Server fel';
            try {
                const errorData = await response.json();
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                errorMessage = `Server fel (${response.status})`;
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        console.log('clientSecret var mi:', !!data.clientSecret);

        if (!data.clientSecret) {
            throw new Error('clientSecret bos dondu!');
        }

        currentClientSecret = data.clientSecret;
        currentPaymentIntentId = data.paymentIntentId || null;
        lastPaymentPayloadKey = payloadKey;

        if (paymentElement) {
            try {
                paymentElement.unmount();
            } catch (_) {}
            paymentElement = null;
        }
        elements = null;

        elements = stripe.elements({
            clientSecret: data.clientSecret,
            appearance: {
                theme: 'stripe',
                variables: {
                    colorPrimary: '#000000',
                    colorBackground: '#ffffff',
                    colorText: '#333333',
                    colorDanger: '#e54d42',
                    borderRadius: '6px',
                    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
                }
            }
        });

        const paymentElementOptions = {
            layout: {
                type: 'tabs',
                defaultCollapsed: false
            }
        };

        const firstName = document.getElementById('billing_first_name')?.value?.trim();
        const lastName = document.getElementById('billing_last_name')?.value?.trim();
        const email = document.getElementById('billing_email')?.value?.trim();
        const phone = document.getElementById('billing_phone')?.value?.trim();
        const address = document.getElementById('billing_address_1')?.value?.trim();
        const postcode = document.getElementById('billing_postcode')?.value?.trim();
        const city = document.getElementById('billing_city')?.value?.trim();

        const billingDetails = {};
        if (firstName && lastName) billingDetails.name = `${firstName} ${lastName}`;
        if (email) billingDetails.email = email;
        if (phone) billingDetails.phone = phone;
        if (address) {
            billingDetails.address = {
                line1: address,
                postal_code: postcode || '',
                city: city || '',
                country: 'SE'
            };
        }

        if (Object.keys(billingDetails).length > 0) {
            paymentElementOptions.defaultValues = { billingDetails };
        }

        paymentElement = elements.create('payment', paymentElementOptions);

        paymentElementContainer.innerHTML = '';
        paymentElement.mount('#payment-element');

        console.log('Payment Element mount edildi!');
        checkFormValidity();
        return true;

    } catch (error) {
        console.error('Payment form hatasi:', error);
        lastPaymentPayloadKey = '';
        if (paymentElementContainer) {
            paymentElementContainer.innerHTML = `
                <div style="color:#e54d42; padding:20px; text-align:center;">
                    <p style="font-weight:600; margin-bottom:8px;">Ett fel uppstod</p>
                    <p style="font-size:13px; color:#666;">${escapeHtml(error.message)}</p>
                    <button type="button" onclick="location.reload()" style="margin-top:15px; padding:8px 20px; background:#000; color:#fff; border:none; border-radius:4px; cursor:pointer;">Forsok igen</button>
                </div>
            `;
        }
        return false;
    } finally {
        isInitializingPayment = false;
    }
}

// ==========================================
// SADECE Stripe odemesini onayla
// ==========================================
async function handlePayment() {
    if (isSubmitting) {
        console.log('Zaten islemde, cift tiklama engellendi');
        return;
    }

    if (!validateForm()) return;

    if (!elements || !stripe || !paymentElement) {
        statusMessage.style.display = 'block';
        statusMessage.innerText = 'Betalningsformularet ar inte redo.';
        return;
    }

    if (!currentClientSecret) {
        statusMessage.style.display = 'block';
        statusMessage.innerText = 'Betalningsinformationen ar inte redo. Vanligen uppdatera sidan.';
        return;
    }

    isSubmitting = true;
    saveCustomerToLocalStorage();

    confirmBtn.disabled = true;
    confirmBtn.innerText = 'Bearbetar betalning...';

    try {
        const firstName = document.getElementById('billing_first_name').value.trim();
        const lastName = document.getElementById('billing_last_name').value.trim();
        const email = document.getElementById('billing_email').value.trim();
        const phone = document.getElementById('billing_phone').value.trim();
        const address = document.getElementById('billing_address_1').value.trim();
        const postcode = document.getElementById('billing_postcode').value.trim();
        const city = document.getElementById('billing_city').value.trim();

        const cart = getCart();
        const shippingInfo = calculateCartShipping(cart, postcode);

        const enrichedItems = cart.map(item => {
            const resolvedClass = resolveItemShippingClass(item);
            if (item.isM2) {
                return {
                    ...item,
                    shipping_class: resolvedClass,
                    calculatorType: 'm2',
                    calc_width_cm: item.en || 0,
                    calc_length_cm: item.boy || 0,
                    calc_m2: item.m2 || 0,
                    calc_form: item.form || 'Rektangular'
                };
            }
            if (item.isGardin) {
                return {
                    ...item,
                    shipping_class: resolvedClass,
                    calculatorType: 'gardin',
                    calc_width_cm: item.en || 0,
                    calc_length_cm: item.boy || 0,
                    calc_meters: item.metre || 0,
                    calc_suspension: item.suspension || 'Gardinskena (Veckband)'
                };
            }
            return {
                ...item,
                shipping_class: resolvedClass
            };
        });

        const customerData = { firstName, lastName, email, phone, address, postcode, city };

        localStorage.setItem('DEKORIST_pending_order', JSON.stringify({
            paymentIntentId: currentPaymentIntentId,
            items: enrichedItems,
            customer: customerData,
            shipping: {
                postcode: shippingInfo.postcode,
                fee: shippingInfo.ready ? shippingInfo.fee : 0,
                tier: shippingInfo.tier,
                methodName: shippingInfo.methodName
            },
            timestamp: Date.now()
        }));

        const { error } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: window.location.origin + '/tack',
                payment_method_data: {
                    billing_details: {
                        name: firstName + ' ' + lastName,
                        email: email,
                        phone: phone,
                        address: {
                            line1: address,
                            postal_code: postcode,
                            city: city,
                            country: 'SE'
                        }
                    }
                }
            }
        });

        if (error) {
            console.error('Odeme hatasi:', error);
            statusMessage.style.display = 'block';
            statusMessage.innerHTML = `<span style="color:#e54d42;">${error.message}</span>`;
            isSubmitting = false;
            confirmBtn.disabled = false;
            confirmBtn.innerText = 'Betala nu';
        }

    } catch (error) {
        console.error('Beklenmeyen hata:', error);
        statusMessage.style.display = 'block';
        statusMessage.innerHTML = `<span style="color:#e54d42;">Ett ovantat fel uppstod. Forsok igen.</span>`;
        isSubmitting = false;
        confirmBtn.disabled = false;
        confirmBtn.innerText = 'Betala nu';
    }
}

if (confirmBtn) {
    confirmBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        await handlePayment();
    });
}

let lastCalculatedPostcode = normalizeSwedishPostcode(document.getElementById('billing_postcode')?.value || '');
let postcodeTimer = null;

function handleAddressFieldUpdate(input) {
    input.classList.remove('input-error');
    checkFormValidity();
    saveCustomerToLocalStorage();

    if (input.id === 'billing_postcode' || input.id === 'billing_address_1' || input.id === 'billing_city') {
        renderCheckoutItems();
        const current5 = normalizeSwedishPostcode(document.getElementById('billing_postcode')?.value || '');
        if (current5 && current5 !== lastCalculatedPostcode) {
            lastCalculatedPostcode = current5;
            clearTimeout(postcodeTimer);
            postcodeTimer = setTimeout(() => {
                if (getCart().length > 0) {
                    initPaymentForm();
                }
            }, 350);
        }
    }
}

document.querySelectorAll('#address-form input, #accept-terms').forEach(input => {
    input.addEventListener('input', () => handleAddressFieldUpdate(input));
    input.addEventListener('change', () => handleAddressFieldUpdate(input));
});

renderCheckoutItems();

const cart = getCart();
if (cart.length > 0) {
    paymentSection.style.display = 'block';
    initPaymentForm();
}

checkFormValidity();
});
