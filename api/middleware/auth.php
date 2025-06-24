<?php
require_once __DIR__ . '/../vendor/autoload.php';
require_once __DIR__ . '/../includes/config.php'; // Load secure config

use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function validate_token() {
    // These should be defined in your secure config.php
    if (!defined('JWT_SECRET') || !defined('JWT_ALGORITHM')) {
        http_response_code(500);
        echo json_encode(["message" => "Server security configuration is missing."]);
        exit();
    }

    $authHeader = $_SERVER['HTTP_AUTHORIZATION'] ?? null;

    if (!$authHeader) {
        http_response_code(401);
        echo json_encode(["message" => "Access denied. No token provided."]);
        exit();
    }

    list($jwt) = sscanf($authHeader, 'Bearer %s');

    if (!$jwt) {
        http_response_code(401);
        echo json_encode(["message" => "Access denied. Malformed token."]);
        exit();
    }

    try {
        // Note: The Key object is now used for the secret
        $decoded = JWT::decode($jwt, new Key(JWT_SECRET, JWT_ALGORITHM));
        return (array) $decoded->data;
    } catch (Exception $e) {
        // Do not leak detailed error messages
        http_response_code(401);
        // Log the actual error for debugging if you have a logging system
        // error_log("JWT Validation Failed: " . $e->getMessage());
        echo json_encode(["message" => "Access denied. Invalid token."]);
        exit();
    }
}
?> 