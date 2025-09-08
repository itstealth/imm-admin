-- Create BBA submissions table
CREATE TABLE IF NOT EXISTS `bba_submissions` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `fullname` varchar(255) NOT NULL,
  `contact` varchar(15) NOT NULL,
  `email` varchar(255) NOT NULL,
  `address` varchar(500) NOT NULL,
  `course` varchar(100) NOT NULL DEFAULT 'BBA',
  `completed12th` enum('yes','no') NOT NULL,
  `file_path` varchar(500) DEFAULT NULL,
  `submission_date` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_email` (`email`),
  KEY `idx_contact` (`contact`),
  KEY `idx_submission_date` (`submission_date`),
  KEY `idx_course` (`course`),
  KEY `idx_completed12th` (`completed12th`),
  KEY `idx_file_path` (`file_path`(255))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
