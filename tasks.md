# 👨‍💻 ЗАДАЧИ ДЛЯ РАЗРАБОТЧИКА СМАРТ-КОНТРАКТА (Rust + Anchor)

## 1. Подготовка окружения

### 1.1. Установить Rust

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### 1.2. Установить Solana CLI

```bash
sh -c "$(curl -sSfL https://release.solana.com/stable/install)"
solana --version
```

### 1.3. Установить Anchor Framework

```bash
cargo install --git https://github.com/coral-xyz/anchor avm --locked --force
avm install latest
avm use latest
```

### 1.4. Настроить Solana на devnet

```bash
solana config set --url devnet
solana-keygen new  # создать кошелек для деплоя
solana airdrop 2   # получить SOL для деплоя
```

### 1.5. Создать Anchor проект

```bash
anchor init escrow_program
cd escrow_program
```

---

## 2. Структуры данных

### 2.1. Создать файл `state.rs`

#### Структура `Deal` с полями:

- `deal_id: u64`
- `client: Pubkey`
- `freelancer: Pubkey`
- `arbiter: Pubkey`
- `amount: u64`
- `fee: u16`
- `status: DealStatus` (enum)
- `deadline: i64`
- `created_at: i64`
- `escrow_account: Pubkey`
- `bump: u8`

#### Требования:

- Константа `Deal::LEN` для размера аккаунта
- Enum `DealStatus` с вариантами: `Draft`, `Funded`, `InProgress`, `Completed`, `InDispute`, `Resolved`, `Cancelled`

### 2.2. Добавить структуру `Dispute`

#### Поля:

- `deal: Pubkey`
- `initiator: Pubkey`
- `reason_hash: [u8; 32]`
- `funds_to_client: u64`
- `funds_to_freelancer: u64`
- `resolved: bool`
- `created_at: i64`
- `resolved_at: Option<i64>`

#### Требования:

- Константа `Dispute::LEN`

---

## 3. Инструкции

### 3.1. Создать `instructions/create_deal.rs`

#### Контекст `CreateDeal` с аккаунтами:

- `deal` (init, payer=client, seeds)
- `client` (Signer)
- `freelancer` (AccountInfo)
- `arbiter` (AccountInfo)
- `system_program`

#### Handler функция:

- Параметры: `deal_id`, `amount`, `fee`, `deadline`
- Валидация:
  - `amount > 0`
  - `fee <= 10000`
  - `deadline` в будущем
- Инициализация полей `Deal`
- Emit события `DealCreatedEvent`

### 3.2. Создать `instructions/fund_deal.rs`

#### Контекст `FundDeal`:

- `deal` (mut, has_one = client, constraint status = Draft)
- `client` (mut, Signer)
- `escrow_account` (mut, PDA seeds)
- `system_program`

#### Handler:

- Перевод SOL через `system_program::transfer`
- Изменение статуса на `Funded`
- Emit `DealFundedEvent`

### 3.3. Создать `instructions/accept_deal.rs`

#### Контекст `AcceptDeal`:

- `deal` (mut, has_one = freelancer)
- `freelancer` (Signer)

#### Handler:

- Проверка статуса = `Funded`
- Изменение статуса на `InProgress`
- Emit `DealAcceptedEvent`

### 3.4. Создать `instructions/reject_deal.rs`

#### Контекст `RejectDeal`:

- `deal` (mut, has_one = freelancer)
- `freelancer` (Signer)
- `client` (mut, AccountInfo)
- `escrow_account` (mut, PDA)
- `system_program`

#### Handler:

- Проверка статуса = `Funded`
- Возврат средств клиенту через CPI с signer seeds
- Статус на `Cancelled`
- Emit `DealRejectedEvent`

### 3.5. Создать `instructions/complete_deal.rs`

#### Контекст `CompleteDeal`:

- `deal` (mut, has_one = client, freelancer, escrow_account)
- `client` (Signer)
- `freelancer` (mut, AccountInfo)
- `escrow_account` (mut, PDA)
- `platform_fee_account` (mut, AccountInfo)
- `system_program`

#### Handler:

- Проверка статуса = `InProgress`
- Расчет комиссии: `fee_amount = amount * fee / 10000`
- Расчет выплаты: `freelancer_payout = amount - fee_amount`
- Перевод через CPI с signer seeds (PDA подписывает):
  - Фрилансеру: `freelancer_payout`
  - Платформе: `fee_amount`
- Статус на `Completed`
- Emit `DealCompletedEvent`

### 3.6. Создать `instructions/open_dispute.rs`

#### Контекст `OpenDispute`:

- `deal` (mut)
- `dispute` (init, payer = initiator, seeds)
- `initiator` (mut, Signer)
- `system_program`

#### Handler:

- Проверка: `initiator = client` ИЛИ `freelancer`
- Проверка статуса = `Funded` ИЛИ `InProgress`
- Инициализация `Dispute`
- Статус сделки на `InDispute`
- Emit `DisputeOpenedEvent`

### 3.7. Создать `instructions/resolve_dispute.rs`

#### Контекст `ResolveDispute`:

- `deal` (mut, has_one = arbiter)
- `dispute` (mut)
- `arbiter` (Signer)
- `client` (mut, AccountInfo)
- `freelancer` (mut, AccountInfo)
- `escrow_account` (mut, PDA)
- `platform_fee_account` (mut, AccountInfo)
- `system_program`

#### Handler:

- Проверка: `dispute.resolved = false`
- Проверка: `funds_to_client + funds_to_freelancer <= amount`
- Переводы через CPI:
  - Клиенту: `funds_to_client`
  - Фрилансеру: `funds_to_freelancer`
  - Остаток на платформу (комиссия за арбитраж)
- `dispute.resolved = true`
- Статус сделки на `Resolved`
- Emit `DisputeResolvedEvent`

### 3.8. Создать `instructions/cancel_deal.rs`

#### Контекст `CancelDeal`:

- `deal` (mut, has_one = client)
- `client` (mut, Signer)
- `escrow_account` (mut, PDA, optional)
- `system_program`

#### Handler логика:

