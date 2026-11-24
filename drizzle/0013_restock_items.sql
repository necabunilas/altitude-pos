CREATE TABLE `restock_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`bought_at` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
