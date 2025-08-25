-- Adminer 4.8.4 MySQL 8.0.42-0ubuntu0.20.04.1 dump

SET NAMES utf8;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;
SET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';

SET NAMES utf8mb4;

DROP TABLE IF EXISTS `access_filters`;
CREATE TABLE `access_filters` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `web` tinyint(1) DEFAULT NULL,
  `api` tinyint(1) DEFAULT NULL,
  `cidrs` text,
  `active` tinyint(1) DEFAULT '1',
  `position` int DEFAULT '0',
  `owner_type` varchar(255) DEFAULT NULL,
  `owner_id` int DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_access_filters_on_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `accounts`;
CREATE TABLE `accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `amount` decimal(10,2) DEFAULT NULL,
  `currency` varchar(255) NOT NULL,
  `project_id` int NOT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `addresses`;
CREATE TABLE `addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `street1` varchar(255) DEFAULT NULL,
  `street2` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `region` varchar(255) DEFAULT NULL,
  `postcode` varchar(255) DEFAULT NULL,
  `country_code` varchar(2) DEFAULT NULL,
  `full_address` text,
  `address_type` varchar(16) DEFAULT NULL,
  `addressable_type` varchar(255) DEFAULT NULL,
  `addressable_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_addresses_on_addressable_id_and_addressable_type` (`addressable_id`,`addressable_type`),
  KEY `index_addresses_on_address_type` (`address_type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `agile_colors`;
CREATE TABLE `agile_colors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `container_type` varchar(255) DEFAULT NULL,
  `container_id` int DEFAULT NULL,
  `color` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_agile_colors_on_container_id` (`container_id`),
  KEY `index_agile_colors_on_container_type` (`container_type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `agile_data`;
CREATE TABLE `agile_data` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_id` int DEFAULT NULL,
  `position` int DEFAULT NULL,
  `story_points` int DEFAULT NULL,
  `agile_sprint_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_agile_data_on_issue_id` (`issue_id`),
  KEY `index_agile_data_on_position` (`position`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `agile_sprints`;
CREATE TABLE `agile_sprints` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  `description` text,
  `status` int NOT NULL DEFAULT '0',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `sharing` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `ar_internal_metadata`;
CREATE TABLE `ar_internal_metadata` (
  `key` varchar(255) NOT NULL,
  `value` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `attachments`;
CREATE TABLE `attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `container_id` int DEFAULT NULL,
  `container_type` varchar(30) DEFAULT NULL,
  `filename` varchar(255) NOT NULL DEFAULT '',
  `disk_filename` varchar(255) NOT NULL DEFAULT '',
  `filesize` bigint NOT NULL DEFAULT '0',
  `content_type` varchar(255) DEFAULT '',
  `digest` varchar(64) NOT NULL DEFAULT '',
  `downloads` int NOT NULL DEFAULT '0',
  `author_id` int NOT NULL DEFAULT '0',
  `created_on` timestamp NULL DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `disk_directory` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_attachments_on_author_id` (`author_id`),
  KEY `index_attachments_on_created_on` (`created_on`),
  KEY `index_attachments_on_container_id_and_container_type` (`container_id`,`container_type`),
  KEY `index_attachments_on_disk_filename` (`disk_filename`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `auth_sources`;
CREATE TABLE `auth_sources` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(30) NOT NULL DEFAULT '',
  `name` varchar(60) NOT NULL DEFAULT '',
  `host` varchar(60) DEFAULT NULL,
  `port` int DEFAULT NULL,
  `account` varchar(255) DEFAULT NULL,
  `account_password` varchar(255) DEFAULT '',
  `base_dn` varchar(255) DEFAULT NULL,
  `attr_login` varchar(30) DEFAULT NULL,
  `attr_firstname` varchar(30) DEFAULT NULL,
  `attr_lastname` varchar(30) DEFAULT NULL,
  `attr_mail` varchar(30) DEFAULT NULL,
  `onthefly_register` tinyint(1) NOT NULL DEFAULT '0',
  `tls` tinyint(1) NOT NULL DEFAULT '0',
  `filter` text,
  `timeout` int DEFAULT NULL,
  `verify_peer` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `index_auth_sources_on_id_and_type` (`id`,`type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `boards`;
CREATE TABLE `boards` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `description` varchar(255) DEFAULT NULL,
  `position` int DEFAULT NULL,
  `topics_count` int NOT NULL DEFAULT '0',
  `messages_count` int NOT NULL DEFAULT '0',
  `last_message_id` int DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `boards_project_id` (`project_id`),
  KEY `index_boards_on_last_message_id` (`last_message_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `changes`;
CREATE TABLE `changes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `changeset_id` int NOT NULL,
  `action` varchar(1) NOT NULL DEFAULT '',
  `path` text NOT NULL,
  `from_path` text,
  `from_revision` varchar(255) DEFAULT NULL,
  `revision` varchar(255) DEFAULT NULL,
  `branch` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `changesets_changeset_id` (`changeset_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `changeset_parents`;
CREATE TABLE `changeset_parents` (
  `changeset_id` int NOT NULL,
  `parent_id` int NOT NULL,
  KEY `changeset_parents_changeset_ids` (`changeset_id`),
  KEY `changeset_parents_parent_ids` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `changesets`;
CREATE TABLE `changesets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `repository_id` int NOT NULL,
  `revision` varchar(255) NOT NULL,
  `committer` varchar(255) DEFAULT NULL,
  `committed_on` datetime NOT NULL,
  `comments` longtext,
  `commit_date` date DEFAULT NULL,
  `scmid` varchar(255) DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `changesets_repos_rev` (`repository_id`,`revision`),
  KEY `index_changesets_on_user_id` (`user_id`),
  KEY `index_changesets_on_repository_id` (`repository_id`),
  KEY `index_changesets_on_committed_on` (`committed_on`),
  KEY `changesets_repos_scmid` (`repository_id`,`scmid`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `changesets_issues`;
CREATE TABLE `changesets_issues` (
  `changeset_id` int NOT NULL,
  `issue_id` int NOT NULL,
  UNIQUE KEY `changesets_issues_ids` (`changeset_id`,`issue_id`),
  KEY `index_changesets_issues_on_issue_id` (`issue_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `code_review_assignments`;
CREATE TABLE `code_review_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_id` int DEFAULT NULL,
  `change_id` int DEFAULT NULL,
  `attachment_id` int DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `rev` varchar(255) DEFAULT NULL,
  `rev_to` varchar(255) DEFAULT NULL,
  `action_type` varchar(255) DEFAULT NULL,
  `changeset_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `code_review_project_settings`;
CREATE TABLE `code_review_project_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `tracker_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `hide_code_review_tab` tinyint(1) DEFAULT '0',
  `auto_relation` int DEFAULT '1',
  `assignment_tracker_id` int DEFAULT NULL,
  `auto_assign` text,
  `lock_version` int NOT NULL DEFAULT '0',
  `tracker_in_review_dialog` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `code_review_user_settings`;
CREATE TABLE `code_review_user_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT '0',
  `mail_notification` int NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `code_reviews`;
CREATE TABLE `code_reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `change_id` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `line` int DEFAULT NULL,
  `updated_by_id` int DEFAULT NULL,
  `lock_version` int NOT NULL DEFAULT '0',
  `status_changed_from` int DEFAULT NULL,
  `status_changed_to` int DEFAULT NULL,
  `issue_id` int DEFAULT NULL,
  `action_type` varchar(255) DEFAULT NULL,
  `file_path` varchar(255) DEFAULT NULL,
  `rev` varchar(255) DEFAULT NULL,
  `rev_to` varchar(255) DEFAULT NULL,
  `attachment_id` int DEFAULT NULL,
  `file_count` int NOT NULL DEFAULT '0',
  `diff_all` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `comments`;
CREATE TABLE `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `commented_type` varchar(30) NOT NULL DEFAULT '',
  `commented_id` int NOT NULL DEFAULT '0',
  `author_id` int NOT NULL DEFAULT '0',
  `content` text,
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_comments_on_commented_id_and_commented_type` (`commented_id`,`commented_type`),
  KEY `index_comments_on_author_id` (`author_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `contacts`;
CREATE TABLE `contacts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `middle_name` varchar(255) DEFAULT NULL,
  `company` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `skype_name` varchar(255) DEFAULT NULL,
  `birthday` date DEFAULT NULL,
  `avatar` varchar(255) DEFAULT NULL,
  `background` text,
  `job_title` varchar(255) DEFAULT NULL,
  `is_company` tinyint(1) DEFAULT '0',
  `author_id` int NOT NULL DEFAULT '0',
  `assigned_to_id` int DEFAULT NULL,
  `created_on` datetime DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `cached_tag_list` varchar(255) DEFAULT NULL,
  `visibility` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `index_contacts_on_author_id` (`author_id`),
  KEY `index_contacts_on_company` (`company`),
  KEY `index_contacts_on_is_company` (`is_company`),
  KEY `index_contacts_on_email` (`email`),
  KEY `index_contacts_on_first_name` (`first_name`),
  KEY `index_contacts_on_assigned_to_id` (`assigned_to_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `contacts_deals`;
CREATE TABLE `contacts_deals` (
  `deal_id` int DEFAULT NULL,
  `contact_id` int DEFAULT NULL,
  KEY `index_contacts_deals_on_deal_id` (`deal_id`),
  KEY `index_contacts_deals_on_contact_id` (`contact_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `contacts_issues`;
CREATE TABLE `contacts_issues` (
  `issue_id` int NOT NULL DEFAULT '0',
  `contact_id` int NOT NULL DEFAULT '0',
  KEY `index_contacts_issues_on_issue_id` (`issue_id`),
  KEY `index_contacts_issues_on_contact_id` (`contact_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `contacts_projects`;
CREATE TABLE `contacts_projects` (
  `project_id` int NOT NULL DEFAULT '0',
  `contact_id` int NOT NULL DEFAULT '0',
  KEY `index_contacts_projects_on_project_id` (`project_id`),
  KEY `index_contacts_projects_on_contact_id` (`contact_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `contacts_queries`;
CREATE TABLE `contacts_queries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `filters` text,
  `user_id` int NOT NULL DEFAULT '0',
  `is_public` tinyint(1) NOT NULL DEFAULT '0',
  `column_names` text,
  `sort_criteria` text,
  `group_by` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_contacts_queries_on_project_id` (`project_id`),
  KEY `index_contacts_queries_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_field_enumerations`;
CREATE TABLE `custom_field_enumerations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `custom_field_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `position` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_fields`;
CREATE TABLE `custom_fields` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(30) NOT NULL DEFAULT '',
  `name` varchar(30) NOT NULL DEFAULT '',
  `field_format` varchar(30) NOT NULL DEFAULT '',
  `possible_values` text,
  `regexp` varchar(255) DEFAULT '',
  `min_length` int DEFAULT NULL,
  `max_length` int DEFAULT NULL,
  `is_required` tinyint(1) NOT NULL DEFAULT '0',
  `is_for_all` tinyint(1) NOT NULL DEFAULT '0',
  `is_filter` tinyint(1) NOT NULL DEFAULT '0',
  `position` int DEFAULT NULL,
  `searchable` tinyint(1) DEFAULT '0',
  `default_value` text,
  `editable` tinyint(1) DEFAULT '1',
  `visible` tinyint(1) NOT NULL DEFAULT '1',
  `multiple` tinyint(1) DEFAULT '0',
  `format_store` text,
  `description` text,
  PRIMARY KEY (`id`),
  KEY `index_custom_fields_on_id_and_type` (`id`,`type`),
  KEY `index_custom_fields_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_fields_projects`;
CREATE TABLE `custom_fields_projects` (
  `custom_field_id` int NOT NULL DEFAULT '0',
  `project_id` int NOT NULL DEFAULT '0',
  UNIQUE KEY `index_custom_fields_projects_on_custom_field_id_and_project_id` (`custom_field_id`,`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_fields_roles`;
CREATE TABLE `custom_fields_roles` (
  `custom_field_id` int NOT NULL,
  `role_id` int NOT NULL,
  UNIQUE KEY `custom_fields_roles_ids` (`custom_field_id`,`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_fields_trackers`;
CREATE TABLE `custom_fields_trackers` (
  `custom_field_id` int NOT NULL DEFAULT '0',
  `tracker_id` int NOT NULL DEFAULT '0',
  UNIQUE KEY `index_custom_fields_trackers_on_custom_field_id_and_tracker_id` (`custom_field_id`,`tracker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `custom_values`;
CREATE TABLE `custom_values` (
  `id` int NOT NULL AUTO_INCREMENT,
  `customized_type` varchar(30) NOT NULL DEFAULT '',
  `customized_id` int NOT NULL DEFAULT '0',
  `custom_field_id` int NOT NULL DEFAULT '0',
  `value` longtext,
  PRIMARY KEY (`id`),
  KEY `index_custom_values_on_custom_field_id` (`custom_field_id`),
  KEY `custom_values_customized_custom_field` (`customized_type`,`customized_id`,`custom_field_id`),
  KEY `value` (`value`(50)),
  KEY `idx_custom_values_field_user` (`custom_field_id`,`customized_id`),
  KEY `customized_id` (`customized_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deal_categories`;
CREATE TABLE `deal_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `project_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_deal_categories_on_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deal_processes`;
CREATE TABLE `deal_processes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `deal_id` int NOT NULL,
  `author_id` int NOT NULL,
  `old_value` int DEFAULT NULL,
  `value` int NOT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_deal_processes_on_author_id` (`author_id`),
  KEY `index_deal_processes_on_deal_id` (`deal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deal_statuses`;
CREATE TABLE `deal_statuses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `position` int DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `color` int NOT NULL DEFAULT '11184810',
  `status_type` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deal_statuses_projects`;
CREATE TABLE `deal_statuses_projects` (
  `project_id` int NOT NULL DEFAULT '0',
  `deal_status_id` int NOT NULL DEFAULT '0',
  KEY `index_deal_statuses_projects_on_project_id_and_deal_status_id` (`project_id`,`deal_status_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deals`;
CREATE TABLE `deals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `background` text,
  `currency` varchar(255) DEFAULT NULL,
  `duration` int DEFAULT '1',
  `price` decimal(20,2) DEFAULT NULL,
  `price_type` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `contact_id` int DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `created_on` datetime DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `due_date` timestamp NULL DEFAULT NULL,
  `probability` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_deals_on_contact_id` (`contact_id`),
  KEY `index_deals_on_project_id` (`project_id`),
  KEY `index_deals_on_status_id` (`status_id`),
  KEY `index_deals_on_author_id` (`author_id`),
  KEY `index_deals_on_category_id` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `deals_issues`;
CREATE TABLE `deals_issues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_id` int NOT NULL DEFAULT '0',
  `deal_id` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `index_deals_issues_on_issue_id` (`issue_id`),
  KEY `index_deals_issues_on_deal_id` (`deal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `documents`;
CREATE TABLE `documents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL DEFAULT '0',
  `category_id` int NOT NULL DEFAULT '0',
  `title` varchar(255) NOT NULL DEFAULT '',
  `description` text,
  `created_on` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `documents_project_id` (`project_id`),
  KEY `index_documents_on_category_id` (`category_id`),
  KEY `index_documents_on_created_on` (`created_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `email_addresses`;
CREATE TABLE `email_addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `address` varchar(255) NOT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `notify` tinyint(1) NOT NULL DEFAULT '1',
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_email_addresses_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `enabled_modules`;
CREATE TABLE `enabled_modules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `name` varchar(255) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `enabled_modules_project_id` (`project_id`),
  KEY `name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `enumerations`;
CREATE TABLE `enumerations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL DEFAULT '',
  `position` int DEFAULT NULL,
  `is_default` tinyint(1) NOT NULL DEFAULT '0',
  `type` varchar(255) DEFAULT NULL,
  `active` tinyint(1) NOT NULL DEFAULT '1',
  `project_id` int DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `position_name` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_enumerations_on_project_id` (`project_id`),
  KEY `index_enumerations_on_id_and_type` (`id`,`type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `expenses`;
CREATE TABLE `expenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `expense_date` date DEFAULT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT '0.00',
  `description` text,
  `contact_id` int DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `currency` varchar(255) DEFAULT NULL,
  `is_billable` tinyint(1) DEFAULT '1',
  `tax` decimal(6,4) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_expenses_on_contact_id` (`contact_id`),
  KEY `index_expenses_on_project_id` (`project_id`),
  KEY `index_expenses_on_status_id` (`status_id`),
  KEY `index_expenses_on_author_id` (`author_id`),
  KEY `index_expenses_on_assigned_to_id` (`assigned_to_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `groups_users`;
CREATE TABLE `groups_users` (
  `group_id` int NOT NULL,
  `user_id` int NOT NULL,
  UNIQUE KEY `groups_users_ids` (`group_id`,`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `import_items`;
CREATE TABLE `import_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `import_id` int NOT NULL,
  `position` int NOT NULL,
  `obj_id` int DEFAULT NULL,
  `message` text,
  `unique_id` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_import_items_on_import_id_and_unique_id` (`import_id`,`unique_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `imports`;
CREATE TABLE `imports` (
  `id` int NOT NULL AUTO_INCREMENT,
  `type` varchar(255) DEFAULT NULL,
  `user_id` int NOT NULL,
  `filename` varchar(255) DEFAULT NULL,
  `settings` text,
  `total_items` int DEFAULT NULL,
  `finished` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `invoice_lines`;
CREATE TABLE `invoice_lines` (
  `id` int NOT NULL AUTO_INCREMENT,
  `invoice_id` int DEFAULT NULL,
  `position` int DEFAULT NULL,
  `quantity` decimal(10,2) NOT NULL DEFAULT '1.00',
  `description` text,
  `tax` decimal(20,2) DEFAULT NULL,
  `price` decimal(20,2) NOT NULL DEFAULT '0.00',
  `units` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `discount` decimal(6,4) DEFAULT NULL,
  `product_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_invoice_lines_on_invoice_id` (`invoice_id`),
  KEY `index_invoice_lines_on_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `invoice_payments`;
CREATE TABLE `invoice_payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `amount` decimal(20,2) DEFAULT NULL,
  `payment_date` timestamp NULL DEFAULT NULL,
  `invoice_id` int DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `operation_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_invoice_payments_on_invoice_id` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `invoices`;
CREATE TABLE `invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `number` varchar(255) DEFAULT NULL,
  `invoice_date` datetime DEFAULT NULL,
  `discount` decimal(20,2) NOT NULL DEFAULT '0.00',
  `discount_type` int NOT NULL DEFAULT '0',
  `description` text,
  `due_date` datetime DEFAULT NULL,
  `language` varchar(255) DEFAULT NULL,
  `currency` varchar(255) DEFAULT NULL,
  `status_id` int DEFAULT NULL,
  `contact_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `amount` decimal(20,2) NOT NULL DEFAULT '0.00',
  `comments_count` int DEFAULT NULL,
  `paid_date` timestamp NULL DEFAULT NULL,
  `balance` decimal(20,2) DEFAULT '0.00',
  `type` varchar(255) DEFAULT NULL,
  `order_number` varchar(255) DEFAULT NULL,
  `template_id` int DEFAULT NULL,
  `is_recurring` tinyint(1) DEFAULT '0',
  `recurring_period` varchar(255) DEFAULT NULL,
  `recurring_occurrences` int DEFAULT NULL,
  `recurring_action` int DEFAULT NULL,
  `recurring_profile_id` int DEFAULT NULL,
  `recurring_number` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_invoices_on_contact_id` (`contact_id`),
  KEY `index_invoices_on_project_id` (`project_id`),
  KEY `index_invoices_on_status_id` (`status_id`),
  KEY `index_invoices_on_assigned_to_id` (`assigned_to_id`),
  KEY `index_invoices_on_author_id` (`author_id`),
  KEY `index_invoices_on_order_number` (`order_number`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `issue_badge_user_settings`;
CREATE TABLE `issue_badge_user_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `enabled` tinyint(1) DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  `query_id` int DEFAULT NULL,
  `show_assigned_to_group` tinyint(1) DEFAULT NULL,
  `badge_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `index_issue_badge_user_settings_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `issue_categories`;
CREATE TABLE `issue_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL DEFAULT '0',
  `name` varchar(60) NOT NULL DEFAULT '',
  `assigned_to_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `issue_categories_project_id` (`project_id`),
  KEY `index_issue_categories_on_assigned_to_id` (`assigned_to_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `issue_relations`;
CREATE TABLE `issue_relations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_from_id` int NOT NULL,
  `issue_to_id` int NOT NULL,
  `relation_type` varchar(255) NOT NULL DEFAULT '',
  `delay` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `index_issue_relations_on_issue_from_id_and_issue_to_id` (`issue_from_id`,`issue_to_id`),
  KEY `index_issue_relations_on_issue_from_id` (`issue_from_id`),
  KEY `index_issue_relations_on_issue_to_id` (`issue_to_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `issue_statuses`;
CREATE TABLE `issue_statuses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL DEFAULT '',
  `description` varchar(255) DEFAULT NULL,
  `is_closed` tinyint(1) NOT NULL DEFAULT '0',
  `position` int DEFAULT NULL,
  `default_done_ratio` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_issue_statuses_on_position` (`position`),
  KEY `index_issue_statuses_on_is_closed` (`is_closed`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `issues`;
CREATE TABLE `issues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tracker_id` int NOT NULL,
  `project_id` int NOT NULL,
  `subject` varchar(255) NOT NULL DEFAULT '',
  `description` longtext,
  `due_date` date DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  `status_id` int NOT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `priority_id` int NOT NULL,
  `fixed_version_id` int DEFAULT NULL,
  `author_id` int NOT NULL,
  `lock_version` int NOT NULL DEFAULT '0',
  `created_on` timestamp NULL DEFAULT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `done_ratio` int NOT NULL DEFAULT '0',
  `estimated_hours` float DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `root_id` int DEFAULT NULL,
  `lft` int DEFAULT NULL,
  `rgt` int DEFAULT NULL,
  `is_private` tinyint(1) NOT NULL DEFAULT '0',
  `closed_on` datetime DEFAULT NULL,
  `sprint_id` int DEFAULT NULL,
  `position` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `issues_project_id` (`project_id`),
  KEY `index_issues_on_status_id` (`status_id`),
  KEY `index_issues_on_category_id` (`category_id`),
  KEY `index_issues_on_assigned_to_id` (`assigned_to_id`),
  KEY `index_issues_on_fixed_version_id` (`fixed_version_id`),
  KEY `index_issues_on_tracker_id` (`tracker_id`),
  KEY `index_issues_on_priority_id` (`priority_id`),
  KEY `index_issues_on_author_id` (`author_id`),
  KEY `index_issues_on_created_on` (`created_on`),
  KEY `index_issues_on_root_id_and_lft_and_rgt` (`root_id`,`lft`,`rgt`),
  KEY `index_issues_on_parent_id` (`parent_id`),
  KEY `issues_sprint_id` (`sprint_id`),
  KEY `issues_position` (`position`),
  KEY `idx_issues_assigned_tracker` (`assigned_to_id`,`tracker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `journal_details`;
CREATE TABLE `journal_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `journal_id` int NOT NULL DEFAULT '0',
  `property` varchar(30) NOT NULL DEFAULT '',
  `prop_key` varchar(30) NOT NULL DEFAULT '',
  `old_value` longtext,
  `value` longtext,
  PRIMARY KEY (`id`),
  KEY `journal_details_journal_id` (`journal_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `journals`;
CREATE TABLE `journals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `journalized_id` int NOT NULL DEFAULT '0',
  `journalized_type` varchar(30) NOT NULL DEFAULT '',
  `user_id` int NOT NULL DEFAULT '0',
  `notes` longtext,
  `created_on` datetime NOT NULL,
  `updated_on` datetime DEFAULT NULL,
  `updated_by_id` int DEFAULT NULL,
  `private_notes` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `journals_journalized_id` (`journalized_id`,`journalized_type`),
  KEY `index_journals_on_user_id` (`user_id`),
  KEY `index_journals_on_journalized_id` (`journalized_id`),
  KEY `index_journals_on_created_on` (`created_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `member_roles`;
CREATE TABLE `member_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `member_id` int NOT NULL,
  `role_id` int NOT NULL,
  `inherited_from` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_member_roles_on_member_id` (`member_id`),
  KEY `index_member_roles_on_role_id` (`role_id`),
  KEY `index_member_roles_on_inherited_from` (`inherited_from`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `members`;
CREATE TABLE `members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT '0',
  `project_id` int NOT NULL DEFAULT '0',
  `created_on` timestamp NULL DEFAULT NULL,
  `mail_notification` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `index_members_on_user_id_and_project_id` (`user_id`,`project_id`),
  KEY `index_members_on_user_id` (`user_id`),
  KEY `index_members_on_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `messages`;
CREATE TABLE `messages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `board_id` int NOT NULL,
  `parent_id` int DEFAULT NULL,
  `subject` varchar(255) NOT NULL DEFAULT '',
  `content` text,
  `author_id` int DEFAULT NULL,
  `replies_count` int NOT NULL DEFAULT '0',
  `last_reply_id` int DEFAULT NULL,
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  `locked` tinyint(1) DEFAULT '0',
  `sticky` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `messages_board_id` (`board_id`),
  KEY `messages_parent_id` (`parent_id`),
  KEY `index_messages_on_last_reply_id` (`last_reply_id`),
  KEY `index_messages_on_author_id` (`author_id`),
  KEY `index_messages_on_created_on` (`created_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `news`;
CREATE TABLE `news` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `title` varchar(60) NOT NULL DEFAULT '',
  `summary` varchar(255) DEFAULT '',
  `description` text,
  `author_id` int NOT NULL DEFAULT '0',
  `created_on` timestamp NULL DEFAULT NULL,
  `comments_count` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `news_project_id` (`project_id`),
  KEY `index_news_on_author_id` (`author_id`),
  KEY `index_news_on_created_on` (`created_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `notes`;
CREATE TABLE `notes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `subject` varchar(255) DEFAULT NULL,
  `content` text,
  `source_id` int DEFAULT NULL,
  `source_type` varchar(255) DEFAULT NULL,
  `author_id` int DEFAULT NULL,
  `created_on` datetime DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `type_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_notes_on_source_id_and_source_type` (`source_id`,`source_type`),
  KEY `index_notes_on_author_id` (`author_id`),
  KEY `index_notes_on_type_id` (`type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `operation_categories`;
CREATE TABLE `operation_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `position` int DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `lft` int DEFAULT NULL,
  `rgt` int DEFAULT NULL,
  `code` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_operation_categories_on_lft` (`lft`),
  KEY `index_operation_categories_on_rgt` (`rgt`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `operation_objects`;
CREATE TABLE `operation_objects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `operation_id` int DEFAULT NULL,
  `operationable_id` int DEFAULT NULL,
  `operationable_type` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `operations`;
CREATE TABLE `operations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `amount` decimal(10,2) NOT NULL,
  `category_id` int NOT NULL,
  `account_id` int NOT NULL,
  `contact_id` int DEFAULT NULL,
  `comments_count` int DEFAULT NULL,
  `operation_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `author_id` int NOT NULL,
  `description` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `assigned_to_id` int DEFAULT NULL,
  `is_approved` tinyint(1) NOT NULL DEFAULT '0',
  `income` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `pending_efforts`;
CREATE TABLE `pending_efforts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_id` int NOT NULL,
  `date` date NOT NULL,
  `effort` float DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `pending_efforts_issue` (`issue_id`),
  KEY `pending_efforts_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `prices`;
CREATE TABLE `prices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `enumerations_id` int DEFAULT NULL,
  `price` float DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_prices_on_enumerations_id` (`enumerations_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `projects`;
CREATE TABLE `projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL DEFAULT '',
  `description` text,
  `homepage` varchar(255) DEFAULT '',
  `is_public` tinyint(1) NOT NULL DEFAULT '1',
  `parent_id` int DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  `identifier` varchar(255) DEFAULT NULL,
  `status` int NOT NULL DEFAULT '1',
  `lft` int DEFAULT NULL,
  `rgt` int DEFAULT NULL,
  `inherit_members` tinyint(1) NOT NULL DEFAULT '0',
  `default_version_id` int DEFAULT NULL,
  `default_assigned_to_id` int DEFAULT NULL,
  `activity_report_settings` text,
  `indicator_left_top` text,
  `indicator_left_bottom` text,
  `indicator_right` text,
  `product_backlog_id` int DEFAULT NULL,
  `default_issue_query_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_projects_on_lft` (`lft`),
  KEY `index_projects_on_rgt` (`rgt`),
  KEY `projects_product_backlog_id` (`product_backlog_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `projects_trackers`;
CREATE TABLE `projects_trackers` (
  `project_id` int NOT NULL DEFAULT '0',
  `tracker_id` int NOT NULL DEFAULT '0',
  UNIQUE KEY `projects_trackers_unique` (`project_id`,`tracker_id`),
  KEY `projects_trackers_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `queries`;
CREATE TABLE `queries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `name` varchar(255) NOT NULL DEFAULT '',
  `filters` text,
  `user_id` int NOT NULL DEFAULT '0',
  `column_names` text,
  `sort_criteria` text,
  `group_by` varchar(255) DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `visibility` int DEFAULT '0',
  `options` text,
  `description` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_queries_on_project_id` (`project_id`),
  KEY `index_queries_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `queries_roles`;
CREATE TABLE `queries_roles` (
  `query_id` int NOT NULL,
  `role_id` int NOT NULL,
  UNIQUE KEY `queries_roles_ids` (`query_id`,`role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `redhopper_issues`;
CREATE TABLE `redhopper_issues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `issue_id` int NOT NULL,
  `blocked` tinyint(1) DEFAULT '0',
  `position` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_redhopper_issues_on_issue_id` (`issue_id`),
  CONSTRAINT `fk_rails_d346a13856` FOREIGN KEY (`issue_id`) REFERENCES `issues` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `repositories`;
CREATE TABLE `repositories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL DEFAULT '0',
  `url` varchar(255) NOT NULL DEFAULT '',
  `login` varchar(60) DEFAULT '',
  `password` varchar(255) DEFAULT '',
  `root_url` varchar(255) DEFAULT '',
  `type` varchar(255) DEFAULT NULL,
  `path_encoding` varchar(64) DEFAULT NULL,
  `log_encoding` varchar(64) DEFAULT NULL,
  `extra_info` longtext,
  `identifier` varchar(255) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_on` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_repositories_on_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `rich_rich_files`;
CREATE TABLE `rich_rich_files` (
  `id` int NOT NULL AUTO_INCREMENT,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `rich_file_file_name` varchar(255) DEFAULT NULL,
  `rich_file_content_type` varchar(255) DEFAULT NULL,
  `rich_file_file_size` int DEFAULT NULL,
  `rich_file_updated_at` datetime DEFAULT NULL,
  `owner_type` varchar(255) DEFAULT NULL,
  `owner_id` int DEFAULT NULL,
  `uri_cache` text,
  `simplified_type` varchar(255) DEFAULT 'file',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL DEFAULT '',
  `position` int DEFAULT NULL,
  `assignable` tinyint(1) DEFAULT '1',
  `builtin` int NOT NULL DEFAULT '0',
  `permissions` text,
  `issues_visibility` varchar(30) NOT NULL DEFAULT 'default',
  `users_visibility` varchar(30) NOT NULL DEFAULT 'members_of_visible_projects',
  `time_entries_visibility` varchar(30) NOT NULL DEFAULT 'all',
  `all_roles_managed` tinyint(1) NOT NULL DEFAULT '1',
  `settings` text,
  `default_time_entry_activity_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `roles_managed_roles`;
CREATE TABLE `roles_managed_roles` (
  `role_id` int NOT NULL,
  `managed_role_id` int NOT NULL,
  UNIQUE KEY `index_roles_managed_roles_on_role_id_and_managed_role_id` (`role_id`,`managed_role_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `schema_migrations`;
CREATE TABLE `schema_migrations` (
  `version` varchar(255) NOT NULL,
  PRIMARY KEY (`version`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `settings`;
CREATE TABLE `settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL DEFAULT '',
  `value` longtext CHARACTER SET latin1 COLLATE latin1_swedish_ci,
  `updated_on` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_settings_on_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `sprint_efforts`;
CREATE TABLE `sprint_efforts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `sprint_id` int NOT NULL,
  `user_id` int NOT NULL,
  `date` date NOT NULL,
  `effort` float DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sprint_efforts_sprint` (`sprint_id`),
  KEY `sprint_efforts_user` (`user_id`),
  KEY `sprint_efforts_date` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `sprints`;
CREATE TABLE `sprints` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` text,
  `sprint_start_date` date DEFAULT NULL,
  `sprint_end_date` date DEFAULT NULL,
  `user_id` int NOT NULL,
  `project_id` int NOT NULL,
  `created_on` datetime DEFAULT NULL,
  `updated_on` datetime DEFAULT NULL,
  `is_product_backlog` tinyint(1) DEFAULT '0',
  `status` varchar(10) DEFAULT 'open',
  `shared` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `sprints_name` (`name`),
  KEY `sprints_user` (`user_id`),
  KEY `sprints_project` (`project_id`),
  KEY `sprints_is_product_backlog` (`is_product_backlog`),
  KEY `sprints_status` (`status`),
  KEY `sprints_shared` (`shared`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `taggings`;
CREATE TABLE `taggings` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `tag_id` int DEFAULT NULL,
  `taggable_id` int DEFAULT NULL,
  `taggable_type` varchar(255) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_taggings_on_tag_id` (`tag_id`),
  KEY `index_taggings_on_taggable_id_and_taggable_type` (`taggable_id`,`taggable_type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `tags`;
CREATE TABLE `tags` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `time_entries`;
CREATE TABLE `time_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `author_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `issue_id` int DEFAULT NULL,
  `hours` float NOT NULL,
  `comments` varchar(1024) DEFAULT NULL,
  `activity_id` int NOT NULL,
  `spent_on` date NOT NULL,
  `tyear` int NOT NULL,
  `tmonth` int NOT NULL,
  `tweek` int NOT NULL,
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `time_entries_project_id` (`project_id`),
  KEY `time_entries_issue_id` (`issue_id`),
  KEY `index_time_entries_on_activity_id` (`activity_id`),
  KEY `index_time_entries_on_created_on` (`created_on`),
  KEY `index_time_entries_hours` (`hours`),
  KEY `spent_on` (`spent_on`),
  KEY `idx_time_entries_user_spent` (`user_id`,`spent_on`),
  KEY `idx_time_entries_user_project` (`user_id`,`project_id`),
  KEY `idx_time_entries_issue_spent` (`issue_id`,`spent_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `tokens`;
CREATE TABLE `tokens` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT '0',
  `action` varchar(30) NOT NULL DEFAULT '',
  `value` varchar(40) NOT NULL DEFAULT '',
  `created_on` datetime NOT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tokens_value` (`value`),
  KEY `index_tokens_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `trackers`;
CREATE TABLE `trackers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(30) NOT NULL DEFAULT '',
  `description` varchar(255) DEFAULT NULL,
  `position` int DEFAULT NULL,
  `is_in_roadmap` tinyint(1) NOT NULL DEFAULT '1',
  `fields_bits` int DEFAULT '0',
  `default_status_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `user_preferences`;
CREATE TABLE `user_preferences` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL DEFAULT '0',
  `others` text,
  `hide_mail` tinyint(1) DEFAULT '1',
  `time_zone` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_user_preferences_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `login` varchar(255) NOT NULL DEFAULT '',
  `hashed_password` varchar(40) NOT NULL DEFAULT '',
  `firstname` varchar(30) NOT NULL DEFAULT '',
  `lastname` varchar(255) NOT NULL DEFAULT '',
  `admin` tinyint(1) NOT NULL DEFAULT '0',
  `status` int NOT NULL DEFAULT '1',
  `last_login_on` datetime DEFAULT NULL,
  `language` varchar(5) DEFAULT '',
  `auth_source_id` int DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  `type` varchar(255) DEFAULT NULL,
  `mail_notification` varchar(255) NOT NULL DEFAULT '',
  `salt` varchar(64) DEFAULT NULL,
  `must_change_passwd` tinyint(1) NOT NULL DEFAULT '0',
  `passwd_changed_on` datetime DEFAULT NULL,
  `created_by_omniauth_saml` tinyint(1) DEFAULT '0',
  `twofa_scheme` varchar(255) DEFAULT NULL,
  `twofa_totp_key` varchar(255) DEFAULT NULL,
  `twofa_totp_last_used_at` int DEFAULT NULL,
  `twofa_required` tinyint(1) DEFAULT '0',
  `parent_id` int DEFAULT NULL,
  `lft` int DEFAULT NULL,
  `rgt` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_users_on_id_and_type` (`id`,`type`),
  KEY `index_users_on_auth_source_id` (`auth_source_id`),
  KEY `index_users_on_type` (`type`),
  KEY `index_users_firstname` (`firstname`),
  KEY `status` (`status`),
  KEY `parent_id` (`parent_id`),
  KEY `created_on` (`created_on`),
  KEY `idx_users_status_auth` (`status`,`auth_source_id`),
  KEY `idx_users_status_project` (`status`,`id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `versions`;
CREATE TABLE `versions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL DEFAULT '0',
  `name` varchar(255) NOT NULL DEFAULT '',
  `description` varchar(255) DEFAULT '',
  `effective_date` date DEFAULT NULL,
  `created_on` timestamp NULL DEFAULT NULL,
  `updated_on` timestamp NULL DEFAULT NULL,
  `wiki_page_title` varchar(255) DEFAULT NULL,
  `status` varchar(255) DEFAULT 'open',
  `sharing` varchar(255) NOT NULL DEFAULT 'none',
  PRIMARY KEY (`id`),
  KEY `versions_project_id` (`project_id`),
  KEY `index_versions_on_sharing` (`sharing`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `watchers`;
CREATE TABLE `watchers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `watchable_type` varchar(255) NOT NULL DEFAULT '',
  `watchable_id` int NOT NULL DEFAULT '0',
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `watchers_user_id_type` (`user_id`,`watchable_type`),
  KEY `index_watchers_on_user_id` (`user_id`),
  KEY `index_watchers_on_watchable_id_and_watchable_type` (`watchable_id`,`watchable_type`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `webhooks`;
CREATE TABLE `webhooks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `url` varchar(255) DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wiki_content_versions`;
CREATE TABLE `wiki_content_versions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `wiki_content_id` int NOT NULL,
  `page_id` int NOT NULL,
  `author_id` int DEFAULT NULL,
  `data` longblob,
  `compression` varchar(6) DEFAULT '',
  `comments` varchar(1024) DEFAULT '',
  `updated_on` datetime NOT NULL,
  `version` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `wiki_content_versions_wcid` (`wiki_content_id`),
  KEY `index_wiki_content_versions_on_updated_on` (`updated_on`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `wiki_contents`;
CREATE TABLE `wiki_contents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `page_id` int NOT NULL,
  `author_id` int DEFAULT NULL,
  `text` longtext,
  `comments` varchar(1024) DEFAULT '',
  `updated_on` datetime NOT NULL,
  `version` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `wiki_contents_page_id` (`page_id`),
  KEY `index_wiki_contents_on_author_id` (`author_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `wiki_pages`;
CREATE TABLE `wiki_pages` (
  `id` int NOT NULL AUTO_INCREMENT,
  `wiki_id` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `created_on` datetime NOT NULL,
  `protected` tinyint(1) NOT NULL DEFAULT '0',
  `parent_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `wiki_pages_wiki_id_title` (`wiki_id`,`title`),
  KEY `index_wiki_pages_on_wiki_id` (`wiki_id`),
  KEY `index_wiki_pages_on_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `wiki_redirects`;
CREATE TABLE `wiki_redirects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `wiki_id` int NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `redirects_to` varchar(255) DEFAULT NULL,
  `created_on` datetime NOT NULL,
  `redirects_to_wiki_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `wiki_redirects_wiki_id_title` (`wiki_id`,`title`),
  KEY `index_wiki_redirects_on_wiki_id` (`wiki_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `wikis`;
CREATE TABLE `wikis` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `start_page` varchar(255) NOT NULL,
  `status` int NOT NULL DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `wikis_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


DROP TABLE IF EXISTS `wk_acc_invoice_components`;
CREATE TABLE `wk_acc_invoice_components` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `account_project_id` bigint NOT NULL,
  `invoice_component_id` bigint NOT NULL,
  `value` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_acc_invoice_components_on_account_project_id` (`account_project_id`),
  KEY `index_wk_acc_invoice_components_on_invoice_component_id` (`invoice_component_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_acc_project_taxes`;
CREATE TABLE `wk_acc_project_taxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `account_project_id` int NOT NULL,
  `tax_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_acc_project_taxes_on_account_project_id` (`account_project_id`),
  KEY `index_wk_acc_project_taxes_on_tax_id` (`tax_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_account_projects`;
CREATE TABLE `wk_account_projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `itemized_bill` tinyint(1) DEFAULT NULL,
  `apply_tax` tinyint(1) DEFAULT NULL,
  `billing_type` varchar(3) DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `include_expense` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `index_wk_account_projects_on_project_id` (`project_id`),
  KEY `index_wk_account_projects_on_parent_type_and_parent_id` (`parent_type`,`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_accounts`;
CREATE TABLE `wk_accounts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `account_type` varchar(3) DEFAULT NULL,
  `account_billing` tinyint(1) DEFAULT '0',
  `address_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `activity_id` int DEFAULT NULL,
  `account_category` varchar(255) DEFAULT NULL,
  `industry` varchar(255) DEFAULT NULL,
  `annual_revenue` float DEFAULT NULL,
  `description` text,
  `assigned_user_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `account_number` varchar(255) DEFAULT NULL,
  `tax_number` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_accounts_on_address_id` (`address_id`),
  KEY `index_wk_accounts_on_activity_id` (`activity_id`),
  KEY `index_wk_accounts_on_location_id` (`location_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_addresses`;
CREATE TABLE `wk_addresses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `address1` varchar(255) DEFAULT NULL,
  `address2` varchar(255) DEFAULT NULL,
  `work_phone` varchar(255) DEFAULT NULL,
  `home_phone` varchar(255) DEFAULT NULL,
  `mobile` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `fax` varchar(255) DEFAULT NULL,
  `city` varchar(255) DEFAULT NULL,
  `country` varchar(255) DEFAULT NULL,
  `state` varchar(255) DEFAULT NULL,
  `pin` varchar(16) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `department` varchar(255) DEFAULT NULL,
  `website` varchar(255) DEFAULT NULL,
  `longitude` decimal(30,20) DEFAULT NULL,
  `latitude` decimal(30,20) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_asset_depreciations`;
CREATE TABLE `wk_asset_depreciations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `inventory_item_id` int DEFAULT NULL,
  `gl_transaction_id` int DEFAULT NULL,
  `depreciation_date` date DEFAULT NULL,
  `actual_amount` float DEFAULT NULL,
  `depreciation_amount` float DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_asset_depreciations_on_inventory_item_id` (`inventory_item_id`),
  KEY `index_wk_asset_depreciations_on_gl_transaction_id` (`gl_transaction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_asset_properties`;
CREATE TABLE `wk_asset_properties` (
  `id` int NOT NULL AUTO_INCREMENT,
  `inventory_item_id` int DEFAULT NULL,
  `matterial_entry_id` int DEFAULT NULL,
  `name` varchar(255) DEFAULT NULL,
  `owner_type` varchar(3) DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `rate` float DEFAULT NULL,
  `rate_per` varchar(3) DEFAULT NULL,
  `is_disposed` tinyint(1) DEFAULT NULL,
  `in_use` tinyint(1) DEFAULT NULL,
  `disposed_rate` float DEFAULT NULL,
  `current_value` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `gl_transaction_id` bigint DEFAULT NULL,
  `longitude` decimal(30,20) DEFAULT NULL,
  `latitude` decimal(30,20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_asset_properties_on_inventory_item_id` (`inventory_item_id`),
  KEY `index_wk_asset_properties_on_matterial_entry_id` (`matterial_entry_id`),
  KEY `index_wk_asset_properties_on_gl_transaction_id` (`gl_transaction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_attendances`;
CREATE TABLE `wk_attendances` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `start_time` datetime DEFAULT NULL,
  `end_time` datetime DEFAULT NULL,
  `hours` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `s_longitude` decimal(30,20) DEFAULT NULL,
  `s_latitude` decimal(30,20) DEFAULT NULL,
  `e_longitude` decimal(30,20) DEFAULT NULL,
  `e_latitude` decimal(30,20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_attendances_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_attribute_groups`;
CREATE TABLE `wk_attribute_groups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_billing_schedules`;
CREATE TABLE `wk_billing_schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `milestone` varchar(255) DEFAULT NULL,
  `bill_date` date DEFAULT NULL,
  `amount` decimal(16,2) DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `invoice_id` int DEFAULT NULL,
  `account_project_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_billing_schedules_on_account_project_id` (`account_project_id`),
  KEY `index_wk_billing_schedules_on_invoice_id` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_brand_products`;
CREATE TABLE `wk_brand_products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `brand_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_brand_products_on_product_id` (`product_id`),
  KEY `index_wk_brand_products_on_brand_id` (`brand_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_brands`;
CREATE TABLE `wk_brands` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_candidates`;
CREATE TABLE `wk_candidates` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `lead_id` bigint NOT NULL,
  `college` varchar(255) DEFAULT NULL,
  `degree` varchar(255) DEFAULT NULL,
  `pass_out` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_candidates_on_lead_id` (`lead_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_consumed_items`;
CREATE TABLE `wk_consumed_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `serial_number` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `consumer_type` varchar(255) DEFAULT NULL,
  `consumer_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_consumed_items_on_consumer` (`consumer_type`,`consumer_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_contracts`;
CREATE TABLE `wk_contracts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `contract_number` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_contracts_on_project_id` (`project_id`),
  KEY `index_wk_contracts_on_parent_type_and_parent_id` (`parent_type`,`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_crm_activities`;
CREATE TABLE `wk_crm_activities` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `status` varchar(3) NOT NULL,
  `description` text,
  `start_date` datetime DEFAULT NULL,
  `end_date` datetime DEFAULT NULL,
  `status_update_on` datetime DEFAULT NULL,
  `activity_type` varchar(3) NOT NULL,
  `direction` varchar(3) DEFAULT NULL,
  `duration` int DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `assigned_user_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `longitude` decimal(30,20) DEFAULT NULL,
  `latitude` decimal(30,20) DEFAULT NULL,
  `rating` varchar(255) DEFAULT NULL,
  `interview_type_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_crm_activities_on_parent_type_and_parent_id` (`parent_type`,`parent_id`),
  KEY `index_wk_crm_activities_on_interview_type_id` (`interview_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_crm_contacts`;
CREATE TABLE `wk_crm_contacts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `first_name` varchar(255) DEFAULT NULL,
  `last_name` varchar(255) DEFAULT NULL,
  `address_id` int DEFAULT NULL,
  `title` varchar(255) DEFAULT NULL,
  `department` varchar(255) DEFAULT NULL,
  `assigned_user_id` int DEFAULT NULL,
  `salutation` varchar(255) DEFAULT NULL,
  `description` text,
  `account_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `contact_type` varchar(5) DEFAULT 'C',
  `location_id` int DEFAULT NULL,
  `contact_id` int DEFAULT NULL,
  `relationship_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_crm_contacts_on_address_id` (`address_id`),
  KEY `index_wk_crm_contacts_on_location_id` (`location_id`),
  KEY `index_wk_crm_contacts_on_contact_id` (`contact_id`),
  KEY `index_wk_crm_contacts_on_relationship_id` (`relationship_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_crm_enumerations`;
CREATE TABLE `wk_crm_enumerations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `position` varchar(255) DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT NULL,
  `active` tinyint(1) DEFAULT NULL,
  `enum_type` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_delivery_items`;
CREATE TABLE `wk_delivery_items` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `shipment_id` bigint DEFAULT NULL,
  `location_id` bigint DEFAULT NULL,
  `inventory_item_id` bigint NOT NULL,
  `org_selling_price` float DEFAULT NULL,
  `org_currency` varchar(5) DEFAULT NULL,
  `selling_price` float DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `total_quantity` float DEFAULT NULL,
  `serial_number` varchar(255) DEFAULT NULL,
  `running_sn` varchar(255) DEFAULT NULL,
  `notes` text,
  `project_id` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_delivery_items_on_shipment_id` (`shipment_id`),
  KEY `index_wk_delivery_items_on_location_id` (`location_id`),
  KEY `index_wk_delivery_items_on_inventory_item_id` (`inventory_item_id`),
  KEY `index_wk_delivery_items_on_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_ex_currency_rates`;
CREATE TABLE `wk_ex_currency_rates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `from_c` varchar(5) DEFAULT '$',
  `to_c` varchar(5) DEFAULT '$',
  `ex_rate` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_expense_entries`;
CREATE TABLE `wk_expense_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `author_id` int DEFAULT NULL,
  `user_id` int NOT NULL,
  `issue_id` int DEFAULT NULL,
  `amount` float NOT NULL,
  `comments` varchar(1024) DEFAULT NULL,
  `activity_id` int NOT NULL,
  `spent_on` date NOT NULL,
  `tyear` int NOT NULL,
  `tmonth` int NOT NULL,
  `tweek` int NOT NULL,
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  `currency` varchar(5) DEFAULT '$',
  `payroll_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `wk_expense_entries_project_id` (`project_id`),
  KEY `wk_expense_entries_issue_id` (`issue_id`),
  KEY `index_wk_expense_entries_on_payroll_id` (`payroll_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_gl_salaries`;
CREATE TABLE `wk_gl_salaries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `salary_date` date NOT NULL,
  `gl_transaction_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_gl_transaction_details`;
CREATE TABLE `wk_gl_transaction_details` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ledger_id` int NOT NULL,
  `gl_transaction_id` int NOT NULL,
  `detail_type` varchar(3) NOT NULL,
  `amount` decimal(16,2) DEFAULT NULL,
  `currency` varchar(5) DEFAULT NULL,
  `original_amount` decimal(16,2) DEFAULT NULL,
  `original_currency` varchar(5) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_gl_transaction_details_on_ledger_id` (`ledger_id`),
  KEY `index_wk_gl_transaction_details_on_gl_transaction_id` (`gl_transaction_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_gl_transactions`;
CREATE TABLE `wk_gl_transactions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `trans_type` varchar(3) NOT NULL,
  `trans_date` date NOT NULL,
  `comment` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `tyear` int NOT NULL DEFAULT '0',
  `tmonth` int NOT NULL DEFAULT '0',
  `tweek` int NOT NULL DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_group_permissions`;
CREATE TABLE `wk_group_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `permission_id` int DEFAULT NULL,
  `group_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_group_permissions_on_permission_id` (`permission_id`),
  KEY `index_wk_group_permissions_on_group_id` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_h_user_salary_components`;
CREATE TABLE `wk_h_user_salary_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `user_salary_component_id` int NOT NULL,
  `salary_component_id` int NOT NULL,
  `dependent_id` int DEFAULT NULL,
  `factor` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_income_taxes`;
CREATE TABLE `wk_income_taxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `name` varchar(255) NOT NULL,
  `value` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_income_taxes_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_inventory_items`;
CREATE TABLE `wk_inventory_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_item_id` int NOT NULL,
  `product_attribute_id` int DEFAULT NULL,
  `product_type` varchar(3) NOT NULL DEFAULT 'I',
  `notes` text,
  `status` varchar(5) NOT NULL DEFAULT 'o',
  `org_cost_price` float DEFAULT NULL,
  `org_selling_price` float DEFAULT NULL,
  `org_over_head_price` float DEFAULT NULL,
  `org_currency` varchar(5) DEFAULT NULL,
  `cost_price` float DEFAULT NULL,
  `selling_price` float DEFAULT NULL,
  `over_head_price` float DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `total_quantity` float DEFAULT NULL,
  `available_quantity` float DEFAULT NULL,
  `uom_id` int NOT NULL,
  `serial_number` varchar(255) DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `supplier_invoice_id` int DEFAULT NULL,
  `shipment_id` int DEFAULT NULL,
  `lock_version` int DEFAULT '0',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `parent_id` int DEFAULT NULL,
  `is_loggable` tinyint(1) DEFAULT '1',
  `from_id` int DEFAULT NULL,
  `project_id` int DEFAULT NULL,
  `running_sn` varchar(255) DEFAULT NULL,
  `invoice_item_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_inventory_items_on_product_item_id` (`product_item_id`),
  KEY `index_wk_inventory_items_on_product_attribute_id` (`product_attribute_id`),
  KEY `index_wk_inventory_items_on_uom_id` (`uom_id`),
  KEY `index_wk_inventory_items_on_location_id` (`location_id`),
  KEY `index_wk_inventory_items_on_supplier_invoice_id` (`supplier_invoice_id`),
  KEY `index_wk_inventory_items_on_shipment_id` (`shipment_id`),
  KEY `index_wk_inventory_items_on_parent_id` (`parent_id`),
  KEY `index_wk_inventory_items_on_from_id` (`from_id`),
  KEY `index_wk_inventory_items_on_project_id` (`project_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_invoice_components`;
CREATE TABLE `wk_invoice_components` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `value` varchar(255) DEFAULT NULL,
  `comp_type` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_invoice_items`;
CREATE TABLE `wk_invoice_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `rate` decimal(16,2) DEFAULT NULL,
  `amount` decimal(16,2) DEFAULT NULL,
  `quantity` float DEFAULT NULL,
  `item_type` varchar(3) NOT NULL DEFAULT 'i',
  `currency` varchar(5) DEFAULT '$',
  `project_id` int DEFAULT NULL,
  `modifier_id` int NOT NULL,
  `invoice_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `credit_invoice_id` int DEFAULT NULL,
  `credit_payment_item_id` int DEFAULT NULL,
  `product_id` int DEFAULT NULL,
  `original_amount` decimal(16,2) DEFAULT NULL,
  `original_currency` varchar(5) DEFAULT NULL,
  `invoice_item_type` varchar(255) DEFAULT NULL,
  `invoice_item_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_invoice_items_on_invoice_id` (`invoice_id`),
  KEY `index_wk_invoice_items_on_project_id` (`project_id`),
  KEY `index_wk_invoice_items_on_product_id` (`product_id`),
  KEY `idx_on_invoice_item_type_invoice_item_id_8ffbcf353e` (`invoice_item_type`,`invoice_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_invoices`;
CREATE TABLE `wk_invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status` varchar(3) NOT NULL DEFAULT 'o',
  `invoice_number` varchar(255) NOT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `invoice_date` date DEFAULT NULL,
  `closed_on` datetime DEFAULT NULL,
  `modifier_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `gl_transaction_id` int DEFAULT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `invoice_type` varchar(5) DEFAULT 'I',
  `invoice_num_key` int DEFAULT NULL,
  `confirm_num` varchar(255) DEFAULT NULL,
  `description` text,
  PRIMARY KEY (`id`),
  KEY `index_wk_invoices_on_gl_transaction_id` (`gl_transaction_id`),
  KEY `index_wk_invoices_on_parent_type_and_parent_id` (`parent_type`,`parent_id`),
  KEY `index_wk_invoices_on_invoice_number` (`invoice_number`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_issue_assignees`;
CREATE TABLE `wk_issue_assignees` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `issue_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_issue_assignees_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_issues`;
CREATE TABLE `wk_issues` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `issue_id` int DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `rate` float DEFAULT NULL,
  `rate_per` varchar(3) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_leads`;
CREATE TABLE `wk_leads` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status` varchar(3) NOT NULL,
  `status_update_on` datetime DEFAULT NULL,
  `opportunity_amount` decimal(10,0) DEFAULT NULL,
  `lead_source_id` int DEFAULT NULL,
  `referred_by` varchar(255) DEFAULT NULL,
  `account_id` int DEFAULT NULL,
  `contact_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_leave_reqs`;
CREATE TABLE `wk_leave_reqs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `leave_type_id` int NOT NULL,
  `start_date` datetime NOT NULL,
  `end_date` datetime NOT NULL,
  `leave_reasons` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `reviewer_comment` text,
  PRIMARY KEY (`id`),
  KEY `index_wk_leave_reqs_on_user_id` (`user_id`),
  KEY `index_wk_leave_reqs_on_leave_type_id` (`leave_type_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_ledgers`;
CREATE TABLE `wk_ledgers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `opening_balance` decimal(16,2) DEFAULT NULL,
  `currency` varchar(5) DEFAULT NULL,
  `ledger_type` varchar(3) NOT NULL,
  `owner` varchar(1) NOT NULL DEFAULT 's',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_locations`;
CREATE TABLE `wk_locations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `location_type_id` int NOT NULL,
  `address_id` int DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `is_main` tinyint(1) DEFAULT NULL,
  `attachment_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_locations_on_location_type_id` (`location_type_id`),
  KEY `index_wk_locations_on_address_id` (`address_id`),
  KEY `index_wk_locations_on_attachment_id` (`attachment_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_material_entries`;
CREATE TABLE `wk_material_entries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `user_id` int NOT NULL,
  `issue_id` int DEFAULT NULL,
  `quantity` float NOT NULL,
  `quantity_returned` float DEFAULT NULL,
  `org_selling_price` float DEFAULT NULL,
  `is_deleted` tinyint(1) DEFAULT '0',
  `org_currency` varchar(5) DEFAULT NULL,
  `selling_price` float DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `comments` varchar(1024) DEFAULT NULL,
  `activity_id` int NOT NULL,
  `spent_on` date NOT NULL,
  `tyear` int NOT NULL,
  `tmonth` int NOT NULL,
  `tweek` int NOT NULL,
  `created_on` datetime NOT NULL,
  `updated_on` datetime NOT NULL,
  `invoice_item_id` int DEFAULT NULL,
  `inventory_item_id` int DEFAULT NULL,
  `uom_id` int NOT NULL,
  `author_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_material_entries_on_invoice_item_id` (`invoice_item_id`),
  KEY `index_wk_material_entries_on_inventory_item_id` (`inventory_item_id`),
  KEY `index_wk_material_entries_on_uom_id` (`uom_id`),
  KEY `wk_material_entries_project_id` (`project_id`),
  KEY `wk_material_entries_issue_id` (`issue_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_mesure_units`;
CREATE TABLE `wk_mesure_units` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `short_desc` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_notifications`;
CREATE TABLE `wk_notifications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `modules` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `email` tinyint(1) NOT NULL DEFAULT '0',
  `active` tinyint(1) DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `index_wk_notifications_on_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_opportunities`;
CREATE TABLE `wk_opportunities` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `close_date` datetime NOT NULL,
  `amount` decimal(10,0) NOT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `assigned_user_id` int DEFAULT NULL,
  `opportunity_type_id` int DEFAULT NULL,
  `lead_source_id` int DEFAULT NULL,
  `probability` varchar(255) DEFAULT NULL,
  `next_step` varchar(255) DEFAULT NULL,
  `description` text,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_opportunities_on_parent_type_and_parent_id` (`parent_type`,`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_payment_items`;
CREATE TABLE `wk_payment_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `amount` float DEFAULT NULL,
  `currency` varchar(5) DEFAULT NULL,
  `is_deleted` tinyint(1) DEFAULT '0',
  `payment_id` int DEFAULT NULL,
  `invoice_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `modified_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `original_amount` decimal(16,2) DEFAULT NULL,
  `original_currency` varchar(5) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_payment_items_on_payment_id` (`payment_id`),
  KEY `index_wk_payment_items_on_invoice_id` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_payments`;
CREATE TABLE `wk_payments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `payment_date` date DEFAULT NULL,
  `description` text,
  `payment_type_id` int DEFAULT NULL,
  `reference_number` varchar(255) DEFAULT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `modified_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `gl_transaction_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_payments_on_parent_type_and_parent_id` (`parent_type`,`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_permissions`;
CREATE TABLE `wk_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `short_name` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `modules` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_po_quotes`;
CREATE TABLE `wk_po_quotes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `purchase_order_id` int NOT NULL,
  `quote_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_po_quotes_on_purchase_order_id` (`purchase_order_id`),
  KEY `index_wk_po_quotes_on_quote_id` (`quote_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_po_supplier_invoices`;
CREATE TABLE `wk_po_supplier_invoices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `purchase_order_id` int DEFAULT NULL,
  `supplier_inv_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_po_supplier_invoices_on_purchase_order_id` (`purchase_order_id`),
  KEY `index_wk_po_supplier_invoices_on_supplier_inv_id` (`supplier_inv_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_product_attributes`;
CREATE TABLE `wk_product_attributes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `group_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_product_attributes_on_group_id` (`group_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_product_categories`;
CREATE TABLE `wk_product_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `parent_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_product_categories_on_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_product_items`;
CREATE TABLE `wk_product_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `product_id` int NOT NULL,
  `brand_id` int DEFAULT NULL,
  `product_model_id` int DEFAULT NULL,
  `part_number` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_product_items_on_product_id` (`product_id`),
  KEY `index_wk_product_items_on_brand_id` (`brand_id`),
  KEY `index_wk_product_items_on_product_model_id` (`product_model_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_product_models`;
CREATE TABLE `wk_product_models` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `product_id` int NOT NULL,
  `brand_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_product_models_on_product_id` (`product_id`),
  KEY `index_wk_product_models_on_brand_id` (`brand_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_product_taxes`;
CREATE TABLE `wk_product_taxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tax_id` int NOT NULL,
  `product_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_product_taxes_on_tax_id` (`tax_id`),
  KEY `index_wk_product_taxes_on_product_id` (`product_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_products`;
CREATE TABLE `wk_products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `product_type` varchar(3) DEFAULT NULL,
  `category_id` int NOT NULL,
  `uom_id` int NOT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `modified_by_user_id` int DEFAULT NULL,
  `attribute_group_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `depreciation_rate` float DEFAULT NULL,
  `ledger_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_products_on_category_id` (`category_id`),
  KEY `index_wk_products_on_uom_id` (`uom_id`),
  KEY `index_wk_products_on_attribute_group_id` (`attribute_group_id`),
  KEY `index_wk_products_on_ledger_id` (`ledger_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_projects`;
CREATE TABLE `wk_projects` (
  `id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `billing_rate` float DEFAULT NULL,
  `billing_currency` varchar(5) DEFAULT '$',
  `is_issueSurvey_allowed` tinyint(1) DEFAULT '0',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `is_billable` tinyint(1) NOT NULL DEFAULT '0',
  `profit_overhead_percentage` float DEFAULT NULL,
  `allow_consumed_items` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_public_holidays`;
CREATE TABLE `wk_public_holidays` (
  `id` int NOT NULL AUTO_INCREMENT,
  `holiday_date` date DEFAULT NULL,
  `description` varchar(255) DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_public_holidays_on_location_id` (`location_id`),
  KEY `holiday` (`holiday_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_rfq_quotes`;
CREATE TABLE `wk_rfq_quotes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `rfq_id` int NOT NULL,
  `quote_id` int DEFAULT NULL,
  `is_won` tinyint(1) DEFAULT '0',
  `winning_note` varchar(255) DEFAULT NULL,
  `won_date` date DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_rfq_quotes_on_rfq_id` (`rfq_id`),
  KEY `index_wk_rfq_quotes_on_quote_id` (`quote_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_rfqs`;
CREATE TABLE `wk_rfqs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `description` text,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `status` varchar(5) NOT NULL DEFAULT 'o',
  `created_by_user_id` int DEFAULT NULL,
  `modified_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_sal_comp_conditions`;
CREATE TABLE `wk_sal_comp_conditions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lhs` int NOT NULL,
  `operators` varchar(5) NOT NULL,
  `rhs` float NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `rhs2` decimal(16,4) DEFAULT NULL,
  `sal_comp_dep_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_sal_comp_conditions_on_sal_comp_dep_id` (`sal_comp_dep_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_sal_comp_dependents`;
CREATE TABLE `wk_sal_comp_dependents` (
  `id` int NOT NULL AUTO_INCREMENT,
  `salary_component_id` int NOT NULL,
  `dependent_id` int DEFAULT NULL,
  `factor` decimal(16,4) DEFAULT NULL,
  `factor_op` varchar(5) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_sal_comp_dependents_on_salary_component_id` (`salary_component_id`),
  KEY `index_wk_sal_comp_dependents_on_dependent_id` (`dependent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_salaries`;
CREATE TABLE `wk_salaries` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `salary_component_id` int NOT NULL,
  `amount` float DEFAULT NULL,
  `salary_date` date DEFAULT NULL,
  `currency` varchar(5) DEFAULT '$',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_salaries_on_user_id` (`user_id`),
  KEY `index_wk_salaries_on_salary_component_id` (`salary_component_id`),
  KEY `index_wk_salaries_on_salary_date` (`salary_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_salary_components`;
CREATE TABLE `wk_salary_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `frequency` varchar(3) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `component_type` varchar(3) NOT NULL,
  `salary_type` varchar(3) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `ledger_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_salary_components_on_ledger_id` (`ledger_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_settings`;
CREATE TABLE `wk_settings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `value` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_shift_roles`;
CREATE TABLE `wk_shift_roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `shift_id` int DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `staff_count` int DEFAULT '0',
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_shift_roles_on_shift_id` (`shift_id`),
  KEY `index_wk_shift_roles_on_location_id` (`location_id`),
  KEY `index_wk_shift_roles_on_department_id` (`department_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_shift_schedules`;
CREATE TABLE `wk_shift_schedules` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `shift_id` int NOT NULL,
  `schedule_date` date DEFAULT NULL,
  `schedule_as` varchar(3) DEFAULT 'W',
  `schedule_type` varchar(3) DEFAULT 'S',
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_shift_schedules_on_user_id` (`user_id`),
  KEY `index_wk_shift_schedules_on_shift_id` (`shift_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_shifts`;
CREATE TABLE `wk_shifts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `in_active` tinyint(1) DEFAULT '1',
  `is_schedulable` tinyint(1) DEFAULT '1',
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_shipments`;
CREATE TABLE `wk_shipments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `serial_number` varchar(255) DEFAULT NULL,
  `shipment_type` varchar(3) DEFAULT NULL,
  `shipment_date` date DEFAULT NULL,
  `gl_transaction_id` int DEFAULT NULL,
  `parent_type` varchar(255) DEFAULT NULL,
  `parent_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `invoice_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_shipments_on_gl_transaction_id` (`gl_transaction_id`),
  KEY `index_wk_shipments_on_parent_type_and_parent_id` (`parent_type`,`parent_id`),
  KEY `index_wk_shipments_on_invoice_id` (`invoice_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_skills`;
CREATE TABLE `wk_skills` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `skill_set_id` bigint NOT NULL,
  `rating` int DEFAULT NULL,
  `last_used` int DEFAULT NULL,
  `experience` decimal(5,2) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `source_type` varchar(255) DEFAULT NULL,
  `source_id` bigint DEFAULT NULL,
  `interest_level` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_skills_on_user_id` (`user_id`),
  KEY `index_wk_skills_on_skill_set_id` (`skill_set_id`),
  KEY `index_wk_skills_on_source_type_and_source_id` (`source_type`,`source_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_spent_fors`;
CREATE TABLE `wk_spent_fors` (
  `id` int NOT NULL AUTO_INCREMENT,
  `spent_for_type` varchar(255) DEFAULT NULL,
  `spent_for_id` int DEFAULT NULL,
  `spent_type` varchar(255) DEFAULT NULL,
  `spent_id` int DEFAULT NULL,
  `spent_on_time` datetime DEFAULT NULL,
  `invoice_item_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `end_on` datetime DEFAULT NULL,
  `s_longitude` decimal(30,20) DEFAULT NULL,
  `s_latitude` decimal(30,20) DEFAULT NULL,
  `e_longitude` decimal(30,20) DEFAULT NULL,
  `e_latitude` decimal(30,20) DEFAULT NULL,
  `clock_action` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_spent_fors_on_spent_for_type_and_spent_for_id` (`spent_for_type`,`spent_for_id`),
  KEY `index_wk_spent_fors_on_spent_type_and_spent_id` (`spent_type`,`spent_id`),
  KEY `index_wk_spent_fors_on_invoice_item_id` (`invoice_item_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_statuses`;
CREATE TABLE `wk_statuses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `status_for_type` varchar(255) DEFAULT NULL,
  `status_for_id` int DEFAULT NULL,
  `status` varchar(5) NOT NULL,
  `status_date` datetime NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `status_by_id` int DEFAULT NULL,
  `longitude` decimal(30,20) DEFAULT NULL,
  `latitude` decimal(30,20) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_statuses_on_status_for_type_and_status_for_id` (`status_for_type`,`status_for_id`),
  KEY `index_wk_statuses_on_status_by_id` (`status_by_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_survey_answers`;
CREATE TABLE `wk_survey_answers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_choice_id` int DEFAULT NULL,
  `choice_text` text,
  `survey_question_id` int NOT NULL,
  `survey_response_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_survey_answers_on_survey_choice_id` (`survey_choice_id`),
  KEY `index_wk_survey_answers_on_survey_question_id` (`survey_question_id`),
  KEY `index_wk_survey_answers_on_survey_response_id` (`survey_response_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_survey_choices`;
CREATE TABLE `wk_survey_choices` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `survey_question_id` int NOT NULL,
  `points` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_survey_choices_on_survey_question_id` (`survey_question_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_survey_questions`;
CREATE TABLE `wk_survey_questions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `question_type` varchar(5) DEFAULT 'RB',
  `survey_id` int NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `is_reviewer_only` tinyint(1) NOT NULL DEFAULT '0',
  `is_mandatory` tinyint(1) NOT NULL DEFAULT '0',
  `not_in_report` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `index_wk_survey_questions_on_survey_id` (`survey_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_survey_responses`;
CREATE TABLE `wk_survey_responses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `survey_id` int NOT NULL,
  `user_id` int NOT NULL,
  `ip_address` varchar(60) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `survey_for_type` varchar(255) DEFAULT NULL,
  `survey_for_id` int DEFAULT NULL,
  `group_date` datetime DEFAULT NULL,
  `group_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_survey_responses_on_survey_id` (`survey_id`),
  KEY `index_wk_survey_responses_on_user_id` (`user_id`),
  KEY `index_wk_survey_responses_on_survey_for_type_and_survey_for_id` (`survey_for_type`,`survey_for_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_survey_reviews`;
CREATE TABLE `wk_survey_reviews` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `survey_response_id` int NOT NULL,
  `survey_question_id` int NOT NULL,
  `comment_text` text,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_survey_reviews_on_user_id` (`user_id`),
  KEY `index_wk_survey_reviews_on_survey_response_id` (`survey_response_id`),
  KEY `index_wk_survey_reviews_on_survey_question_id` (`survey_question_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_surveys`;
CREATE TABLE `wk_surveys` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `status` varchar(5) NOT NULL DEFAULT 'N',
  `group_id` int DEFAULT NULL,
  `survey_for_type` varchar(255) DEFAULT NULL,
  `survey_for_id` int DEFAULT NULL,
  `recur` tinyint(1) DEFAULT '0',
  `recur_every` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `is_review` tinyint(1) NOT NULL DEFAULT '0',
  `save_allowed` tinyint(1) DEFAULT NULL,
  `hide_response` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_surveys_on_survey_for_type_and_survey_for_id` (`survey_for_type`,`survey_for_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_taxes`;
CREATE TABLE `wk_taxes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(255) DEFAULT NULL,
  `rate_pct` float DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_te_locks`;
CREATE TABLE `wk_te_locks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lock_date` date NOT NULL,
  `locked_by` int NOT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_user_leaves`;
CREATE TABLE `wk_user_leaves` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `issue_id` int NOT NULL,
  `balance` float DEFAULT NULL,
  `accrual` float DEFAULT NULL,
  `used` float DEFAULT NULL,
  `accrual_on` date NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_user_leaves_on_user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_user_notifications`;
CREATE TABLE `wk_user_notifications` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `user_id` bigint NOT NULL,
  `notify_id` bigint NOT NULL,
  `seen` tinyint(1) NOT NULL DEFAULT '0',
  `seen_on` datetime DEFAULT NULL,
  `source_type` varchar(255) DEFAULT NULL,
  `source_id` bigint DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_user_notifications_on_user_id` (`user_id`),
  KEY `index_wk_user_notifications_on_notify_id` (`notify_id`),
  KEY `index_wk_user_notifications_on_source_type_and_source_id` (`source_type`,`source_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_user_salary_components`;
CREATE TABLE `wk_user_salary_components` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `salary_component_id` int NOT NULL,
  `dependent_id` int DEFAULT NULL,
  `factor` float DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `salary_type` varchar(3) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_user_salary_components_on_user_id` (`user_id`),
  KEY `index_wk_user_salary_components_on_salary_component_id` (`salary_component_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wk_users`;
CREATE TABLE `wk_users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `role_id` int DEFAULT NULL,
  `billing_rate` float DEFAULT NULL,
  `is_schedulable` tinyint(1) DEFAULT '1',
  `billing_currency` varchar(5) DEFAULT '$',
  `shift_id` int DEFAULT NULL,
  `location_id` int DEFAULT NULL,
  `department_id` int DEFAULT NULL,
  `address_id` int DEFAULT NULL,
  `join_date` date DEFAULT NULL,
  `birth_date` date DEFAULT NULL,
  `termination_date` date DEFAULT NULL,
  `custom_date1` date DEFAULT NULL,
  `custom_date2` date DEFAULT NULL,
  `gender` varchar(3) DEFAULT NULL,
  `bank_name` varchar(255) DEFAULT NULL,
  `account_number` varchar(1000) DEFAULT NULL,
  `bank_code` varchar(255) DEFAULT NULL,
  `tax_id` varchar(1000) DEFAULT NULL,
  `ss_id` varchar(1000) DEFAULT NULL,
  `id1` varchar(255) DEFAULT NULL,
  `id2` varchar(255) DEFAULT NULL,
  `id3` varchar(255) DEFAULT NULL,
  `custom_number1` float DEFAULT NULL,
  `custom_number2` float DEFAULT NULL,
  `created_by_user_id` int DEFAULT NULL,
  `updated_by_user_id` int DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  `source_type` varchar(255) DEFAULT NULL,
  `source_id` bigint DEFAULT NULL,
  `retirement_account` varchar(255) DEFAULT NULL,
  `state_insurance` varchar(255) DEFAULT NULL,
  `employee_id` varchar(255) DEFAULT NULL,
  `emergency_contact` varchar(50) DEFAULT NULL,
  `notes` text,
  `marital_id` bigint DEFAULT NULL,
  `emerg_type_id` bigint DEFAULT NULL,
  `dept_section_id` bigint DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wk_users_on_user_id` (`user_id`),
  KEY `index_wk_users_on_role_id` (`role_id`),
  KEY `index_wk_users_on_shift_id` (`shift_id`),
  KEY `index_wk_users_on_location_id` (`location_id`),
  KEY `index_wk_users_on_department_id` (`department_id`),
  KEY `index_wk_users_on_address_id` (`address_id`),
  KEY `index_wk_users_on_source_type_and_source_id` (`source_type`,`source_id`),
  KEY `index_wk_users_on_marital_id` (`marital_id`),
  KEY `index_wk_users_on_emerg_type_id` (`emerg_type_id`),
  KEY `index_wk_users_on_dept_section_id` (`dept_section_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wkexpenses`;
CREATE TABLE `wkexpenses` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `begin_date` date NOT NULL,
  `amount` float NOT NULL,
  `status` varchar(2) NOT NULL DEFAULT 'n',
  `submitted_on` date DEFAULT NULL,
  `statusupdate_on` date DEFAULT NULL,
  `submitter_id` int DEFAULT NULL,
  `statusupdater_id` int DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wkexpenses_on_user_id` (`user_id`),
  KEY `index_wkexpenses_on_begin_date` (`begin_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `wktimes`;
CREATE TABLE `wktimes` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `begin_date` date NOT NULL,
  `hours` float NOT NULL,
  `status` varchar(2) NOT NULL DEFAULT 'n',
  `submitted_on` date DEFAULT NULL,
  `statusupdate_on` date DEFAULT NULL,
  `submitter_id` int DEFAULT NULL,
  `statusupdater_id` int DEFAULT NULL,
  `notes` varchar(255) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `index_wktimes_on_user_id` (`user_id`),
  KEY `index_wktimes_on_begin_date` (`begin_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


DROP TABLE IF EXISTS `workflows`;
CREATE TABLE `workflows` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tracker_id` int NOT NULL DEFAULT '0',
  `old_status_id` int NOT NULL DEFAULT '0',
  `new_status_id` int NOT NULL DEFAULT '0',
  `role_id` int NOT NULL DEFAULT '0',
  `assignee` tinyint(1) NOT NULL DEFAULT '0',
  `author` tinyint(1) NOT NULL DEFAULT '0',
  `type` varchar(30) DEFAULT NULL,
  `field_name` varchar(30) DEFAULT NULL,
  `rule` varchar(30) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `wkfs_role_tracker_old_status` (`role_id`,`tracker_id`,`old_status_id`),
  KEY `index_workflows_on_old_status_id` (`old_status_id`),
  KEY `index_workflows_on_role_id` (`role_id`),
  KEY `index_workflows_on_new_status_id` (`new_status_id`),
  KEY `index_workflows_on_tracker_id` (`tracker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=latin1;


-- 2025-08-04 13:37:16
