# База даних SQLite

## Структура

Файл: `tests.db` (SQLite база даних)

### Таблиці:

1. **users** - Користувачі
   - id, username, password, role, groups_json

2. **groups** - Групи студентів
   - id, name, students_json, topics_json, created_at

3. **topics** - Теми
   - id, name, description, tests_json, created_at

4. **tests** - Тести
   - id, title, questions_json, time_limit, track_tab_switches, created_at

5. **results** - Результати тестів
   - id, username, test_id, test_title, score, total, answers_json, tab_switches, timestamp

## Особливості

- JSON поля зберігаються як TEXT (groups, students, topics, tests, questions, answers)
- Автоматичне створення таблиць при першому запуску
- Дефолтні користувачі створюються автоматично

## Переваги

✅ Дані зберігаються між перезапусками
✅ Не потребує окремого сервера БД
✅ Легко бекапити (просто скопіювати файл tests.db)
✅ SQLAlchemy ORM для зручної роботи з даними

## Міграція на PostgreSQL/MySQL

Для продакшену можна легко перейти на PostgreSQL/MySQL:
1. Змінити `SQLALCHEMY_DATABASE_URI` в `config.py`
2. Встановити відповідний драйвер (psycopg2 / pymysql)
3. SQLAlchemy моделі залишаться без змін
