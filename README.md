# cadolabs.io

Сайт Cadolabs: страницы о компании, вакансии и форма обратной связи.

Стек: React Router 7 (SSR), React 18, SCSS, Cloudflare Workers + Static Assets, KV.

> **Идёт переезд с Cloudflare Pages на Workers (TS-8049).** Домен `cadolabs.io` пока обслуживает Pages-проект
> `cadolabs-io`. После переключения домена этот блок нужно удалить.

## Как это работает

1. Если в `build/client` есть запрошенный файл, Cloudflare отдаёт его сразу, код не запускается.
2. Всё остальное обрабатывает Worker, точка входа - `server.ts`: он рендерит страницы через React Router.

Вакансии читаются из Google-таблицы (лист `Vacancies`, диапазон `A1:Z100`, первая строка - названия полей) и кешируются
в KV (`KVDATA`) на час, поэтому правки в таблице появляются на сайте с задержкой до часа. Форма на `/contacts` дописывает
строку в лист `Feedbacks` той же таблицы.

## Локальный запуск

Нужен Node.js 20 или новее.

```sh
npm ci
cp .dev.vars.example .dev.vars   # заполнить, см. «Переменные»
npm run build
npm start                        # Worker на http://localhost:8788
```

`.dev.vars` не коммитить. KV локально эмулируется. Форма пишет в настоящую таблицу из `GSHEET_ID`.

| Команда | Что делает |
|---|---|
| `npm run dev` | режим разработки (Vite), без Worker'а и переменных из `.dev.vars` |
| `npm run build` | собирает `build/client` и `build/server` |
| `npm start` | запускает собранный сайт в Worker'е |
| `npm run typecheck` | проверка типов |

## Окружения и деплой

Настройки - в `wrangler.jsonc`: прод на верхнем уровне, стейдж в `env.stage`.

| | Стейдж | Прод |
|---|---|---|
| Worker | `cadolabs-io-stage` | `cadolabs-io` |
| Джоба | `deploy-stage` | `deploy-prod` |
| Ветка | любая, кроме `main` | `main` |

Деплой ручной: GitHub → Actions → Deploy to Cloudflare Workers → Run workflow → выбрать ветку. Стейдж один на всех.
В pull request запускается только проверка сборки, без деплоя.

**Откат:** дашборд Worker'а → Deployments → прошлая версия → Rollback.

KV wrangler создаёт сам при первом деплое, поэтому `id` в `wrangler.jsonc` не указан.

## Переменные

### Worker

Cloudflare → Worker → Settings → Variables and Secrets, отдельно для стейджа и прода. Деплой их не стирает (`keep_vars`).

| Переменная | Тип | Для чего |
|---|---|---|
| `GSHEET_ID` | Secret | ID таблицы, из её адреса. Для стейджа лучше копия таблицы |
| `GSHEET_CLIENT_EMAIL` | Secret | сервисный аккаунт Google с правом редактирования таблицы |
| `GSHEET_PRIVATE_KEY` | Secret | ключ сервисного аккаунта, целиком с `BEGIN` и `END` |

### GitHub

Settings → Secrets and variables → Actions.

| Секрет | Джоба |
|---|---|
| `CF_API_TOKEN`, `CF_ACCOUNT_ID` | `deploy-prod` |
| `CF_API_TOKEN_STAGE`, `CF_ACCOUNT_ID_STAGE` | `deploy-stage` |

Права токенов: `Workers Scripts: Edit` и `Workers KV Storage: Edit` на нужный аккаунт.