- Если статус = `Draft`: просто статус на `Cancelled`
- Если статус = `Funded` + deadline истек: возврат средств + `Cancelled`
- Emit `DealCancelledEvent`

---

## 4. События и ошибки

### 4.1. Создать `events.rs`

#### События:

- `DealCreatedEvent` (deal_id, client, freelancer, amount)
- `DealFundedEvent` (deal_id, amount)
- `DealAcceptedEvent` (deal_id)
- `DealRejectedEvent` (deal_id)
- `DealCompletedEvent` (deal_id, freelancer_payout, platform_fee)
- `DisputeOpenedEvent` (deal_id, initiator)
- `DisputeResolvedEvent` (deal_id, funds_to_client, funds_to_freelancer)
- `DealCancelledEvent` (deal_id)

### 4.2. Создать `errors.rs`

#### Ошибки:

- `InvalidStatus`
- `InvalidAmount`
- `InvalidFee`
- `InvalidDeadline`
- `UnauthorizedClient`
- `UnauthorizedFreelancer`
- `UnauthorizedArbiter`
- `InvalidDisputeDistribution`
- `DisputeAlreadyResolved`
- `DeadlineNotExpired`

---

## 5. Сборка главного файла

### 5.1. В `lib.rs` подключить все модули

```rust
mod state;
mod instructions;
mod events;
mod errors;
```

### 5.2. Объявить программу с Program ID

```rust
declare_id!("...программный ID...")
```

### 5.3. Создать модуль программы

```rust
#[program]
```

#### Функции-обертки для всех инструкций:

- `create_deal()`
- `fund_deal()`
- `accept_deal()`
- `reject_deal()`
- `complete_deal()`
- `open_dispute()`
- `resolve_dispute()`
- `cancel_deal()`

---

## 6. Тестирование

### 6.1. Написать тесты в `tests/escrow.ts`

- Импорт `@coral-xyz/anchor`
- Создание test keypairs (client, freelancer, arbiter)
- Airdrop для test аккаунтов

### 6.2. Тест: создание сделки

- Вызов `createDeal`
- Проверка: `deal.status = Draft`
- Проверка: `deal.amount = expected`

### 6.3. Тест: финансирование сделки

- Вызов `fundDeal`
- Проверка: баланс escrow PDA = `amount`
- Проверка: `deal.status = Funded`

### 6.4. Тест: принятие сделки

- Вызов `acceptDeal` от freelancer
- Проверка: `status = InProgress`

### 6.5. Тест: завершение сделки

- Вызов `completeDeal` от client
- Проверка: баланс freelancer увеличился
- Проверка: баланс platform fee account увеличился
- Проверка: `status = Completed`

### 6.6. Тест: отклонение сделки

- Создать и профинансировать сделку
- Вызов `rejectDeal` от freelancer
- Проверка: средства вернулись клиенту
- Проверка: `status = Cancelled`

### 6.7. Тест: открытие спора

- Создать и профинансировать сделку
- Вызов `openDispute`
- Проверка: dispute создан
- Проверка: `deal.status = InDispute`

### 6.8. Тест: разрешение спора

- Открыть спор
- Вызов `resolveDispute` от arbiter
- Проверка: средства распределены правильно
- Проверка: `status = Resolved`

### 6.9. Тест: неавторизованный доступ

- Попытка `fundDeal` не от client → должна провалиться
- Попытка `acceptDeal` не от freelancer → должна провалиться
- Попытка `completeDeal` не от client → должна провалиться
- Попытка `resolveDispute` не от arbiter → должна провалиться

### 6.10. Тест: невалидные переходы статусов

- Попытка `completeDeal` в статусе `Draft` → ошибка
- Попытка `acceptDeal` в статусе `Completed` → ошибка

### 6.11. Тест: переполнение при dispute

- Попытка `resolveDispute` с суммой > `amount` → ошибка

---

## 7. Деплой

### 7.1. Сбилдить программу

```bash
anchor build
```

### 7.2. Получить Program ID

```bash
solana address -k target/deploy/escrow_program-keypair.json
```

### 7.3. Обновить Program ID в коде

- В `lib.rs` в `declare_id!`
- В `Anchor.toml`

### 7.4. Пересобрать

```bash
anchor build
```

### 7.5. Задеплоить на devnet

```bash
anchor deploy --provider.cluster devnet
```

### 7.6. Сохранить IDL файл

- `target/idl/escrow_program.json` → передать backend разработчику

### 7.7. Задокументировать

Создать README с описанием:

- Program ID
- Описание инструкций
- Примеры использования
- Структура аккаунтов

# 👨‍💻 ЗАДАЧИ ДЛЯ BACKEND РАЗРАБОТЧИКА (Node.js + TypeScript)

## 1. Подготовка окружения

### 1.1. Создать проект

```bash
mkdir escrow-backend && cd escrow-backend
npm init -y
npm install typescript ts-node @types/node --save-dev
npx tsc --init
```

### 1.2. Установить зависимости

```bash
npm install express cors dotenv
npm install @types/express @types/cors --save-dev
npm install @solana/web3.js @coral-xyz/anchor
npm install pg prisma @prisma/client  # PostgreSQL
npm install bcrypt jsonwebtoken
npm install @types/bcrypt @types/jsonwebtoken --save-dev
npm install bs58 tweetnacl
```

### 1.3. Настроить структуру проекта

```
src/
├── config/
├── services/
├── routes/
├── controllers/
├── middleware/
├── types/
├── utils/
└── index.ts
```

---

## 2. База данных

### 2.1. Инициализировать Prisma

```bash
npx prisma init
```

### 2.2. Создать схему БД в `prisma/schema.prisma`

#### Модель `User`:

- `id` (String, @id, @default(uuid()))
- `walletAddress` (String, @unique)
- `encryptedPrivateKey` (String) - зашифрованный приватный ключ
- `role` (Enum: CLIENT, FREELANCER, ARBITER)
- `name` (String?)
- `email` (String?)
- `createdAt` (DateTime, @default(now()))
- `updatedAt` (DateTime, @updatedAt)

#### Модель `Deal`:

