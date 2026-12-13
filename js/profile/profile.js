document.addEventListener('DOMContentLoaded', () => {

    // Элементы
    const authBtn = document.getElementById('authBtn');
    const loginModal = document.getElementById('loginModal');
    const loginModalClose = document.getElementById('loginModalClose');
    const loginModalContent = document.getElementById('loginModalContent');
    const contentArea = document.getElementById('contentArea');

    // Используем единый модуль авторизации auth.js
    const auth = window.__auth;

    // Работа с пользователем — делегируем auth.js
    function getUserData() {
        const user = auth.getCurrent();
        if (!user) return null;
        return {
            login: user.login || '',
            email: user.email || '',
            password: ''
        };
    }

    function updateUserData(newData) {
        // Обновление данных через API (реализуется на бэкенде)
        const current = auth.getCurrent();
        if (!current) return;

        const updates = { login: newData.login, email: newData.email };
        if (newData.password) {
            updates.password = newData.password;
        }

        fetch('api/auth.php?action=update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updates)
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                auth.saveSession(data.user || current);
                showNotification('Данные профиля обновлены!', 'success');
            } else {
                showNotification(data.error || 'Ошибка обновления', 'error');
            }
        })
        .catch(() => showNotification('Не удалось обновить данные', 'error'));
    }

    // Загрузка формы входа
    function loadLoginForm() {
        return fetch('forms/login_form.html')
            .then(response => {
                if (!response.ok) throw new Error('Ошибка загрузки формы входа');
                return response.text();
            })
            .then(html => {
                loginModalContent.innerHTML = html;
                attachLoginFormHandler();
            })
            .catch(error => {
                console.error('Ошибка загрузки login_form.html:', error);
                loginModalContent.innerHTML = '<p style="color:red;">Не удалось загрузить форму входа. Попробуйте позже.</p>';
            });
    }

    // Прикрепляем обработчик к загруженной форме
    function attachLoginFormHandler() {
        const loginForm = document.getElementById('loginForm');
        const loginInput = document.getElementById('loginInput');
        const passwordInput = document.getElementById('passwordInput');

        if (!loginForm) return;
        if (loginInput) setTimeout(() => loginInput.focus(), 100);

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const login = loginInput.value.trim();
            const password = passwordInput.value.trim();

            if (login && password) {
                const result = await auth.login(login, password);
                if (result.success) {
                    updateAuthButton();
                    closeLoginModal();
                    window.switchTab('home');
                    showNotification(`Добро пожаловать, ${result.user.login}!`, 'success');
                } else {
                    alert(result.error || 'Неверный логин или пароль.');
                }
            } else {
                alert('Пожалуйста, заполните оба поля.');
            }
        });
    }

    // Открытие/закрытие модалки входа
    function openLoginModal() {
        loginModal.classList.add('active');
        loadLoginForm();
    }
    function closeLoginModal() {
        loginModal.classList.remove('active');
    }

    // Обновление кнопки авторизации
    function updateAuthButton() {
        authBtn.textContent = (auth.isLoggedIn()) ? 'Личный кабинет' : 'Вход';
    }

    // Рендер страницы личного кабинета
    function renderProfile() {
        document.querySelectorAll('.menu-item').forEach(item => item.classList.remove('active'));
        contentArea.innerHTML = `<div id="profileContainer"></div>`;

        if (window.initProfileMenu) {
            window.initProfileMenu('profileContainer');
        } else {
            console.warn('profile_menu.js не загружен');
        }
    }

    // Выход — используем auth.logout() для полной очистки сессии
    function handleLogout() {
        auth.logout();
        updateAuthButton();
        window.switchTab('home');
        showNotification('Вы вышли из системы.', 'error');
    }

    // Обработчик клика по кнопке "Вход"/"Личный кабинет"
    function handleAuthClick() {
        if (auth.isLoggedIn()) {
            renderProfile();
        } else {
            openLoginModal();
        }
    }

    // Подписка на событие выхода — обновляем кнопку и контент
    document.addEventListener('auth:logout', () => {
        updateAuthButton();
    });

    // Инициализация
    updateAuthButton();
    authBtn.addEventListener('click', handleAuthClick);
    loginModalClose.addEventListener('click', closeLoginModal);
    loginModal.addEventListener('click', (e) => {
        if (e.target === loginModal) closeLoginModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && loginModal.classList.contains('active')) closeLoginModal();
    });
    setTimeout(updateAuthButton, 50);

    // Экспорт для profile_menu.js — теперь делегирует auth.js
    window.__profile = {
        isLoggedIn: () => auth.isLoggedIn(),
        getUserData: getUserData,
        updateUserData: updateUserData,
        logout: handleLogout,
        renderProfile: renderProfile
    };
});