# Тестовые аккаунты MyAfisha

## Администратор

Создаётся автоматически при первом запуске бэкенда.

| Поле | Значение |
|------|----------|
| Email | `admin@admin.com` |
| Пароль | `Admin123!` |

## Обычные пользователи

Создаются при запуске сида (`RunSeed`). Пароль для всех: **`Test123!`**

| Имя | Email |
|-----|-------|
| Иван Петров | `ivan.petrov@test.local` |
| Мария Сидорова | `maria.sidorova@test.local` |
| Алексей Иванов | `alexey.ivanov@test.local` |
| Елена Козлова | `elena.kozlova@test.local` |
| Дмитрий Смирнов | `dmitry.smirnov@test.local` |
| Анна Волкова | `anna.volkova@test.local` |
| Сергей Лебедев | `sergey.lebedev@test.local` |
| Ольга Новикова | `olga.novikova@test.local` |
| Иван Тестов | `user1@test.local` |
| Мария Тестова | `user2@test.local` |

## Создание администратора вручную

```bash
cd back_xaxaton2025
go run ./scripts/create_admin.go <email> <password> <fullName>
```
