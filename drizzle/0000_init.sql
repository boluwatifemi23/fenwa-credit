CREATE TABLE `officers` (`id` text PRIMARY KEY NOT NULL,`name` text NOT NULL,`email` text NOT NULL,`role` text NOT NULL,`active` integer DEFAULT 1 NOT NULL,`last_assigned_at` text,`order` integer NOT NULL);
--> statement-breakpoint
CREATE TABLE `contacts` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`name` text NOT NULL,`phone` text,`email` text,`business_name` text,`business_type` text,`zoho_lead_id` text,`origin` text NOT NULL,`created_at` text NOT NULL);
--> statement-breakpoint
CREATE INDEX `contacts_phone` ON `contacts` (`phone`);
--> statement-breakpoint
CREATE INDEX `contacts_email` ON `contacts` (`email`);
--> statement-breakpoint
CREATE TABLE `conversations` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`contact_id` integer NOT NULL,`channel` text NOT NULL,`status` text NOT NULL,`officer_id` text,`intent` text,`action` text,`zoho_deal_id` text,`origin` text NOT NULL,`last_message_at` text NOT NULL,`created_at` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `messages` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`conversation_id` integer NOT NULL,`direction` text NOT NULL,`channel` text NOT NULL,`author` text NOT NULL,`body` text NOT NULL,`has_hidden_data` integer DEFAULT 0 NOT NULL,`status` text NOT NULL,`at` text NOT NULL);
--> statement-breakpoint
CREATE INDEX `messages_conv` ON `messages` (`conversation_id`);
--> statement-breakpoint
CREATE TABLE `agent_runs` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`message_id` integer NOT NULL,`conversation_id` integer NOT NULL,`intent` text NOT NULL,`language` text NOT NULL,`sentiment` text NOT NULL,`confidence` real NOT NULL,`fields` text DEFAULT '{}' NOT NULL,`missing` text DEFAULT '[]' NOT NULL,`readiness` integer NOT NULL,`readiness_reason` text NOT NULL,`draft` text NOT NULL,`template_used` text,`suggested_action` text NOT NULL,`action` text NOT NULL,`rules_fired` text DEFAULT '[]' NOT NULL,`model` text NOT NULL,`tokens` integer DEFAULT 0 NOT NULL,`ms` integer DEFAULT 0 NOT NULL,`cost_usd` real DEFAULT 0 NOT NULL,`at` text NOT NULL);
--> statement-breakpoint
CREATE INDEX `runs_conv` ON `agent_runs` (`conversation_id`);
--> statement-breakpoint
CREATE TABLE `applications` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`ref` text NOT NULL,`conversation_id` integer NOT NULL,`contact_id` integer NOT NULL,`product` text NOT NULL,`amount` integer NOT NULL,`tenure_months` integer NOT NULL,`purpose` text NOT NULL,`checklist` text NOT NULL,`stage` text NOT NULL,`created_at` text NOT NULL,`updated_at` text NOT NULL);
--> statement-breakpoint
CREATE UNIQUE INDEX `applications_ref_unique` ON `applications` (`ref`);
--> statement-breakpoint
CREATE TABLE `approvals` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`run_id` integer NOT NULL,`officer_id` text NOT NULL,`decision` text NOT NULL,`final_text` text,`decided_at` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `chasers` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`application_id` integer NOT NULL,`item` text NOT NULL,`due_at` text NOT NULL,`sent_at` text,`stopped_at` text);
--> statement-breakpoint
CREATE TABLE `integration_log` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`service` text NOT NULL,`direction` text NOT NULL,`status` text NOT NULL,`ms` integer DEFAULT 0 NOT NULL,`ref_id` text,`summary` text NOT NULL,`error` text,`at` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `settings` (`key` text PRIMARY KEY NOT NULL,`value` text NOT NULL);
--> statement-breakpoint
CREATE TABLE `test_cases` (`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,`text` text NOT NULL,`language` text NOT NULL,`expected_intent` text NOT NULL,`expected_action` text NOT NULL);
