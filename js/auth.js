// js/auth.js — Модуль авторизации и управления сессией
(function () {
    const API_BASE = 'api';
    const SESSION_KEY = 'inbook_session';

    // Состояние
    let currentSession = null;

    /**
     * Загрузить сессию из sessionStorage
     */
    function loadSession() {
        try {
            const stored = sessionStorage.getItem(SESSION_KEY);
            if (stored) {
                currentSession = JSON.parse(stored);
                return currentSession;
            }
        } catch (e) {
            console.error('Ошибка загрузки сессии:', e);
        }
        currentSession = null;
        return null;
    }

    /**
     * Сохранить сессию
     */
    function saveSession(user) {
        currentSession = user;
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }

    /**
     * Очистить сессию
     */
    function clearSession() {
        currentSession = null;
        sessionStorage.removeItem(SESSION_KEY);
    }

    /**
     * Войти (сначала через API; при недоступности PHP-бэкенда — демо-фоллбэк)
     */
    async function login(login, password) {
        const DEMO_USERS = {
            admin: { id: 'A0001', login: 'admin', email: 'admin@inbook.local', role: 'admin', pass: 'admin123', isDemo: true },
            user: { id: 'U0001', login: 'user', email: 'user@inbook.local', role: 'user', pass: 'user123', isDemo: true }
        };

        try {
            const response = await fetch(`${API_BASE}/auth.php?action=login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ login, password })
            });

            const text = await response.text();
            let data = null;
            try { data = JSON.parse(text); } catch { data = null; }

            if (data) {
                if (response.ok && data.success) {
                    saveSession(data.user);
                    return { success: true, user: data.user };
                }
                return { success: false, error: data.error || 'Неверный логин или пароль' };
            }
            throw new Error('Non-JSON response');
        } catch {
            // Локальный демо-режим для просмотра интерфейса без запущенного PHP/MySQL
            const candidate = DEMO_USERS[login];
            if (candidate && candidate.pass === password) {
                const { pass, ...userObj } = candidate;
                saveSession(userObj);
                return { success: true, user: userObj };
            }
            return { success: false, error: 'Неверный логин или пароль (демо: admin / admin123)' };
        }
    }

    /**
     * Выйти
     */
    function logout() {
        fetch(`${API_BASE}/auth.php?action=logout`, { method: 'POST' }).catch(() => {});
        clearSession();
        document.dispatchEvent(new Event('auth:logout'));
    }

    /**
     * Получить текущую роль
     */
    function getRole() {
        if (!currentSession) {
            loadSession();
        }
        return currentSession ? currentSession.role : null;
    }

    /**
     * Получить текущий ID пользователя
     */
    function getUserId() {
        if (!currentSession) {
            loadSession();
        }
        return currentSession ? currentSession.id : null;
    }

    /**
     * Получение логина текущего пользователя
     */
    function getLogin() {
        if (!currentSession) {
            loadSession();
        }
        return currentSession ? currentSession.login : null;
    }

    /**
     * Авторизован ли пользователь
     */
    function isLoggedIn() {
        if (!currentSession) {
            loadSession();
        }
        return currentSession !== null;
    }

    /**
     * Админ ли текущий пользователь
     */
    function isAdmin() {
        return getRole() === 'admin';
    }

    // Экспорт в глобальную область
    window.__auth = {
        login,
        logout,
        getRole,
        getUserId,
        getLogin,
        isLoggedIn,
        isAdmin,
        loadSession,
        saveSession,
        clearSession,
        getCurrent: function () {
            if (!currentSession) loadSession();
            return currentSession;
        }
    };
})();
