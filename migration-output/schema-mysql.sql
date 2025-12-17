-- MySQL Migration Script
-- Generated on 2025-12-16T16:33:31.443Z

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `username` LONGTEXT,
  `password` LONGTEXT,
  `email` VARCHAR(255),
  `first_name` VARCHAR(255),
  `last_name` VARCHAR(255),
  `profile_image_url` VARCHAR(255),
  `created_at` TIMESTAMP,
  `updated_at` TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


DROP TABLE IF EXISTS `sessions`;
CREATE TABLE `sessions` (
  `sid` VARCHAR(255) NOT NULL PRIMARY KEY,
  `sess` JSON NOT NULL,
  `expire` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;


DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `user_id` VARCHAR(255),
  `name` VARCHAR(255) NOT NULL,
  `description` LONGTEXT,
  `language` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL,
  `updated_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `projects` ADD CONSTRAINT `fk_projects_user_id` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`);

DROP TABLE IF EXISTS `files`;
CREATE TABLE `files` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `project_id` VARCHAR(255) NOT NULL,
  `path` VARCHAR(255) NOT NULL,
  `content` LONGTEXT NOT NULL,
  `language` VARCHAR(255),
  `created_at` TIMESTAMP NOT NULL,
  `updated_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `files` ADD CONSTRAINT `fk_files_project_id` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`);

DROP TABLE IF EXISTS `chat_sessions`;
CREATE TABLE `chat_sessions` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `project_id` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `chat_sessions` ADD CONSTRAINT `fk_chat_sessions_project_id` FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`);

DROP TABLE IF EXISTS `chat_messages`;
CREATE TABLE `chat_messages` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `session_id` VARCHAR(255) NOT NULL,
  `role` LONGTEXT NOT NULL,
  `content` LONGTEXT NOT NULL,
  `metadata` JSON,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `chat_messages` ADD CONSTRAINT `fk_chat_messages_session_id` FOREIGN KEY (`session_id`) REFERENCES `chat_sessions`(`id`);

DROP TABLE IF EXISTS `architect_reviews`;
CREATE TABLE `architect_reviews` (
  `id` VARCHAR(255) NOT NULL PRIMARY KEY,
  `message_id` VARCHAR(255) NOT NULL,
  `score` INT NOT NULL,
  `feedback` JSON,
  `suggestions` JSON,
  `critical_issues` JSON,
  `approved` LONGTEXT,
  `created_at` TIMESTAMP NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

ALTER TABLE `architect_reviews` ADD CONSTRAINT `fk_architect_reviews_message_id` FOREIGN KEY (`message_id`) REFERENCES `chat_messages`(`id`);

SET FOREIGN_KEY_CHECKS = 1;
