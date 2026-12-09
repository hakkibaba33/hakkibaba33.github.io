function initDekoristMegaMenu() {
    if (window.__dekoristMegaMenuInitialized) return;
    window.__dekoristMegaMenuInitialized = true;

    const HIDDEN_HEADER_SLUGS = new Set(['alla-produkter']);
    const SUB_CATEGORY_CHUNK_SIZE = 5;

    const DEFAULT_MENU_CONFIG = [
        { label: 'Mattor', href: '/mattor/', hasMega: true },
        { label: 'Soffor', href: '/soffor/', hasMega: true },
        { label: 'Gardiner', href: '/gardiner/', hasMega: true },
        { label: 'Bord & Stolar', href: '/bord-stolar/', hasMega: true },
        { label: 'Erbjudande', href: '/erbjudande/', hasMega: true, sale: true }
    ];

    const DEFAULT_MEGA_PANELS = {
        '/mattor/': {
            categorySlug: 'mattor',
            columns: [
                {
                    title: 'Mattor',
                    links: [
                        { label: 'Gångmattor', href: '/mattor/?kategori=gangmattor', categorySlug: 'mattor', subCategorySlug: 'gangmattor' },
                        { label: 'Badrumsmattor', href: '/mattor/?kategori=badrumsmattor', categorySlug: 'mattor', subCategorySlug: 'badrumsmattor' },
                        { label: 'Metervara', href: '/mattor/?kategori=metervara', categorySlug: 'mattor', subCategorySlug: 'metervara' }
                    ]
                }
            ],
            featured: {
                title: 'Utforska mattor',
                cta: 'Utforska →',
                image: '/assets/images/cat-orientaliska.webp',
                href: '/mattor/'
            }
        },
        '/soffor/': {
            categorySlug: 'soffor',
            columns: [
                {
                    title: 'Soffor',
                    links: [
                        { label: 'Hörnsoffor', href: '/soffor/?kategori=hornsoffor', categorySlug: 'soffor', subCategorySlug: 'hornsoffor' },
                        { label: '2-sits soffor', href: '/soffor/?kategori=2-sits-soffor', categorySlug: 'soffor', subCategorySlug: '2-sits-soffor' },
                        { label: '1-sits & Fåtöljer', href: '/soffor/?kategori=1-sits-fataloger', categorySlug: 'soffor', subCategorySlug: '1-sits-fataloger' },
                        { label: 'Soffgrupper', href: '/soffor/?kategori=soffgrupper', categorySlug: 'soffor', subCategorySlug: 'soffgrupper' }
                    ]
                }
            ],
            featured: {
                title: 'Soffor & Soffgrupper',
                cta: 'Utforska →',
                image: '/assets/images/soffor.webp',
                href: '/soffor/'
            }
        },
        '/gardiner/': {
            categorySlug: 'gardiner',
            columns: [
                {
                    title: 'Gardiner',
                    links: [
                        { label: 'Linnegardiner', href: '/gardiner/?kategori=linnegardiner', categorySlug: 'gardiner', subCategorySlug: 'linnegardiner' },
                        { label: 'Mörkläggningsgardiner', href: '/gardiner/?kategori=morklaggningsgardiner', categorySlug: 'gardiner', subCategorySlug: 'morklaggningsgardiner' },
                        { label: 'Ljusinsläpp & Skira', href: '/gardiner/?kategori=ljusinslapp-skira', categorySlug: 'gardiner', subCategorySlug: 'ljusinslapp-skira' },
                        { label: 'Rullgardiner', href: '/gardiner/?kategori=rullgardiner', categorySlug: 'gardiner', subCategorySlug: 'rullgardiner' },
                        { label: 'Duo rullgardiner', href: '/gardiner/?kategori=duo-rullgardiner', categorySlug: 'gardiner', subCategorySlug: 'duo-rullgardiner' }
                    ]
                }
            ],
            featured: {
                title: 'Stilrena gardiner',
                cta: 'Utforska →',
                image: '/assets/images/cat-gardiner.webp',
                href: '/gardiner/'
            }
        },
        '/bord-stolar/': {
            categorySlug: 'bord-stolar',
            columns: [
                {
                    title: 'Bord & Stolar',
                    links: [
                        { label: 'Matbord', href: '/bord-stolar/?kategori=matbord', categorySlug: 'bord-stolar', subCategorySlug: 'matbord' },
                        { label: 'Soffbord', href: '/bord-stolar/?kategori=soffbord', categorySlug: 'bord-stolar', subCategorySlug: 'soffbord' },
                        { label: 'Sidobord', href: '/bord-stolar/?kategori=sidobord', categorySlug: 'bord-stolar', subCategorySlug: 'sidobord' },
                        { label: 'Stolar', href: '/bord-stolar/?kategori=stolar', categorySlug: 'bord-stolar', subCategorySlug: 'stolar' },
                        { label: 'Tv bord', href: '/bord-stolar/?kategori=tv-bord', categorySlug: 'bord-stolar', subCategorySlug: 'tv-bord' }
                    ]
                },
                {
                    title: '\u00A0',
                    links: [
                        { label: 'Skoskåp', href: '/bord-stolar/?kategori=skoskap', categorySlug: 'bord-stolar', subCategorySlug: 'skoskap' }
                    ]
                }
            ],
            featured: {
                title: 'Matbord, soffbord & stolar',
                cta: 'Utforska →',
                image: '/assets/images/chair.webp',
                href: '/bord-stolar/'
            }
        },
        '/erbjudande/': {
            categorySlug: 'erbjudande',
            columns: [
                {
                    title: 'Erbjudande',
                    links: [
                        { label: 'Mattor', href: '/mattor/', categorySlug: 'mattor' },
                        { label: 'Soffor', href: '/soffor/', categorySlug: 'soffor' },
                        { label: 'Gardiner', href: '/gardiner/', categorySlug: 'gardiner' },
                        { label: 'Bord & Stolar', href: '/bord-stolar/', categorySlug: 'bord-stolar' }
                    ]
                }
            ],
            featured: {
                title: 'Utvalda erbjudanden',
                cta: 'Se erbjudanden →',
                image: '/assets/images/cat-rea.webp',
                href: '/erbjudande/'
            }
        }
    };

    let MENU_CONFIG = DEFAULT_MENU_CONFIG.map(item => ({ ...item }));
    let MEGA_PANELS = JSON.parse(JSON.stringify(DEFAULT_MEGA_PANELS));

    const desktopList = document.getElementById('desktop-nav-list');
    const mobileList = document.querySelector('.mobile-nav-list');
    const panel = document.getElementById('mega-menu-panel');
    const header = document.getElementById('main-header');

    let activeHref = null;
    let openTimer = null;
    let closeTimer = null;
    const OPEN_DELAY_MS = 140;
    const CLOSE_DELAY_MS = 180;

    function escapeHtml(text) {
        if (text == null) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function chunkLinks(links, chunkSize = SUB_CATEGORY_CHUNK_SIZE) {
        const list = Array.isArray(links) ? links : [];
        if (list.length <= chunkSize) return [list];
        const chunks = [];
        for (let i = 0; i < list.length; i += chunkSize) {
            chunks.push(list.slice(i, i + chunkSize));
        }
        return chunks;
    }

    function runWhenIdle(fn, timeout = 1500) {
        if (typeof window.requestIdleCallback === 'function') {
            window.requestIdleCallback(() => fn(), { timeout });
        } else {
            setTimeout(fn, 80);
        }
    }

    function getSupabaseConfig() {
        if (typeof CONFIG !== 'undefined' && CONFIG.SUPABASE && CONFIG.SUPABASE.URL && CONFIG.SUPABASE.ANON_KEY) {
            return { url: CONFIG.SUPABASE.URL, key: CONFIG.SUPABASE.ANON_KEY };
        }
        return null;
    }

    async function fetchDynamicCategoriesAndSubs() {
        const supa = getSupabaseConfig();
        if (!supa) return { categories: [], subCategories: [] };

        try {
            const catUrl = new URL(`${supa.url}/rest/v1/categories`);
            catUrl.searchParams.append('select', '*');
            catUrl.searchParams.append('active', 'eq.true');
            catUrl.searchParams.append('order', 'sort_order.asc');

            const subUrl = new URL(`${supa.url}/rest/v1/sub_categories`);
            subUrl.searchParams.append('select', '*');
            subUrl.searchParams.append('active', 'eq.true');
            subUrl.searchParams.append('order', 'sort_order.asc');

            const [catRes, subRes] = await Promise.all([
                fetch(catUrl, {
                    headers: {
                        apikey: supa.key,
                        Authorization: `Bearer ${supa.key}`,
                        'Content-Type': 'application/json'
                    }
                }),
                fetch(subUrl, {
                    headers: {
                        apikey: supa.key,
                        Authorization: `Bearer ${supa.key}`,
                        'Content-Type': 'application/json'
                    }
                })
            ]);

            const categories = catRes.ok ? await catRes.json() : [];
            const subCategories = subRes.ok ? await subRes.json() : [];

            return {
                categories: Array.isArray(categories) ? categories : [],
                subCategories: Array.isArray(subCategories) ? subCategories : []
            };
        } catch (err) {
            console.warn('[MegaMenu] Dinamik kategoriler çekilemedi, varsayılan menü kullanılıyor:', err);
            return { categories: [], subCategories: [] };
        }
    }

    function buildMenuFromSupabase(categories, subCategories) {
        const nextPanels = JSON.parse(JSON.stringify(DEFAULT_MEGA_PANELS));
        const nextMenu = [];
        const seenHrefs = new Set();

        const sortedCats = [...categories].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

        sortedCats.forEach(cat => {
            if (!cat || !cat.slug || !cat.name) return;
            const slug = String(cat.slug).trim();
            if (HIDDEN_HEADER_SLUGS.has(slug)) return;

            const href = `/${slug}/`;
            seenHrefs.add(href);

            const catSubs = subCategories
                .filter(sub => sub && String(sub.category_id) === String(cat.id) && sub.slug && sub.name)
                .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));

            const uniqueLinksMap = new Map();
            const addUniqueLink = (linkObj) => {
                if (!linkObj || !linkObj.href || !linkObj.label) return;
                const normalizedHref = linkObj.href.replace(/\/+$/, '/') || '/';
                const key = linkObj.href.includes('?') ? linkObj.href : normalizedHref;
                if (!uniqueLinksMap.has(key)) {
                    uniqueLinksMap.set(key, { ...linkObj, href: key });
                }
            };

            catSubs.forEach(sub => {
                const cleanSubSlug = String(sub.slug).trim();
                const subHref = `/${slug}/?kategori=${encodeURIComponent(cleanSubSlug)}`;
                addUniqueLink({
                    label: sub.name,
                    href: subHref,
                    categorySlug: slug,
                    subCategorySlug: cleanSubSlug
                });
            });

            const fallbackLinks = (DEFAULT_MEGA_PANELS[href]?.columns || []).flatMap(col => col.links || []);
            const finalLinks = uniqueLinksMap.size > 0 ? Array.from(uniqueLinksMap.values()) : fallbackLinks;

            const linkChunks = chunkLinks(finalLinks, SUB_CATEGORY_CHUNK_SIZE);
            const columns = linkChunks.map((chunk, idx) => ({
                title: idx === 0 ? cat.name : '\u00A0',
                links: chunk
            }));

            const featured = nextPanels[href]?.featured || {
                title: cat.name,
                cta: 'Utforska →',
                image: '/assets/images/cat-orientaliska.webp',
                href
            };

            nextPanels[href] = {
                categorySlug: slug,
                columns,
                featured
            };

            nextMenu.push({
                label: cat.name,
                href,
                hasMega: true,
                sale: slug === 'erbjudande' || slug === 'rea'
            });
        });

        DEFAULT_MENU_CONFIG.forEach(defItem => {
            if (!seenHrefs.has(defItem.href)) {
                nextMenu.push({ ...defItem });
            }
        });

        if (nextMenu.length > 0) {
            MENU_CONFIG = nextMenu;
            MEGA_PANELS = nextPanels;
        }
    }

    function syncActiveMenuLink(targetHref) {
        if (!desktopList) return;
        desktopList.querySelectorAll('a[data-mega-href]').forEach(a => {
            const isCurrent = Boolean(targetHref) && a.getAttribute('data-mega-href') === targetHref;
            a.classList.toggle('mega-open', isCurrent);
            a.setAttribute('aria-expanded', isCurrent ? 'true' : 'false');
        });
    }

    function closePanel() {
        if (!panel) return;
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
        activeHref = null;
        syncActiveMenuLink(null);
    }

    function openPanel(href) {
        if (!panel) return;
        const data = MEGA_PANELS[href];
        if (!data) {
            closePanel();
            return;
        }
        clearTimeout(closeTimer);

        if (activeHref === href && panel.classList.contains('open')) {
            return;
        }

        const colsHtml = (data.columns || []).map(col => `
            <div class="mega-menu-col">
                <h4>${escapeHtml(col.title)}</h4>
                <ul>
                    ${(col.links || []).map(l => `
                        <li>
                            <a href="${escapeHtml(l.href)}" class="mega-sub-link">${escapeHtml(l.label)}</a>
                        </li>
                    `).join('')}
                </ul>
            </div>
        `).join('');

        const featHtml = data.featured ? `
            <a class="mega-menu-featured" href="${escapeHtml(data.featured.href)}">
                <img src="${escapeHtml(data.featured.image)}" alt="${escapeHtml(data.featured.title)}" width="290" height="218" loading="lazy" decoding="async">
                <div class="mega-menu-featured-caption">
                    <span>${escapeHtml(data.featured.title)}</span>
                    <span class="mega-menu-featured-cta">${escapeHtml(data.featured.cta || 'Utforska →')}</span>
                </div>
            </a>
        ` : '';

        panel.innerHTML = `<div class="mega-menu-inner">${colsHtml}${featHtml}</div>`;
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
        activeHref = href;
        syncActiveMenuLink(href);
    }

    function scheduleOpenPanel(href) {
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        openTimer = setTimeout(() => {
            if (window.innerWidth > 1024) {
                openPanel(href);
            }
        }, OPEN_DELAY_MS);
    }

    function scheduleClosePanel() {
        clearTimeout(openTimer);
        clearTimeout(closeTimer);
        closeTimer = setTimeout(() => {
            closePanel();
        }, CLOSE_DELAY_MS);
    }

    let desktopEventsBound = false;
    let mobileEventsBound = false;
    let resetMobileDrillFn = null;

    function bindDesktopDelegation() {
        if (!desktopList || desktopEventsBound) return;
        desktopEventsBound = true;

        desktopList.addEventListener('mouseover', (e) => {
            if (window.innerWidth <= 1024) return;
            const link = e.target.closest('a');
            if (!link || !desktopList.contains(link)) return;

            const megaHref = link.getAttribute('data-mega-href');
            if (megaHref) {
                scheduleOpenPanel(megaHref);
            } else {
                clearTimeout(openTimer);
                clearTimeout(closeTimer);
                closePanel();
            }
        });

        desktopList.addEventListener('mouseout', (e) => {
            if (window.innerWidth <= 1024) return;
            const link = e.target.closest('a[data-mega-href]');
            if (link) {
                clearTimeout(openTimer);
            }
        });

        desktopList.addEventListener('click', (e) => {
            if (window.innerWidth <= 1024) return;
            const link = e.target.closest('a[data-mega-href]');
            if (!link || !desktopList.contains(link)) return;

            const href = link.getAttribute('data-mega-href');
            if (!href) return;

            e.preventDefault();
            clearTimeout(openTimer);
            clearTimeout(closeTimer);
            if (activeHref === href && panel?.classList.contains('open')) {
                closePanel();
            } else {
                openPanel(href);
            }
        });
    }

    function bindMobileDelegation(drillStage, resetDrillStage, openSubLevel) {
        if (!mobileList || mobileEventsBound) return;
        mobileEventsBound = true;

        mobileList.addEventListener('click', (e) => {
            const nextBtn = e.target.closest('.mobile-drill-next');
            if (!nextBtn || !mobileList.contains(nextBtn)) return;

            e.preventDefault();
            e.stopPropagation();
            const idx = parseInt(nextBtn.getAttribute('data-main-idx') || '-1', 10);
            const mainItem = MENU_CONFIG[idx];
            if (mainItem) openSubLevel(mainItem);
        });

        const closeBtn = document.getElementById('close-mobile-menu');
        const overlay = document.getElementById('mobile-menu-overlay');
        closeBtn?.addEventListener('click', () => resetMobileDrillFn && resetMobileDrillFn());
        overlay?.addEventListener('click', () => resetMobileDrillFn && resetMobileDrillFn());

        if (drillStage) {
            drillStage.addEventListener('click', (e) => {
                if (e.target.closest('[data-action="back-to-main"]')) {
                    resetDrillStage();
                }
            });
        }
    }

    function renderNavigation() {
        if (desktopList) {
            desktopList.innerHTML = MENU_CONFIG.map(item => `
                <li>
                    <a href="${escapeHtml(item.href)}"
                       class="${item.sale ? 'nav-sale' : ''} ${item.hasMega ? 'has-mega-menu' : ''}"
                       ${item.hasMega ? `data-mega-href="${escapeHtml(item.href)}" aria-expanded="false"` : ''}>
                        ${escapeHtml(item.label)}
                    </a>
                </li>
            `).join('');
            bindDesktopDelegation();
        }

        if (mobileList) {
            const mobileBody = mobileList.closest('.mobile-menu-body') || mobileList.parentElement;
            let drillStage = mobileBody ? mobileBody.querySelector('.mobile-drill-stage') : null;

            if (mobileBody && !drillStage) {
                drillStage = document.createElement('div');
                drillStage.className = 'mobile-drill-stage';
                mobileBody.appendChild(drillStage);
            }

            function resetDrillStage() {
                mobileList.classList.remove('is-shifted');
                if (drillStage) {
                    drillStage.classList.remove('is-open');
                    setTimeout(() => {
                        if (!drillStage.classList.contains('is-open')) {
                            drillStage.innerHTML = '';
                        }
                    }, 280);
                }
            }

            resetMobileDrillFn = resetDrillStage;

            function presentDrillStage() {
                if (!drillStage) return;
                mobileList.classList.add('is-shifted');
                drillStage.classList.remove('is-open');
                void drillStage.offsetWidth;
                drillStage.classList.add('is-open');
            }

            function openSubLevel(mainItem) {
                if (!drillStage || !mainItem) return;
                const panelData = MEGA_PANELS[mainItem.href];
                if (!panelData) return;

                const subLinks = (panelData.columns || []).flatMap(col => col.links || []);

                drillStage.innerHTML = `
                    <div class="mobile-drill-header">
                        <button type="button" class="mobile-drill-back" data-action="back-to-main">
                            ← Tillbaka
                        </button>
                    </div>
                    <div class="mobile-drill-title">${escapeHtml(mainItem.label)}</div>
                    <ul class="mobile-drill-list">
                        ${subLinks.map(l => `
                            <li class="mobile-drill-row">
                                <a href="${escapeHtml(l.href)}" class="mobile-drill-link">${escapeHtml(l.label)}</a>
                            </li>
                        `).join('')}
                    </ul>
                `;

                presentDrillStage();
            }

            mobileList.innerHTML = MENU_CONFIG.map((item, idx) => {
                const panelData = MEGA_PANELS[item.href];
                const hasSubItems = Boolean(item.hasMega && panelData && Array.isArray(panelData.columns) && panelData.columns.length > 0);

                if (!hasSubItems) {
                    return `
                        <li class="mobile-drill-row">
                            <a href="${escapeHtml(item.href)}" class="mobile-drill-link ${item.sale ? 'mobile-sale' : ''}">${escapeHtml(item.label)}</a>
                        </li>
                    `;
                }

                return `
                    <li class="mobile-drill-row">
                        <a href="${escapeHtml(item.href)}" class="mobile-drill-link ${item.sale ? 'mobile-sale' : ''}">${escapeHtml(item.label)}</a>
                        <button type="button"
                                class="mobile-drill-next"
                                data-main-idx="${idx}"
                                aria-label="${escapeHtml(item.label)}">
                            ›
                        </button>
                    </li>
                `;
            }).join('');

            bindMobileDelegation(drillStage, resetDrillStage, openSubLevel);
        }
    }

    renderNavigation();

    runWhenIdle(() => {
        fetchDynamicCategoriesAndSubs().then(({ categories, subCategories }) => {
            if (categories.length > 0 || subCategories.length > 0) {
                buildMenuFromSupabase(categories, subCategories);
                renderNavigation();
            }
        });
    }, 1200);

    if (header) {
        header.addEventListener('mouseleave', () => {
            scheduleClosePanel();
        });
        header.addEventListener('mouseenter', () => {
            clearTimeout(closeTimer);
        });
    }

    window.addEventListener('scroll', () => {
        if (openTimer) {
            clearTimeout(openTimer);
            openTimer = null;
        }
        if (panel?.classList.contains('open')) closePanel();
    }, { passive: true });

    document.addEventListener('click', (e) => {
        if (openTimer) {
            clearTimeout(openTimer);
            openTimer = null;
        }
        if (!e.target.closest('#main-header')) closePanel();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (openTimer) {
                clearTimeout(openTimer);
                openTimer = null;
            }
            closePanel();
        }
    });
}

initDekoristMegaMenu();