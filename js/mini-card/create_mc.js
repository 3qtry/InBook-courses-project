(function() {
    // --- Зависимости ---
    const getAuth = () => window.__auth;
    const API_BASE = 'api';

    // Демо-карточки для просмотра интерфейса без запущенного PHP/MySQL бэкенда
    const DEMO_CARDS = {
        textbook: [
            {
                id: 'demo-tb-1',
                title: 'Графы, деревья и кратчайшие пути',
                author: 'Модуль № 01 · Базовый',
                tags: ['Графы', 'ЕГЭ', 'Теория']
            },
            {
                id: 'demo-tb-2',
                title: 'Системы счисления и побитовые операции',
                author: 'Модуль № 05 · Базовый',
                tags: ['Биты', 'Алгоритмы']
            },
            {
                id: 'demo-tb-3',
                title: 'Рекурсия, стек вызовов и мемоизация',
                author: 'Модуль № 16 · Средний',
                tags: ['Python', 'Рекурсия']
            },
            {
                id: 'demo-tb-4',
                title: 'Динамическое программирование на таблицах',
                author: 'Модуль № 18 · Продвинутый',
                tags: ['DP', 'Таблицы', 'ЕГЭ']
            }
        ],
        practice: [
            {
                id: 'demo-pr-1',
                title: 'Алгебра логики и таблицы истинности в Python',
                author: 'Практикум № 02 · 12 задач',
                tags: ['Python', 'Логика']
            },
            {
                id: 'demo-pr-2',
                title: 'Комбинаторика и перебор через itertools',
                author: 'Практикум № 08 · 15 задач',
                tags: ['itertools', 'Перебор']
            },
            {
                id: 'demo-pr-3',
                title: 'Обработка строк, срезы и регулярные шаблоны',
                author: 'Практикум № 24 · 10 задач',
                tags: ['Строки', 'Файлы']
            }
        ],
        tests: [
            {
                id: 'demo-ts-1',
                title: 'Стартовый срез: задания № 1–12',
                author: 'Тест · 35 минут',
                tags: ['Базовый', 'Самопроверка']
            },
            {
                id: 'demo-ts-2',
                title: 'Программирование и анализ алгоритмов',
                author: 'Тест · 45 минут',
                tags: ['Python', 'Средний']
            },
            {
                id: 'demo-ts-3',
                title: 'Сложные задачи второй части: № 24–27',
                author: 'Тест · 60 минут',
                tags: ['Хард', 'ЕГЭ']
            }
        ]
    };

    const TAB_META = {
        textbook: {
            kicker: 'Учебник',
            title: 'Структурированная теория',
            subtitle: 'Конспекты по ключевым темам информатики с разбором идей и встроенной песочницей Python.'
        },
        practice: {
            kicker: 'Практика',
            title: 'Задачи и тренажёр кода',
            subtitle: 'Закрепляйте алгоритмы на реальных примерах и проверяйте решения прямо в браузере.'
        },
        tests: {
            kicker: 'Тесты',
            title: 'Проверка и тренировочные варианты',
            subtitle: 'Оцените скорость и точность решения по отдельным блокам или в формате мини-экзамена.'
        }
    };

    let cardsByTab = { textbook: [], practice: [], tests: [] };
    let isDemoByTab = { textbook: false, practice: false, tests: false };
    let activeTab = 'home';
    let currentTags = [];
    let cardTemplate = null;

    // --- Загрузка шаблона карточки ---
    function loadCardTemplate() {
        if (cardTemplate) return Promise.resolve(cardTemplate);
        return fetch('forms/mini-card/mini_card_form.html', { cache: 'no-store' })
            .then(res => res.text())
            .then(html => {
                cardTemplate = html;
                return cardTemplate;
            })
            .catch(err => console.error('Ошибка загрузки шаблона карточки:', err));
    }

    // --- Вспомогательные функции ---
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function showError(message) {
        if (window.showNotification) {
            window.showNotification(message, 'error');
        } else {
            alert(message);
        }
    }

    async function parseJsonSafe(response) {
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch {
            return null;
        }
    }

    // --- Загрузка карточек с сервера (с мягким демо-фоллбэком без бэкенда) ---
    async function loadCardsFromServer(tab) {
        const auth = getAuth();
        if (!auth || !auth.isLoggedIn()) {
            cardsByTab[tab] = DEMO_CARDS[tab].map(c => ({ ...c, tags: [...c.tags] }));
            isDemoByTab[tab] = true;
            return;
        }

        // Если это локальная демо-сессия без бэкенда
        const currentUser = auth.getCurrent && auth.getCurrent();
        if (currentUser && currentUser.isDemo) {
            if (!cardsByTab[tab] || cardsByTab[tab].length === 0) {
                cardsByTab[tab] = DEMO_CARDS[tab].map(c => ({ ...c, tags: [...c.tags] }));
            }
            isDemoByTab[tab] = true;
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/cards.php?action=list&tab=${encodeURIComponent(tab)}`);
            const data = await parseJsonSafe(response);

            if (data && data.success) {
                cardsByTab[tab] = data.cards || [];
                isDemoByTab[tab] = false;
            } else {
                throw new Error('Backend unavailable');
            }
        } catch {
            cardsByTab[tab] = DEMO_CARDS[tab].map(c => ({ ...c, tags: [...c.tags] }));
            isDemoByTab[tab] = true;
        }
    }

    // --- Рендеринг одной карточки (шаблон + данные) ---
    function renderCard(card) {
        const auth = getAuth();
        const tagsHtml = (card.tags || []).map(tag =>
            `<span class="tag-pill"><span class="tag-label">${escapeHtml(tag)}</span></span>`
        ).join('');

        let actionsHtml = `
            <button class="wishlist-button" aria-label="Добавить в избранное">
                <i class="ci-Heart_01"></i>
            </button>
        `;
        if (auth && auth.isAdmin()) {
            actionsHtml += `
                <button class="edit-button" aria-label="Редактировать карточку">
                    <i class="ci-Edit_Pencil_01"></i>
                </button>
                <button class="delete-button" aria-label="Удалить карточку">
                    <i class="ci-Trash_Full"></i>
                </button>
            `;
        }

        const editorSettings = window.__cardEditorSettings
            ? window.__cardEditorSettings.get(card.id)
            : { hasEditor: true, mode: 'edit' };
        const editorBadgeHtml = editorSettings.hasEditor
            ? `<span class="card-editor-pill ${editorSettings.mode === 'read-only' ? 'is-readonly' : ''}">${editorSettings.mode === 'read-only' ? 'Python · Read-only' : 'Python · Edit'}</span>`
            : `<span class="card-editor-pill is-off">Без редактора</span>`;

        return cardTemplate
            .replace(/\${cardId}/g, card.id)
            .replace(/\${courseTitle}/g, escapeHtml(card.title || card.courseTitle || ''))
            .replace(/\${authorName}/g, escapeHtml(card.author || ''))
            .replace(/\${tags}/g, tagsHtml)
            .replace(/\${editorBadge}/g, editorBadgeHtml)
            .replace(/(<div class="card-actions">)([\s\S]*?)(<\/div>)/, `$1${actionsHtml}$3`);
    }

    // --- Глобальная функция рендеринга вкладки ---
    window.renderCards = async function(tabId) {
        if (!['textbook', 'practice', 'tests'].includes(tabId)) return;

        activeTab = tabId;
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        const meta = TAB_META[tabId] || { kicker: '', title: tabId, subtitle: '' };

        contentArea.innerHTML = `
            <div class="page-container">
                <div class="page-header">
                    <div class="page-header-copy">
                        <span class="page-kicker">${meta.kicker}</span>
                        <h1>${meta.title}</h1>
                        <p class="page-subtitle">${meta.subtitle}</p>
                    </div>
                </div>
                <p style="color: var(--text-secondary);">Загрузка материалов...</p>
            </div>
        `;

        await loadCardTemplate();
        await loadCardsFromServer(tabId);
        renderCardsUI(tabId);
    };

    function renderCardsUI(tabId) {
        const contentArea = document.getElementById('contentArea');
        if (!contentArea) return;

        const auth = getAuth();
        const isAdmin = auth && auth.isAdmin();
        const isLoggedIn = auth && auth.isLoggedIn();
        const meta = TAB_META[tabId] || { kicker: '', title: tabId, subtitle: '' };
        const cards = cardsByTab[tabId] || [];

        let html = `<div class="page-container">`;
        html += `
            <div class="page-header">
                <div class="page-header-copy">
                    <span class="page-kicker">${meta.kicker}</span>
                    <h1>${meta.title}</h1>
                    <p class="page-subtitle">${meta.subtitle}</p>
                </div>
            </div>
        `;

        if (isDemoByTab[tabId] && !isLoggedIn) {
            html += `
                <div class="demo-banner">
                    <span><strong>Режим предпросмотра:</strong> показаны примеры материалов. Откройте любую карточку, чтобы увидеть страницу урока и Python-редактор.</span>
                    <div class="demo-banner-actions">
                        <button type="button" class="btn-ceramic" id="demoBannerLoginBtn">Войти</button>
                    </div>
                </div>
            `;
        }

        html += `<div class="cards-grid">`;

        if (cards.length === 0) {
            if (isAdmin) {
                html += `<button class="add-card-button" data-tab="${tabId}" aria-label="Добавить карточку">
                            <i class="ci-Add_Plus_Circle"></i>
                            <span>Создайте первую карточку</span>
                         </button>`;
            } else {
                html += `<p style="color: var(--text-secondary); padding: 24px 0;">
                            Контент обновляется, скоро добавим материалы.
                         </p>`;
            }
        } else {
            cards.forEach(card => {
                html += renderCard(card);
            });
            if (isAdmin) {
                html += `<button class="add-card-button" data-tab="${tabId}" aria-label="Добавить карточку">
                            <i class="ci-Add_Plus_Circle"></i>
                            <span>Добавить карточку</span>
                        </button>`;
            }
        }

        html += `</div></div>`;
        contentArea.innerHTML = html;

        const loginBtn = document.getElementById('demoBannerLoginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => {
                document.getElementById('authBtn')?.click();
            });
        }
    }

    // --- Создание карточки (только админ) ---
    window.__createCard = async function(tabId, data) {
        const auth = getAuth();
        if (!auth || !auth.isAdmin()) {
            showError('Доступ запрещён');
            return;
        }

        const currentUser = auth.getCurrent && auth.getCurrent();
        if (currentUser && currentUser.isDemo) {
            const newCard = {
                id: 'demo-' + Date.now(),
                title: data.courseTitle,
                author: data.authorName,
                tags: data.tags
            };
            cardsByTab[tabId] = [...(cardsByTab[tabId] || []), newCard];
            window.showNotification('Карточка создана (демо-режим)!', 'success');
            if (activeTab === tabId) renderCardsUI(tabId);
            return;
        }

        const login = auth.getLogin();
        if (!login) {
            showError('Вы не авторизованы');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/cards.php?action=create`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    login: login,
                    tab: tabId,
                    title: data.courseTitle,
                    author: data.authorName,
                    tags: data.tags,
                    content: ''
                })
            });

            const result = await parseJsonSafe(response);
            if (result && result.success) {
                window.showNotification('Карточка создана!', 'success');
                await loadCardsFromServer(tabId);
                if (activeTab === tabId) renderCardsUI(tabId);
            } else {
                throw new Error(result ? (result.error || 'Ошибка создания') : 'Сервер вернул некорректный ответ');
            }
        } catch (err) {
            console.error(err);
            showError('Не удалось создать карточку');
        }
    };

    // --- Модальное окно создания ---
    function openCreateModal(tabId) {
        const modalContent = document.getElementById('createCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/create_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    initFormHandlers(tabId);
                    showModal('createCardModal');
                })
                .catch(err => console.error('Ошибка загрузки формы создания:', err));
        } else {
            const form = modalContent.querySelector('.create-card-form');
            if (form) {
                form.querySelectorAll('input').forEach(inp => inp.value = '');
                currentTags = [];
                updateTagsUI();
            }
            showModal('createCardModal');
        }
        modalContent.dataset.tab = tabId;
    }

    function initFormHandlers() {
        const modalContent = document.getElementById('createCardModalContent');
        if (!modalContent) return;

        const addTagBtn = document.getElementById('addTagBtn');
        const tagInput = document.getElementById('tagInput');
        const tagsList = document.getElementById('tagsList');

        if (addTagBtn && tagInput) {
            addTagBtn.addEventListener('click', function() {
                const text = tagInput.value.trim();
                if (text === '') return;
                if (currentTags.length >= 5) {
                    showError('Максимум 5 тегов');
                    return;
                }
                currentTags.push(text);
                tagInput.value = '';
                updateTagsUI();
            });
            tagInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagBtn.click();
                }
            });
        }

        if (tagsList) {
            tagsList.addEventListener('click', function(e) {
                const removeBtn = e.target.closest('.remove-tag');
                if (removeBtn) {
                    const idx = parseInt(removeBtn.dataset.index);
                    if (!isNaN(idx)) {
                        currentTags.splice(idx, 1);
                        updateTagsUI();
                    }
                }
            });
        }

        const createBtn = document.getElementById('createCardBtn');
        if (createBtn) {
            createBtn.addEventListener('click', function() {
                const courseTitle = document.getElementById('courseTitle').value.trim();
                const authorName = document.getElementById('authorName').value.trim();
                if (courseTitle === '' || authorName === '') {
                    showError('Заполните название курса и имя автора');
                    return;
                }
                if (currentTags.length === 0) {
                    showError('Добавьте хотя бы один тег');
                    return;
                }
                const tab = modalContent.dataset.tab || 'textbook';
                window.__createCard(tab, { courseTitle, authorName, tags: currentTags.slice() });
                hideModal('createCardModal');
            });
        }

        const closeBtn = document.getElementById('createCardModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => hideModal('createCardModal'));
        }
        const overlay = document.getElementById('createCardModal');
        if (overlay) {
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) hideModal('createCardModal');
            });
        }
    }

    function updateTagsUI() {
        const tagsList = document.getElementById('tagsList');
        const tagCounter = document.getElementById('tagCounter');
        if (!tagsList) return;
        tagsList.innerHTML = '';
        currentTags.forEach((tag, index) => {
            const chip = document.createElement('span');
            chip.className = 'tag-chip';
            chip.innerHTML = `${escapeHtml(tag)} <button class="remove-tag" data-index="${index}">&times;</button>`;
            tagsList.appendChild(chip);
        });
        if (tagCounter) tagCounter.textContent = `${currentTags.length} / 5`;
    }

    function showModal(id) {
        document.getElementById(id)?.classList.add('active');
    }
    function hideModal(id) {
        document.getElementById(id)?.classList.remove('active');
    }

    document.addEventListener('DOMContentLoaded', function() {
        loadCardTemplate();

        document.addEventListener('click', function(e) {
            const addBtn = e.target.closest('.add-card-button');
            if (addBtn) {
                e.preventDefault();
                const tab = addBtn.dataset.tab;
                if (tab) openCreateModal(tab);
            }
        });

        const activeMenuItem = document.querySelector('.menu-item.active');
        if (activeMenuItem) {
            const tab = activeMenuItem.dataset.tab;
            if (tab && ['textbook', 'practice', 'tests'].includes(tab)) {
                window.renderCards(tab);
            }
        }

        document.addEventListener('auth:logout', function() {
            cardsByTab = { textbook: [], practice: [], tests: [] };
            const activeMenu = document.querySelector('.menu-item.active');
            if (activeMenu) {
                const tab = activeMenu.dataset.tab;
                if (tab && ['textbook', 'practice', 'tests'].includes(tab)) {
                    window.renderCards(tab);
                }
            }
        });
    });

    // Экспорт для edit_mc.js
    window.__cardManager = {
        getCardsByTab: function(tabId) {
            return cardsByTab[tabId] || [];
        },
        updateCard: async function(tabId, cardId, newData) {
            const auth = getAuth();
            if (!auth || !auth.isAdmin()) {
                showError('Доступ запрещён');
                return;
            }
            const currentUser = auth.getCurrent && auth.getCurrent();
            if (currentUser && currentUser.isDemo) {
                cardsByTab[tabId] = (cardsByTab[tabId] || []).map(c =>
                    c.id === cardId
                        ? { ...c, title: newData.courseTitle, author: newData.authorName, tags: newData.tags }
                        : c
                );
                window.showNotification('Карточка обновлена (демо-режим)!', 'success');
                if (activeTab === tabId) renderCardsUI(tabId);
                return;
            }

            const login = auth.getLogin();
            if (!login) {
                showError('Вы не авторизованы');
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/cards.php?action=update`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        login: login,
                        card_id: cardId,
                        title: newData.courseTitle,
                        author: newData.authorName,
                        tags: newData.tags,
                        content: newData.content || ''
                    })
                });
                const result = await parseJsonSafe(response);
                if (result && result.success) {
                    window.showNotification('Карточка обновлена!', 'success');
                    await loadCardsFromServer(tabId);
                    if (activeTab === tabId) renderCardsUI(tabId);
                } else {
                    throw new Error(result ? (result.error || 'Ошибка обновления') : 'Сервер вернул некорректный ответ');
                }
            } catch (err) {
                console.error(err);
                showError('Не удалось обновить карточку');
            }
        },
        deleteCard: async function(tabId, cardId) {
            const auth = getAuth();
            if (!auth || !auth.isAdmin()) {
                showError('Доступ запрещён');
                return;
            }
            const currentUser = auth.getCurrent && auth.getCurrent();
            if (currentUser && currentUser.isDemo) {
                cardsByTab[tabId] = (cardsByTab[tabId] || []).filter(c => c.id !== cardId);
                window.showNotification('Карточка удалена (демо-режим)', 'error');
                if (activeTab === tabId) renderCardsUI(tabId);
                return;
            }

            const login = auth.getLogin();
            if (!login) {
                showError('Вы не авторизованы');
                return;
            }

            try {
                const response = await fetch(`${API_BASE}/cards.php?action=delete`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        login: login,
                        card_id: cardId
                    })
                });
                const result = await parseJsonSafe(response);
                if (result && result.success) {
                    window.showNotification('Карточка удалена', 'error');
                    await loadCardsFromServer(tabId);
                    if (activeTab === tabId) renderCardsUI(tabId);
                } else {
                    throw new Error(result ? (result.error || 'Ошибка удаления') : 'Сервер вернул некорректный ответ');
                }
            } catch (err) {
                console.error(err);
                showError('Не удалось удалить карточку');
            }
        }
    };
})();
