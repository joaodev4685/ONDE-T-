CREATE TABLE `deliveries` (
	`id` integer PRIMARY KEY NOT NULL,
	`order_code` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_phone` text NOT NULL,
	`address` text NOT NULL,
	`establishment` text NOT NULL,
	`driver_name` text NOT NULL,
	`status` text NOT NULL,
	`eta_minutes` integer NOT NULL,
	`distance_km` real NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `idx_deliveries_status_updated` ON `deliveries` (`status`,`updated_at`);
