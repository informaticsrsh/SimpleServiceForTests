# Структура проекту після рефакторингу

## Backend (Python/Flask)

```
backend/
├── __init__.py
├── app.py              # Головний Flask app з blueprints
├── config.py           # Конфігурація
├── database.py         # Ініціалізація SQLite БД
├── models.py           # SQLAlchemy моделі даних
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
- ✅ Розділення відповідальностей (routes, config, models, database)
- ✅ Blueprints для модульності
- ✅ SQLite база даних (збереження між сесіями)
- ✅ SQLAlchemy ORM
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

1. **Хешування паролів** - bcrypt замість plain text
2. **JWT токени** - Безпечна автентифікація
3. **Валідація** - Marshmallow для валідації даних
4. **Обробка помилок** - Централізована обробка помилок
5. **Логування** - Структуроване логування
6. **Тести** - Unit та integration тести
7. **Docker** - Контейнеризація
