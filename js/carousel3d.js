// js/carousel3d.js — Интерактивная 3D-карусель курсов по референсу ref3.mp4
// Плавная дуга в 3D-перспективе, drag/swipe с инерцией, клик по боковым карточкам,
// мягкий 3D-наклон центральной карточки за курсором и клавиатурная навигация.
(function () {
    const COURSES = [
        {
            id: 'demo-tb-1',
            title: 'Графы и маршруты',
            subtitle: 'Учебник · № 01 · 25 мин',
            kicker: 'USE YOUR LOGIC',
            badge: 'Теория',
            tab: 'textbook',
            openLesson: true,
            author: 'Модуль № 01 · Базовый',
            theme: 'poster-alabaster',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <defs>
                        <linearGradient id="gPath" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#3A4C99"/>
                            <stop offset="100%" stop-color="#C95A4B"/>
                        </linearGradient>
                    </defs>
                    <g stroke="rgba(24,28,48,0.16)" stroke-width="2" fill="none">
                        <line x1="42" y1="68" x2="104" y2="42"/>
                        <line x1="104" y1="42" x2="160" y2="86"/>
                        <line x1="42" y1="68" x2="72" y2="142"/>
                        <line x1="72" y1="142" x2="152" y2="154"/>
                        <line x1="104" y1="42" x2="112" y2="112"/>
                        <line x1="112" y1="112" x2="160" y2="86"/>
                    </g>
                    <path d="M42 68 L112 112 L152 154" stroke="url(#gPath)" stroke-width="4" stroke-linecap="round" fill="none"/>
                    <circle cx="42" cy="68" r="10" fill="#3A4C99"/>
                    <circle cx="104" cy="42" r="7" fill="#9AA3C2"/>
                    <circle cx="160" cy="86" r="8" fill="#9AA3C2"/>
                    <circle cx="72" cy="142" r="7" fill="#9AA3C2"/>
                    <circle cx="112" cy="112" r="11" fill="#C95A4B"/>
                    <circle cx="152" cy="154" r="10" fill="#3A4C99"/>
                </svg>
            `
        },
        {
            id: 'demo-pr-1',
            title: 'Алгебра логики',
            subtitle: 'Практика · № 15 · 12 задач',
            kicker: 'TACTILE LOGIC',
            badge: 'Практика',
            tab: 'practice',
            openLesson: true,
            author: 'Практикум № 15 · Python',
            theme: 'poster-sky',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <g transform="translate(68, 22)">
                        <rect x="0" y="0" width="64" height="36" rx="11" fill="#F4F6FB" stroke="rgba(20,24,42,0.12)" stroke-width="1.5"/>
                        <text x="32" y="23" text-anchor="middle" font-size="11" font-weight="800" fill="#23273A" font-family="JetBrains Mono, monospace">AND</text>

                        <rect x="0" y="44" width="64" height="36" rx="11" fill="#D9814E" stroke="rgba(255,255,255,0.38)" stroke-width="1.5"/>
                        <text x="32" y="67" text-anchor="middle" font-size="11" font-weight="800" fill="#FFFDF9" font-family="JetBrains Mono, monospace">OR</text>

                        <rect x="0" y="88" width="64" height="36" rx="11" fill="#E6E9F2" stroke="rgba(20,24,42,0.12)" stroke-width="1.5"/>
                        <text x="32" y="111" text-anchor="middle" font-size="11" font-weight="800" fill="#23273A" font-family="JetBrains Mono, monospace">NOT</text>

                        <rect x="0" y="132" width="64" height="36" rx="11" fill="#5D9E7C" stroke="rgba(255,255,255,0.38)" stroke-width="1.5"/>
                        <text x="32" y="155" text-anchor="middle" font-size="11" font-weight="800" fill="#F6FBF8" font-family="JetBrains Mono, monospace">XOR</text>
                    </g>
                </svg>
            `
        },
        {
            id: 'demo-tb-3',
            title: 'Рекурсия и кэш',
            subtitle: 'Python · № 16 · Средний',
            kicker: 'LRU_CACHE(NONE)',
            badge: 'Python',
            tab: 'textbook',
            openLesson: true,
            author: 'Модуль № 16 · Средний',
            theme: 'poster-pearl',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <circle cx="100" cy="104" r="68" fill="none" stroke="rgba(58,76,153,0.18)" stroke-width="2"/>
                    <circle cx="100" cy="104" r="50" fill="none" stroke="rgba(118,79,123,0.34)" stroke-width="2.5" stroke-dasharray="10 6"/>
                    <circle cx="100" cy="104" r="32" fill="rgba(58,76,153,0.10)" stroke="#3A4C99" stroke-width="2.5"/>
                    <circle cx="100" cy="104" r="12" fill="#764F7B"/>
                    <circle cx="150" cy="104" r="5" fill="#3A4C99"/>
                    <circle cx="100" cy="36" r="5" fill="#26614F"/>
                </svg>
            `
        },
        {
            id: 'demo-tb-4',
            title: 'Динамика и DP',
            subtitle: 'Алгоритмы · № 18 · Хард',
            kicker: 'STATE TRANSITION',
            badge: 'Алгоритмы',
            tab: 'textbook',
            openLesson: true,
            author: 'Модуль № 18 · Продвинутый',
            theme: 'poster-crimson',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <g fill="rgba(255,255,255,0.16)" stroke="rgba(255,255,255,0.42)" stroke-width="1.4">
                        <rect x="38" y="132" width="32" height="32" rx="7"/>
                        <rect x="78" y="104" width="32" height="60" rx="7"/>
                        <rect x="118" y="66" width="32" height="98" rx="7" fill="rgba(255,255,255,0.88)"/>
                    </g>
                    <path d="M54 122 L94 92 L134 54" stroke="#FFF6F4" stroke-width="3" stroke-linecap="round" fill="none"/>
                    <circle cx="134" cy="54" r="6" fill="#FFF6F4"/>
                </svg>
            `
        },
        {
            id: 'demo-ts-2',
            title: 'Пробный ЕГЭ',
            subtitle: 'Тесты · 45 мин · Проверка',
            kicker: 'BENCHMARK 27',
            badge: 'Тест',
            tab: 'tests',
            openLesson: true,
            author: 'Тренировочный вариант',
            theme: 'poster-sage',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <circle cx="100" cy="108" r="58" fill="rgba(255,255,255,0.52)" stroke="rgba(38,97,79,0.32)" stroke-width="2"/>
                    <path d="M100 50 A58 58 0 1 1 46 130" fill="none" stroke="#26614F" stroke-width="5" stroke-linecap="round"/>
                    <path d="M80 108 L94 122 L124 90" fill="none" stroke="#183A30" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            `
        },
        {
            id: 'demo-pr-2',
            title: 'Комбинаторика',
            subtitle: 'Практика · № 08 · itertools',
            kicker: 'PERMUTATIONS',
            badge: 'Код',
            tab: 'practice',
            openLesson: true,
            author: 'Практикум № 08 · 15 задач',
            theme: 'poster-slate',
            art: `
                <svg viewBox="0 0 200 210" class="poster-svg" aria-hidden="true">
                    <g transform="translate(36, 46)" font-family="JetBrains Mono, monospace" font-size="12" font-weight="700">
                        <rect x="0" y="0" width="128" height="28" rx="9" fill="rgba(142,160,235,0.22)" stroke="rgba(255,255,255,0.24)"/>
                        <text x="16" y="18" fill="#EEF1FC">A · B · C</text>
                        <rect x="12" y="42" width="128" height="28" rx="9" fill="rgba(197,155,196,0.24)" stroke="rgba(255,255,255,0.24)"/>
                        <text x="28" y="60" fill="#EEF1FC">B · C · A</text>
                        <rect x="0" y="84" width="128" height="28" rx="9" fill="rgba(125,186,165,0.24)" stroke="rgba(255,255,255,0.24)"/>
                        <text x="16" y="102" fill="#EEF1FC">C · A · B</text>
                    </g>
                </svg>
            `
        }
    ];

    let rafId = null;
    let cleanup = null;

    function destroyCourseCarousel() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        if (cleanup) {
            cleanup();
            cleanup = null;
        }
    }

    function getCarouselMarkup() {
        return `
            <div class="carousel3d-shell" id="courseCarousel3D">
                <div class="carousel3d-viewport" id="carouselViewport" tabindex="0" aria-label="Карусель курсов">
                    <div class="carousel3d-track" id="carouselTrack">
                        ${COURSES.map((c, idx) => `
                            <article class="carousel3d-item" data-slide-idx="${idx}">
                                <div class="carousel3d-card ${c.theme}">
                                    <div class="poster-top">
                                        <span class="poster-kicker">${c.kicker}</span>
                                        <span class="poster-badge">${c.badge}</span>
                                    </div>
                                    <div class="poster-art">${c.art}</div>
                                    <div class="poster-glass-sheen" aria-hidden="true"></div>
                                </div>
                                <div class="carousel3d-caption">
                                    <strong>${c.title}</strong>
                                    <span>${c.subtitle}</span>
                                </div>
                            </article>
                        `).join('')}
                    </div>
                </div>

                <div class="carousel3d-controls">
                    <button type="button" class="glass-circle-btn" id="carouselPrevBtn" aria-label="Предыдущий курс">
                        <i class="ci-Arrow_Left_MD"></i>
                    </button>
                    <div class="carousel3d-dots" id="carouselDots">
                        ${COURSES.map((c, idx) => `
                            <button type="button" class="carousel3d-dot ${idx === 1 ? 'active' : ''}" data-dot-idx="${idx}" aria-label="${c.title}"></button>
                        `).join('')}
                    </div>
                    <button type="button" class="glass-circle-btn" id="carouselNextBtn" aria-label="Следующий курс">
                        <i class="ci-Arrow_Right_MD"></i>
                    </button>
                </div>
            </div>
        `;
    }

    function initCourseCarousel() {
        destroyCourseCarousel();

        const viewport = document.getElementById('carouselViewport');
        const track = document.getElementById('carouselTrack');
        const prevBtn = document.getElementById('carouselPrevBtn');
        const nextBtn = document.getElementById('carouselNextBtn');
        const dotsWrap = document.getElementById('carouselDots');
        if (!viewport || !track) return;

        const items = Array.from(track.querySelectorAll('.carousel3d-item'));
        const dots = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.carousel3d-dot')) : [];
        const total = items.length;

        // Стартуем со 2-й карточки (как в ref3.mp4 — по бокам сразу видны соседние)
        let targetIndex = 1;
        let currentIndex = 1;
        let isPointerDown = false;
        let startX = 0;
        let dragStartTarget = 1;
        let dragMoved = false;
        let downItem = null;
        let hoverTiltX = 0;
        let hoverTiltY = 0;

        function wrapIndex(i) {
            return ((Math.round(i) % total) + total) % total;
        }

        function shortestDelta(idx, center) {
            let d = idx - center;
            while (d > total / 2) d -= total;
            while (d < -total / 2) d += total;
            return d;
        }

        function updateDots() {
            const activeIdx = wrapIndex(targetIndex);
            dots.forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
        }

        function goToStep(step) {
            targetIndex = Math.round(targetIndex) + step;
            updateDots();
        }

        function goToIndex(idx) {
            const d = shortestDelta(idx, targetIndex);
            targetIndex = Math.round(targetIndex + d);
            updateDots();
        }

        function openCourse(idx) {
            const c = COURSES[idx];
            if (!c) return;
            if (c.openLesson && typeof window.openCardPage === 'function') {
                window.openCardPage(c.title, c.id, c.author);
            } else if (typeof window.switchTab === 'function') {
                window.switchTab(c.tab);
            }
        }

        function activateItem(item) {
            if (!item) return;
            const idx = parseInt(item.dataset.slideIdx, 10);
            if (isNaN(idx)) return;
            const activeIdx = wrapIndex(targetIndex);
            if (idx === activeIdx) {
                openCourse(idx);
            } else {
                goToIndex(idx);
            }
        }

        const onPointerDown = (e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            isPointerDown = true;
            dragMoved = false;
            downItem = e.target.closest('.carousel3d-item');
            startX = e.clientX;
            dragStartTarget = targetIndex;
            viewport.classList.add('is-dragging');
        };

        const onPointerMove = (e) => {
            const rect = viewport.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            hoverTiltY = nx * 5;
            hoverTiltX = -ny * 4;

            if (!isPointerDown) return;
            const dx = e.clientX - startX;
            if (Math.abs(dx) > 6) dragMoved = true;
            const stepPx = Math.min(240, rect.width * 0.34);
            targetIndex = dragStartTarget - dx / stepPx;
        };

        const onPointerUp = (e) => {
            if (!isPointerDown) return;
            isPointerDown = false;
            viewport.classList.remove('is-dragging');

            if (!dragMoved) {
                const clickedItem = e.target.closest('.carousel3d-item') || downItem;
                downItem = null;
                if (clickedItem) {
                    activateItem(clickedItem);
                }
                return;
            }

            downItem = null;
            targetIndex = Math.round(targetIndex);
            updateDots();
        };

        const onPointerLeave = () => {
            hoverTiltX = 0;
            hoverTiltY = 0;
        };

        const onKeyDown = (e) => {
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                goToStep(-1);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                goToStep(1);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                openCourse(wrapIndex(targetIndex));
            }
        };

        let wheelCooldown = 0;
        const onWheel = (e) => {
            const primaryDelta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
            if (!primaryDelta) return;
            e.preventDefault();
            const now = Date.now();
            if (now - wheelCooldown < 240) return;
            wheelCooldown = now;
            goToStep(primaryDelta > 0 ? 1 : -1);
        };

        const onPrev = () => goToStep(-1);
        const onNext = () => goToStep(1);
        const onDotClick = (e) => {
            const dot = e.target.closest('.carousel3d-dot');
            if (!dot) return;
            const idx = parseInt(dot.dataset.dotIdx, 10);
            if (!isNaN(idx)) goToIndex(idx);
        };

        viewport.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        viewport.addEventListener('pointerleave', onPointerLeave);
        viewport.addEventListener('keydown', onKeyDown);
        viewport.addEventListener('wheel', onWheel, { passive: false });
        if (prevBtn) prevBtn.addEventListener('click', onPrev);
        if (nextBtn) nextBtn.addEventListener('click', onNext);
        if (dotsWrap) dotsWrap.addEventListener('click', onDotClick);

        cleanup = () => {
            viewport.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            viewport.removeEventListener('pointerleave', onPointerLeave);
            viewport.removeEventListener('keydown', onKeyDown);
            viewport.removeEventListener('wheel', onWheel);
            if (prevBtn) prevBtn.removeEventListener('click', onPrev);
            if (nextBtn) nextBtn.removeEventListener('click', onNext);
            if (dotsWrap) dotsWrap.removeEventListener('click', onDotClick);
        };

        function animate() {
            if (!document.body.contains(viewport)) {
                destroyCourseCarousel();
                return;
            }

            const stiffness = isPointerDown ? 0.24 : 0.12;
            currentIndex += (targetIndex - currentIndex) * stiffness;

            const vw = viewport.clientWidth || 960;
            const spread = vw < 560 ? 180 : (vw < 860 ? 215 : 248);

            items.forEach((item, idx) => {
                const d = shortestDelta(idx, currentIndex);
                const absD = Math.abs(d);
                const isCenter = absD < 0.35;

                // Перспектива применяется на самой карточке — визуальная 3D-дуга как в ref3.mp4
                // без бага с уходом боковых карточек за z=0 при hit-тестировании кликов
                const tx = Math.sign(d) * Math.pow(absD, 0.88) * spread;
                const ry = d * 28 + (isCenter ? hoverTiltY : 0);
                const rx = isCenter ? hoverTiltX : 0;
                const sc = Math.max(0.56, 1 - absD * 0.18);
                const opacity = absD > 2.35 ? 0 : Math.max(0, 1 - Math.max(0, absD - 1.15) * 0.85);

                item.style.transform = `translateX(${tx.toFixed(1)}px) scale(${sc.toFixed(3)}) perspective(1050px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
                item.style.opacity = opacity.toFixed(3);
                item.style.zIndex = String(Math.round(100 - absD * 20));
                item.style.pointerEvents = opacity < 0.08 ? 'none' : 'auto';
                item.classList.toggle('is-active', isCenter);
            });

            rafId = requestAnimationFrame(animate);
        }

        updateDots();
        animate();
    }

    window.InBookCarousel = {
        getMarkup: getCarouselMarkup,
        init: initCourseCarousel,
        destroy: destroyCourseCarousel
    };
})();
