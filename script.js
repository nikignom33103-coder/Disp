document.addEventListener('DOMContentLoaded', function() {
    // Подкатегории для каждой категории
    const subcategories = {
        товар: [
            'Нехватка товара', 
            'Просроченный товар', 
            'Некачественный товар', 
            'Ошибки в ценнике', 
            'Проблемы с маркировкой'
        ],
        доставка: [
            'Задержка доставки', 
            'Неполная доставка', 
            'Поврежденный товар при доставке', 
            'Ошибки в накладной', 
            'Проблемы с поставками'
        ],
        оборудование: [
            'Неисправность кассы', 
            'Проблемы с холодильным оборудованием', 
            'Неисправность сканера', 
            'Проблемы с весами', 
            'Проблемы с системой видеонаблюдения'
        ],
        персонал: [
            'Недостаток персонала', 
            'Проблемы с графиком работы', 
            'Обучение персонала', 
            'Конфликты между сотрудниками', 
            'Отсутствие сотрудников на рабочем месте'
        ],
        клиент: [
            'Жалобы клиентов', 
            'Конфликты с клиентами', 
            'Возврат товаров клиентом', 
            'Просьбы и предложения от клиентов', 
            'Консультации для клиентов'
        ],
        инвентаризация: [
            'Плановая инвентаризация', 
            'Внеплановая инвентаризация', 
            'Расхождения по остаткам', 
            'Проблемы с документацией', 
            'Необходимость пересчета'
        ]
    };

    const categorySelect = document.getElementById('category');
    const subcategorySelect = document.getElementById('subcategory');
    const prioritySelect = document.getElementById('priority');
    const customCommentInput = document.getElementById('custom-comment');
    const generateBtn = document.getElementById('generate-btn');
    const generatedCommentTextarea = document.getElementById('generated-comment');
    const copyBtn = document.getElementById('copy-btn');
    const historyList = document.getElementById('history-list');

    // Обновляем подкатегории при выборе категории
    categorySelect.addEventListener('change', function() {
        const selectedCategory = this.value;
        subcategorySelect.innerHTML = '';

        if (selectedCategory && subcategories[selectedCategory]) {
            subcategories[selectedCategory].forEach(subcat => {
                const option = document.createElement('option');
                option.value = subcat.toLowerCase();
                option.textContent = subcat;
                subcategorySelect.appendChild(option);
            });
        } else {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Сначала выберите категорию';
            subcategorySelect.appendChild(option);
        }
    });

    // Генерация комментария
    generateBtn.addEventListener('click', function() {
        const category = categorySelect.value;
        const subcategory = subcategorySelect.value;
        const priority = prioritySelect.value;
        const customComment = customCommentInput.value.trim();

        if (!category || !subcategory) {
            alert('Пожалуйста, выберите категорию и подкатегорию');
            return;
        }

        // Создаем шаблон комментария
        const categoryNames = {
            товар: 'Товар',
            доставка: 'Доставка',
            оборудование: 'Оборудование',
            персонал: 'Персонал',
            клиент: 'Клиент',
            инвентаризация: 'Инвентаризация'
        };

        const priorityNames = {
            низкий: 'Низкий',
            средний: 'Средний',
            высокий: 'Высокий',
            срочный: 'Срочный'
        };

        let comment = `[${priorityNames[priority]} приоритет] Проблема в категории "${categoryNames[category]}": ${getSubcategoryName(category, subcategory)}`;
        
        if (customComment) {
            comment += `. Дополнительно: ${customComment}`;
        }

        comment += '. Требует внимания диспетчера';

        generatedCommentTextarea.value = comment;

        // Добавляем в историю
        addToHistory(comment);
    });

    // Копирование комментария
    copyBtn.addEventListener('click', function() {
        if (generatedCommentTextarea.value) {
            generatedCommentTextarea.select();
            document.execCommand('copy');
            alert('Комментарий скопирован в буфер обмена!');
        }
    });

    // Функция для получения полного названия подкатегории
    function getSubcategoryName(category, subcategoryValue) {
        if (subcategories[category]) {
            const fullSubcategory = subcategories[category].find(
                sub => sub.toLowerCase() === subcategoryValue
            );
            return fullSubcategory || subcategoryValue;
        }
        return subcategoryValue;
    }

    // Добавление в историю
    function addToHistory(comment) {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        const now = new Date();
        const dateStr = now.toLocaleString('ru-RU');
        
        historyItem.innerHTML = `
            <div>${comment}</div>
            <div class="date">${dateStr}</div>
        `;
        
        historyList.insertBefore(historyItem, historyList.firstChild);

        // Ограничиваем количество записей в истории до 20
        if (historyList.children.length > 20) {
            historyList.removeChild(historyList.lastChild);
        }
    }

    // Загрузка истории из localStorage при загрузке страницы
    function loadHistory() {
        const savedHistory = JSON.parse(localStorage.getItem('commentHistory')) || [];
        savedHistory.forEach(comment => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            
            // Для старых записей без даты
            const now = new Date();
            const dateStr = now.toLocaleString('ru-RU');
            
            historyItem.innerHTML = `
                <div>${comment.text}</div>
                <div class="date">${comment.date || dateStr}</div>
            `;
            
            historyList.appendChild(historyItem);
        });
    }

    // Сохранение истории в localStorage
    function saveToLocalStorage(comment) {
        let history = JSON.parse(localStorage.getItem('commentHistory')) || [];
        history.unshift({
            text: comment,
            date: new Date().toLocaleString('ru-RU')
        });
        
        // Ограничиваем историю до 50 записей
        if (history.length > 50) {
            history = history.slice(0, 50);
        }
        
        localStorage.setItem('commentHistory', JSON.stringify(history));
    }

    // Расширим функцию добавления в историю, чтобы она также сохраняла в localStorage
    const originalAddToHistory = addToHistory;
    addToHistory = function(comment) {
        originalAddToHistory(comment);
        saveToLocalStorage(comment);
    };

    // Загружаем историю при запуске
    loadHistory();
});