- `id` (String, @id, @default(uuid()))
- `dealIdBlockchain` (String, @unique)
- `dealPda` (String, @unique)
- `clientId` (String, FK to User)
- `freelancerId` (String, FK to User)
- `arbiterId` (String, FK to User)
- `amount` (Decimal)
- `fee` (Int)
- `status` (Enum: Draft, Funded, InProgress, Completed, InDispute, Resolved, Cancelled)
- `deadline` (DateTime)
- `title` (String)
- `description` (String)
- `createdAt` (DateTime)
- `updatedAt` (DateTime)

#### Модель `Dispute`:

- `id` (String, @id, @default(uuid()))
- `dealId` (String, FK to Deal)
- `initiatorId` (String, FK to User)
- `reason` (String)
- `reasonHash` (String)
- `fundsToClient` (Decimal?)
- `fundsToFreelancer` (Decimal?)
- `resolved` (Boolean, @default(false))
- `createdAt` (DateTime)
- `resolvedAt` (DateTime?)

#### Модель `Transaction`:

- `id` (String, @id, @default(uuid()))
- `dealId` (String?, FK to Deal)
- `signature` (String, @unique)
- `type` (Enum: CREATE, FUND, ACCEPT, COMPLETE, etc.)
- `status` (Enum: PENDING, CONFIRMED, FAILED)
- `blockTime` (DateTime?)
- `slot` (BigInt?)
- `createdAt` (DateTime)

### 2.3. Применить миграции

```bash
npx prisma migrate dev --name init
npx prisma generate
```

---

## 3. Работа с кошельками

### 3.1. Создать `services/wallet.service.ts`

#### Импорты:

- `@solana/web3.js`: Keypair
- `crypto` для шифрования

#### Функция `generateWallet()`

- `Keypair.generate()`
- Получить `publicKey.toString()`
- Получить `secretKey` (Uint8Array)
- Вернуть объект `{ publicKey, secretKey }`

#### Функция `encryptPrivateKey(secretKey: Uint8Array, password: string)`

- Использовать `crypto.createCipheriv` с AES-256-CBC
- `password` - системный ключ из `.env`
- Зашифровать `secretKey`
- Вернуть зашифрованную строку (base64)

#### Функция `decryptPrivateKey(encrypted: string, password: string)`

- Использовать `crypto.createDecipheriv`
- Расшифровать
- Вернуть `Uint8Array`

#### Функция `getKeypairFromUser(userId: string)`

- Получить `user` из БД
- Расшифровать `encryptedPrivateKey`
- Создать `Keypair.fromSecretKey(decrypted)`
- Вернуть `Keypair`

---

## 4. Интеграция с Solana

### 4.1. Создать `services/solana.service.ts`

#### Импорты:

- `@solana/web3.js`: Connection, PublicKey, Transaction, etc.
- `@coral-xyz/anchor`: Program, AnchorProvider, Wallet

### 4.2. Инициализация Connection

```typescript
const connection = new Connection(process.env.SOLANA_RPC_URL);
```

**RPC URL:** `https://api.devnet.solana.com` для devnet

### 4.3. Загрузка IDL смарт-контракта

- Скопировать `escrow_program.json` от смарт-контракт разработчика
- Положить в `src/idl/escrow.json`
- Импорт: `import idl from '../idl/escrow.json'`

### 4.4. Инициализация Program

```typescript
const programId = new PublicKey(process.env.PROGRAM_ID);
// Создать dummy wallet для provider
const provider = new AnchorProvider(connection, wallet, {});
const program = new Program(idl, programId, provider);
```

### 4.5. Функция `requestAirdrop(publicKey: PublicKey)`

```typescript
connection.requestAirdrop(publicKey, 2 * LAMPORTS_PER_SOL);
connection.confirmTransaction(signature);
```

**⚠️ Использовать только на devnet!**

### 4.6. Функция `getDealPda(dealId: number)`

```typescript
PublicKey.findProgramAddressSync([
  Buffer.from("deal"),
  Buffer.from(dealId.toString()),
]);
```

Вернуть PDA

### 4.7. Функция `getEscrowPda(dealPda: PublicKey)`

```typescript
PublicKey.findProgramAddressSync([Buffer.from("escrow"), dealPda.toBuffer()]);
```

Вернуть escrow PDA

### 4.8. Функция `createDealOnChain(params)`

**Параметры:** `clientKeypair`, `freelancerPubkey`, `arbiterPubkey`, `dealId`, `amount`, `fee`, `deadline`

- Получить `dealPda`
- Создать транзакцию:

```typescript
const tx = await program.methods
  .createDeal(dealId, amount, fee, deadline)
  .accounts({
    deal: dealPda,
    client: clientKeypair.publicKey,
    freelancer: freelancerPubkey,
    arbiter: arbiterPubkey,
  })
  .signers([clientKeypair])
  .rpc();
```

- Дождаться подтверждения: `connection.confirmTransaction(tx)`
- Вернуть `signature`

### 4.9. Функция `fundDealOnChain(dealId, clientKeypair)`

- Получить `dealPda`, `escrowPda`
- Создать транзакцию `fundDeal`
- Подписать `clientKeypair`
- Отправить
- Вернуть `signature`

### 4.10. Функция `acceptDealOnChain(dealId, freelancerKeypair)`

- Получить `dealPda`
- Транзакция `acceptDeal`
- Подписать `freelancerKeypair`
- Вернуть `signature`

### 4.11. Функция `completeDealOnChain(dealId, clientKeypair, freelancerPubkey, platformFeePubkey)`

- Получить `dealPda`, `escrowPda`
- Транзакция `completeDeal` с аккаунтами
- Подписать `clientKeypair`
- Вернуть `signature`

### 4.12. Функция `openDisputeOnChain(dealId, initiatorKeypair, reasonHash)`

- Получить `dealPda`, `disputePda`
- Транзакция `openDispute`
- Подписать `initiatorKeypair`
- Вернуть `signature`

### 4.13. Функция `resolveDisputeOnChain(dealId, arbiterKeypair, fundsToClient, fundsToFreelancer)`

- Транзакция `resolveDispute`
- Подписать `arbiterKeypair`
- Вернуть `signature`

---

## 5. Event Listener

### 5.1. Создать `services/event-listener.service.ts`

