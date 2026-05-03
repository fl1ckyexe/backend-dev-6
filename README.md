# MediQueue LR3 - REST API, авторизація та валідація

Проєкт реалізує лабораторну роботу №3 для предметної області **MediQueue**: REST API медичного вебзастосунку з реєстрацією, авторизацією, JWT, ролями користувачів, валідацією, refresh token, logout, зміною пароля, видаленням профілю, відновленням пароля, підтвердженням email та Google OAuth.

## 1. Встановлення

```bash
npm install
copy .env.example .env
```

У файлі `.env` вкажіть власний пароль MySQL.

## 2. Створення БД

```bash
"C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p < database\create_db.sql
```

## 3. Запуск

```bash
npm start
```

Сервер працює на `http://localhost:3000`.

## 4. Створення адміністратора

```bash
npm run seed
```

Дані адміністратора:

- email: `admin@mediqueue.local`
- password: `Admin12345`

## 5. Основні ендпоінти

| Метод | URL | Опис |
|---|---|---|
| POST | /api/auth/register | Реєстрація користувача |
| POST | /api/auth/login | Авторизація |
| POST | /api/auth/refresh | Оновлення access token |
| POST | /api/auth/logout | Logout |
| POST | /api/auth/verify-email | Підтвердження email |
| POST | /api/auth/forgot-password | Створення токена відновлення пароля |
| POST | /api/auth/reset-password | Відновлення пароля |
| GET | /api/profile | Захищений профіль |
| PUT | /api/profile | Оновлення профілю |
| PUT | /api/profile/password | Зміна пароля |
| DELETE | /api/profile | Видалення профілю |
| GET | /api/admin/users | Список користувачів лише для admin |
| GET | /api/auth/google | Google OAuth login |

## 6. Приклад реєстрації

```bash
curl -X POST http://localhost:3000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"fullName\":\"Ященко Кирило\",\"email\":\"kyrylo@example.com\",\"password\":\"User12345\",\"confirmPassword\":\"User12345\"}"
```

## 7. Приклад входу

```bash
curl -X POST http://localhost:3000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"kyrylo@example.com\",\"password\":\"User12345\"}"
```

## 8. Приклад захищеного маршруту

```bash
curl http://localhost:3000/api/profile -H "Authorization: Bearer ACCESS_TOKEN"
```


## Візуальна перевірка у браузері

У проєкт додано простий frontend у папці `public`. Він підключений до Express через `express.static`, тому після запуску сервера сторінка відкривається у браузері:

```bash
npm start
```

Після запуску відкрити:

```text
http://localhost:3000
```

На сторінці можна перевірити:

- реєстрацію користувача;
- підтвердження email за verification token;
- авторизацію та отримання JWT;
- захищений маршрут `/api/profile`;
- оновлення профілю;
- зміну та відновлення пароля;
- refresh token;
- logout;
- admin-маршрут `/api/admin/users`.

Для перевірки admin-доступу спочатку виконати:

```bash
npm run seed
```

Дані адміністратора:

```text
email: admin@mediqueue.local
password: Admin12345
```
