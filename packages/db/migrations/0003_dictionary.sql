CREATE TABLE `dictionary_entry` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`word` text NOT NULL,
	`pos` text NOT NULL,
	`ipa` text,
	`glosses` text NOT NULL,
	`translations` text,
	`rank` integer
);
--> statement-breakpoint
CREATE INDEX `dictionary_entry_word_idx` ON `dictionary_entry` (`word`);--> statement-breakpoint
CREATE TABLE `dictionary_form` (
	`form` text NOT NULL,
	`lemma` text NOT NULL,
	PRIMARY KEY(`form`, `lemma`)
);