#### Импорт:

- `program`

### 5.2. Функция `startListening()`

```typescript
program.addEventListener("DealCreatedEvent", handler);
program.addEventListener("DealFundedEvent", handler);
// И т.д. для всех событий
```

### 5.3. Handler для `DealCreatedEvent`

- Обновить `deal` в БД: статус = `Draft`

### 5.4. Handler для `DealFundedEvent`

- Обновить `deal`: статус = `Funded`

### 5.5. Handler для `DealAcceptedEvent`

- Обновить `deal`: статус = `InProgress`

### 5.6. Handler для `DealCompletedEvent`

- Обновить `deal`: статус = `Completed`

### 5.7. Handler для `DisputeOpenedEvent`

- Обновить `deal`: статус = `InDispute`
- Создать запись `Dispute` в БД

### 5.8. Handler для `DisputeResolvedEvent`

- Обновить `deal`: статус = `Resolved`
- Обновить `Dispute`: `resolved = true`

### 5.9. Запустить listener в `index.ts`

- При старте сервера вызвать `startListening()`

---

## 6. Authentication API

### 6.1. Создать `routes/auth.routes.ts`

#### `POST /auth/register`

- **Body:** `{ name?, email? }`
- Создать новый кошелек через `generateWallet()`
- Зашифровать приватный ключ
- Сохранить `user` в БД с `walletAddress` и `encryptedPrivateKey`
- Запросить airdrop (devnet)
- **Вернуть:** `{ userId, walletAddress }`

#### `POST /auth/login`

- **Body:** `{ walletAddress }`
- Найти `user` в БД по `walletAddress`
- Если не найден → 404
- Создать JWT token: `jwt.sign({ userId, walletAddress }, SECRET, { expiresIn: '7d' })`
- **Вернуть:** `{ token, user }`

#### `GET /auth/me`

- **Header:** `Authorization Bearer token`
- Распарсить JWT
- Получить `user` из БД
- **Вернуть:** `{ user }`

### 6.2. Middleware `authenticateToken`

- Проверить наличие токена в headers
- Верифицировать JWT
- Добавить `req.user = decodedUser`
- Если невалиден → 401

---

## 7. Deals API

### 7.1. Создать `routes/deals.routes.ts`

#### `POST /deals`

- **Middleware:** `authenticateToken`
- **Body:** `{ freelancerWallet, arbiterWallet, amount, fee, deadline, title, description }`
- Валидация входных данных
- Генерация уникального `dealId`
- Сохранение в БД со статусом `Pending`
- Получить `clientKeypair` из БД
- Вызвать `createDealOnChain()`
- Обновить `deal` в БД: `dealPda`, `status = Draft`
- Сохранить `transaction` в БД
- **Вернуть:** `{ dealId, dealPda, signature }`

#### `POST /deals/:id/fund`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = client` сделки
- Проверка: статус = `Draft`
- Получить `clientKeypair`
- Вызвать `fundDealOnChain()`
- Обновить `deal`: `status = Funded`
- Сохранить `transaction`
- **Вернуть:** `{ signature }`

#### `POST /deals/:id/accept`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = freelancer` сделки
- Проверка: статус = `Funded`
- Получить `freelancerKeypair`
- Вызвать `acceptDealOnChain()`
- Обновить `deal`: `status = InProgress`
- **Вернуть:** `{ signature }`

#### `POST /deals/:id/reject`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = freelancer`
- Проверка: статус = `Funded`
- Получить `freelancerKeypair`
- Вызвать `rejectDealOnChain()`
- Обновить `deal`: `status = Cancelled`
- **Вернуть:** `{ signature }`

#### `POST /deals/:id/complete`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = client`
- Проверка: статус = `InProgress`
- Получить `clientKeypair`
- Получить `freelancerPubkey`, `platformFeePubkey`
- Вызвать `completeDealOnChain()`
- Обновить `deal`: `status = Completed`
- **Вернуть:** `{ signature }`

#### `POST /deals/:id/cancel`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = client`
- Проверка: статус = `Draft` ИЛИ (`Funded` + deadline истек)
- Получить `clientKeypair`
- Вызвать `cancelDealOnChain()`
- Обновить `deal`: `status = Cancelled`
- **Вернуть:** `{ signature }`

#### `GET /deals`

- **Middleware:** `authenticateToken`
- **Query params:** `?status=...`, `?role=...` (client/freelancer)
- Фильтрация `deals` из БД по текущему `user`
- **Вернуть:** `{ deals: [...] }`

#### `GET /deals/:id`

- **Middleware:** `authenticateToken`
- Проверка: `user` участвует в этой сделке
- Получить `deal` из БД с `includes` (client, freelancer, arbiter, disputes)
- Получить данные из блокчейна (для синхронизации)
- **Вернуть:** `{ deal }`

---

## 8. Disputes API

### 8.1. Создать `routes/disputes.routes.ts`

#### `POST /deals/:dealId/disputes`

- **Middleware:** `authenticateToken`
- **Body:** `{ reason }`
- Проверка: `user = client` ИЛИ `freelancer`
- Проверка: статус = `Funded` ИЛИ `InProgress`
- Хеширование `reason`: `crypto.createHash('sha256').update(reason).digest()`
- Получить `initiatorKeypair`
- Вызвать `openDisputeOnChain()`
- Создать `Dispute` в БД
- Обновить `deal`: `status = InDispute`
- **Вернуть:** `{ disputeId, signature }`

#### `POST /disputes/:id/resolve`

- **Middleware:** `authenticateToken`
- **Body:** `{ fundsToClient, fundsToFreelancer }`
- Проверка: `user = arbiter` сделки
- Проверка: `dispute.resolved = false`
- Валидация: сумма не превышает `amount`
- Получить `arbiterKeypair`
- Вызвать `resolveDisputeOnChain()`
- Обновить `Dispute`: `resolved = true`, `fundsToClient`, `fundsToFreelancer`
- Обновить `deal`: `status = Resolved`
- **Вернуть:** `{ signature }`

#### `GET /disputes/:id`

- **Middleware:** `authenticateToken`
- Проверка: `user` участвует в сделке
- Получить `dispute` из БД
- **Вернуть:** `{ dispute }`

