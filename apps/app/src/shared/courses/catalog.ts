/**
 * Вбудовані курси. Тимчасово — статичний список; на етапі 4 курси переїдуть у таблицю `course`
 * (свої курси, створені ШІ, з'являтимуться поруч). Структура вкладок однакова для всіх курсів,
 * різниться лише вміст: docs/adr/0003-navigation-courses.md.
 */
export type CourseArea = "languages" | "tech" | "science" | "humanities";
export const COURSE_AREAS: readonly CourseArea[] = ["languages", "tech", "science", "humanities"];

export type CourseTab =
  | "overview"
  | "lessons"
  | "materials"
  | "practice"
  | "vocab"
  | "map"
  | "tests";

export const TAB_ICONS: Record<CourseTab, string> = {
  overview: "dashboard",
  lessons: "article",
  materials: "library_books",
  practice: "science",
  vocab: "translate",
  map: "hub",
  tests: "fact_check",
};

export type ModuleKey =
  | "nextStep"
  | "weakSpots"
  | "lessonReader"
  | "grammar"
  | "importMaterial"
  | "mediaCatalog"
  | "downloads"
  | "fsrsReview"
  | "shadowing"
  | "vocabulary"
  | "circuit"
  | "arduino"
  | "pcb"
  | "body3d"
  | "exercises"
  | "mindmap"
  | "diagnostic"
  | "cefrTest"
  | "assignments"
  | "masteryCheck";

export interface CourseModule {
  key: ModuleKey;
  icon: string;
  stage?: number;
}

export type CourseId = "english" | "electronics" | "anatomy" | "psychology";

export interface Course {
  id: CourseId;
  area: CourseArea;
  icon: string;
  /** Мовні курси: мова, що вивчається (ISO 639-1) — для пошуку субтитрів. */
  targetLang?: string;
  /** Вміст вкладок понад спільний; вкладка без модулів не показується. */
  tabs: Partial<Record<CourseTab, CourseModule[]>>;
}

const m = (key: ModuleKey, icon: string, stage?: number): CourseModule => ({ key, icon, stage });

/** Спільне для всіх курсів. */
const COMMON: Partial<Record<CourseTab, CourseModule[]>> = {
  overview: [m("nextStep", "flag", 5), m("weakSpots", "report", 5)],
  lessons: [m("lessonReader", "article", 4)],
  materials: [m("importMaterial", "library_books", 4)],
  map: [m("mindmap", "hub", 4)],
  tests: [
    m("diagnostic", "quiz", 5),
    m("assignments", "assignment", 5),
    m("masteryCheck", "verified", 5),
  ],
};

export const COURSES: readonly Course[] = [
  {
    id: "english",
    area: "languages",
    icon: "translate",
    targetLang: "en",
    tabs: {
      lessons: [m("grammar", "spellcheck", 4)],
      materials: [m("mediaCatalog", "movie", 1), m("downloads", "download", 3)],
      practice: [m("fsrsReview", "style", 2), m("shadowing", "record_voice_over")],
      vocab: [m("vocabulary", "menu_book", 2)],
      tests: [m("cefrTest", "speed", 2)],
    },
  },
  {
    id: "electronics",
    area: "tech",
    icon: "memory",
    tabs: {
      practice: [
        m("circuit", "electrical_services", 6),
        m("arduino", "developer_board", 6),
        m("pcb", "layers", 6),
      ],
    },
  },
  {
    id: "anatomy",
    area: "science",
    icon: "accessibility_new",
    tabs: { practice: [m("body3d", "accessibility_new", 7)] },
  },
  {
    id: "psychology",
    area: "humanities",
    icon: "psychology",
    tabs: { practice: [m("exercises", "lightbulb", 5)] },
  },
];

const TAB_ORDER: readonly CourseTab[] = [
  "overview",
  "lessons",
  "materials",
  "practice",
  "vocab",
  "map",
  "tests",
];

export function findCourse(id: string): Course | undefined {
  return COURSES.find((c) => c.id === id);
}

export function isCourseTab(tab: string): tab is CourseTab {
  return (TAB_ORDER as readonly string[]).includes(tab);
}

/** Модулі вкладки: спершу специфічні для курсу, потім спільні. */
export function tabModules(course: Course, tab: CourseTab): CourseModule[] {
  return [...(course.tabs[tab] ?? []), ...(COMMON[tab] ?? [])];
}

export function courseTabs(course: Course): CourseTab[] {
  return TAB_ORDER.filter((tab) => tabModules(course, tab).length > 0);
}

export function courseUrl(id: string, tab: CourseTab = "overview"): string {
  return tab === "overview" ? `/courses/${id}` : `/courses/${id}/${tab}`;
}
