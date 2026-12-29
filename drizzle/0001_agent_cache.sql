CREATE TABLE `agent_cache` (`hash` text PRIMARY KEY NOT NULL,`provider` text NOT NULL,`result` text NOT NULL,`tokens` integer DEFAULT 0 NOT NULL,`at` text NOT NULL);