---

## 9. Arbiters API

### 9.1. Создать `routes/arbiters.routes.ts`

#### `GET /arbiters`

- Получить всех `users` с `role = ARBITER` из БД
- **Вернуть:** `{ arbiters: [...] }`

#### `POST /arbiters` (admin only)

- **Body:** `{ walletAddress }`
- Обновить `user`: `role = ARBITER`
- **Вернуть:** `{ arbiter }`

---

## 10. Users API

### 10.1. Создать `routes/users.routes.ts`

#### `GET /users/:walletAddress`

- **Middleware:** `authenticateToken`
- Получить `user` из БД
- **Вернуть:** `{ user }` (БЕЗ `encryptedPrivateKey`!)

#### `PUT /users/:walletAddress`

- **Middleware:** `authenticateToken`
- Проверка: текущий `user = :walletAddress`
- **Body:** `{ name?, email? }`
- Обновить `user` в БД
- **Вернуть:** `{ user }`

#### `GET /users/:walletAddress/balance`

- Получить `publicKey`
- `connection.getBalance(publicKey)`
- **Вернуть:** `{ balance }` (в lamports и SOL)

---

## 11. Transactions API

### 11.1. Создать `routes/transactions.routes.ts`

#### `GET /transactions/:signature`

- Получить `transaction` из БД
- Получить статус из блокчейна: `connection.getSignatureStatus(signature)`
- **Вернуть:** `{ transaction, onchainStatus }`

#### `GET /deals/:dealId/transactions`

- **Middleware:** `authenticateToken`
- Получить все `transactions` для `dealId`
- **Вернуть:** `{ transactions: [...] }`

---

## 12. Утилиты

### 12.1. Создать `utils/validators.ts`

- `isValidSolanaAddress(address: string)`: проверка через `PublicKey`
- `isValidAmount(amount: number)`: `> 0`
- `isValidFee(fee: number)`: `0-10000`
- `isValidDeadline(deadline: Date)`: в будущем

### 12.2. Создать `utils/errors.ts`

#### Кастомные классы ошибок:

- `ValidationError`
- `UnauthorizedError`
- `NotFoundError`
- `BlockchainError`

### 12.3. Error handling middleware

В `middleware/error-handler.ts`:

- Ловить все ошибки
- Возвращать правильные HTTP статусы

---

## 13. Конфигурация

### 13.1. Создать `.env` файл

```env
PORT=3000
DATABASE_URL=postgresql://...
SOLANA_RPC_URL=https://api.devnet.solana.com
PROGRAM_ID=...программный ID...
ENCRYPTION_KEY=...32-byte ключ для шифрования...
JWT_SECRET=...секрет для JWT...
PLATFORM_FEE_WALLET=...адрес для комиссий...
```

### 13.2. Создать `src/config/index.ts`

- Экспорт всех env переменных
- Валидация наличия обязательных переменных

---

## 14. Запуск

### 14.1. Настроить `package.json` scripts

```json
{
  "scripts": {
    "dev": "ts-node src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  }
}
```

### 14.2. Создать `src/index.ts`

- Импорт express, routes
- Настройка middleware (cors, json)
- Подключение routes
- Error handler
- Запуск event listener
- `app.listen(PORT)`

### 14.3. Тестовый запуск

- `npm run dev`
- Проверить подключение к БД
- Проверить подключение к Solana RPC

---

## 15. Документация

### 15.1. Установить Swagger

```bash
npm install swagger-ui-express swagger-jsdoc
npm install @types/swagger-ui-express --save-dev
```

### 15.2. Настроить Swagger

- Создать `src/swagger.ts`
- Описать все endpoints с параметрами
- Подключить в `index.ts`: `/api-docs`

### 15.3. Создать README.md

- Описание API
- Инструкция по установке
- Примеры запросов
- Переменные окружения

---

# 👨‍💻 ЗАДАЧИ ДЛЯ FRONTEND РАЗРАБОТЧИКА (React + TypeScript)

## 1. Подготовка окружения

### 1.1. Создать React проект

```bash
npx create-react-app escrow-frontend --template typescript
cd escrow-frontend
```

### 1.2. Установить зависимости

```bash
npm install axios
npm install react-router-dom
npm install @types/react-router-dom --save-dev
npm install react-query  # для кэширования запросов
npm install zustand  # state management
npm install react-hook-form  # формы
npm install yup @hookform/resolvers  # валидация
npm install date-fns  # работа с датами
npm install react-toastify  # уведомления
```

### 1.3. Установить UI библиотеку

**Вариант 1 (Material-UI):**

```bash
npm install @mui/material @emotion/react @emotion/styled @mui/icons-material
```

**Вариант 2 (Ant Design):**

```bash
npm install antd
```

**Вариант 3 (Tailwind):**

```bash
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init
```

### 1.4. Настроить структуру проекта

```
src/
├── api/
├── components/
├── pages/
├── hooks/
├── store/
├── types/
├── utils/
└── App.tsx
```

---

## 2. API Integration

### 2.1. Создать `src/api/client.ts`

- Инициализация axios instance
- Base URL: `process.env.REACT_APP_API_URL`
- Interceptor для добавления JWT токена в headers
- Interceptor для обработки ошибок

### 2.2. Создать `src/api/auth.api.ts`

- `register()` → POST /auth/register
- `login(walletAddress)` → POST /auth/login
- `getMe()` → GET /auth/me

### 2.3. Создать `src/api/deals.api.ts`

- `getDeals(filters?)` → GET /deals
- `getDeal(id)` → GET /deals/:id
- `createDeal(data)` → POST /deals
- `fundDeal(id)` → POST /deals/:id/fund
- `acceptDeal(id)` → POST /deals/:id/accept
- `rejectDeal(id)` → POST /deals/:id/reject
- `completeDeal(id)` → POST /deals/:id/complete
- `cancelDeal(id)` → POST /deals/:id/cancel

### 2.4. Создать `src/api/disputes.api.ts`

- `openDispute(dealId, reason)` → POST /deals/:dealId/disputes
- `resolveDispute(disputeId, data)` → POST /disputes/:disputeId/resolve
- `getDispute(id)` → GET /disputes/:id

