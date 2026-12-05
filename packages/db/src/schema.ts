/**
 * Схема локальної SQLite. Опис полів — docs/ARCHITECTURE.md §4.
 * Зміна схеми: відредагувати цей файл → `pnpm --filter @study/db generate` → нова міграція в migrations/.
 * Нову синхронізовану таблицю також додати в SYNCED_TABLES (tables.ts) і перевірити gas-connector.
 */
import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** Службові колонки кожної синхронізованої таблиці. */
const syncColumns = () => ({
  id: text("id").primaryKey(), // UUIDv7
  createdAt: integer("created_at").notNull(), // мс UTC
  updatedAt: integer("updated_at").notNull(),
  rev: text("rev").notNull(), // HLC — порівнюється для LWW
  deviceId: text("device_id").notNull(),
  isDeleted: integer("is_deleted", { mode: "boolean" }).notNull().default(false),
});

// ── Медіа ────────────────────────────────────────────────────────────────

export const media = sqliteTable("media", {
  ...syncColumns(),
  kind: text("kind", { enum: ["movie", "series", "anime", "youtube", "local", "url"] }).notNull(),
  title: text("title").notNull(),
  year: integer("year"),
  tmdbId: integer("tmdb_id"),
  anilistId: integer("anilist_id"),
  youtubeId: text("youtube_id"),
  posterUrl: text("poster_url"),
  /** Як знайти джерело знову: URL для `url`, «ім'я|розмір» файлу для `local`. */
  sourceRef: text("source_ref"),
});

export const mediaEpisode = sqliteTable(
  "media_episode",
  {
    ...syncColumns(),
    mediaId: text("media_id").notNull(),
    season: integer("season"),
    number: integer("number"),
    title: text("title"),
    durationMs: integer("duration_ms"),
  },
  (t) => [index("media_episode_media_idx").on(t.mediaId)],
);

export const mediaProgress = sqliteTable("media_progress", {
  ...syncColumns(),
  episodeId: text("episode_id").notNull(),
  positionMs: integer("position_ms").notNull().default(0),
  finished: integer("finished", { mode: "boolean" }).notNull().default(false),
  lastWatchedAt: integer("last_watched_at"),
});

// ── Словник і FSRS ───────────────────────────────────────────────────────

export const vocabWord = sqliteTable(
  "vocab_word",
  {
    ...syncColumns(),
    lemma: text("lemma").notNull(),
    lang: text("lang").notNull().default("en"),
    pos: text("pos"),
    cefr: text("cefr"),
    freqRank: integer("freq_rank"),
    status: text("status", { enum: ["unknown", "learning", "known", "ignored"] })
      .notNull()
      .default("learning"),
    isPhrase: integer("is_phrase", { mode: "boolean" }).notNull().default(false),
  },
  (t) => [index("vocab_word_lemma_idx").on(t.lang, t.lemma)],
);

export const vocabContext = sqliteTable(
  "vocab_context",
  {
    ...syncColumns(),
    wordId: text("word_id").notNull(),
    surface: text("surface").notNull(),
    sentence: text("sentence").notNull(),
    translation: text("translation"),
    episodeId: text("episode_id"),
    startMs: integer("start_ms"),
    endMs: integer("end_ms"),
    frameRef: text("frame_ref"),
    audioRef: text("audio_ref"),
  },
  (t) => [index("vocab_context_word_idx").on(t.wordId)],
);

export const srsCard = sqliteTable(
  "srs_card",
  {
    ...syncColumns(),
    wordId: text("word_id").notNull(),
    due: integer("due").notNull(),
    stability: real("stability").notNull().default(0),
    difficulty: real("difficulty").notNull().default(0),
    elapsedDays: integer("elapsed_days").notNull().default(0),
    scheduledDays: integer("scheduled_days").notNull().default(0),
    reps: integer("reps").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    state: integer("state").notNull().default(0),
    lastReview: integer("last_review"),
  },
  (t) => [index("srs_card_due_idx").on(t.due)],
);

/** Append-only: тільки INSERT. */
export const srsReviewLog = sqliteTable("srs_review_log", {
  ...syncColumns(),
  cardId: text("card_id").notNull(),
  rating: integer("rating").notNull(),
  reviewedAt: integer("reviewed_at").notNull(),
  snapshot: text("snapshot").notNull(), // JSON полів FSRS після відповіді
});

/** Append-only: хвилини навчання (барчарт, серія, ціль дня). */
export const activityLog = sqliteTable(
  "activity_log",
  {
    ...syncColumns(),
    kind: text("kind").notNull(),
    minutes: real("minutes").notNull(),
    refId: text("ref_id"),
    at: integer("at").notNull(),
  },
  (t) => [index("activity_log_at_idx").on(t.at)],
);

/** Append-only: спроби тренувань (увага, пам'ять, логіка, швидкість). */
export const trainingAttempt = sqliteTable(
  "training_attempt",
  {
    ...syncColumns(),
    exercise: text("exercise").notNull(), // ExerciseId з @study/core
    score: real("score").notNull(), // одиниця — у каталозі вправ (секунди / span / правильні)
    level: integer("level"),
    mistakes: integer("mistakes").notNull().default(0),
    durationMs: integer("duration_ms").notNull(),
    at: integer("at").notNull(),
  },
  (t) => [index("training_attempt_exercise_idx").on(t.exercise, t.at)],
);

// ── Локальні (не синхронізуються) ────────────────────────────────────────

/** Черга змін для відправки. Один запис на кожну локальну зміну. */
export const syncOutbox = sqliteTable(
  "sync_outbox",
  {
    seq: integer("seq").primaryKey({ autoIncrement: true }),
    tableName: text("table_name").notNull(),
    rowId: text("row_id").notNull(),
    rev: text("rev").notNull(),
  },
  (t) => [uniqueIndex("sync_outbox_row_rev").on(t.tableName, t.rowId, t.rev)],
);

/**
 * Офлайн-словник (пакет `dict-en`, Wiktionary + wordfreq). Локальний: його завантажує кожен
 * пристрій, не синхронізується. Одна стаття — одне слово/фраза в одній частині мови.
 */
export const dictionaryEntry = sqliteTable(
  "dictionary_entry",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    word: text("word").notNull(),
    pos: text("pos").notNull(),
    ipa: text("ipa"),
    /** JSON string[] — тлумачення англійською (до 3). */
    glosses: text("glosses").notNull(),
    /** JSON string[] — переклади українською. */
    translations: text("translations"),
    /** Ранг частоти (1 — найчастіше), null — фраза. */
    rank: integer("rank"),
  },
  (t) => [index("dictionary_entry_word_idx").on(t.word)],
);

/** Форма → лема (caught → catch, went → go). */
export const dictionaryForm = sqliteTable(
  "dictionary_form",
  {
    form: text("form").notNull(),
    lemma: text("lemma").notNull(),
  },
  (t) => [primaryKey({ columns: [t.form, t.lemma] })],
);

/** Службові значення пристрою: device_id, останній HLC, курсор синхронізації. */
export const localMeta = sqliteTable("local_meta", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
  updatedAt: integer("updated_at").notNull().default(sql`(unixepoch() * 1000)`),
});
