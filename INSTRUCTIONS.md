# Инструкция по запуску всей системы Escrow

## Обзор системы

Система состоит из:

1. **Backend** (Node.js + Express + TypeScript + Prisma + PostgreSQL)
2. **Frontend** (React + TypeScript + Ant Design)
3. **База данных** (PostgreSQL через Docker)

---

## Шаг 1: Запуск базы данных (PostgreSQL)

### Вариант A: Через Docker Compose (рекомендуется)

```powershell
# Перейти в папку бэкенда
cd escrow-backend-beta

# Запустить PostgreSQL в Docker
docker-compose up -d

# Проверить, что контейнер запущен
docker ps
```

База данных будет доступна на `localhost:5433`

### Вариант B: Локальный PostgreSQL

Если у вас установлен PostgreSQL локально:

- Создать базу данных `escrow`
- Пользователь: `escrow`, пароль: `escrow`
- Порт: `5433` (или изменить в `.env`)

---

## Шаг 2: Настройка Backend

### 2.1. Перейти в папку бэкенда

```powershell
cd escrow-backend-beta
```

### 2.2. Установить зависимости

```powershell
npm install
```

### 2.3. Создать файл `.env`

Создать файл `.env` в папке `escrow-backend-beta`:

```env
MOCK_CHAIN=true
PORT=3000
DATABASE_URL=postgresql://escrow:escrow@127.0.0.1:5433/escrow?schema=public

JWT_SECRET=your_very_long_random_secret_here_min_32_chars
ENCRYPTION_KEY=32_bytes_base64_string_here==

SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID=

PLATFORM_FEE_WALLET=7iaPNZe7erZAqZcAGXYaj9Dcm5AdkTWf7xnJ2JStGdta
```

**ВАЖНО:** `PLATFORM_FEE_WALLET` должен быть валидным Solana адресом (44 символа, base58).
Если нужно сгенерировать новый:

```powershell
cd escrow-backend-beta
node -e "const {Keypair}=require('@solana/web3.js'); console.log(Keypair.generate().publicKey.toBase58())"
```

### 2.4. Сгенерировать секреты

**JWT_SECRET:**

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**ENCRYPTION_KEY (32 байта в base64):**

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

**PLATFORM_FEE_WALLET (любой Solana-адрес):**

```powershell
node -e "const {Keypair}=require('@solana/web3.js'); console.log(Keypair.generate().publicKey.toBase58())"
```

### 2.5. Применить миграции Prisma

```powershell
npx prisma migrate dev
npx prisma generate
```

**ВАЖНО:** Если при запуске бэкенда возникает ошибка `Module '"@prisma/client"' has no exported member 'PrismaClient'`, выполните:

```powershell
npx prisma generate
```

Это сгенерирует Prisma Client на основе вашей схемы.

### 2.6. Запустить Backend

```powershell
npm run dev
```

Backend будет доступен на `http://localhost:3000`

**Проверка:**

- Health check: `http://localhost:3000/health`
- Swagger UI: `http://localhost:3000/api-docs`

---

## Шаг 3: Настройка Frontend

### 3.1. Перейти в папку фронтенда

```powershell
cd escrow-frontend
```

### 3.2. Установить зависимости

```powershell
npm install
```

### 3.3. Создать файл `.env.development`

Создать файл `.env.development` в папке `escrow-frontend`:

```env
REACT_APP_API_URL=http://localhost:3000
```

### 3.4. Установить недостающие зависимости (если нужно)

```powershell
npm install dayjs @solana/web3.js
```

### 3.5. Запустить Frontend

```powershell
npm start
```

Frontend будет доступен на `http://localhost:3000` (если порт свободен, иначе на другом порту, например 3001)

<!-- МОЙ ТЕСТОВЫЙ КОШЕЛЕК: 3US3GgkqxNMEyYNcZQpPcsR7BVfsJouM46Y5Dc4quXrp -->

### 3.6. Запустить Prisma Studio для теста бд и логов

```powershell
npx prisma studio
```

---

## Шаг 4: Проверка работы

### 4.1. Backend проверка

1. Открыть `http://localhost:3000/health` - должно вернуть `{"ok": true}`
2. Открыть `http://localhost:3000/api-docs` - должна открыться Swagger документация

### 4.2. Frontend проверка