### 2.5. Создать `src/api/arbiters.api.ts`

- `getArbiters()` → GET /arbiters

### 2.6. Создать `src/api/users.api.ts`

- `getUser(walletAddress)` → GET /users/:walletAddress
- `updateUser(walletAddress, data)` → PUT /users/:walletAddress
- `getUserBalance(walletAddress)` → GET /users/:walletAddress/balance

---

## 3. Types

### 3.1. Создать `src/types/deal.types.ts`

#### Interface `Deal`:

- `id`, `dealIdBlockchain`, `dealPda`
- `client`, `freelancer`, `arbiter` (User objects)
- `amount`, `fee`
- `status` (enum)
- `deadline`
- `title`, `description`
- `createdAt`, `updatedAt`

### 3.2. Создать `src/types/user.types.ts`

#### Interface `User`:

- `id`, `walletAddress`
- `role`, `name`, `email`
- `createdAt`

### 3.3. Создать `src/types/dispute.types.ts`

#### Interface `Dispute`:

- `id`, `dealId`
- `initiator` (User)
- `reason`
- `fundsToClient`, `fundsToFreelancer`
- `resolved`
- `createdAt`, `resolvedAt`

### 3.4. Создать `src/types/transaction.types.ts`

#### Interface `Transaction`:

- `id`, `signature`
- `type`, `status`
- `blockTime`, `slot`

---

## 4. State Management

### 4.1. Создать `src/store/auth.store.ts` (Zustand)

#### State:

- `user` (User | null)
- `token` (string | null)
- `isAuthenticated` (boolean)

#### Actions:

- `login(token, user)`
- `logout()`
- `updateUser(user)`

### 4.2. Создать `src/store/deals.store.ts`

#### State:

- `deals` (Deal[])
- `selectedDeal` (Deal | null)
- `filters` (status, role)

#### Actions:

- `setDeals(deals)`
- `selectDeal(deal)`
- `updateDeal(id, updates)`
- `setFilters(filters)`

### 4.3. Создать `src/store/ui.store.ts`

#### State:

- `loading` (boolean)
- `modal` (name, open, data)

#### Actions:

- `setLoading(loading)`
- `openModal(name, data)`
- `closeModal()`

---

## 5. Hooks

### 5.1. Создать `src/hooks/useAuth.ts`

- Wrapper для auth store
- `login()`, `logout()`, `register()`
- Сохранение token в localStorage
- Автологин при монтировании

### 5.2. Создать `src/hooks/useDeals.ts`

- React Query wrapper для deals API
- `useDeals(filters)` → запрос списка
- `useDeal(id)` → запрос одной сделки
- `useCreateDeal()` → мутация
- `useFundDeal()` → мутация
- И т.д. для всех операций

### 5.3. Создать `src/hooks/useDisputes.ts`

- `useOpenDispute()`
- `useResolveDispute()`

### 5.4. Создать `src/hooks/useArbiters.ts`

- `useArbiters()` → список арбитров

---

## 6. Routing

### 6.1. Настроить роутинг в `src/App.tsx`

- Импорт `BrowserRouter`, `Routes`, `Route`
- **Публичные роуты:**
  - `/` → LandingPage
  - `/register` → RegisterPage
  - `/login` → LoginPage
- **Приватные роуты (Protected):**
  - `/dashboard` → DashboardPage
  - `/deals` → DealsListPage
  - `/deals/create` → CreateDealPage
  - `/deals/:id` → DealDetailsPage
  - `/profile` → ProfilePage

### 6.2. Создать `src/components/ProtectedRoute.tsx`

- Проверка `isAuthenticated`
- Если нет → redirect на `/login`
- Если да → рендер children

---

## 7. Components - Layout

### 7.1. Создать `src/components/Layout/Header.tsx`

- Logo
- Navigation links (Dashboard, Deals, Profile)
- Wallet address (сокращенный): `Gv...Xy`
- Balance (в SOL)
- Logout button

### 7.2. Создать `src/components/Layout/Sidebar.tsx`

- Навигация:
  - Dashboard
  - My Deals
  - Create Deal
  - Profile
- Активный роут подсвечивать

### 7.3. Создать `src/components/Layout/Footer.tsx`

- Copyright
- Links (Terms, Privacy)

### 7.4. Создать `src/components/Layout/MainLayout.tsx`

- Wrapper: Header + Sidebar + Content + Footer

---

## 8. Components - Auth

### 8.1. Создать `src/components/Auth/RegisterForm.tsx`

- Поля: `name` (optional), `email` (optional)
- Button "Create Wallet"
- При клике → вызов API `register`
- Показать сгенерированный `walletAddress`
- Уведомление: "Wallet created! Airdrop requested."
- Auto login после регистрации

### 8.2. Создать `src/components/Auth/LoginForm.tsx`

- Поле: `walletAddress`
- Button "Login"
- Валидация: валидный Solana адрес
- При успехе → redirect на `/dashboard`

---

## 9. Components - Deals

### 9.1. Создать `src/components/Deals/DealCard.tsx`

- **Props:** `deal`
- **Отображение:**
  - Title
  - Amount (SOL)
  - Status badge
  - Deadline
  - Participants (client, freelancer, arbiter - короткие адреса)
  - Button "View Details"

### 9.2. Создать `src/components/Deals/DealStatusBadge.tsx`

- **Props:** `status`
- **Цвета по статусам:**
  - `Draft` → серый
  - `Funded` → синий
  - `InProgress` → желтый
  - `Completed` → зеленый
  - `InDispute` → красный
  - `Resolved` → зеленый
  - `Cancelled` → серый

### 9.3. Создать `src/components/Deals/DealsList.tsx`

- **Props:** `deals`, `loading`
- Map через `deals` → `DealCard`
- Если пусто → `EmptyState` "No deals found"
- Loading spinner

### 9.4. Создать `src/components/Deals/DealsFilters.tsx`

- Dropdown: Filter by status
- Radio buttons: My role (Client / Freelancer / All)
- Button "Apply"
- Обновление `filters` в store

### 9.5. Создать `src/components/Deals/CreateDealForm.tsx`

