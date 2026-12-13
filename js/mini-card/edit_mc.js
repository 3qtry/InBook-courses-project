(function() {
    const auth = window.__auth;
    const cardManager = window.__cardManager;

    let editingCardId = null;
    let editingTab = null;
    let editTags = [];
    let originalData = null;
    let isDirty = false;

    function showModal(id) {
        document.getElementById(id)?.classList.add('active');
    }
    function hideModal(id) {
        document.getElementById(id)?.classList.remove('active');
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // --- Открытие модалки редактирования ---
    window.__openEditModal = function(cardId, tabId) {
        const cards = cardManager.getCardsByTab(tabId);
        const card = cards.find(c => c.id === cardId);
        if (!card) return;

        editingCardId = cardId;
        editingTab = tabId;
        originalData = JSON.parse(JSON.stringify(card));
        editTags = [...(card.tags || [])];
        isDirty = false;

        const modalContent = document.getElementById('editCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/edit_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    fillEditForm(card);
                    initEditFormHandlers();
                    showModal('editCardModal');
                })
                .catch(err => console.error('Ошибка загрузки формы редактирования:', err));
        } else {
            fillEditForm(card);
            showModal('editCardModal');
        }
    };

    function fillEditForm(card) {
        document.getElementById('editCourseTitle').value = card.title || card.courseTitle || '';
        document.getElementById('editAuthorName').value = card.author || '';
        updateEditTagsUI();
        checkChanges();
    }

    function initEditFormHandlers() {
        const modalContent = document.getElementById('editCardModalContent');
        if (!modalContent) return;

        const addTagBtn = document.getElementById('editAddTagBtn');
        const tagInput = document.getElementById('editTagInput');
        const tagsList = document.getElementById('editTagsList');

        if (addTagBtn && tagInput) {
            addTagBtn.addEventListener('click', function() {
                const text = tagInput.value.trim();
                if (text === '') return;
                if (editTags.length >= 5) {
                    alert('Максимум 5 тегов');
                    return;
                }
                editTags.push(text);
                tagInput.value = '';
                updateEditTagsUI();
                checkChanges();
            });
            tagInput.addEventListener('keydown', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    addTagBtn.click();
                }
            });
        }

        // Удаление тега через делегирование
        if (tagsList) {
            tagsList.addEventListener('click', function(e) {
                const removeBtn = e.target.closest('.remove-tag');
                if (removeBtn) {
                    const idx = parseInt(removeBtn.dataset.index);
                    if (!isNaN(idx)) {
                        editTags.splice(idx, 1);
                        updateEditTagsUI();
                        checkChanges();
                    }
                }
            });
        }

        document.getElementById('editCourseTitle').addEventListener('input', checkChanges);
        document.getElementById('editAuthorName').addEventListener('input', checkChanges);

        const saveBtn = document.getElementById('saveCardBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                saveCardChanges();
            });
        }

        const cancelBtn = document.getElementById('cancelEditBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                hideModal('editCardModal');
            });
        }

        const closeBtn = document.getElementById('editCardModalClose');
        if (closeBtn) {
            closeBtn.addEventListener('click', function() {
                hideModal('editCardModal');
            });
        }

        const editOverlay = document.getElementById('editCardModal');
        if (editOverlay) {
            editOverlay.addEventListener('click', function(e) {
                if (e.target === editOverlay) hideModal('editCardModal');
            });
        }
    }

    function updateEditTagsUI() {
        const tagsList = document.getElementById('editTagsList');
        const tagCounter = document.getElementById('editTagCounter');
        if (!tagsList) return;
        tagsList.innerHTML = '';
        editTags.forEach((tag, index) => {
            const chip = document.createElement('span');
            chip.className = 'tag-chip';
            chip.innerHTML = `${escapeHtml(tag)} <button class="remove-tag" data-index="${index}">&times;</button>`;
            tagsList.appendChild(chip);
        });
        if (tagCounter) tagCounter.textContent = `${editTags.length} / 5`;
    }

    function checkChanges() {
        const courseTitle = document.getElementById('editCourseTitle').value.trim();
        const authorName = document.getElementById('editAuthorName').value.trim();

        const hasChanges = courseTitle !== (originalData.title || originalData.courseTitle || '') ||
                           authorName !== (originalData.author || '') ||
                           JSON.stringify(editTags) !== JSON.stringify(originalData.tags || []);

        isDirty = hasChanges;
        const saveBtn = document.getElementById('saveCardBtn');
        if (saveBtn) {
            saveBtn.disabled = !hasChanges;
        }
    }

    function saveCardChanges() {
        const courseTitle = document.getElementById('editCourseTitle').value.trim();
        const authorName = document.getElementById('editAuthorName').value.trim();

        if (courseTitle === '' || authorName === '') {
            alert('Заполните название курса и имя автора');
            return;
        }
        if (editTags.length === 0) {
            alert('Добавьте хотя бы один тег');
            return;
        }

        const updatedData = {
            id: editingCardId,
            courseTitle: courseTitle,
            authorName: authorName,
            tags: editTags.slice(),
            content: originalData.content || ''
        };

        cardManager.updateCard(editingTab, editingCardId, updatedData);
        hideModal('editCardModal');
    }

    // --- Удаление ---
    window.__openDeleteModal = function(cardId, tabId) {
        const modalContent = document.getElementById('deleteCardModalContent');
        if (!modalContent) return;

        if (!modalContent.dataset.loaded) {
            fetch('forms/mini-card/delete_mc_form.html')
                .then(res => res.text())
                .then(html => {
                    modalContent.innerHTML = html;
                    modalContent.dataset.loaded = 'true';
                    modalContent.dataset.cardId = cardId;
                    modalContent.dataset.tab = tabId;
                    initDeleteHandlers();
                    showModal('deleteCardModal');
                })
                .catch(err => console.error('Ошибка загрузки формы удаления:', err));
        } else {
            modalContent.dataset.cardId = cardId;
            modalContent.dataset.tab = tabId;
            showModal('deleteCardModal');
        }
    };

    function initDeleteHandlers() {
        const modalContent = document.getElementById('deleteCardModalContent');
        if (!modalContent) return;

        const deleteBtn = document.getElementById('confirmDeleteBtn');
        const cancelBtn = document.getElementById('cancelDeleteBtn');

        if (deleteBtn) {
            deleteBtn.addEventListener('click', function() {
                const cardId = modalContent.dataset.cardId;
                const tab = modalContent.dataset.tab;
                if (cardId && tab) {
                    cardManager.deleteCard(tab, cardId);
                    hideModal('deleteCardModal');
                }
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', function() {
                hideModal('deleteCardModal');
            });
        }

        // Отключаем закрытие по клику на оверлей
        const overlay = document.getElementById('deleteCardModal');
        if (overlay) {
            overlay.addEventListener('click', function(e) {
                if (e.target === overlay) {
                    // ничего не делаем
                }
            });
        }
    }

    // --- Обработчики кликов по кнопкам в карточках ---
    document.addEventListener('DOMContentLoaded', function() {
        document.addEventListener('click', function(e) {
            const editBtn = e.target.closest('.edit-button');
            if (editBtn) {
                e.preventDefault();
                const card = editBtn.closest('.card');
                if (card) {
                    const cardId = card.dataset.cardId;
                    const tab = getActiveTab();
                    if (cardId && tab) {
                        window.__openEditModal(cardId, tab);
                    }
                }
                return;
            }

            const deleteBtn = e.target.closest('.delete-button');
            if (deleteBtn) {
                e.preventDefault();
                const card = deleteBtn.closest('.card');
                if (card) {
                    const cardId = card.dataset.cardId;
                    const tab = getActiveTab();
                    if (cardId && tab) {
                        window.__openDeleteModal(cardId, tab);
                    }
                }
                return;
            }
        });

        function getActiveTab() {
            const activeMenuItem = document.querySelector('.menu-item.active');
            if (activeMenuItem) {
                const tab = activeMenuItem.dataset.tab;
                if (['textbook', 'practice', 'tests'].includes(tab)) {
                    return tab;
                }
            }
            return null;
        }
    });
})();