# AGENTS.md — Study App

Інструкції для ШІ-агентів (Claude Code, Codex, Cursor тощо), які працюють у цьому репозиторії. Читай цей файл повністю перед будь-якою зміною.

## Що це за проєкт

Персональний навчальний додаток **для ПК (Windows/Linux) і Android 13** з однієї кодової бази, офлайн-перший, із синхронізацією між пристроями раз на годину. Не для сторів — APK ставиться вручну, використовує одна людина.

Модулі: **Мови** (плеєр фільмів/серіалів/аніме/YouTube з клікабельними субтитрами, словник, FSRS) · **Курси** (урок + конспект + прогресивна майндмапа + ШІ-наставник у стилі LearnHarness) · **Лабораторія** (симулятори електроніки та Arduino) · **Здоров'я** (3D-тіло, зафарбовування вивченого).

## Документація — джерело правди

| Що | Де |
|---|---|
| Стек, структура, модель даних, синхронізація, безпека | [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) |
| Дизайн-система, layout-класи, shell-и, жести, хоткеї | [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md) |
| Кожен екран у режимах ПК / телефон вертикально / горизонтально | [`docs/SCREENS.md`](docs/SCREENS.md) |
| Етапи і чекліст | [`docs/ROADMAP.md`](docs/ROADMAP.md) |
| Токени (кольори, шрифти, відступи, радіуси, рух) | [`design/tokens/tokens.css`](design/tokens/tokens.css) |
| Макети (HTML Stitch) і скріншоти | [`design/reference/`](design/reference) |

Якщо твоя зміна суперечить документу — спершу онови документ (або додай ADR у `docs/adr/`) і поясни чому, потім код.

## Стек (коротко)

Tauri v2 (Rust) · React 19 + TypeScript strict + Vite · TanStack Router + Query · Zustand · Tailwind CSS v4 на CSS-змінних токенів · Radix UI + vaul · SQLite (`tauri-plugin-sql`) + Drizzle ORM + FTS5 · hls.js · ts-fsrs · Cytoscape.js · three.js/R3F · CodeMirror 6 · avr8js + @wokwi/elements, CircuitJS1 · Google Apps Script + Sheets/Drive (синхронізація) · Syncthing (відео) · Gemini через абстракцію `AiProvider` · pnpm workspaces · Biome · Vitest · Playwright.

## Структура

```
apps/app/            Tauri-застосунок: src/ (React), src-tauri/ (Rust, міграції, capabilities)
  src/routes/        тонкі маршрути — тільки склеюють фічі
  src/features/      вертикальні модулі: home, catalog, player, word-inspector, vocab, review,
                     downloads, courses, lesson, mindmap, body, lab, sync, settings
  src/platform/      адаптери до Tauri (db, fs, media, sync, secrets) + mock-реалізації
packages/ui          дизайн-система: примітиви, ScreenShell, Sheet, useLayoutClass
packages/core        чиста логіка без React/Tauri: субтитри, токенізація, лематизація,
                     CEFR-аналіз, FSRS, W3C-якорі, розблокування мапи, HLC, bridge-протокол
packages/db          Drizzle-схема, міграції, репозиторії
packages/sync        протокол синхронізації (zod), outbox/pull, LWW
packages/ai          AiProvider, промпти, офлайн-черга, схеми відповідей
packages/media-sources  SourceProvider + вбудовані легальні провайдери, субтитри, TMDB/AniList
sandboxes/*          ізольовані iframe-бандли: circuitjs, avr, gerber, ai-demo
plugins/tauri-plugin-media  Kotlin (Android): NewPipeExtractor, завантаження, WorkManager
services/gas-connector      Google Apps Script конектор (TypeScript + clasp)
```

### Межі залежностей (порушувати не можна)

- `routes → features → packages/* → platform`.
- Фічі **не імпортують одна одну**. Спільне — у `packages/*`.
- `packages/core` — без React, Tauri, DOM-специфіки; 100% покривається unit-тестами.
- Доступ до Tauri API (`@tauri-apps/*`) — **тільки** з `apps/app/src/platform/`. Для кожного адаптера є mock, щоб фронтенд запускався в браузері (`pnpm dev:web`) і в Playwright.
- Сторонній/недовірений код (симулятори, ШІ-демо) — тільки в `sandboxes/` через iframe без `allow-same-origin`, обмін через типізований `postMessage`.

## Правила UI (обов'язково)

