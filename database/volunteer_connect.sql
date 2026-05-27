CREATE DATABASE IF NOT EXISTS `volunteer_connect` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `volunteer_connect`;

DROP TABLE IF EXISTS `sys_user`;
CREATE TABLE `sys_user` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `username` VARCHAR(50) NOT NULL UNIQUE,
    `password` VARCHAR(255) NOT NULL,
    `real_name` VARCHAR(50),
    `gender` VARCHAR(10),
    `phone` VARCHAR(20) UNIQUE,
    `email` VARCHAR(100) UNIQUE,
    `id_card` VARCHAR(20),
    `avatar` VARCHAR(255),
    `role` VARCHAR(20) NOT NULL,
    `status` TINYINT DEFAULT 1,
    `total_hours` DECIMAL(10,2) DEFAULT 0,
    `created_at` DATETIME,
    `updated_at` DATETIME,
    `deleted` TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS `vol_activity`;
CREATE TABLE `vol_activity` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `cover_image` VARCHAR(255),
    `description` TEXT,
    `location` VARCHAR(200),
    `start_time` DATETIME NOT NULL,
    `end_time` DATETIME NOT NULL,
    `capacity` INT NOT NULL,
    `enrolled_count` INT DEFAULT 0,
    `status` VARCHAR(20) DEFAULT 'DRAFT',
    `organizer` VARCHAR(100),
    `contact_phone` VARCHAR(20),
    `created_by` BIGINT,
    `created_at` DATETIME,
    `updated_at` DATETIME,
    `deleted` TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS `vol_registration`;
CREATE TABLE `vol_registration` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `activity_id` BIGINT NOT NULL,
    `user_id` BIGINT NOT NULL,
    `status` VARCHAR(20) DEFAULT 'PENDING',
    `reason` VARCHAR(255),
    `approved_at` DATETIME,
    `approved_by` BIGINT,
    `created_at` DATETIME,
    `updated_at` DATETIME,
    `deleted` TINYINT DEFAULT 0,
    UNIQUE KEY `uk_activity_user` (`activity_id`, `user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS `vol_attendance`;
CREATE TABLE `vol_attendance` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `registration_id` BIGINT NOT NULL,
    `activity_id` BIGINT NOT NULL,
    `user_id` BIGINT NOT NULL,
    `status` VARCHAR(20) NOT NULL,
    `sign_time` DATETIME,
    `hours` DECIMAL(10,2),
    `remark` VARCHAR(255),
    `created_at` DATETIME,
    `updated_at` DATETIME,
    `deleted` TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

DROP TABLE IF EXISTS `vol_announcement`;
CREATE TABLE `vol_announcement` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT,
    `title` VARCHAR(200) NOT NULL,
    `content` TEXT NOT NULL,
    `pinned` TINYINT DEFAULT 0,
    `created_by` BIGINT,
    `created_at` DATETIME,
    `updated_at` DATETIME,
    `deleted` TINYINT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 默认管理员
INSERT INTO `sys_user` (`username`, `password`, `real_name`, `role`, `status`, `total_hours`, `created_at`, `updated_at`)
VALUES ('admin', '$2a$10$7IUFwjkAIXazhbugzuDUv.xl1BDpRP70dNDO7xjoMnIKh4j/wcgBi', '系统管理员', 'ADMIN', 1, 0, NOW(), NOW());
-- 默认志愿者
INSERT INTO `sys_user` (`username`, `password`, `real_name`, `role`, `status`, `total_hours`, `created_at`, `updated_at`)
VALUES ('volunteer', '$2a$10$7IUFwjkAIXazhbugzuDUv.xl1BDpRP70dNDO7xjoMnIKh4j/wcgBi', '示例志愿者', 'VOLUNTEER', 1, 0, NOW(), NOW());

