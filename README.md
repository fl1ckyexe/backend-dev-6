# MediQueue LR2 — MySQL + Node.js + Sequelize

Проєкт демонструє створення бази даних MySQL для вебзастосунку онлайн-запису до медичного центру, підключення Node.js через `mysql2`, використання ORM Sequelize та реалізацію зв'язків One-to-Many.

## Встановлення

```bash
npm install
cp .env.example .env
```

У файлі `.env` потрібно вказати власний пароль користувача MySQL.

## Створення бази даних

Виконати SQL-скрипт:

```bash
mysql -u root -p < database/schema.sql
```

## Перевірка mysql2

```bash
npm run mysql2-demo
```

## Запуск Express + Sequelize API

```bash
npm start
```

Базова адреса API: `http://localhost:3000/api`.

## Основні маршрути

- `GET /api/patients` — список пацієнтів;
- `POST /api/patients` — створення пацієнта;
- `GET /api/appointments` — список записів із пацієнтом, лікарем і послугою;
- `POST /api/appointments` — створення запису;
- `PUT /api/appointments/:id/status` — оновлення статусу запису;
- `DELETE /api/appointments/:id` — видалення запису.
