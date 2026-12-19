# Load test: 2000 players

Сценарій (`load/match.js`):

1. 2000 VU заходять у гру через `POST /api/join` (join-и розтягнуті на 60 с).
2. Кожен відкриває сокет Socket.IO (`/api/socket.io`, websocket) з cookie гравця і сидить у лоббі.
3. Сервер сам розсилає стан на кожній зміні фази; коли приходить питання, VU відповідає
   через `ANSWER_START_MS + random(ANSWER_SPREAD_MS)` (за замовчуванням 1–5 с) подією `answer` з ack.
4. Коли приходить кінець гри, VU закриває сокет.

k6 не має клієнта Socket.IO, тому скрипт говорить його протоколом напряму поверх
`k6/ws`: `40` — підключення, `42[...]` — подія, `42<id>[...]`/`43<id>[...]` — подія з ack,
`2`/`3` — heartbeat.

## Що потрібно

- Docker Desktop з PocketBase
- API на `http://127.0.0.1:3000`
- k6 у PATH. У цій машині він є тут:
  `C:\Program Files\k6\k6.exe`

## Запуск

Відкрийте два термінали в корені репозиторію.

Термінал 1 — PocketBase:

```powershell
npm run pb:up
```

Термінал 2 — API:

```powershell
npm run dev:api
```

Перевірка API:

```powershell
Invoke-RestMethod http://127.0.0.1:3000/api/health
```

Далі в будь-якому терміналі з кореня репозиторію створіть нову гру:

```powershell
npm run seed:load
```

Seeder створює нову гру, 20 питань і файл `load/game.js`. За замовчуванням
гра стартує через 120 с. Після цього одразу запускайте k6:

```powershell
k6 run load/match.js
```

Якщо `k6` не знаходиться в PATH:

```powershell
& "C:\Program Files\k6\k6.exe" run load/match.js
```

Не запускайте k6 через 1–2 хвилини після seeder: VU можуть не встигнути
зайти в лоббі до старту. Якщо потрібно більше часу, збільште lead:

```powershell
$env:LOAD_LEAD_SECONDS=180
npm run seed:load
k6 run load/match.js
```

## Налаштування

Усі параметри задаються через env-змінні PowerShell:

```powershell
$env:VUS=2000
$env:JOIN_SPREAD_MS=60000
$env:ANSWER_START_MS=1000
$env:ANSWER_SPREAD_MS=4000
$env:LOAD_QUESTIONS=20
$env:LOAD_LEAD_SECONDS=120
npm run seed:load
k6 run load/match.js
```

Основні параметри:

| Змінна | За замовчуванням | Значення |
| --- | ---: | --- |
| `VUS` | `2000` | кількість віртуальних гравців |
| `JOIN_SPREAD_MS` | `60000` | за скільки мс розтягнути join-и |
| `ANSWER_START_MS` | `1000` | пауза після приходу питання перед відповіддю |
| `ANSWER_SPREAD_MS` | `4000` | розкид часу відповіді (2000 гравців за 4 с ≈ 500 відповідей/с) |
| `LOAD_QUESTIONS` | `20` | кількість питань у новій грі |
| `LOAD_LEAD_SECONDS` | `120` | скільки секунд від seeder до старту гри (не більше 180: раніше за 3 хв до старту вхід закритий, `403 not_open_yet`) |
| `LOAD_CODE` | випадковий | явний join-код нової гри |
| `BASE_URL` | `http://127.0.0.1:3000` | адреса API (на VPS — `https://домен`) |
| `ORIGIN` | `http://localhost:5173` | заголовок `Origin` сокета; має збігатися з `WEB_ORIGIN` API (на VPS — `https://домен`) |
| `RESULTS_FILE` | `load/results.json` | куди k6 збереже повний summary |

На VPS через Caddy:

```powershell
$env:BASE_URL="https://quiz.example.com"
$env:ORIGIN="https://quiz.example.com"
k6 run load/match.js
```

## Що саме пише в базу

Під час питання — нічого: відповіді лежать у пам'яті API. Коли питання закривається,
API рахує бали і пише всі відповіді раунду в `answers` batch-ами по 500 (2000 відповідей =
4 запити до PocketBase замість 2000). Бали гравців пишуться в `participants.score` один раз,
у кінці гри, теж batch-ами. Для ліміту 500 потрібна міграція
`1796400000_raise_batch_limits.js` (перезапустіть PocketBase після деплою).

## Результати

k6 друкує короткий summary у консоль і пише повний звіт у
`load/results.json`.

Ключові метрики:

- `joins_ok` — скільки join-ів пройшло;
- `questions_seen` — скільки питань дійшло до гравців (має бути `VUS × питань`);
- `answers_ok` — скільки відповідей сервер прийняв (ack `{ ok: true }`);
- `join_latency` — затримка `POST /api/join`;
- `answer_latency` — від відправки відповіді до ack сервера;
- `question_delivery` — через скільки мс після того, як сервер зібрав стан питання,
  воно дійшло до гравця (розсилка на всі сокети). Потребує синхронних годинників
  k6-машини і сервера (NTP) або запуску k6 на самому сервері.

Пороги тесту:

- `join_success > 99%`, `socket_connected > 99%`, `answer_success > 99%`
- `join_latency p95 < 5 с`
- `answer_latency p95 < 1 с`, `p99 < 2 с`
- `question_delivery p95 < 1 с`

Для орієнтиру: локально (k6 і API на одному MacBook) 2000 гравців × 4 питання —
8000/8000 відповідей, `answer_latency` p95 ≈ 1 мс, `question_delivery` p95 ≈ 145 мс.

## Часті помилки

- `Only Xs until game start...` — k6 запущено занадто пізно. Запустіть
  `npm run seed:load` знову і одразу після нього k6.
- `k6 : The term 'k6' is not recognized` — використайте повний шлях
  `C:\Program Files\k6\k6.exe` або перезапустіть термінал після оновлення PATH.
- `socket_connected` < 100% і в консолі `refused: 44{"message":"no_session"...}` — join не
  пройшов або cookie не дійшов; дивіться `join_success` і логи API.
- Сокет не відкривається зовсім (`socket upgraded` падає) — перевірте `ORIGIN`: він має
  збігатися з `WEB_ORIGIN` API.
- `answer ...: already_answered` — використовується стара гра; запустіть seeder ще раз.
- У логах API `game stats save failed ... club: Cannot be blank` — seeder створює гру без
  клубу, тож статистика для аналітики не пишеться. На сам тест не впливає.