- `react-hook-form`
- **Поля:**
  - Title (string, required)
  - Description (textarea)
  - Freelancer Wallet (string, required, validation)
  - Arbiter (dropdown, список из API)
  - Amount (number, required, > 0)
  - Fee (number, 0-100%, default 5%)
  - Deadline (datepicker, required, в будущем)
- Button "Create Deal"
- При submit → вызов API `createDeal`
- При успехе → redirect на `/deals/:id`
- Toast уведомление

### 9.6. Создать `src/components/Deals/DealDetails.tsx`

- **Props:** `deal`
- **Секции:**
  - Header: title, status badge
  - Info card:
    - Amount, Fee
    - Deadline
    - Created at
  - Participants card:
    - Client (адрес, имя если есть)
    - Freelancer
    - Arbiter
  - Description
  - Actions buttons (зависят от роли и статуса)

### 9.7. Создать `src/components/Deals/DealTimeline.tsx`

- **Props:** `deal`
- Визуальная timeline:
  - `Draft` → `Funded` → `InProgress` → `Completed`
  - Текущий статус подсветить
  - Пройденные - зеленая галочка

### 9.8. Создать `src/components/Deals/DealActions.tsx`

- **Props:** `deal`, `userRole`
- **Логика отображения кнопок:**
  - **Client + Draft**: "Fund Deal", "Cancel"
  - **Client + Funded**: "Cancel" (если deadline истек)
  - **Client + InProgress**: "Complete Deal", "Open Dispute"
  - **Freelancer + Funded**: "Accept", "Reject"
  - **Freelancer + InProgress**: "Open Dispute"
  - **Arbiter + InDispute**: "Resolve Dispute"
- Каждая кнопка → вызов соответствующего API
- Confirmation dialog перед действием
- Loading state на кнопках

### 9.9. Создать `src/components/Deals/FundDealButton.tsx`

- **Props:** `dealId`, `amount`
- Button "Fund Deal ({amount} SOL)"
- Confirmation dialog
- При клике → API `fundDeal`
- Toast: "Deal funded successfully!"
- Refresh deal data

### 9.10. Создать `src/components/Deals/AcceptDealButton.tsx`

- Аналогично `FundDealButton`
- API `acceptDeal`

### 9.11. Создать `src/components/Deals/CompleteDealButton.tsx`

- Confirmation: "Are you sure the work is completed?"
- API `completeDeal`
- Toast: "Deal completed! Funds sent to freelancer."

### 9.12. Создать `src/components/Deals/CancelDealButton.tsx`

- Проверка условий (статус, deadline)
- API `cancelDeal`
- Toast: "Deal cancelled. Funds returned."

---

## 10. Components - Disputes

### 10.1. Создать `src/components/Disputes/OpenDisputeButton.tsx`

- **Props:** `dealId`
- Button "Open Dispute"
- Modal с полем "Reason" (textarea)
- Button "Submit Dispute"
- API `openDispute`
- Toast: "Dispute opened. Arbiter will review."

### 10.2. Создать `src/components/Disputes/DisputeCard.tsx`

- **Props:** `dispute`
- **Отображение:**
  - Initiator
  - Reason
  - Status (Pending / Resolved)
  - Created at
  - Если resolved: funds distribution

### 10.3. Создать `src/components/Disputes/ResolveDisputeForm.tsx`

- **Props:** `dispute`, `dealAmount`
- Только для арбитра
- **Поля:**
  - Funds to Client (number, slider 0-100%)
  - Funds to Freelancer (number, slider 0-100%)
  - Validation: сумма не > `dealAmount`
- Button "Resolve Dispute"
- API `resolveDispute`
- Toast: "Dispute resolved. Funds distributed."

---

## 11. Components - Common

### 11.1. Создать `src/components/Common/LoadingSpinner.tsx`

- Centered spinner (CSS или из UI lib)

### 11.2. Создать `src/components/Common/EmptyState.tsx`

- **Props:** `title`, `description`, `actionButton?`
- Icon + текст "No data"

### 11.3. Создать `src/components/Common/ConfirmDialog.tsx`

- **Props:** `open`, `title`, `message`, `onConfirm`, `onCancel`
- Modal с кнопками Yes/No

### 11.4. Создать `src/components/Common/ErrorBoundary.tsx`

- React Error Boundary
- При ошибке показать fallback UI

### 11.5. Создать `src/components/Common/UserAvatar.tsx`

- **Props:** `walletAddress`, `size?`
- Генерация аватара (Jazzicon или первые буквы адреса)

### 11.6. Создать `src/components/Common/WalletAddressDisplay.tsx`

- **Props:** `address`, `truncate?`
- Отображение: `Gv...Xy`
- Button "Copy" рядом
- При клике → скопировать в clipboard
- Toast: "Address copied!"

### 11.7. Создать `src/components/Common/AmountDisplay.tsx`

- **Props:** `lamports`
- Конвертация lamports → SOL
- Отображение: "1.5 SOL"

---

## 12. Pages

### 12.1. Создать `src/pages/LandingPage.tsx`

- **Hero section:**
  - Title: "FreelanceGuard Escrow"
  - Subtitle: "Secure freelance deals on Solana"
  - Button "Get Started" → `/register`
- **Features section:**
  - "Secure payments"
  - "Dispute resolution"
  - "Transparent blockchain"
- How it works section (3 steps)
- CTA: "Create your wallet"

### 12.2. Создать `src/pages/RegisterPage.tsx`

- Render `RegisterForm` component
- Link "Already have wallet? Login"

### 12.3. Создать `src/pages/LoginPage.tsx`

- Render `LoginForm` component
- Link "Don't have wallet? Register"

### 12.4. Создать `src/pages/DashboardPage.tsx`

- **Statistics cards:**
  - Total Deals
  - Active Deals
  - Completed Deals
  - Total Earned (для freelancer) / Spent (для client)
- Recent Deals list (последние 5)
- **Quick actions:**
  - "Create New Deal"
  - "View All Deals"

### 12.5. Создать `src/pages/DealsListPage.tsx`

- Header: "My Deals"
- `DealsFilters` component
- `DealsList` component
- Использовать `useDeals` hook
- Pagination (если много сделок)

