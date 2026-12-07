# Safa / Сафа / صفا

CRM для установки и обслуживания фильтров воды: клиенты и дома, аппараты, график замен, кабинеты мастеров, склад, оптовые продажи, финансы и переписки. Интерфейс на русском и арабском, адаптирован для компьютера и телефона.

## Публичные исходники

Включены исходный код приложения, API, интеграции, миграции схемы, тесты и инструкции. Данные работающей CRM, сообщения, счета, серверные ключи и локальные резервные копии не включены. Контакты в историческом скрипте `lib/data-cleanup.ts` заменены тестовыми значениями; этот скрипт нужно настроить и проверить перед использованием с собственной базой.

Это отдельный публичный снимок проекта. Привязка к рабочему Sites-проекту удалена из `.openai/hosting.json`; публикация репозитория не меняет доступ к работающей CRM. История рабочего репозитория не перенесена, поскольку содержала персональные данные.

## Запуск

Нужен Node.js 24 и npm.

```sh
npm ci
npm run dev
```

Локальный адрес: `http://localhost:5173`. Для хранения данных требуется локальная база D1 с миграцией из `drizzle/0000_bored_johnny_storm.sql`. D1 и R2 используются через Cloudflare Worker; production-авторизация интегрирована с ChatGPT Sites. Для отдельного хостинга настройте авторизацию и инфраструктуру своего окружения.

```sh
npx tsc --noEmit
node --experimental-strip-types --test tests/model.test.mjs tests/device-choice.test.mjs tests/work-services.test.mjs
npm run build
```

API-тесты требуют запущенного локального сервера и изменяют только тестовые данные. WhatsApp требует собственного подключения Meta Business Platform; см. `integrations/whatsapp-relay/README.md` и `docs/whatsapp-receipts.md`.

## Публикация на Cloudflare

Safa публикуется через Cloudflare Workers Builds: Worker `safa` подключён к этому репозиторию, и каждый push в `main` собирает и выкладывает приложение.

Настройки Worker → Settings → Build:

- Build command: `npm run build`
- Deploy command: `npx wrangler d1 migrations apply safa-db --remote --config dist/server/wrangler.json && npx wrangler deploy --config dist/server/wrangler.json`
- Build variables: `SAFA_D1_DATABASE_ID` (ID базы D1 `safa-db`), `SAFA_D1_DATABASE_NAME=safa-db`

Секрет Worker `APP_PASSWORD` включает вход по общему паролю вместо ChatGPT (`worker/password-auth.ts`). Хранилище R2 в этой публикации не подключается: без него не работают вложения WhatsApp и кэш PDF-чеков.

## Документация

Подробности функций и этапов разработки сохранены в [документации проекта](docs/project-notes.md). Некоторые разделы описывают ранние версии; актуальное поведение определяется текущим кодом.
