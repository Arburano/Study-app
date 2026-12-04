CREATE TABLE `activity_log` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`kind` text NOT NULL,
	`minutes` real NOT NULL,
	`ref_id` text,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `activity_log_at_idx` ON `activity_log` (`at`);--> statement-breakpoint
CREATE TABLE `local_meta` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `media` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`kind` text NOT NULL,
	`title` text NOT NULL,
	`year` integer,
	`tmdb_id` integer,
	`anilist_id` integer,
	`youtube_id` text,
	`poster_url` text
);
--> statement-breakpoint
CREATE TABLE `media_episode` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`media_id` text NOT NULL,
	`season` integer,
	`number` integer,
	`title` text,
	`duration_ms` integer
);
--> statement-breakpoint
CREATE INDEX `media_episode_media_idx` ON `media_episode` (`media_id`);--> statement-breakpoint
CREATE TABLE `media_progress` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`episode_id` text NOT NULL,
	`position_ms` integer DEFAULT 0 NOT NULL,
	`finished` integer DEFAULT false NOT NULL,
	`last_watched_at` integer
);
--> statement-breakpoint
CREATE TABLE `srs_card` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`word_id` text NOT NULL,
	`due` integer NOT NULL,
	`stability` real DEFAULT 0 NOT NULL,
	`difficulty` real DEFAULT 0 NOT NULL,
	`elapsed_days` integer DEFAULT 0 NOT NULL,
	`scheduled_days` integer DEFAULT 0 NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`lapses` integer DEFAULT 0 NOT NULL,
	`state` integer DEFAULT 0 NOT NULL,
	`last_review` integer
);
--> statement-breakpoint
CREATE INDEX `srs_card_due_idx` ON `srs_card` (`due`);--> statement-breakpoint
CREATE TABLE `srs_review_log` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`card_id` text NOT NULL,
	`rating` integer NOT NULL,
	`reviewed_at` integer NOT NULL,
	`snapshot` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `sync_outbox` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`table_name` text NOT NULL,
	`row_id` text NOT NULL,
	`rev` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `sync_outbox_row_rev` ON `sync_outbox` (`table_name`,`row_id`,`rev`);--> statement-breakpoint
CREATE TABLE `vocab_context` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`word_id` text NOT NULL,
	`surface` text NOT NULL,
	`sentence` text NOT NULL,
	`translation` text,
	`episode_id` text,
	`start_ms` integer,
	`end_ms` integer,
	`frame_ref` text,
	`audio_ref` text
);
--> statement-breakpoint
CREATE INDEX `vocab_context_word_idx` ON `vocab_context` (`word_id`);--> statement-breakpoint
CREATE TABLE `vocab_word` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`lemma` text NOT NULL,
	`lang` text DEFAULT 'en' NOT NULL,
	`pos` text,
	`cefr` text,
	`freq_rank` integer,
	`status` text DEFAULT 'learning' NOT NULL,
	`is_phrase` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE INDEX `vocab_word_lemma_idx` ON `vocab_word` (`lang`,`lemma`);