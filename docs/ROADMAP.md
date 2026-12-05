# Роадмап

Кожен етап закінчується робочим додатком на **ПК і Android**, що можна щодня використовувати. Порядок — від «щоденної користі» до «вау-модулів».

## Етап 0 — Фундамент (1–2 тижні)

- [x] Монорепо pnpm: `apps/app` (Tauri v2 + React + Vite), `packages/{ui,core}`; Biome, Vitest, TS strict.
- [x] Двомовний інтерфейс (uk/en) з вибором у налаштуваннях; тема; налаштування зберігаються (`tauri-plugin-store` / localStorage).
- [x] `packages/core`: UUIDv7, HLC (з тестами).
- [x] Tauri-крейт, іконки, capabilities; `cargo check` на Linux.
- [x] Збірка Windows/Linux + `tauri android init`, APK встановлюється на Android 13 (CI-артефакти).
- [x] `packages/ui`: токени, шрифти й іконки локально, `useLayoutClass`, `AppShell` (sidebar / rail / bottom nav), `ScreenShell` (колонки / бічна колонка / свайп-пейджер), `Sheet` (bottom / side), примітиви: Button, IconButton, Chip, Card, MetaLabel, StatTile, ProgressBar, SegmentedControl, Input, Keycap, Skeleton, EmptyState. Вітрина `/dev/ui` замість Storybook.
- [x] `packages/db`, `packages/sync`.
- [x] SQLite (rusqlite / sql.js) + Drizzle + міграції; службові колонки, HLC, `sync_outbox`, репозиторії.
- [x] `services/gas-connector`: `doPost` sync (upsert LWW + append-only + `server_seq`), розгортання через `clasp`; екран налаштувань синхронізації + «Синхронізувати зараз».
- [ ] Перевірити синхронізацію з реальним Apps Script на ПК і Android (CORS-редирект GAS у WebView).
- [x] Навігація «Сьогодні · Курси · Практика · Прогрес», сторінка курсу з вкладками (ADR 0003).
- [ ] Spike: відтворення `.mp4` (локальний, з перемотуванням) і HLS у WebView на Windows, Linux, Android.

## Етап 1 — Мовний плеєр (2–3 тижні) — перша щоденна користь

- [ ] Плеєр: локальні файли, прямі URL (mp4/HLS), YouTube; три layout-и (D / P sticky video + bottom sheet / L immersive).
- [ ] Субтитри: парсер SRT/VTT/ASS, каскад Wyzie → SubDL → OpenSubtitles, зміщення таймінгу.
- [ ] Клікабельні слова, лематизація, фразові дієслова, інспектор слова (Kaikki офлайн + ШІ-переклад у контексті).
- [ ] Жести (свайп повтор/наступна, довгий тап — переклад) і хоткеї; автопауза.
- [ ] Каталог: TMDB/AniList/YouTube-пошук, деталі медіа.

## Етап 2 — Словник і FSRS (2 тижні)

- [ ] «+ В словник»: слово + речення + кадр + таймкод (+ 3-с аудіо).
- [ ] Екран словника (D сітка / P список), фільтри, CEFR-профіль, онбординг-тест рівня.
- [ ] FSRS-сесія (`ts-fsrs`), підсвітка статусів у субтитрах, аналіз серії до перегляду.
- [ ] Головна: розклад, статистика, стрік, ціль дня.

## Етап 3 — Офлайн-медіа (1–2 тижні)

- [ ] ПК: sidecar-и `yt-dlp` + `ffmpeg`, черга завантажень, маніфести.
- [ ] Android: `tauri-plugin-media` (NewPipeExtractor, завантаження + ремукс у WorkManager).
- [ ] Syncthing-каталог `media/`, сканування і зіставлення.

## Етап 4 — Урок, конспект, майндмапа (2 тижні) — ядро для всіх предметів

- [ ] Імпорт уроку (Markdown / веб-сторінка → блоки), читалка, `read_cursor`.
- [ ] Виділення з W3C-якорями, `HighlightActionBar`, нотатки / питання / ШІ.
- [ ] Конспект, синхронізація `.md` через Drive.
- [ ] Майндмапа (Cytoscape): розблокування за читанням, свіжість 1-2-3, повноекранний режим.
- [ ] 3 layout-и: D (3 колонки) / P (пейджер 3 вкладки) / L (2 колонки).

## Етап 5 — ШІ-наставник LearnHarness (1–2 тижні)

- [ ] Вхідна діагностика → план курсу → дерево уроків + вузли мапи.
- [ ] Трекер слабких місць, міні-пояснення, ШІ-демо в пісочниці.
- [ ] Mastery Check (поріг 80%) → статус «Вивчено».

## Етап 6 — Лабораторія електроніки (2 тижні)

- [ ] Пісочниці: CircuitJS1, avr8js + Wokwi elements, Gerber.
- [ ] Мультиметр, Serial Monitor, CodeMirror, компіляція (`arduino-cli` на ПК / онлайн).
- [ ] Практичні завдання з автоперевіркою; тач-режим (snap-to-grid, Перетягувати / Дріт).

## Етап 7 — 3D-тіло (1–2 тижні)

- [ ] Скрипт підготовки GLB із Z-Anatomy (Blender: decimate, стабільні ID, Draco).
- [ ] R3F-вʼюер, X-Ray шари, тап по органу, зафарбовування з `body_progress`.

## Пізніше

- Фонова синхронізація через WorkManager на Android; shadowing із записом голосу; WhisperX-субтитри на ПК; вбудований браузер з оверлеєм субтитрів; світла тема.