1. Открыть `http://localhost:3000` (или другой порт, который покажет npm start)
2. Должна открыться главная страница (Landing Page)
3. Перейти на `/register` - создать кошелек
4. После регистрации автоматически залогиниться и перейти на `/dashboard`

---

## Порядок запуска (кратко)

```powershell
# Терминал 1: База данных
cd escrow-backend-beta
docker-compose up -d

# Терминал 2: Backend
cd escrow-backend-beta
npm install
# Создать .env файл с секретами
npx prisma migrate dev
npm run dev

# Терминал 3: Frontend
cd escrow-frontend
npm install
# Создать .env.development
npm start
```

---

## Решение проблем

### Backend не запускается

1. Проверить, что PostgreSQL запущен: `docker ps`
2. Проверить `.env` файл - все переменные должны быть заполнены
3. Проверить миграции: `npx prisma migrate dev`
4. Проверить логи: ошибки в консоли

### Frontend не подключается к Backend

1. Проверить `.env.development` - `REACT_APP_API_URL=http://localhost:3000`
2. Проверить, что Backend запущен на порту 3000
3. Проверить CORS настройки в Backend (должен быть включен)

### Ошибки TypeScript в Frontend

1. Перезапустить TypeScript сервер в IDE
2. Удалить `node_modules` и `package-lock.json`, затем `npm install`
3. Проверить `tsconfig.json`

### База данных не подключается

1. Проверить Docker: `docker ps`
2. Проверить порт 5433 не занят
3. Проверить строку подключения в `.env`

---

## Полезные команды

### Backend

```powershell
# Запуск в dev режиме
npm run dev

# Сборка
npm run build

# Запуск production
npm start

# Prisma Studio (GUI для БД)
npx prisma studio

# Применить миграции
npx prisma migrate dev

# Сгенерировать Prisma Client
npx prisma generate
```

### Frontend

```powershell
# Запуск dev сервера
npm start

# Сборка production
npm run build

# Запуск production build
npm run build
npx serve -s build
```

### Docker

```powershell
# Запустить БД
docker-compose up -d

# Остановить БД
docker-compose down

# Посмотреть логи
docker-compose logs -f

# Пересоздать БД (удалит все данные!)
docker-compose down -v
docker-compose up -d
```

---

## Структура проекта

```
l5/
├── escrow-backend-beta/     # Backend API
│   ├── src/
│   ├── prisma/
│   ├── docker-compose.yml
│   └── .env
│
└── escrow-frontend/         # Frontend React App
    ├── src/
    └── .env.development
```

---

## Порты

- **Backend API**: `3000`
- **Frontend**: `3000` (или автоматически следующий свободный, например 3001)
- **PostgreSQL**: `5433`
- **Prisma Studio**: `5555` (при запуске `npx prisma studio`)

---

## Быстрый старт (TL;DR)

```powershell
# 1. Запустить БД
cd escrow-backend-beta
docker-compose up -d

# 2. Настроить и запустить Backend (в новом терминале)
cd escrow-backend-beta
npm install
# Создать .env файл (см. выше)
npx prisma migrate dev
npm run dev

# 3. Настроить и запустить Frontend (в новом терминале)
cd escrow-frontend
npm install
# Создать .env.development с REACT_APP_API_URL=http://localhost:3000
npm start
```

---

## Решение проблем с TypeScript ошибками в Frontend

Если видите ошибки "Cannot find module" в IDE:

1. **Перезапустить TypeScript сервер в VS Code/Cursor:**

   - `Ctrl+Shift+P` → "TypeScript: Restart TS Server"

2. **Очистить кэш и переустановить зависимости:**

   ```powershell
   cd escrow-frontend
   rm -r node_modules
   rm package-lock.json
   npm install
   ```

3. **Проверить, что файлы существуют:**

   - `src/hooks/useDeals.ts`
   - `src/hooks/useAuth.ts`
   - `src/types/deal.types.ts`
   - и т.д.

4. **Если ошибки только в IDE, но проект запускается** - это проблема кэша TypeScript сервера, не критично.

---

## Примечания

1. **MOCK_CHAIN=true** - в этом режиме все blockchain операции имитируются, генерируются mock подписи
2. Когда появится реальный смарт-контракт, установить `MOCK_CHAIN=false` и указать `PROGRAM_ID`
3. Frontend автоматически перезагружается при изменении файлов (hot reload)
4. Backend нужно перезапускать вручную при изменении кода
