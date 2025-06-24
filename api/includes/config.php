<?php
// Database configuration
define('DB_HOST', 'localhost');
define('DB_USER', 'imm_cms');
define('DB_PASS', 'AUZCGDJCZDFI'); // Default XAMPP password is empty
define('DB_NAME', 'imm_cms');

// JWT Secret Key - generated securely
define('JWT_SECRET', 'd9a3e3c2f8b7a6d5e4c3b2a1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1');
define('JWT_ALGORITHM', 'HS256');

// File upload configuration
define('UPLOAD_DIR', __DIR__ . '/../uploads/');  // Adjust path as needed

// Get the base URL from environment or use a default
$base_url = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : 'localhost';
$protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? 'https' : 'http';
$script_name = isset($_SERVER['SCRIPT_NAME']) ? $_SERVER['SCRIPT_NAME'] : '';
$api_path = dirname(dirname($script_name));

// For production (cPanel), use the hardcoded URL
// For local development, construct from current environment
if ($base_url === 'stealthlearn.in') {
    define('UPLOAD_URL', 'https://stealthlearn.in/imm-admin/api/uploads/');
} else {
    // Local development - construct from current environment
    define('UPLOAD_URL', $protocol . '://' . $base_url . $api_path . '/uploads/');
}

// Error reporting for development
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Set headers for CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

// Handle preflight OPTIONS requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Create uploads directory if it doesn't exist
if (!file_exists(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0777, true);
}
?>