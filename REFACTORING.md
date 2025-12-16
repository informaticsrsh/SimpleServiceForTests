# Структура проекту після рефакторингу

## Backend (Python/Flask)

```
backend/
├── __init__.py
├── app.py              # Головний Flask app з blueprints
├── config.py           # Конфігурація
├── data_store.py       # Тимчасове сховище даних
└── routes/
    ├── __init__.py
    ├── auth.py         # Автентифікація
    ├── groups.py       # Керування групами
    ├── topics.py       # Керування темами
    ├── tests.py        # Тести (студент + адмін)
    └── results.py      # Результати
```

## Frontend (JavaScript ES6 Modules)

```
frontend/
└── js/
    ├── app.js          # Головний файл, ініціалізація
    ├── api/            # API клієнти
    │   ├── apiClient.js    # Базовий HTTP клієнт
    │   ├── authApi.js      # API автентифікації
    │   ├── testsApi.js     # API тестів
    │   ├── groupsApi.js    # API груп
    │   ├── topicsApi.js    # API тем
    │   └── resultsApi.js   # API результатів
    ├── modules/        # Бізнес-логіка
    │   ├── auth.js         # Модуль автентифікації
    │   ├── student.js      # Студентська панель
    │   └── admin/          # Адмін панель
    │       ├── groups.js
    │       ├── topics.js
    │       ├── tests.js
    │       └── results.js
    └── utils/          # Утиліти
        ├── timer.js        # Таймер тестів
        └── tabTracker.js   # Відстеження вкладок
```

## Переваги нової структури

### Backend:
- ✅ Розділення відповідальностей (routes, config, data)
- ✅ Blueprints для модульності
- ✅ Легше додавати нові features
- ✅ Простіше тестувати окремі компоненти

### Frontend:
- ✅ ES6 модулі замість глобальних змінних
- ✅ Окремі API клієнти (легко замінити на інший backend)
- ✅ Класи для інкапсуляції логіки
- ✅ Утиліти винесені окремо
- ✅ Легше підтримувати та розширювати

## Запуск

Windows: `start.bat`
Linux/macOS: `./start.sh`

Або вручну: `python run.py`

## Наступні кроки рефакторингу

1. **База даних** - SQLite/PostgreSQL замість пам'яті
2. **JWT токени** - Безпечна автентифікація
3. **Валідація** - Marshmallow для валідації даних
4. **Хешування паролів** - bcrypt
5. **Обробка помилок** - Централізована обробка помилок
6. **Логування** - Структуроване логування
7. **Тести** - Unit та integration тести
