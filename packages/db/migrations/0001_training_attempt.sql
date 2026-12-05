CREATE TABLE `training_attempt` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`rev` text NOT NULL,
	`device_id` text NOT NULL,
	`is_deleted` integer DEFAULT false NOT NULL,
	`exercise` text NOT NULL,
	`score` real NOT NULL,
	`level` integer,
	`mistakes` integer DEFAULT 0 NOT NULL,
	`duration_ms` integer NOT NULL,
	`at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `training_attempt_exercise_idx` ON `training_attempt` (`exercise`,`at`);