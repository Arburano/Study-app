/**
 * Еталонний словник інтерфейсу. Його форма задає тип `Messages` для всіх інших мов.
 * Новий рядок = ключ тут і в en.ts. Параметри — `{name}`; множина — об'єкт із формами.
 */
export const uk = {
  app: {
    name: "Study App",
    sectionHub: "ХАБ",
  },
  nav: {
    label: "Головна навігація",
    home: "Головна",
    lang: "Мови",
    learn: "Курси",
    lab: "Лаб",
    settings: "Налаштування",
  },
  common: {
    back: "Назад",
    close: "Закрити",
    open: "Відкрити",
    soon: "Скоро",
    about: "Про розділ",
    minutesShort: "{count} хв",
  },
  goal: {
    title: "Ціль дня",
    progress: "{done} / {total} хв",
  },
  home: {
    title: "Огляд навчання",
    titleShort: "Огляд",
    startSession: "Почати наступну сесію",
    stats: {
      week: "Час за тиждень",
      weekShort: "Тиждень",
      weekValue: "{hours} год",
      retention: "Утримання FSRS",
      retentionShort: "FSRS",
      cardsDue: {
        one: "{count} картка на сьогодні",
        few: "{count} картки на сьогодні",
        many: "{count} карток на сьогодні",
        other: "{count} картки на сьогодні",
      },
      nodes: "Вузли знань",
      nodesShort: "Вузли",
      streak: "Серія",
      streakValue: {
        one: "{count} день",
        few: "{count} дні",
        many: "{count} днів",
        other: "{count} дня",
      },
    },
    learningState: "Стан навчання · що вивчали",
    lastDays: "Останні 7 днів",
    schedule: "Розклад · сьогодні",
    scheduleEmpty: "На сьогодні нічого не заплановано",
    scheduleEmptyHint: "Сесії з'являться, коли ви додасте слова в словник або почнете курс.",
    tracks: {
      lang: { title: "Англійська · Кіно та FSRS", empty: "Ще не переглянуто жодної серії." },
      learn: { title: "Курси · Конспекти та майндмапи", empty: "Курсів поки немає." },
      lab: { title: "Електроніка · Arduino-лабораторія", empty: "Жодної схеми ще не зібрано." },
    },
  },
  sections: {
    stageNote: "З'явиться на етапі {stage} роадмапу.",
    lang: {
      title: "Мови та медіа",
      meta: "Плеєр · словник · FSRS",
      items: {
        catalog: "Каталог фільмів, серіалів, аніме та YouTube",
        player: "Плеєр із клікабельними субтитрами",
        vocab: "Словник · Sentence Mining",
        review: "Повторення FSRS",
        downloads: "Завантаження для офлайну",
      },
    },
    learn: {
      title: "Курси",
      meta: "Урок · конспект · майндмапа",
      items: {
        lesson: "Урок, виділення та нотатки",
        mindmap: "Прогресивна майндмапа",
        mentor: "ШІ-наставник: діагностика, план, контроль",
        body: "3D-тіло та системи організму",
      },
    },
    lab: {
      title: "Лабораторія",
      meta: "Схеми · Arduino · PCB",
      items: {
        circuit: "Симулятор схем",
        arduino: "Arduino-симулятор і код",
        pcb: "Перегляд Gerber PCB",
      },
    },
  },
  settings: {
    title: "Налаштування",
    meta: "Мова · вигляд · синхронізація",
    language: {
      section: "Мова",
      ui: "Мова інтерфейсу",
      uiHint: "Кнопки, меню та підписи.",
      translation: "Мова перекладу",
      translationHint: "Переклад слів і фраз у плеєрі та словнику.",
      translationUk: "Українська",
      translationEn: "Англійська (тлумачення)",
    },
    appearance: {
      section: "Вигляд",
      theme: "Тема",
      dark: "Темна",
      light: "Світла",
      system: "Системна",
    },
    sync: {
      section: "Синхронізація",
      notConfigured: "Не налаштовано",
      hint: "Google Sheets і Drive через Apps Script. Налаштування з'явиться на етапі 0 (конектор).",
    },
    about: {
      section: "Про програму",
      version: "Версія {version}",
      platform: "Платформа: {platform}",
    },
  },
  dev: {
    title: "UI-кіт",
    meta: "Примітиви та оболонки",
  },
  notFound: {
    title: "Сторінку не знайдено",
    action: "На головну",
  },
} as const;
