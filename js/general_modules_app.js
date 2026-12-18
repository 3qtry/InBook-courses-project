(function() {
    // Глобальная функция переключения вкладок
    window.switchTab = function(tabId) {
        const menuItems = document.querySelectorAll('.menu-item');
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;
        contentArea.scrollTop = 0;
        window.scrollTo(0, 0);

        // Останавливаем 3D-сцену и карусель при уходе с главной
        if (tabId !== 'home') {
            if (typeof window.destroyHero3D === 'function') window.destroyHero3D();
            if (window.InBookCarousel) window.InBookCarousel.destroy();
        }

        // Снимаем активный класс
        menuItems.forEach(item => item.classList.remove('active'));
        const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
        if (activeItem) activeItem.classList.add('active');

        // Для вкладок с карточками используем renderCards (из create_mc.js)
        if (['textbook', 'practice', 'tests'].includes(tabId)) {
            if (typeof window.renderCards === 'function') {
                window.renderCards(tabId);
            } else {
                contentArea.innerHTML = '<div class="page-container"><h1>Загрузка...</h1></div>';
            }
            return;
        }

        const tabContent = {
            home: getHomeContent(),
            collections: getCollectionsContent(),
            articles: getArticlesContent()
        };
        contentArea.innerHTML = tabContent[tabId] || '<div class="page-container"><h1>Страница не найдена</h1><p>Извините, такой вкладки нет.</p></div>';

        if (tabId === 'home') {
            if (typeof window.initHero3D === 'function') window.initHero3D('hero3dCanvas');
            if (window.InBookCarousel) window.InBookCarousel.init();
        }
    };

    function getHomeContent() {
        const isLoggedIn = window.__auth && window.__auth.isLoggedIn();
        const greeting = isLoggedIn
            ? `С возвращением, ${escapeHtml(window.__auth.getLogin() || '')}`
            : 'Информатика без жёстких рамок';
        const supportingText = isLoggedIn
            ? 'Продолжайте движение по курсам, листайте 3D-витрину материалов и проверяйте алгоритмы в встроенном Python.'
            : 'Свободное учебное пространство для алгоритмов, подготовки к экзамену и практики на Python прямо в браузере.';
        const kickerText = isLoggedIn
            ? 'Личное пространство обучения'
            : 'InBook · Информатика · Python';

        const carouselHtml = window.InBookCarousel ? window.InBookCarousel.getMarkup() : '';

        return `
            <div class="home-landing">
                <!-- Свободный открытый Hero без коробок и жёсткой сетки -->
                <section class="landing-hero">
                    <div class="landing-hero-copy">
                        <span class="liquid-pill-badge">
                            <span class="home-kicker-dot" aria-hidden="true"></span>
                            ${kickerText}
                        </span>
                        <h1 class="landing-display">${greeting}</h1>
                        <p class="landing-lead">${supportingText}</p>

                        <div class="landing-cta-row">
                            <button class="btn-primary home-action" data-home-tab="textbook">
                                <i class="ci-Book"></i>
                                <span>Начать обучение</span>
                            </button>
                            <button class="liquid-btn home-action" data-home-tab="practice">
                                <i class="ci-Code"></i>
                                <span>Открыть практику</span>
                            </button>
                        </div>
                    </div>

                    <div class="landing-hero-visual">
                        <div class="floating-glass-chip chip-top-left">
                            <i class="ci-Book"></i>
                            <span><strong>27 тем</strong> · База ЕГЭ</span>
                        </div>
                        <canvas id="hero3dCanvas" class="hero-3d-canvas" aria-label="Интерактивная 3D-скульптура InBook"></canvas>
                        <div class="floating-glass-chip chip-bottom-right">
                            <i class="ci-Play"></i>
                            <span><strong>Pyodide</strong> · Python в браузере</span>
                        </div>
                    </div>
                </section>

                <!-- 3D-карусель курсов по референсу ref3 вместо статичной сетки -->
                <section class="landing-carousel-section">
                    <div class="landing-carousel-head">
                        <div>
                            <span class="home-kicker">Витрина курсов</span>
                            <h2>Выберите направление</h2>
                        </div>
                        <p class="landing-carousel-hint">Потяните карточки мышью, нажмите на соседнюю или кликните по центру, чтобы открыть материал</p>
                    </div>
                    ${carouselHtml}
                </section>

                <!-- Свободный блок быстрых переходов (жидкие капсулы) + живой сниппет Python -->
                <section class="landing-flow-band">
                    <div class="landing-pills-cluster">
                        <span class="home-kicker">Быстрые переходы</span>
                        <h2>Все разделы под рукой</h2>
                        <div class="liquid-pills-cloud">
                            <button class="liquid-route-pill" data-home-tab="textbook">
                                <i class="ci-Book"></i>
                                <span>Учебник</span>
                                <small>Теория</small>
                            </button>
                            <button class="liquid-route-pill" data-home-tab="practice">
                                <i class="ci-Notebook"></i>
                                <span>Практика</span>
                                <small>Задачи</small>
                            </button>
                            <button class="liquid-route-pill" data-home-tab="tests">
                                <i class="ci-Chart_Bar_Horizontal_01"></i>
                                <span>Тесты</span>
                                <small>Срез ЕГЭ</small>
                            </button>
                            <button class="liquid-route-pill" data-home-tab="collections">
                                <i class="ci-Folders"></i>
                                <span>Подборки</span>
                                <small>Треки</small>
                            </button>
                            <button class="liquid-route-pill" data-home-tab="articles">
                                <i class="ci-More_Grid_Big"></i>
                                <span>Статьи</span>
                                <small>Разборы</small>
                            </button>
                        </div>
                    </div>

                    <div class="landing-sandbox-teaser">
                        <div class="teaser-top">
                            <span class="teaser-dot"></span>
                            <span class="teaser-label">Встроенный Python · Pyodide</span>
                        </div>
                        <pre class="teaser-code"><code>def shortest_path(graph, start):
    dist = {start: 0}
    return dist</code></pre>
                        <div class="teaser-bottom">
                            <span>Код выполняется локально без установки</span>
                            <button class="home-text-link" data-open-sandbox="true">
                                <span>Попробовать</span>
                                <i class="ci-Arrow_Right_02"></i>
                            </button>
                        </div>
                    </div>
                </section>
            </div>
        `;
    }

    function getCollectionsContent() {
        const collections = [
            {
                badge: 'Трек · Базовый',
                cls: 'sample-label',
                title: 'Старт в Python с нуля',
                desc: 'Циклы, списки, словари, функции и файловый ввод-вывод — всё, что нужно перед задачами повышенной сложности.',
                count: '8 материалов',
                progress: 62,
                tab: 'textbook'
            },
            {
                badge: 'Трек · Экзамен',
                cls: 'sample-label sample-label-green',
                title: 'Логика, комбинаторика и рекурсия',
                desc: 'Подборка задач №2, №8, №15 и №16 с готовыми шаблонами проверки на Python.',
                count: '11 материалов',
                progress: 35,
                tab: 'practice'
            },
            {
                badge: 'Трек · Профи',
                cls: 'sample-label sample-label-orange',
                title: 'Динамическое программирование и графы',
                desc: 'Разбор классических олимпиадных приёмов и сложных заданий второй части.',
                count: '6 материалов',
                progress: 18,
                tab: 'tests'
            },
            {
                badge: 'Подборка · Быстрое повторение',
                cls: 'sample-label',
                title: 'Шпаргалки перед контрольной',
                desc: 'Компактные конспекты по системам счисления, кодированию информации и маскам сетей.',
                count: '5 материалов',
                progress: 80,
                tab: 'textbook'
            }
        ];

        return `
            <div class="page-container">
                <div class="page-header">
                    <div class="page-header-copy">
                        <span class="page-kicker">Подборки</span>
                        <h1>Тематические маршруты</h1>
                        <p class="page-subtitle">Собранные по уровню наборы материалов, чтобы двигаться последовательно и не теряться в темах.</p>
                    </div>
                </div>

                <div class="ceramic-grid-2">
                    ${collections.map(item => `
                        <article class="ceramic-panel ceramic-panel-interactive" data-home-tab="${item.tab}">
                            <div class="sample-card-top">
                                <span class="${item.cls}">${item.badge}</span>
                                <span class="sample-meta">${item.count}</span>
                            </div>
                            <h3>${item.title}</h3>
                            <p>${item.desc}</p>
                            <div class="progress-track" aria-label="Прогресс ${item.progress}%">
                                <div class="progress-fill" style="width: ${item.progress}%"></div>
                            </div>
                            <div class="ceramic-panel-meta">
                                <span>Освоено: ${item.progress}%</span>
                                <span style="color: var(--accent-color);">Открыть подборку →</span>
                            </div>
                        </article>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function getArticlesContent() {
        const articles = [
            {
                tag: 'Разбор',
                cls: 'sample-label',
                time: '6 мин чтения',
                title: 'Как избегать ошибок с индексами и срезами в Python',
                desc: 'Пять частых ловушек при работе со строками и списками и простые правила, как писать аккуратный код.'
            },
            {
                tag: 'Алгоритмы',
                cls: 'sample-label sample-label-green',
                time: '9 мин чтения',
                title: 'Мемоизация и @lru_cache: когда рекурсия работает мгновенно',
                desc: 'Разбираемся, как кэширование превращает экспоненциальный перебор в линейное решение за одну строчку.'
            },
            {
                tag: 'Методика',
                cls: 'sample-label sample-label-orange',
                time: '5 мин чтения',
                title: 'Стратегия распределения времени на экзамене по информатике',
                desc: 'В каком порядке решать задачи, как проверять краевые случаи и не тратить полчаса на один баг.'
            }
        ];

        return `
            <div class="page-container">
                <div class="page-header">
                    <div class="page-header-copy">
                        <span class="page-kicker">Статьи</span>
                        <h1>Полезные разборы и заметки</h1>
                        <p class="page-subtitle">Короткие материалы без воды: алгоритмические приёмы, разбор частых ошибок и советы по практике.</p>
                    </div>
                </div>

                <div class="ceramic-grid-3">
                    ${articles.map(art => `
                        <article class="ceramic-panel ceramic-panel-interactive" data-open-article="${escapeHtml(art.title)}">
                            <div class="sample-card-top">
                                <span class="${art.cls}">${art.tag}</span>
                                <span class="sample-meta">${art.time}</span>
                            </div>
                            <h3>${art.title}</h3>
                            <p>${art.desc}</p>
                            <div class="ceramic-panel-meta">
                                <span>InBook Редакция</span>
                                <span style="color: var(--accent-color);">Читать →</span>
                            </div>
                        </article>
                    `).join('')}
                </div>
            </div>
        `;
    }

    function escapeHtml(value) {
        const div = document.createElement('div');
        div.textContent = value;
        return div.innerHTML;
    }

    document.addEventListener('click', (event) => {
        const action = event.target.closest('[data-home-tab]');
        if (action) {
            window.switchTab(action.dataset.homeTab);
            return;
        }
        const sandboxBtn = event.target.closest('[data-open-sandbox]');
        if (sandboxBtn && typeof window.openCardPage === 'function') {
            window.openCardPage('Песочница Python · Старт', 'demo-tb-1', 'Pyodide IDE');
            return;
        }
        const articleEl = event.target.closest('[data-open-article]');
        if (articleEl && typeof window.openCardPage === 'function') {
            window.openCardPage(articleEl.dataset.openArticle, 'article-preview');
        }
    });

    // Функция показа уведомлений
    window.showNotification = function(message, type = 'success') {
        let container = document.querySelector('.notification-container');
        if (!container) {
            container = document.createElement('div');
            container.className = 'notification-container';
            document.body.appendChild(container);
        }

        const notification = document.createElement('div');
        notification.className = type === 'success' ? 'msg-welcome' : 'msg-error';

        const textSpan = document.createElement('span');
        textSpan.textContent = message;
        notification.appendChild(textSpan);

        const closeBtn = document.createElement('button');
        closeBtn.className = 'notification-close';
        closeBtn.innerHTML = '<i class="ci-Close_MD"></i>';
        closeBtn.setAttribute('aria-label', 'Закрыть уведомление');
        notification.appendChild(closeBtn);

        container.appendChild(notification);

        let removeTimer = null;
        let isRemoving = false;

        function removeNotification() {
            if (isRemoving) return;
            isRemoving = true;
            if (removeTimer) clearTimeout(removeTimer);
            notification.classList.add('removing');
            notification.addEventListener('animationend', function handler() {
                notification.removeEventListener('animationend', handler);
                notification.remove();
                if (container.children.length === 0) {
                    container.remove();
                }
            });
        }

        removeTimer = setTimeout(removeNotification, 3200);

        notification.addEventListener('mouseenter', () => {
            if (removeTimer) clearTimeout(removeTimer);
        });
        notification.addEventListener('mouseleave', () => {
            if (!isRemoving) {
                removeTimer = setTimeout(removeNotification, 2000);
            }
        });

        closeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            removeNotification();
        });
    };
})();
