document.addEventListener('DOMContentLoaded', () => {
    const ACHIEVEMENTS_KEY = 'inbook_achievements_v1';
    const achModalState = {
        editingId: null,
        imageData: '',
        source: 'url'
    };

    document.addEventListener('keydown', (e) => {
        const modal = document.getElementById('achievementModal');
        if (e.key === 'Escape' && modal && modal.classList.contains('active')) {
            modal.classList.remove('active');
        }
    });

    const DEFAULT_ACHIEVEMENTS = [
        {
            id: 'ach-first-code',
            title: 'Первый запуск Python',
            description: 'Успешный старт в браузерной среде Pyodide без установки дополнительных программ.',
            condition: 'Запустить любую программу в редакторе кода',
            image: ''
        },
        {
            id: 'ach-logic-master',
            title: 'Архитектор логики',
            description: 'Уверенное владение таблицами истинности, логическими выражениями и перебором параметров.',
            condition: 'Завершить 5 практических заданий по алгебре логики',
            image: ''
        }
    ];

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text || '';
        return div.innerHTML;
    }

    function loadAchievements() {
        try {
            const raw = localStorage.getItem(ACHIEVEMENTS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (err) {
            console.error('Ошибка чтения достижений:', err);
        }
        return DEFAULT_ACHIEVEMENTS.map(item => ({ ...item }));
    }

    function saveAchievements(list) {
        try {
            localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(list));
        } catch (err) {
            console.error('Ошибка сохранения достижений:', err);
            if (window.showNotification) {
                window.showNotification('Не удалось сохранить изображение (слишком большой файл).', 'error');
            }
            return false;
        }
        return true;
    }

    window.initProfileMenu = function(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;

        fetch('forms/profile_form_menu.html', { cache: 'no-store' })
            .then(response => {
                if (!response.ok) throw new Error('Не удалось загрузить разметку профиля');
                return response.text();
            })
            .then(html => {
                container.innerHTML = html;
                initProfileHandlers();
            })
            .catch(error => {
                console.error('Ошибка загрузки profile_form_menu.html:', error);
                container.innerHTML = `
                    <div class="profile-error">
                        <p>Не удалось загрузить личный кабинет. Попробуйте обновить страницу.</p>
                    </div>
                `;
            });
    };

    function initProfileHandlers() {
        const userData = window.__profile.getUserData();
        if (!userData) return;

        const isAdmin = Boolean(window.__auth && window.__auth.isAdmin());

        // Элементы
        const menuItems = document.querySelectorAll('.profile-menu-item');
        const tabs = {
            profile: document.getElementById('profileTab'),
            courses: document.getElementById('coursesTab'),
            achievements: document.getElementById('achievementsTab')
        };

        const displayLogin = document.getElementById('displayLogin');
        const displayEmail = document.getElementById('displayEmail');
        const editLogin = document.getElementById('editLogin');
        const editEmail = document.getElementById('editEmail');
        const editOldPassword = document.getElementById('editOldPassword');
        const editNewPassword = document.getElementById('editNewPassword');
        const editNewPasswordConfirm = document.getElementById('editNewPasswordConfirm');
        const passwordBlock = document.getElementById('passwordEditBlock');

        const editBtn = document.getElementById('editProfileBtn');
        const saveBtn = document.getElementById('saveProfileBtn');
        const cancelBtn = document.getElementById('cancelEditBtn');
        const logoutBtn = document.getElementById('logoutBtn');

        // Достижения
        const addAchievementBtn = document.getElementById('addAchievementBtn');
        const achievementsGrid = document.getElementById('achievementsGrid');
        const achievementsCounter = document.getElementById('achievementsCounter');

        let isEditing = false;

        function fillProfileData() {
            const data = window.__profile.getUserData();
            if (data) {
                displayLogin.textContent = data.login;
                displayEmail.textContent = data.email || 'не указан';
                const roleDisplay = document.getElementById('displayRole');
                if (roleDisplay) {
                    const role = window.__auth ? window.__auth.getRole() : null;
                    roleDisplay.textContent = role === 'admin' ? 'Администратор' : 'Пользователь';
                }
                editLogin.value = data.login;
                editEmail.value = data.email || '';
                editOldPassword.value = '';
                editNewPassword.value = '';
                editNewPasswordConfirm.value = '';
            }
        }
        fillProfileData();

        // --- Рендер достижений (всегда ищет актуальные DOM-элементы) ---
        function renderAchievements() {
            const grid = document.getElementById('achievementsGrid');
            const counter = document.getElementById('achievementsCounter');
            const addBtn = document.getElementById('addAchievementBtn');
            const adminNow = Boolean(window.__auth && window.__auth.isAdmin());
            if (!grid) return;

            const list = loadAchievements();

            if (counter) {
                counter.textContent = `Всего достижений: ${list.length}`;
            }

            if (addBtn) {
                addBtn.style.display = adminNow ? 'inline-flex' : 'none';
            }

            if (list.length === 0) {
                grid.innerHTML = `
                    <div class="achievement-empty">
                        <i class="ci-Star"></i>
                        <p>Пока нет добавленных достижений.</p>
                    </div>
                `;
                return;
            }

            grid.innerHTML = list.map(item => {
                const mediaHtml = item.image
                    ? `<div class="achievement-media"><img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}"></div>`
                    : `<div class="achievement-media achievement-media-placeholder"><i class="ci-Star"></i></div>`;

                const adminControls = adminNow
                    ? `<div class="achievement-card-actions">
                            <button type="button" class="achievement-action-btn" data-edit-ach="${escapeHtml(item.id)}" aria-label="Редактировать достижение" title="Редактировать">
                                <i class="ci-Edit_Pencil_01"></i>
                            </button>
                            <button type="button" class="achievement-action-btn achievement-action-delete" data-delete-ach="${escapeHtml(item.id)}" aria-label="Удалить достижение" title="Удалить">
                                <i class="ci-Trash_Full"></i>
                            </button>
                       </div>`
                    : '';

                return `
                    <article class="achievement-card" data-ach-id="${escapeHtml(item.id)}">
                        <div class="achievement-card-top">
                            ${mediaHtml}
                            ${adminControls}
                        </div>
                        <div class="achievement-card-body">
                            <h3>${escapeHtml(item.title)}</h3>
                            <p class="achievement-desc">${escapeHtml(item.description)}</p>
                        </div>
                        <div class="achievement-condition">
                            <span class="achievement-condition-label">Условие получения</span>
                            <span class="achievement-condition-text">${escapeHtml(item.condition)}</span>
                        </div>
                    </article>
                `;
            }).join('');
        }

        // Сохраняем актуальный рендерер на window для переиспользования модалкой
        window.__renderAchievementsList = renderAchievements;

        // --- Модальное окно добавления/редактирования достижения (для админа) ---
        function closeAchievementModal() {
            document.getElementById('achievementModal')?.classList.remove('active');
        }

        function updateImagePreview(src, metaText) {
            const previewRow = document.getElementById('achPreviewRow');
            const previewImg = document.getElementById('achImagePreview');
            const previewMeta = document.getElementById('achPreviewMeta');
            if (!previewRow || !previewImg) return;

            if (src) {
                previewImg.src = src;
                previewRow.style.display = 'flex';
                if (previewMeta) previewMeta.textContent = metaText || 'Изображение выбрано';
            } else {
                previewImg.src = '';
                previewRow.style.display = 'none';
            }
        }

        function switchImageSource(source) {
            achModalState.source = source;
            const urlPanel = document.getElementById('achSourceUrl');
            const filePanel = document.getElementById('achSourceFile');
            const tabBtns = document.querySelectorAll('.ach-image-tab');

            tabBtns.forEach(btn => btn.classList.toggle('active', btn.dataset.source === source));
            if (urlPanel) urlPanel.style.display = source === 'url' ? 'block' : 'none';
            if (filePanel) filePanel.style.display = source === 'file' ? 'block' : 'none';
        }

        function fillAchievementForm(existing) {
            const modalTitle = document.getElementById('achievementModalTitle');
            const titleInput = document.getElementById('achTitle');
            const descInput = document.getElementById('achDescription');
            const condInput = document.getElementById('achCondition');
            const urlInput = document.getElementById('achImageUrl');
            const fileInput = document.getElementById('achImageFile');
            const fileLabel = document.getElementById('achFileLabel');

            achModalState.editingId = existing ? existing.id : null;
            achModalState.imageData = existing ? (existing.image || '') : '';

            if (modalTitle) {
                modalTitle.textContent = existing ? 'Редактирование достижения' : 'Новое достижение';
            }
            if (titleInput) titleInput.value = existing ? existing.title : '';
            if (descInput) descInput.value = existing ? existing.description : '';
            if (condInput) condInput.value = existing ? existing.condition : '';
            if (fileInput) fileInput.value = '';
            if (fileLabel) fileLabel.textContent = 'Выберите изображение из проводника (PNG, JPG, WebP, SVG)';

            const isDataUrl = achModalState.imageData.startsWith('data:');
            if (urlInput) urlInput.value = isDataUrl ? '' : achModalState.imageData;
            switchImageSource(isDataUrl ? 'file' : 'url');
            updateImagePreview(achModalState.imageData, isDataUrl ? 'Загруженный файл' : 'Изображение по ссылке');
        }

        function bindAchievementFormHandlers() {
            const modal = document.getElementById('achievementModal');
            const closeBtn = document.getElementById('achievementModalClose');
            const cancelAchBtn = document.getElementById('cancelAchievementBtn');
            const form = document.getElementById('achievementForm');
            const urlInput = document.getElementById('achImageUrl');
            const fileInput = document.getElementById('achImageFile');
            const fileLabel = document.getElementById('achFileLabel');
            const clearImgBtn = document.getElementById('achClearImgBtn');
            const tabBtns = document.querySelectorAll('.ach-image-tab');

            tabBtns.forEach(btn => {
                btn.addEventListener('click', () => switchImageSource(btn.dataset.source));
            });

            if (urlInput) {
                urlInput.addEventListener('input', () => {
                    const val = urlInput.value.trim();
                    achModalState.imageData = val;
                    updateImagePreview(val, 'Изображение по ссылке');
                });
            }

            if (fileInput) {
                fileInput.addEventListener('change', () => {
                    const file = fileInput.files && fileInput.files[0];
                    if (!file) return;
                    if (!file.type.startsWith('image/')) {
                        window.showNotification('Выберите файл изображения (PNG, JPG, WebP, SVG).', 'error');
                        fileInput.value = '';
                        return;
                    }
                    if (file.size > 2.5 * 1024 * 1024) {
                        window.showNotification('Размер изображения не должен превышать 2.5 МБ.', 'error');
                        fileInput.value = '';
                        return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                        achModalState.imageData = String(reader.result || '');
                        if (fileLabel) fileLabel.textContent = file.name;
                        updateImagePreview(achModalState.imageData, `Файл: ${file.name}`);
                    };
                    reader.readAsDataURL(file);
                });
            }

            if (clearImgBtn) {
                clearImgBtn.addEventListener('click', () => {
                    achModalState.imageData = '';
                    if (urlInput) urlInput.value = '';
                    if (fileInput) fileInput.value = '';
                    if (fileLabel) fileLabel.textContent = 'Выберите изображение из проводника (PNG, JPG, WebP, SVG)';
                    updateImagePreview('');
                });
            }

            if (closeBtn) closeBtn.onclick = closeAchievementModal;
            if (cancelAchBtn) cancelAchBtn.onclick = closeAchievementModal;
            if (modal) {
                modal.onclick = (e) => {
                    if (e.target === modal) closeAchievementModal();
                };
            }

            if (form) {
                form.addEventListener('submit', (e) => {
                    e.preventDefault();
                    const title = document.getElementById('achTitle').value.trim();
                    const description = document.getElementById('achDescription').value.trim();
                    const condition = document.getElementById('achCondition').value.trim();
                    const image = achModalState.source === 'url'
                        ? (document.getElementById('achImageUrl').value.trim() || achModalState.imageData)
                        : achModalState.imageData;

                    if (!title || !description || !condition) {
                        window.showNotification('Заполните название, описание и условие получения.', 'error');
                        return;
                    }

                    const list = loadAchievements();
                    if (achModalState.editingId) {
                        const idx = list.findIndex(a => a.id === achModalState.editingId);
                        if (idx !== -1) {
                            list[idx] = { ...list[idx], title, description, condition, image };
                        }
                    } else {
                        list.unshift({
                            id: 'ach-' + Date.now(),
                            title,
                            description,
                            condition,
                            image
                        });
                    }

                    if (saveAchievements(list)) {
                        if (window.__renderAchievementsList) window.__renderAchievementsList();
                        closeAchievementModal();
                        window.showNotification(
                            achModalState.editingId ? 'Достижение обновлено!' : 'Достижение добавлено!',
                            'success'
                        );
                    }
                });
            }
        }

        function openAchievementModal(existing = null) {
            if (!isAdmin) return;
            const modal = document.getElementById('achievementModal');
            const modalContent = document.getElementById('achievementModalContent');
            if (!modal || !modalContent) return;

            if (!modalContent.dataset.loaded) {
                fetch('forms/achievement_form.html', { cache: 'no-store' })
                    .then(res => res.text())
                    .then(html => {
                        modalContent.innerHTML = html;
                        modalContent.dataset.loaded = 'true';
                        bindAchievementFormHandlers();
                        fillAchievementForm(existing);
                        modal.classList.add('active');
                    })
                    .catch(err => console.error('Ошибка загрузки формы достижения:', err));
            } else {
                fillAchievementForm(existing);
                modal.classList.add('active');
            }
        }

        if (addAchievementBtn) {
            addAchievementBtn.addEventListener('click', () => openAchievementModal(null));
        }

        if (achievementsGrid) {
            achievementsGrid.addEventListener('click', (e) => {
                if (!isAdmin) return;

                const editTrigger = e.target.closest('[data-edit-ach]');
                if (editTrigger) {
                    const id = editTrigger.dataset.editAch;
                    const found = loadAchievements().find(a => a.id === id);
                    if (found) openAchievementModal(found);
                    return;
                }

                const delTrigger = e.target.closest('[data-delete-ach]');
                if (delTrigger) {
                    const id = delTrigger.dataset.deleteAch;
                    const updated = loadAchievements().filter(a => a.id !== id);
                    if (saveAchievements(updated)) {
                        renderAchievements();
                        window.showNotification('Достижение удалено.', 'error');
                    }
                }
            });
        }

        // Переключение вкладок ЛК
        function switchProfileTab(tabId) {
            menuItems.forEach(item => item.classList.remove('active'));
            const activeItem = Array.from(menuItems).find(item => item.dataset.tab === tabId);
            if (activeItem) activeItem.classList.add('active');

            Object.values(tabs).forEach(tab => {
                if (tab) tab.style.display = 'none';
            });
            if (tabs[tabId]) tabs[tabId].style.display = 'block';

            if (tabId === 'profile') {
                fillProfileData();
                if (isEditing) cancelEditMode();
            } else if (tabId === 'achievements') {
                renderAchievements();
            }
        }

        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                switchProfileTab(item.dataset.tab);
            });
        });

        // Режим редактирования профиля
        function enterEditMode() {
            isEditing = true;
            displayLogin.style.display = 'none';
            displayEmail.style.display = 'none';
            editLogin.style.display = 'block';
            editEmail.style.display = 'block';
            passwordBlock.style.display = 'block';
            editBtn.style.display = 'none';
            saveBtn.style.display = 'inline-block';
            cancelBtn.style.display = 'inline-block';
            logoutBtn.style.display = 'none';
        }

        function cancelEditMode() {
            isEditing = false;
            displayLogin.style.display = 'inline';
            displayEmail.style.display = 'inline';
            editLogin.style.display = 'none';
            editEmail.style.display = 'none';
            passwordBlock.style.display = 'none';
            editBtn.style.display = 'inline-block';
            saveBtn.style.display = 'none';
            cancelBtn.style.display = 'none';
            logoutBtn.style.display = 'inline-block';
            fillProfileData();
        }

        function saveProfileChanges() {
            const newLogin = editLogin.value.trim();
            const newEmail = editEmail.value.trim();
            const oldPassword = editOldPassword.value;
            const newPassword = editNewPassword.value;
            const confirmPassword = editNewPasswordConfirm.value;

            if (!newLogin || !newEmail) {
                showNotification('Логин и Email обязательны для заполнения.', 'error');
                return;
            }

            const currentData = window.__profile.getUserData();
            if (!currentData) return;

            const isChangingPassword = oldPassword || newPassword || confirmPassword;

            if (isChangingPassword) {
                if (!oldPassword || !newPassword || !confirmPassword) {
                    showNotification('Для смены пароля заполните все поля!', 'error');
                    return;
                }
                if (oldPassword !== currentData.password) {
                    showNotification('Неверный старый пароль!', 'error');
                    return;
                }
                if (newPassword === oldPassword) {
                    showNotification('Новый пароль совпадает со старым!', 'error');
                    return;
                }
                if (newPassword !== confirmPassword) {
                    showNotification('Новый пароль и подтверждение не совпадают!', 'error');
                    return;
                }
            }

            const updates = {
                login: newLogin,
                email: newEmail
            };
            if (isChangingPassword && newPassword) {
                updates.password = newPassword;
            }

            window.__profile.updateUserData(updates);
            cancelEditMode();
            fillProfileData();
            showNotification('Данные профиля обновлены!', 'success');
        }

        editBtn.addEventListener('click', enterEditMode);
        saveBtn.addEventListener('click', saveProfileChanges);
        cancelBtn.addEventListener('click', cancelEditMode);

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                window.__profile.logout();
            });
        }

        switchProfileTab('profile');
    }
});
