/* ==========================================================================
   SCRIPT.JS — Ramzy Darmawan Dark Portfolio
   Preloader, entrance choreography, sliding pill nav, scrollspy,
   side scroll controls, spotlight cards, counters, search overlay & viewer.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;

    /* ---------- 1. PRELOADER & ENTRANCE TRIGGER ---------- */
    const preloader = document.getElementById('preloader');
    let readyTriggered = false;

    function triggerPageReady() {
        if (readyTriggered) return;
        readyTriggered = true;
        if (preloader) preloader.classList.add('preloader-hidden');
        requestAnimationFrame(() => {
            body.classList.add('page-ready');
            setTimeout(() => {
                updatePillIndicator();
                startCounters();
            }, 80);
        });
    }

    window.addEventListener('load', () => {
        setTimeout(triggerPageReady, 380);
    });
    // Safety fallback in case external asset takes too long
    setTimeout(triggerPageReady, 1800);

    /* ---------- 2. STICKY NAV & SCROLL PROGRESS ---------- */
    const nav = document.getElementById('site-nav') || document.querySelector('nav');
    const progressBar = document.getElementById('scroll-progress');

    function handleScrollUI() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;

        if (nav) {
            if (scrollTop > 40) {
                nav.classList.add('nav-active');
            } else if (!nav.classList.contains('force-active')) {
                nav.classList.remove('nav-active');
            }
        }

        if (progressBar && docHeight > 0) {
            const pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            progressBar.style.width = `${pct}%`;
        }
    }

    window.addEventListener('scroll', handleScrollUI, { passive: true });
    handleScrollUI();

    /* ---------- 3. SLIDING PILL NAV INDICATOR & SCROLLSPY ---------- */
    const navLinksList = document.getElementById('nav-links');
    const pillIndicator = document.getElementById('nav-pill-indicator');
    const navAnchorEls = navLinksList ? Array.from(navLinksList.querySelectorAll('a')) : [];
    let hoveredLink = null;

    function movePillTo(linkEl) {
        if (!navLinksList || !pillIndicator || !linkEl) return;
        if (window.innerWidth <= 900) return;

        const listRect = navLinksList.getBoundingClientRect();
        const linkRect = linkEl.getBoundingClientRect();
        const leftOffset = linkRect.left - listRect.left - navLinksList.clientLeft;

        pillIndicator.style.width = `${linkRect.width}px`;
        pillIndicator.style.transform = `translateX(${leftOffset}px)`;
        pillIndicator.style.opacity = '1';
        navLinksList.classList.add('pill-ready');
    }

    function updatePillIndicator() {
        const active = hoveredLink || navAnchorEls.find(a => a.classList.contains('active-link')) || navAnchorEls[0];
        if (active) movePillTo(active);
    }

    navAnchorEls.forEach(link => {
        link.addEventListener('mouseenter', () => {
            hoveredLink = link;
            movePillTo(link);
        });
        link.addEventListener('focus', () => {
            hoveredLink = link;
            movePillTo(link);
        });
        link.addEventListener('click', () => {
            // Close mobile nav drawer when clicking a link
            const wrapper = document.getElementById('nav-pill-wrapper');
            const toggle = document.getElementById('nav-toggle');
            if (wrapper && wrapper.classList.contains('mobile-open')) {
                wrapper.classList.remove('mobile-open');
                if (toggle) toggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    });

    if (navLinksList) {
        navLinksList.addEventListener('mouseleave', () => {
            hoveredLink = null;
            updatePillIndicator();
        });
    }

    window.addEventListener('resize', () => {
        updatePillIndicator();
    });

    // Scrollspy for index.html sections
    const spySections = Array.from(document.querySelectorAll('section[id]'));
    const sectionNavLinks = navAnchorEls.filter(a => a.dataset.section);

    if (spySections.length > 0 && sectionNavLinks.length > 0) {
        function updateScrollSpy() {
            const scrollPos = window.scrollY + window.innerHeight * 0.35;
            let currentId = spySections[0].id;

            for (const sec of spySections) {
                if (scrollPos >= sec.offsetTop) {
                    currentId = sec.id;
                }
            }

            let changed = false;
            sectionNavLinks.forEach(a => {
                const shouldBeActive = a.dataset.section === currentId;
                if (shouldBeActive && !a.classList.contains('active-link')) changed = true;
                a.classList.toggle('active-link', shouldBeActive);
            });

            if (changed && !hoveredLink) {
                updatePillIndicator();
            }
        }

        window.addEventListener('scroll', updateScrollSpy, { passive: true });
        updateScrollSpy();
    }

    /* ---------- 4. MOBILE MENU TOGGLE ---------- */
    const navToggle = document.getElementById('nav-toggle');
    const navPillWrapper = document.getElementById('nav-pill-wrapper');

    if (navToggle && navPillWrapper) {
        navToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            const isOpen = navPillWrapper.classList.toggle('mobile-open');
            navToggle.innerHTML = isOpen ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
        });

        document.addEventListener('click', (e) => {
            if (!navPillWrapper.contains(e.target) && !navToggle.contains(e.target)) {
                navPillWrapper.classList.remove('mobile-open');
                navToggle.innerHTML = '<i class="fas fa-bars"></i>';
            }
        });
    }

    /* ---------- 5. FLOATING SIDE SCROLL BUTTONS ---------- */
    const prevBtn = document.getElementById('scroll-prev-btn');
    const nextBtn = document.getElementById('scroll-next-btn');

    function getCurrentSectionIndex() {
        const y = window.scrollY + 120;
        let idx = 0;
        spySections.forEach((sec, i) => {
            if (y >= sec.offsetTop) idx = i;
        });
        return idx;
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            if (spySections.length > 1) {
                const current = getCurrentSectionIndex();
                const target = Math.max(0, current - 1);
                spySections[target].scrollIntoView({ behavior: 'smooth' });
            } else {
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            if (spySections.length > 1) {
                const current = getCurrentSectionIndex();
                const target = Math.min(spySections.length - 1, current + 1);
                if (current === spySections.length - 1) {
                    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
                } else {
                    spySections[target].scrollIntoView({ behavior: 'smooth' });
                }
            } else {
                window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
            }
        });
    }

    /* ---------- 6. HERO TYPING EFFECT ---------- */
    const roleEl = document.getElementById('hero-role-text');
    if (roleEl) {
        const roles = [
            "Mahasiswa Teknik Listrik Industri",
            "Energy & Automation Enthusiast",
            "3D CAD & Robotics Explorer",
            "Universitas Diponegoro"
        ];
        let roleIndex = 0;
        let charIndex = 0;
        let deleting = false;

        function typeLoop() {
            const current = roles[roleIndex];
            if (!deleting) {
                charIndex++;
                roleEl.textContent = current.substring(0, charIndex);
                if (charIndex === current.length) {
                    deleting = true;
                    setTimeout(typeLoop, 1850);
                    return;
                }
            } else {
                charIndex--;
                roleEl.textContent = current.substring(0, charIndex);
                if (charIndex === 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                }
            }
            setTimeout(typeLoop, deleting ? 32 : 52);
        }
        setTimeout(typeLoop, 550);
    }

    /* ---------- 7. STAT COUNTER ANIMATION ---------- */
    let countersStarted = false;
    function startCounters() {
        if (countersStarted) return;
        countersStarted = true;

        const counterEls = document.querySelectorAll('[data-count]');
        counterEls.forEach(el => {
            const target = parseInt(el.dataset.count, 10);
            const suffix = el.dataset.suffix || '';
            if (isNaN(target)) return;

            const duration = 1100;
            const startTime = performance.now();

            function step(now) {
                const elapsed = now - startTime;
                const progress = Math.min(1, elapsed / duration);
                // easeOutExpo
                const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
                const val = Math.round(eased * target);
                el.textContent = `${val}${suffix}`;
                if (progress < 1) {
                    requestAnimationFrame(step);
                }
            }
            requestAnimationFrame(step);
        });
    }

    /* ---------- 8. STAGGERED SCROLL REVEAL ---------- */
    const revealGroups = [
        '.skills-grid .skill-card',
        '.portofolio-grid .portofolio-card',
        '.cert-grid .cert-card',
        '.about-stats .stat-item'
    ];

    revealGroups.forEach(selector => {
        document.querySelectorAll(selector).forEach((el, idx) => {
            el.style.setProperty('--reveal-delay', `${Math.min(idx * 0.08, 0.4)}s`);
        });
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    const revealElements = document.querySelectorAll(
        '.about-text, .section-header, .skill-card, .social-icon, .portofolio-card, .cert-card, .stat-item, .cv-box, .contact-panel, .project-main, .project-sidebar'
    );
    revealElements.forEach((el) => {
        el.classList.add('hidden');
        observer.observe(el);
    });

    /* ---------- 9. ABOUT PROGRESS BAR ANIMATION ---------- */
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        const progObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const fill = entry.target.querySelector('.about-progress-fill');
                    if (fill) fill.classList.add('fill-active');
                    progObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.25 });
        progObserver.observe(aboutSection);
    }

    /* ---------- 10. SPOTLIGHT MOUSE GLOW ON SKILL CARDS ---------- */
    document.querySelectorAll('.skill-card').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 100;
            const y = ((e.clientY - rect.top) / rect.height) * 100;
            card.style.setProperty('--mx', `${x}%`);
            card.style.setProperty('--my', `${y}%`);
        });
    });

    /* ---------- 11. SUBTLE PARALLAX TILT ON HERO FRAME ---------- */
    const heroFrame = document.querySelector('.hero-frame');
    if (heroFrame && window.matchMedia('(pointer: fine)').matches) {
        heroFrame.addEventListener('mousemove', (e) => {
            const rect = heroFrame.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            heroFrame.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
        });
        heroFrame.addEventListener('mouseleave', () => {
            heroFrame.style.transform = '';
        });
    }

    /* ---------- 12. MODAL VIEWER (CV & Sertifikat) ---------- */
    const viewerModal = document.getElementById('viewer-modal');
    if (viewerModal) {
        const modalTitle = viewerModal.querySelector('.viewer-modal-title');
        const modalBody = viewerModal.querySelector('.viewer-modal-body');
        const closeBtn = viewerModal.querySelector('.viewer-modal-close');
        const downloadBtn = viewerModal.querySelector('.viewer-modal-download');

        function openViewer({ type, src, title, downloadName }) {
            modalTitle.textContent = title || 'Pratinjau';
            modalBody.innerHTML = '';

            if (type === 'pdf') {
                const iframe = document.createElement('iframe');
                iframe.src = src;
                modalBody.appendChild(iframe);
            } else {
                const img = document.createElement('img');
                img.src = src;
                img.alt = title || 'Pratinjau gambar';
                modalBody.appendChild(img);
            }

            if (downloadBtn) {
                if (downloadName) {
                    downloadBtn.href = src;
                    downloadBtn.setAttribute('download', downloadName);
                    downloadBtn.style.display = 'inline-flex';
                } else {
                    downloadBtn.style.display = 'none';
                }
            }

            viewerModal.classList.add('open');
            body.style.overflow = 'hidden';
        }

        function closeViewer() {
            viewerModal.classList.remove('open');
            body.style.overflow = '';
            setTimeout(() => { modalBody.innerHTML = ''; }, 200);
        }

        document.querySelectorAll('[data-view]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                openViewer({
                    type: trigger.dataset.viewType || 'image',
                    src: trigger.dataset.viewSrc,
                    title: trigger.dataset.viewTitle,
                    downloadName: trigger.dataset.viewDownload || null
                });
            });
        });

        closeBtn.addEventListener('click', closeViewer);
        viewerModal.addEventListener('click', (e) => {
            if (e.target === viewerModal) closeViewer();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && viewerModal.classList.contains('open')) closeViewer();
        });
    }

    /* ---------- 13. SEARCH OVERLAY MODAL ---------- */
    const searchOverlay = document.getElementById('search-overlay');
    const searchOpenBtn = document.getElementById('search-open-btn');
    const searchCloseBtn = document.getElementById('search-close-btn');
    const searchInput = document.getElementById('search-input');
    const resultsBox = document.getElementById('search-results-box');

    function openSearch() {
        if (!searchOverlay) return;
        searchOverlay.classList.add('open');
        body.style.overflow = 'hidden';
        setTimeout(() => {
            if (searchInput) searchInput.focus();
        }, 80);
    }

    function closeSearch() {
        if (!searchOverlay) return;
        searchOverlay.classList.remove('open');
        body.style.overflow = '';
    }

    if (searchOpenBtn) searchOpenBtn.addEventListener('click', openSearch);
    if (searchCloseBtn) searchCloseBtn.addEventListener('click', closeSearch);
    if (searchOverlay) {
        searchOverlay.addEventListener('click', (e) => {
            if (e.target === searchOverlay) closeSearch();
        });
    }

    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
            e.preventDefault();
            if (searchOverlay && searchOverlay.classList.contains('open')) {
                closeSearch();
            } else {
                openSearch();
            }
        } else if (e.key === 'Escape' && searchOverlay && searchOverlay.classList.contains('open')) {
            closeSearch();
        }
    });

    function normalize(str) {
        return str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    }

    function escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    function searchIndex(query) {
        const q = normalize(query);
        if (!q || typeof SITE_SEARCH_INDEX === 'undefined') return [];

        return SITE_SEARCH_INDEX
            .map(item => {
                const haystack = normalize(
                    item.title + ' ' + item.desc + ' ' + item.category + ' ' + (item.keywords || []).join(' ')
                );
                let score = 0;
                if (normalize(item.title).includes(q)) score += 3;
                if (haystack.includes(q)) score += 1;
                (item.keywords || []).forEach(k => {
                    if (normalize(k).includes(q) || q.includes(normalize(k))) score += 2;
                });
                return { item, score };
            })
            .filter(r => r.score > 0)
            .sort((a, b) => b.score - a.score)
            .map(r => r.item);
    }

    const categoryIcons = {
        "Halaman": "fa-house",
        "Proyek": "fa-diagram-project",
        "CV": "fa-file-invoice",
        "Sertifikat": "fa-award"
    };

    function renderResults(results, query) {
        if (!resultsBox) return;

        if (!query) {
            resultsBox.innerHTML = '<div class="search-hint">Ketik kata kunci seperti "robot", "IoT", "FLS2N", atau "CV"</div>';
            return;
        }

        if (results.length === 0) {
            resultsBox.innerHTML = `<div class="sr-empty">Tidak ada hasil untuk "<strong>${escapeHtml(query)}</strong>"</div>`;
            return;
        }

        resultsBox.innerHTML = results.slice(0, 8).map(item => `
            <a href="${item.url}" class="sr-item">
                <span class="sr-icon"><i class="fas ${categoryIcons[item.category] || 'fa-circle'}"></i></span>
                <span class="sr-text">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span>${escapeHtml(item.desc)}</span>
                </span>
                <span class="sr-tag">${escapeHtml(item.category)}</span>
            </a>
        `).join('');
    }

    if (searchInput) {
        searchInput.addEventListener('input', () => {
            const query = searchInput.value.trim();
            renderResults(searchIndex(query), query);
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const results = searchIndex(searchInput.value.trim());
                if (results.length > 0) {
                    closeSearch();
                    window.location.href = results[0].url;
                }
            }
        });
    }

    /* ---------- 14. SMOOTH PAGE TRANSITION ---------- */
    document.querySelectorAll('a[href]').forEach(link => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http') || href.startsWith('mailto:') || link.hasAttribute('download') || link.target === '_blank') {
            return;
        }
        link.addEventListener('click', (e) => {
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            body.classList.add('page-leaving');
            setTimeout(() => {
                window.location.href = href;
            }, 220);
        });
    });
});
