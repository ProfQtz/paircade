CREATE TABLE `shared_lists` (
	`id` text PRIMARY KEY NOT NULL,
	`choices` text NOT NULL,
	`version` integer NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `shared_list_expiry` ON `shared_lists` (`expires`);