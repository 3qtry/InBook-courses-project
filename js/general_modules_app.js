(function() {
    // Глобальная функция переключения вкладок
    window.switchTab = function(tabId) {
        const menuItems = document.querySelectorAll('.menu-item');
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;
        contentArea.scrollTop = 0;
        window.scrollTo(0, 0);

        // Останавливаем 3D-сцену при уходе с главной
        if (tabId !== 'home' && typeof window.destroyHero3D === 'function') {
            window.destroyHero3D();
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

        // Остальные вкладки
        const tabContent = {
            home: getHomeContent(),
            collections: getCollectionsContent(),
            articles: getArticlesContent()
        };
        contentArea.innerHTML = tabContent[tabId] || '<div class="page-container"><h1>Страница не найдена</h1><p>Извините, такой вкладки нет.</p></div>';

        if (tabId === 'home' && typeof window.initHero3D === 'function') {
            window.initHero3D('hero3dCanvas');
        }
    };

    function getHomeContent() {
        const isLoggedIn = window.__auth && window.__auth.isLoggedIn();
        const greeting = isLoggedIn
            ? `С возвращением, ${escapeHtml(window.__auth.getLogin() || '')}`
            : 'Системный учебник по информатике';
        const supportingText = isLoggedIn
            ? 'Продолжайте изучать теорию, закрепляйте алгоритмы на задачах и запускайте Python прямо в браузере.'
            : 'Спокойное пространство для подготовки к информатике: структурированный учебник, практические задачи и встроенная среда Python.';
        const kickerText = isLoggedIn
            ? 'Личное пространство обучения'
            : 'Информатика · Алгоритмы · Python';

        return `
            <div class="home-dashboard">
                <section class="home-hero">
                    <div class="home-hero-copy">
                        <span class="home-kicker-pill">
                            <span class="home-kicker-dot" aria-hidden="true"></span>
                            ${kickerText}
                        </span>
                        <h1>${greeting}</h1>
                        <p class="home-hero-desc">${supportingText}</p>
                        <div class="home-actions">
                            <button class="btn-primary home-action" data-home-tab="textbook">
                                <i class="ci-Book"></i>
                                <span>Начать обучение</span>
                            </button>
                            <button class="btn-ceramic home-action" data-home-tab="practice">
                                <i class="ci-Notebook"></i>
                                <span>Перейти к практике</span>
                            </button>
                        </div>
                        <div class="home-stats">
                            <div class="home-stat">
                                <strong>27 тем</strong>
                                <span>База ЕГЭ и CS</span>
                            </div>
                            <div class="home-stat">
                                <strong>Python</strong>
                                <span>Pyodide в браузере</span>
                            </div>
                            <div class="home-stat">
                                <strong>3 режима</strong>
                                <span>Теория, код, тесты</span>
                            </div>
                        </div>
                    </div>

                    <div class="home-hero-stage">
                        <canvas id="hero3dCanvas" class="hero-3d-canvas" aria-label="Интерактивная 3D-скульптура InBook"></canvas>
                        <span class="hero-3d-caption">интерактивный 3D-объект · наведите или потяните</span>
                    </div>
                </section>

                <section class="home-section">
                    <div class="home-section-heading">
                        <div>
                            <span class="home-kicker">Навигация</span>
                            <h2>Выберите свой маршрут</h2>
                        </div>
                    </div>
                    <div class="home-routes">
                        ${renderHomeRoute('ci-Book', 'Учебник', 'Теория и структурированные конспекты', 'textbook')}
                        ${renderHomeRoute('ci-Notebook', 'Практика', 'Задачи на Python и разбор решений', 'practice')}
                        ${renderHomeRoute('ci-Chart_Bar_Horizontal_01', 'Тесты', 'Тренировочные варианты и самопроверка', 'tests')}
                        ${renderHomeRoute('ci-Folders', 'Подборки', 'Тематические треки по уровням', 'collections')}
                        ${renderHomeRoute('ci-More_Grid_Big', 'Статьи', 'Разборы сложных тем и советы', 'articles')}
                        ${renderHomeRoute('ci-Heart_01', 'Избранное', 'Сохранённые материалы для повторения', 'collections')}
                    </div>
                </section>

                <section class="home-section">
                    <div class="home-section-heading">
                        <div>
                            <span class="home-kicker">Первый шаг</span>
                            <h2>Начните с одного материала</h2>
                        </div>
                        <button class="home-text-link" data-home-tab="textbook">
                            <span>Открыть весь учебник</span>
                            <i class="ci-Arrow_Right_02"></i>
                        </button>
                    </div>
                    <div class="home-sample-cards">
                        <button class="home-sample-card" data-home-tab="textbook">
                            <div class="sample-card-top">
                                <span class="sample-label">Теория</span>
                                <span class="sample-meta">№ 01 · 25 мин</span>
                            </div>
                            <div>
                                <strong>Графы и кратчайшие пути</strong>
                                <small>Понятные схемы, таблицы смежности и алгоритм Дейкстры шаг за шагом.</small>
                            </div>
                            <div class="sample-card-footer">
                                <span>Открыть раздел</span>
                                <i class="ci-Arrow_Right_02"></i>
                            </div>
                        </button>

                        <button class="home-sample-card" data-home-tab="practice">
                            <div class="sample-card-top">
                                <span class="sample-label sample-label-green">Практика</span>
                                <span class="sample-meta">№ 15 · 12 задач</span>
                            </div>
                            <div>
                                <strong>Алгебра логики на Python</strong>
                                <small>Перебор параметров, побитовые операции и проверка выражений в редакторе.</small>
                            </div>
                            <div class="sample-card-footer">
                                <span>Решать задачи</span>
                                <i class="ci-Arrow_Right_02"></i>
                            </div>
                        </button>

                        <button class="home-sample-card" data-home-tab="tests">
                            <div class="sample-card-top">
                                <span class="sample-label sample-label-orange">Тест</span>
                                <span class="sample-meta">№ 27 · 40 мин</span>
                            </div>
                            <div>
                                <strong>Проверочный мини-вариант</strong>
                                <small>Короткий срез по ключевым темам для оценки текущего уровня знаний.</small>
                            </div>
                            <div class="sample-card-footer">
                                <span>Пройти тест</span>
                                <i class="ci-Arrow_Right_02"></i>
                            </div>
                        </button>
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

    function renderHomeRoute(icon, title, description, tab) {
        return `
            <button class="home-route" data-home-tab="${tab}">
                <span class="home-route-icon"><i class="${icon}"></i></span>
                <span class="home-route-copy">
                    <strong>${title}</strong>
                    <small>${description}</small>
                </span>
                <i class="ci-Arrow_Right_02 home-route-arrow"></i>
            </button>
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
        const articleEl = event.target.closest('[data-open-article]');
        if (articleEl && typeof window.openCardPage === 'function') {
            window.openCardPage(articleEl.dataset.openArticle, 'article-preview');
        }
    });

    // Функция показа уведомлений (общая для profile.js и profile_menu.js)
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
