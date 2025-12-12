document.addEventListener('DOMContentLoaded', () => {
    
    // === 1. КОНСТАНТЫ И ПЕРЕМЕННЫЕ ===
    const toggleButton = document.getElementById('theme-toggle');
    const body = document.body;
    const darkThemeClass = 'dark-mode';
    const storageKey = 'theme-preference-v2'; 
    // Локальное хранение удалено

    // === 2. ЛОГИКА ПЕРЕКЛЮЧЕНИЯ ТЕМЫ ===
    
    // Применение сохраненной темы
    const currentTheme = localStorage.getItem(storageKey);
    if (currentTheme === darkThemeClass) {
        body.classList.add(darkThemeClass);
        if (toggleButton) toggleButton.innerHTML = '🌙'; 
    } else {
        if (toggleButton) toggleButton.innerHTML = '☀️'; 
    }

    // Функция переключения
    function toggleTheme() {
        document.documentElement.classList.toggle(darkThemeClass); 
        body.classList.toggle(darkThemeClass);

        if (body.classList.contains(darkThemeClass)) {
            toggleButton.innerHTML = '🌙';
            localStorage.setItem(storageKey, darkThemeClass);
        } else {
            toggleButton.innerHTML = '☀️';
            localStorage.setItem(storageKey, 'light-mode');
        }
    }

    if (toggleButton) {
        toggleButton.addEventListener('click', toggleTheme);
    }
    
    
    // === 3. ЛОГИКА ГАМБУРГЕР-МЕНЮ ===
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('.main-nav');

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            mainNav.classList.toggle('active');
            // Переключаем символ для кнопки
            menuToggle.textContent = mainNav.classList.contains('active') ? '✕' : '☰';
        });
        
        // Закрываем меню при клике на любой пункт навигации
        mainNav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                // Только если меню активно, закрываем его
                if (mainNav.classList.contains('active')) {
                    mainNav.classList.remove('active');
                    menuToggle.textContent = '☰';
                }
            });
        });
    }


    // === 4. ФУНКЦИИ ВАЛИДАЦИИ ===
    function validateName(value) {
        // Проверяет, что строка содержит только русские/английские буквы, пробелы и дефисы
        return /^[а-яА-ЯёЁa-zA-Z\s-]+$/.test(value);
    }

    function validatePhone(value) {
        // Проверяет, что строка содержит только цифры, пробелы, +, -, (, )
        return /^[0-9\s()+-]+$/.test(value);
    }


    // === 5. ЛОГИКА ОТПРАВКИ ФОРМЫ (survey.html) - ИСПОЛЬЗОВАНИЕ GETFORM ===
    const form = document.getElementById('college-survey-form'); 
    const successMessage = document.getElementById('success-message');
    const submitButton = form ? form.querySelector('.submit-button') : null; // Кнопка для блокировки

    if (form) {
        // Логика загрузки изображения
        const imageUpload = document.getElementById('image-upload');
        const customUploadButton = document.getElementById('custom-upload-button');
        const imagePreview = document.getElementById('image-preview');
        
        let imageFileName = null; 

        // Обработчик для клика по кастомной кнопке
        if (customUploadButton) {
            customUploadButton.addEventListener('click', () => {
                imageUpload.click();
            });
        }
        
        // Обработчик для выбора файла
        if (imageUpload) {
            imageUpload.addEventListener('change', (event) => {
                const file = event.target.files[0];
                if (file) {
                    // Проверка размера файла (2МБ)
                    if (file.size > 2 * 1024 * 1024) {
                        alert('Ошибка: Файл слишком большой. Максимальный размер 2 МБ. Пожалуйста, выберите другой файл.');
                        event.target.value = ''; // Сброс выбранного файла
                        imageFileName = null;
                        customUploadButton.textContent = 'Выбрать файл';
                        imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                        imagePreview.style.border = '2px dashed var(--color-border)';
                        return;
                    }
                    
                    imageFileName = file.name;
                    customUploadButton.textContent = `Выбран: ${imageFileName.substring(0, 15)}...`;

                    // Предпросмотр (использует Base64, но не отправляет его)
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        imagePreview.innerHTML = `<img src="${e.target.result}" alt="Предпросмотр фото" style="max-width: 100%; max-height: 100%; border-radius: 8px; object-fit: cover;">`;
                        imagePreview.style.border = 'none';
                    };
                    reader.readAsDataURL(file);
                } else {
                    imageFileName = null;
                    customUploadButton.textContent = 'Выбрать файл';
                    imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                    imagePreview.style.border = '2px dashed var(--color-border)';
                }
            });
        }

        /**
         * Асинхронная функция для отправки данных на Getform.io.
         * @param {FormData} formData - Объект FormData с данными формы и файлом.
         */
        async function sendDataToGetform(formData) {
            // !!! ВАЖНО: ЗАМЕНИТЕ НА СВОЙ РЕАЛЬНЫЙ URL GETFORM !!!
            const getformEndpoint = 'https://getform.io/f/erhatashatuly@gmail.com'; 

            try {
                // Getform ожидает FormData и не требует установки заголовка Content-Type
                const response = await fetch(getformEndpoint, {
                    method: 'POST',
                    body: formData,
                });
                
                if (!response.ok) {
                    throw new Error(`Ошибка сервера Getform: ${response.status} ${response.statusText || 'Неизвестная ошибка'}`);
                }
                
                return { success: true, message: 'Данные успешно отправлены.' };

            } catch (error) {
                console.error('Критическая ошибка при отправке данных:', error);
                return { success: false, message: `Ошибка отправки: ${error.message || 'Неизвестная ошибка.'}` };
            }
        }
        

        // Обработчик отправки формы
        form.addEventListener('submit', async function(event) {
            event.preventDefault(); 

            const fio = document.getElementById('fio').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const exhibition_theme = document.getElementById('exhibition_theme').value.trim();
            const file = imageUpload.files[0];
            
            // Блокировка кнопки во время отправки
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = 'Отправка...';
            }
            
            // ВАЛИДАЦИЯ (JS-ПРОВЕРКА)
            if (!validateName(fio)) {
                alert('Ошибка: Поле Ф.И.О. должно содержать только буквы, пробелы и дефисы.');
                if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }
            
            if (!validateName(exhibition_theme)) {
                alert('Ошибка: Поле "Тема Выставки" должно содержать только буквы, пробелы и дефисы.');
                if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }

            if (!validatePhone(phone)) {
                alert('Ошибка: Поле "Номер телефона" должно содержать только цифры и допустимые символы (+, -, (), пробелы).');
                if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }
            
            // Проверка размера файла, если он выбран
            if (file && file.size > 2 * 1024 * 1024) {
                alert('Ошибка: Файл слишком большой. Максимальный размер 2 МБ.');
                if (submitButton) { submitButton.disabled = false; submitButton.textContent = 'Отправить данные'; }
                return;
            }


            // Функция для обработки отправки данных на Getform
            const processSubmission = async (fileObject) => {
                const date = new Date().toLocaleString('ru-RU');
                
                // Создаем объект FormData для отправки
                const formData = new FormData();
                
                // Специальное поле для Getform (Тема письма)
                formData.append('_subject', `Новая регистрация: ${exhibition_theme}`); 
                
                formData.append("Ф.И.О.", fio); 
                formData.append("Телефон", phone);
                formData.append("Тема_Выставки", exhibition_theme);
                formData.append("Дата_Отправки", date);

                if (fileObject) {
                    // Добавляем сырой файл. Getform сам сохранит его и отправит ссылку.
                    formData.append("Картинка", fileObject, fileObject.name); 
                } else {
                    formData.append("Картинка", "Нет изображения");
                }
                
                const result = await sendDataToGetform(formData);
                
                // Разблокировка кнопки и восстановление текста
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Отправить данные';
                }
                
                if (result.success) {
                    form.style.display = 'none';
                    successMessage.style.display = 'block';

                    // Очистка формы и превью
                    form.reset(); 
                    imageFileName = null;
                    customUploadButton.textContent = 'Выбрать файл';
                    imagePreview.innerHTML = '<span class="preview-text">Предпросмотр изображения</span><span class="preview-icon">🖼️</span>';
                    imagePreview.style.border = '2px dashed var(--color-border)';

                } else {
                    alert(`Не удалось отправить данные. Попробуйте еще раз. Сообщение: ${result.message}`);
                }
            };

            // Запускаем процесс отправки, передавая сырой объект файла или null
            processSubmission(file || null);
        });
    }

    // === 6. ЛОГИКА ОТОБРАЖЕНИЯ РЕЗУЛЬТАТОВ (results.html) - АДАПТАЦИЯ ПОД СЕРВИС ===
    const resultsContainer = document.getElementById('survey-results-container');
    
    if (resultsContainer) {
        // Локальное хранение удалено, показываем сообщение о том, что данные на Getform/почте
        resultsContainer.innerHTML = `
            <section class="intro-section">
                <h1 class="main-title">Просмотр результатов</h1>
                <p class="intro-text">
                    <span class="highlight">Все результаты регистрации отправляются на ваш аккаунт Getform</span> (и на связанную с ним почту).
                </p>
                <p class="intro-text">
                    Для просмотра результатов, включая загруженные файлы, перейдите в панель управления Getform. Локальное хранение данных отключено.
                </p>
            </section>
        `;
    }
});