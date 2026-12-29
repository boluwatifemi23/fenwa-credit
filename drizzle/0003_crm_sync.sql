ALTER TABLE `contacts` ADD `zoho_contact_id` text;
--> statement-breakpoint
ALTER TABLE `applications` ADD `zoho_deal_id` text;
--> statement-breakpoint
CREATE TABLE `outbox` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`event` text NOT NULL,`application_id` integer NOT NULL,`payload` text NOT NULL,`status` text NOT NULL,`attempts` integer DEFAULT 0 NOT NULL,`next_at` text NOT NULL,`last_error` text,`created_at` text NOT NULL,`sent_at` text);
