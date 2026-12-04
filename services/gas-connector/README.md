# GAS-конектор синхронізації

Google Apps Script, прив'язаний до вашої Google-таблиці. Пристрої надсилають свої зміни й забирають чужі одним POST-запитом. Протокол — `packages/sync/src/protocol.ts`, логіка злиття — `src/core.ts` (LWW за `rev`, append-only журнали, курсор `server_seq`), обгортка над SpreadsheetApp — `src/gas.ts`.

## Розгортання (один раз, ~10 хвилин)

1. Створіть порожню Google-таблицю (наприклад, «Study App Sync»).
2. **Extensions → Apps Script.** Відкриється прив'язаний проєкт.
3. Зберіть скрипт:

   ```bash
   pnpm --filter @study/gas-connector build
   ```

   Скопіюйте вміст `services/gas-connector/dist/Code.js` у файл `Code.gs` редактора (замініть усе). У **Project Settings** увімкніть «Show "appsscript.json"» і замініть його вмістом `appsscript.json`.
   _Або через clasp:_ `npx @google/clasp login`, створіть `services/gas-connector/.clasp.json` з `{"scriptId": "<ID з Project Settings>", "rootDir": "dist"}` і виконайте `pnpm --filter @study/gas-connector push`. Файли `.clasp*.json` у git не потрапляють.
4. **Project Settings → Script properties → Add property:** `API_KEY` = довгий випадковий рядок, наприклад результат `openssl rand -hex 32`. Не зберігайте його в репозиторії чи нотатках у відкритому вигляді.
5. **Deploy → New deployment → Web app:** Execute as — **Me**, Who has access — **Anyone**. Підтвердіть доступ до таблиці. Скопіюйте URL виду `https://script.google.com/macros/s/…/exec`.
   «Anyone» потрібен, бо застосунок не входить у Google-акаунт; захист — ключ `API_KEY` у тілі запиту.
6. (Необов'язково) **Triggers → Add trigger:** функція `onSheetEdit`, подія «From spreadsheet → On edit». Тоді ручні правки в аркушах доходитимуть до пристроїв.
7. У застосунку: **Налаштування → Синхронізація** — вставте URL і ключ, «Зберегти». Повторіть на кожному пристрої.

Перевірка: відкрийте URL у браузері — має бути `{"ok":true,"service":"study-sync","v":1}`.

## Оновлення скрипта

Після змін у `src/` — знову `build` і вставка (або `push`), потім **Deploy → Manage deployments → Edit → Version: New version**. URL не змінюється.

## Як влаштовані дані

- Аркуш = таблиця (`vocab_word`, `srs_card`, …), рядок 1 — назви колонок, остання службова — `server_seq`. Аркуші, назва яких починається з `_`, ігноруються.
- Усі клітинки текстові: так Sheets не перетворює «1984» на число, а «2024-01-01» на дату. Типи відновлює застосунок.
- Видалення — `is_deleted = true`, рядки не зникають.
- Колонки нової версії застосунку додаються автоматично.
- Межі: 6 хв на запит, 10 млн клітинок на таблицю. Скрипт читає всі аркуші на кожен запит — для особистого обсягу (десятки тисяч рядків) цього достатньо.

## Розробка

```bash
pnpm vitest run --project gas-connector   # core.test.ts + e2e.test.ts (два пристрої через конектор)
pnpm --filter @study/gas-connector build
```
