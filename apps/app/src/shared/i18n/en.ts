import type { Messages } from "./index";

export const en: Messages = {
  app: {
    name: "Study App",
    sectionHub: "HUB",
  },
  nav: {
    label: "Main navigation",
    home: "Home",
    lang: "Languages",
    learn: "Courses",
    lab: "Lab",
    settings: "Settings",
  },
  common: {
    back: "Back",
    close: "Close",
    open: "Open",
    soon: "Soon",
    about: "About this section",
    minutesShort: "{count} min",
  },
  goal: {
    title: "Today's goal",
    progress: "{done} / {total} min",
  },
  home: {
    title: "Study overview",
    titleShort: "Overview",
    startSession: "Start next session",
    stats: {
      week: "Weekly study time",
      weekShort: "Week",
      weekValue: "{hours} hrs",
      retention: "FSRS retention",
      retentionShort: "FSRS",
      cardsDue: { one: "{count} card due today", other: "{count} cards due today" },
      nodes: "Knowledge nodes",
      nodesShort: "Nodes",
      streak: "Active streak",
      streakValue: { one: "{count} day", other: "{count} days" },
    },
    learningState: "Learning state · what you studied",
    lastDays: "Last 7 days",
    schedule: "Study schedule · today",
    scheduleEmpty: "Nothing scheduled for today",
    scheduleEmptyHint: "Sessions appear once you add words to your vocabulary or start a course.",
    tracks: {
      lang: { title: "English · Cinema & FSRS", empty: "No episodes watched yet." },
      learn: { title: "Courses · Notes & mind maps", empty: "No courses yet." },
      lab: { title: "Electronics · Arduino lab", empty: "No circuits built yet." },
    },
  },
  sections: {
    stageNote: "Arrives in roadmap stage {stage}.",
    lang: {
      title: "Languages & media",
      meta: "Player · vocabulary · FSRS",
      items: {
        catalog: "Catalog of movies, series, anime and YouTube",
        player: "Player with clickable subtitles",
        vocab: "Vocabulary · sentence mining",
        review: "FSRS review",
        downloads: "Offline downloads",
      },
    },
    learn: {
      title: "Courses",
      meta: "Lesson · notes · mind map",
      items: {
        lesson: "Lessons, highlights and notes",
        mindmap: "Progressive mind map",
        mentor: "AI mentor: assessment, plan, mastery check",
        body: "3D body and organ systems",
      },
    },
    lab: {
      title: "Lab",
      meta: "Circuits · Arduino · PCB",
      items: {
        circuit: "Circuit simulator",
        arduino: "Arduino simulator and code",
        pcb: "Gerber PCB viewer",
      },
    },
  },
  settings: {
    title: "Settings",
    meta: "Language · appearance · sync",
    language: {
      section: "Language",
      ui: "Interface language",
      uiHint: "Buttons, menus and labels.",
      translation: "Translation language",
      translationHint: "How words and phrases are translated in the player and vocabulary.",
      translationUk: "Ukrainian",
      translationEn: "English (definitions)",
    },
    appearance: {
      section: "Appearance",
      theme: "Theme",
      dark: "Dark",
      light: "Light",
      system: "System",
    },
    sync: {
      section: "Sync",
      notConfigured: "Not configured",
      hint: "Google Sheets and Drive via Apps Script. Setup arrives in stage 0 (connector).",
    },
    about: {
      section: "About",
      version: "Version {version}",
      platform: "Platform: {platform}",
    },
  },
  dev: {
    title: "UI kit",
    meta: "Primitives and shells",
  },
  notFound: {
    title: "Page not found",
    action: "Go home",
  },
};
