// js/mini-card/mini_card.js — Логика кликов по карточкам, страницы урока и админ-настроек редактора
function initCardHandlers() {
    // Кнопка избранного
    document.addEventListener('click', function(e) {
        const wishlistBtn = e.target.closest('.wishlist-button');
        if (!wishlistBtn) return;

        const icon = wishlistBtn.querySelector('i');
        if (!icon) return;

        icon.classList.toggle('active');
        wishlistBtn.classList.toggle('active');
    });

    // Клик по карточке
    document.addEventListener('click', function(e) {
        if (e.target.closest('.wishlist-button') ||
            e.target.closest('.edit-button') ||
            e.target.closest('.delete-button') ||
            e.target.closest('.add-card-button') ||
            e.target.closest('.modal') ||
            e.target.closest('.modal-overlay')) {
            return;
        }

        const card = e.target.closest('.card');
        if (!card) return;

        const title = card.querySelector('.course-title');
        if (!title) return;

        const cardTitle = title.textContent.trim();
        const cardId = card.dataset.cardId || '';
        const author = card.querySelector('.author-name')?.textContent.trim() || 'InBook';

        openCardPage(cardTitle, cardId, author);
    });

    // Кнопка "назад"
    document.addEventListener('click', function(e) {
        const backBtn = e.target.closest('#mcBackBtn');
        if (!backBtn) return;

        e.preventDefault();
        closeCardPage();
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCardHandlers);
} else {
    initCardHandlers();
}

let previousTab = 'home';

function openCardPage(title, cardId, authorName) {
    const activeTab = document.querySelector('.menu-item.active');
    if (activeTab) {
        previousTab = activeTab.dataset.tab;
    }

    if (typeof window.destroyHero3D === 'function') {
        window.destroyHero3D();
    }
    if (window.InBookCarousel) {
        window.InBookCarousel.destroy();
    }

    const contentArea = document.getElementById('contentArea');
    if (!contentArea) return;
    contentArea.scrollTop = 0;
    window.scrollTo(0, 0);

    const resolvedCardId = cardId || `card-${title}`;

    fetch('forms/mini-card/content_mc.html', { cache: 'no-store' })
        .then(response => response.text())
        .then(html => {
            contentArea.innerHTML = html;

            const titleElement = document.getElementById('mcContentTitle');
            if (titleElement) {
                titleElement.textContent = title;
            }

            const authorElement = document.getElementById('mcContentAuthor');
            if (authorElement && authorName) {
                authorElement.textContent = authorName;
            }

            initCardEditorSection(resolvedCardId);
        });
}

function initCardEditorSection(cardId) {
    const isAdmin = Boolean(window.__auth && window.__auth.isAdmin());
    const saved = window.__cardEditorSettings
        ? window.__cardEditorSettings.get(cardId)
        : { hasEditor: true, mode: 'edit', code: '' };

    // Рабочее состояние настроек на открытой странице карточки
    const draft = {
        hasEditor: saved.hasEditor,
        mode: saved.mode,
        code: saved.code
    };

    const adminPanel = document.getElementById('adminEditorPanel');
    const summaryEl = document.getElementById('adminEditorSummary');
    const addEditorBtn = document.getElementById('addEditorBtn');
    const modeToggle = document.getElementById('editorModeToggle');
    const modeButtons = modeToggle ? modeToggle.querySelectorAll('.editor-mode-btn') : [];
    const saveBtn = document.getElementById('saveEditorSettingsBtn');
    const placeholder = document.getElementById('codeEditorPlaceholder');

    function syncAdminPanelUI() {
        if (!adminPanel) return;
        adminPanel.style.display = isAdmin ? 'flex' : 'none';
        if (!isAdmin) return;

        if (summaryEl) {
            if (!draft.hasEditor) {
                summaryEl.textContent = 'Редактор отключён для этой карточки';
            } else {
                const modeLabel = draft.mode === 'read-only' ? 'Read-only (только чтение)' : 'Edit (редактирование)';
                summaryEl.textContent = `Редактор активен · Режим: ${modeLabel}`;
            }
        }

        if (addEditorBtn) {
            addEditorBtn.style.display = draft.hasEditor ? 'none' : 'inline-flex';
        }

        if (modeToggle) {
            modeToggle.classList.toggle('is-disabled', !draft.hasEditor);
        }

        modeButtons.forEach(btn => {
            btn.disabled = !draft.hasEditor;
            btn.classList.toggle('active', btn.dataset.editorMode === draft.mode);
        });
    }

    function renderNoEditorState() {
        if (!placeholder) return;
        if (isAdmin) {
            placeholder.innerHTML = `
                <div class="editor-empty-notice">
                    <i class="ci-Code"></i>
                    <div>
                        <strong>Редактор кода отсутствует</strong>
                        <p>Нажмите «Добавить редактор», чтобы вернуть Python-среду в эту карточку, или нажмите «Сохранить настройки», чтобы закрепить отсутствие редактора.</p>
                    </div>
                </div>
            `;
        } else {
            placeholder.innerHTML = '';
        }
    }

    function mountCodeEditor() {
        if (!placeholder) return;
        fetch('forms/mini-card/code_editor_form.html', { cache: 'no-store' })
            .then(response => response.text())
            .then(html => {
                placeholder.innerHTML = html;
                if (window.initCodeEditor) {
                    window.initCodeEditor({
                        mode: draft.mode,
                        code: draft.code,
                        onDelete: () => {
                            const currentInput = document.getElementById('codeInput');
                            if (currentInput) draft.code = currentInput.value;
                            draft.hasEditor = false;
                            renderNoEditorState();
                            syncAdminPanelUI();
                        }
                    });
                }
            });
    }

    // Привязываем обработчики админ-панели
    if (isAdmin) {
        if (addEditorBtn) {
            addEditorBtn.addEventListener('click', () => {
                draft.hasEditor = true;
                mountCodeEditor();
                syncAdminPanelUI();
            });
        }

        modeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                if (!draft.hasEditor) return;
                draft.mode = btn.dataset.editorMode === 'read-only' ? 'read-only' : 'edit';
                if (window.applyEditorInteractionMode) {
                    window.applyEditorInteractionMode(draft.mode);
                }
                syncAdminPanelUI();
            });
        });

        if (saveBtn) {
            saveBtn.addEventListener('click', () => {
                const currentInput = document.getElementById('codeInput');
                if (draft.hasEditor && currentInput) {
                    draft.code = currentInput.value;
                }
                if (window.__cardEditorSettings) {
                    window.__cardEditorSettings.save(cardId, draft);
                }
                if (draft.hasEditor && window.applyEditorInteractionMode) {
                    window.applyEditorInteractionMode(draft.mode);
                }
                syncAdminPanelUI();
                if (window.showNotification) {
                    window.showNotification('Настройки редактора сохранены и обновлены в карточке!', 'success');
                }
            });
        }
    }

    syncAdminPanelUI();
    if (draft.hasEditor) {
        mountCodeEditor();
    } else {
        renderNoEditorState();
    }
}

function closeCardPage() {
    window.switchTab(previousTab);
}

window.openCardPage = openCardPage;
