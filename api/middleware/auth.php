<?php
require_once __DIR__ . '/../vendor/autoload.php';
use Firebase\JWT\JWT;
use Firebase\JWT\Key;

function validate_token() {
    if (!defined('JWT_SECRET')) {
        // It's strongly recommended to move this to a secure, non-public configuration file.
        define('JWT_SECRET', 'YOUR_SUPER_SECRET_KEY_CHANGE_ME');
    }
    if (!defined('JWT_ALGORITHM')) {
        define('JWT_ALGORITHM', 'HS256');
    }

    $authHeader = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : null;

    if (!$authHeader) {
        http_response_code(401);
        echo json_encode(array("message" => "Access denied. No token provided."));
        exit();
    }

    list($jwt) = sscanf($authHeader, 'Bearer %s');

    if (!$jwt) {
        http_response_code(401);
        echo json_encode(array("message" => "Access denied. Malformed token."));
        exit();
    }

    try {
        $decoded = JWT::decode($jwt, JWT_SECRET, array(JWT_ALGORITHM));
        return (array) $decoded->data;
    } catch (Exception $e) {
        http_response_code(401);
        echo json_encode(array("message" => "Access denied. Invalid token.", "error" => $e->getMessage()));
        exit();
    }
}
?> 