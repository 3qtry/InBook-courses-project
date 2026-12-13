(function() {
    const STORAGE_KEY = 'inbook_card_editor_settings_v1';

    let pyodideReady = false;
    let pyodide = null;

    // --- Хранилище настроек редактора по cardId ---
    function readAllSettings() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && typeof parsed === 'object') return parsed;
            }
        } catch (err) {
            console.error('Ошибка чтения настроек редактора:', err);
        }
        return {};
    }

    function getCardEditorSettings(cardId) {
        const defaults = { hasEditor: true, mode: 'edit', code: '' };
        if (!cardId) return defaults;
        const all = readAllSettings();
        if (!all[cardId]) return defaults;
        return {
            hasEditor: all[cardId].hasEditor !== false,
            mode: all[cardId].mode === 'read-only' ? 'read-only' : 'edit',
            code: typeof all[cardId].code === 'string' ? all[cardId].code : ''
        };
    }

    function saveCardEditorSettings(cardId, settings) {
        if (!cardId) return settings;
        const normalized = {
            hasEditor: Boolean(settings.hasEditor),
            mode: settings.mode === 'read-only' ? 'read-only' : 'edit',
            code: typeof settings.code === 'string' ? settings.code : ''
        };
        const all = readAllSettings();
        all[cardId] = normalized;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
        } catch (err) {
            console.error('Ошибка сохранения настроек редактора:', err);
        }
        document.dispatchEvent(new CustomEvent('inbook:editorSettingsUpdated', {
            detail: { cardId, settings: normalized }
        }));
        return normalized;
    }

    window.__cardEditorSettings = {
        get: getCardEditorSettings,
        save: saveCardEditorSettings
    };

    // --- Pyodide ---
    async function loadPyodideScript() {
        return new Promise((resolve, reject) => {
            if (window.loadPyodide) {
                resolve();
                return;
            }
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Не удалось загрузить Pyodide скрипт'));
            document.head.appendChild(script);
        });
    }

    async function loadPyodide() {
        const statusEl = document.getElementById('editorStatus');
        if (pyodideReady) {
            if (statusEl) statusEl.textContent = 'Python готов';
            return;
        }
        if (statusEl) statusEl.textContent = 'Загрузка Python...';

        try {
            await loadPyodideScript();
            pyodide = await window.loadPyodide({
                indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/'
            });
            pyodideReady = true;
            const liveStatus = document.getElementById('editorStatus');
            if (liveStatus) liveStatus.textContent = 'Python загружен';
        } catch (err) {
            console.error('Ошибка загрузки Pyodide:', err);
            const liveStatus = document.getElementById('editorStatus');
            if (liveStatus) liveStatus.textContent = 'Ошибка загрузки Python';
        }
    }

    async function runPythonCode(code) {
        const outputEl = document.getElementById('codeOutput');
        const statusEl = document.getElementById('editorStatus');
        if (!outputEl || !statusEl) return;

        if (!pyodideReady) {
            outputEl.textContent = 'Python ещё загружается. Попробуйте через секунду.';
            return;
        }

        statusEl.textContent = 'Выполнение...';
        outputEl.textContent = '';

        pyodide.setStdout({ batched: (text) => { outputEl.textContent += text + '\n'; } });
        pyodide.setStderr({ batched: (text) => { outputEl.textContent += text + '\n'; } });

        try {
            await pyodide.runPythonAsync(code);
            statusEl.textContent = 'Выполнено';
        } catch (err) {
            outputEl.textContent += '\n' + err.message;
            statusEl.textContent = 'Ошибка';
        }
    }

    // Применение режима read-only / edit к текущему DOM редактора
    function applyEditorInteractionMode(mode) {
        const isReadOnly = mode === 'read-only';
        const codeInput = document.getElementById('codeInput');
        const clearBtn = document.getElementById('clearCodeBtn');
        const modeBadge = document.getElementById('editorModeBadge');
        const container = document.getElementById('codeEditorContainer');

        if (codeInput) {
            codeInput.readOnly = isReadOnly;
            codeInput.classList.toggle('is-readonly', isReadOnly);
            codeInput.placeholder = isReadOnly
                ? 'Редактор открыт в режиме только для чтения'
                : 'Напишите код на Python...';
        }

        if (clearBtn) {
            clearBtn.disabled = isReadOnly;
            clearBtn.style.display = isReadOnly ? 'none' : 'inline-flex';
        }

        if (modeBadge) {
            modeBadge.textContent = isReadOnly ? 'Read-only' : 'Edit';
            modeBadge.classList.toggle('is-readonly', isReadOnly);
        }

        if (container) {
            container.classList.toggle('editor-readonly', isReadOnly);
        }
    }

    function initCodeEditor(options = {}) {
        const runBtn = document.getElementById('runCodeBtn');
        const copyBtn = document.getElementById('copyCodeBtn');
        const clearBtn = document.getElementById('clearCodeBtn');
        const codeInput = document.getElementById('codeInput');
        const lineNumbers = document.getElementById('lineNumbers');
        if (!runBtn || !codeInput || !lineNumbers) return;

        const initialMode = options.mode === 'read-only' ? 'read-only' : 'edit';
        const initialCode = typeof options.code === 'string' ? options.code : '';
        codeInput.value = initialCode;

        function updateLineNumbers() {
            const lines = codeInput.value.split('\n').length;
            let numbers = '';
            for (let i = 1; i <= lines; i++) {
                numbers += i + '\n';
            }
            lineNumbers.textContent = numbers;
        }

        codeInput.addEventListener('scroll', () => {
            lineNumbers.scrollTop = codeInput.scrollTop;
        });

        codeInput.addEventListener('input', updateLineNumbers);

        const resizeObserver = new ResizeObserver(() => {
            updateLineNumbers();
        });
        resizeObserver.observe(codeInput);

        updateLineNumbers();
        applyEditorInteractionMode(initialMode);
        loadPyodide();

        runBtn.addEventListener('click', () => {
            runPythonCode(codeInput.value);
        });

        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(codeInput.value);
                if (window.showNotification) window.showNotification('Код скопирован!', 'success');
            } catch (err) {
                console.error('Ошибка копирования:', err);
            }
        });

        clearBtn.addEventListener('click', () => {
            if (codeInput.readOnly) return;
            codeInput.value = '';
            updateLineNumbers();
            codeInput.focus();
        });

        codeInput.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                e.preventDefault();
                runBtn.click();
            }
        });

        // Кнопка удаления редактора (только админ)
        const deleteBtn = document.getElementById('deleteEditorBtn');
        if (deleteBtn) {
            if (!window.__auth || !window.__auth.isAdmin()) {
                deleteBtn.style.display = 'none';
            } else {
                deleteBtn.addEventListener('click', () => {
                    if (typeof options.onDelete === 'function') {
                        options.onDelete();
                    } else {
                        const wrapper = deleteBtn.closest('.code-editor-wrapper');
                        if (wrapper) wrapper.remove();
                    }
                });
            }
        }
    }

    window.initCodeEditor = initCodeEditor;
    window.applyEditorInteractionMode = applyEditorInteractionMode;
})();