1. **Тільки токени.** Жодних сирих hex, px-шрифтів чи `box-shadow` у компонентах. Кольори/шрифти/радіуси — з `tokens.css` через Tailwind-тему.
2. **Колір — лише для навчальних сигналів:** статуси слів (`--c-word-learning` жовтий, `--c-word-unknown` синій + підкреслення), свіжість вузлів мапи 1/2/3, прогрес тіла. Увесь інший UI — монохромний.
3. **Кожен екран — у трьох режимах.** Перед реалізацією екрана відкрий його розділ у `docs/SCREENS.md`. Екран збирається з `ScreenShell` і слотів (`header`, `context`, `primary`, `secondary`, `tertiary`); shell сам розкладає їх для `compact` / `compact-landscape` / `medium` / `expanded`. Не роби окремі «мобільні» копії компонентів.
4. **Структура layout — у JS** (`useLayoutClass`), дрібні стилі — CSS-варіантами (`compact:`, `landscape:`, `expanded:`, `touch:`). Не рендери кілька layout-ів з `display:none`.
5. **Тимчасові панелі** (інспектор слова, деталі вузла/органу) — через `Sheet`: колонка (expanded) → side sheet (medium / landscape) → bottom sheet (compact). Шторка ніколи не перекриває відео повністю.
6. **Дотик:** мін. зона натиску 44px при `pointer: coarse`; кожен жест має видимий кнопковий еквівалент. Хоткеї (`Keycap`) показуються лише при `pointer: fine`.
7. **Безпечні зони:** враховуй `--safe-*` (Android edge-to-edge, виріз камери в landscape).
8. **Мова UI — українська.** Англійська тільки в навчальному контенті. Тексти — у `shared/i18n/uk.ts`, не хардкодом у JSX. Метадані — `MetaLabel` (PT Mono UPPERCASE).
9. **Стани:** кожен екран має `loading` (скелетони), `empty`, `offline`, `error`.
10. **Продуктивність плеєра:** тап по слову → пауза + підсвітка ≤ 100 мс; не ререндерити весь рядок субтитрів на кожен `timeupdate`.

## Правила даних і синхронізації

- Кожна синхронізована таблиця має `id` (UUIDv7), `created_at`, `updated_at`, `rev` (HLC), `device_id`, `is_deleted`. Писати в БД **тільки через репозиторії** `packages/db` — вони оновлюють `rev` і додають рядок у `sync_outbox`.
- Ніколи не видаляй рядки фізично в синхронізованих таблицях — `is_deleted = 1`.
- Append-only таблиці (`srs_review_log`, `assessment_attempt`, `lab_attempt`, `activity_log`) — тільки INSERT.
- Зміна схеми = нова міграція Drizzle + оновлення `docs/ARCHITECTURE.md` §4 + підтримка нової колонки в `services/gas-connector`.
- Курсор синхронізації — `server_seq` від GAS, не час пристрою.
- Довгі тексти (уроки, конспекти) — файли `.md` з YAML front matter; у БД лише посилання + FTS.

## Безпека

- Секрети (ключі GAS, Gemini, TMDB, субтитрів) — тільки системне сховище через `platform/secrets`. Ніколи в коді, SQLite, логах, синхронізації чи комітах. `.env` не комітимо.
- Tauri capabilities — мінімальні; новий дозвіл = коментар, навіщо.
- Зовнішній HTML — через DOMPurify; ШІ-згенерований код — тільки в `sandboxes/ai-demo`.
- **Не додавай у репозиторій скрейпери піратських сайтів.** Вбудовані джерела — локальні файли, прямі URL, YouTube, власні медіасервери. Сторонні провайдери підключаються користувачем як аддони поза репозиторієм.

## Команди

> Проєкт ще не ініціалізований (етап 0 у `docs/ROADMAP.md`). Коли з'являться скрипти, тримай цей розділ актуальним.

```bash
pnpm install
pnpm dev:web          # фронтенд у браузері з mock-платформою
pnpm tauri dev        # десктоп
pnpm tauri android dev
pnpm test             # vitest для всіх пакетів
pnpm e2e -- --trace off
pnpm lint             # biome + tsc --noEmit
cargo clippy --manifest-path apps/app/src-tauri/Cargo.toml -- -D warnings
```

## Як працювати

- Перед кодом: прочитай відповідний розділ `SCREENS.md` / `ARCHITECTURE.md` і подивись скріншот у `design/reference/screenshots/`.
- Невеликі вертикальні зрізи: фіча працює на всіх трьох layout-класах і на mock-платформі, з тестами логіки в `packages/core`.
- UI-зміну перевіряй скріншотами Playwright у трьох в'юпортах: **390×844** (compact), **844×390** (compact-landscape), **1440×900** (expanded).
- Нову залежність додавай лише з причиною; перевіряй ліцензію (особливо датасети: словники, CEFR-списки, 3D-моделі).
- Коміти — англійською, в імперативі (`player: add swipe to repeat cue`). Документацію пиши українською.
- Не вигадуй API бібліотек — перевіряй документацію/типи, особливо для Tauri v2 (API відрізняється від v1).
