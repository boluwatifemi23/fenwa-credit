CREATE TABLE `kb_chunks` (`id` text PRIMARY KEY NOT NULL,`doc` text NOT NULL,`title` text NOT NULL,`heading` text NOT NULL,`text` text NOT NULL,`embedding` text,`model` text,`updated_at` text NOT NULL);
--> statement-breakpoint
ALTER TABLE `agent_runs` ADD `sources` text DEFAULT '[]' NOT NULL;