### 12.6. Создать `src/pages/CreateDealPage.tsx`

- Header: "Create New Deal"
- `CreateDealForm` component
- Card с инфо: "How escrow works"

### 12.7. Создать `src/pages/DealDetailsPage.tsx`

- Использовать `useDeal(id)` hook
- `DealDetails` component
- `DealTimeline` component
- `DealActions` component
- Если есть спор → `DisputeCard`
- Transactions history list
- Loading state
- Error state (404 если не найдено)

### 12.8. Создать `src/pages/ProfilePage.tsx`

- **User info card:**
  - Wallet address (full + copy)
  - Balance
  - Role
  - Name, Email (editable)
- Form для редактирования
- Button "Update Profile"
- Statistics (deals count, rating)

---

## 13. Utils

### 13.1. Создать `src/utils/formatters.ts`

- `truncateAddress(address, chars=4)` → `Gv...Xy`
- `lamportsToSol(lamports)` → number
- `solToLamports(sol)` → number
- `formatDate(date)` → "Dec 11, 2024"
- `formatRelativeTime(date)` → "2 hours ago"

### 13.2. Создать `src/utils/validators.ts`

- `isValidSolanaAddress(address)` → boolean
- Yup schemas для форм

### 13.3. Создать `src/utils/constants.ts`

- `DEAL_STATUSES` (mapping status → label)
- `STATUS_COLORS` (mapping status → color)
- `LAMPORTS_PER_SOL`

---

## 14. Styling

### 14.1. Создать theme/colors

- Primary, secondary colors
- Status colors (success, warning, error, info)
- Background, text colors

### 14.2. Создать responsive breakpoints

- Mobile: < 768px
- Tablet: 768-1024px
- Desktop: > 1024px

### 14.3. Стилизация компонентов

- Все компоненты должны быть responsive
- Consistent spacing, typography
- Hover effects на кнопках

---

## 15. Toasts & Notifications

### 15.1. Настроить react-toastify

- В `App.tsx` импорт `ToastContainer`
- Настроить position, theme

### 15.2. Создать `src/utils/toast.ts`

- **Wrappers:**
  - `showSuccessToast(message)`
  - `showErrorToast(message)`
  - `showInfoToast(message)`
  - `showLoadingToast(message)`

### 15.3. Использовать toasts для всех операций

- При успехе API запроса → success toast
- При ошибке → error toast
- Во время загрузки → loading toast (или spinner)

---

## 16. Error Handling

### 16.1. Глобальный обработчик ошибок в axios interceptor

- 401 → logout + redirect на `/login`
- 404 → show error toast
- 500 → show generic error toast
- Network error → "Check your connection"

### 16.2. Error states в компонентах

- Если loading → показать `LoadingSpinner`
- Если error → показать `ErrorState` с кнопкой "Retry"

---

## 17. Testing (optional)

### 17.1. Unit tests для utils

- Jest
- Тесты для formatters, validators

### 17.2. Component tests

- React Testing Library
- Тесты для `DealCard`, `DealStatusBadge`

### 17.3. Integration tests

- Тест флоу: Register → Create Deal → Fund → Accept → Complete

---

## 18. Build & Deploy

### 18.1. Настроить environment variables

- Создать `.env.development`:

```env
REACT_APP_API_URL=http://localhost:3000
```

- Создать `.env.production`:

```env
REACT_APP_API_URL=https://api.yourapp.com
```

### 18.2. Build production

```bash
npm run build
```

- Проверить build папку

### 18.3. Deploy на Vercel/Netlify

- Подключить GitHub repo
- Настроить env variables
- Deploy

### 18.4. Documentation

Создать `README.md`:

- Описание проекта
- Инструкция по установке
- Available scripts
- Env variables
- Project structure

### 18.5. Storybook (optional)

```bash
npx sb init
```

- Stories для UI компонентов
- Запуск: `npm run storybook`

---

# 🔄 ОБЩИЕ ЗАДАЧИ (Координация между разработчиками)

## 1. Согласовать типы данных

### 1.1. Смарт-контракт → Backend

- Структура Event'ов
- Формат данных для всех событий
- Типы статусов сделок

### 1.2. Backend → Frontend

- API response schemas
- Единый формат ошибок
- Типы для всех endpoints

### 1.3. Shared types

- Создать shared types (если возможно)
- Использовать единые enum'ы для статусов
- Согласовать форматы дат и чисел

---

## 2. Тестирование интеграции

### 2.1. Деплой смарт-контракта

- Смарт-контракт разработчик деплоит на devnet
- Передает Program ID и IDL бэкенду

### 2.2. Настройка бэкенда

- Бэкенд настраивает интеграцию с Program ID
- Загружает IDL файл
- Тестирует подключение к Solana RPC

### 2.3. Тестирование фронтенда

- Фронтенд тестирует через бэкенд API
- Проверка всех endpoints
- Валидация форм и данных

---

## 3. End-to-End testing

### 3.1. Полный флоу

1. Создание пользователя через фронтенд
2. Создание сделки
3. Финансирование
4. Принятие фрилансером
5. Завершение
6. Проверка балансов

### 3.2. Проверка данных

- Синхронизация между блокчейном и БД
- Корректность событий
- Правильность расчетов комиссий

---

## 4. Обработка edge cases

### 4.1. Ошибки транзакций

- Что если транзакция фейлится?
- Retry механизм
- Уведомления пользователю

### 4.2. Проблемы с сетью

- Что если RPC недоступен?
- Fallback RPC endpoints
- Graceful degradation

### 4.3. Недостаток средств

- Что если недостаточно SOL?
- Проверка баланса перед транзакцией
- Информативные сообщения об ошибках

---

## 5. Настройка мониторинга

### 5.1. Backend мониторинг

- Логирование всех blockchain операций
- Трекинг транзакций
- Мониторинг ошибок

### 5.2. Frontend мониторинг

- Sentry для ошибок
- Трекинг производительности
- Аналитика пользовательских действий

### 5.3. Alerts

- Alerts при критичных ошибках
- Уведомления о проблемах с RPC
- Мониторинг балансов кошельков
