<?php
require_once 'includes/config.php';
require_once 'includes/database.php';
require_once 'includes/recruitandpartner.php';
require_once __DIR__ . '/middleware/auth.php';

// Set response headers
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS');
header('Access-Control-Max-Age: 3600');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Initialize the database connection and model
$database = new Database();
$db = $database->getConnection();
$recruitAndPartner = new RecruitAndPartner($db);

$method = $_SERVER['REQUEST_METHOD'];

// Secure admin-only endpoints
if ($method === 'GET' || $method === 'DELETE') {
    validate_token();
}

switch ($method) {
    case 'GET':
        $result = $recruitAndPartner->read();
        // Standardize the output to always have `success` and `data` or `message`
        if (!empty($result['data'])) {
            echo json_encode(['success' => true, 'data' => $result['data']]);
        } else {
            echo json_encode(['success' => false, 'message' => 'No submissions found.', 'data' => []]);
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true) ?: $_POST;

        if (empty($data['fullName']) || empty($data['email']) || empty($data['connectionType'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Missing required fields (fullName, email, connectionType)']);
            exit;
        }

        $result = $recruitAndPartner->create($data);

        if ($result['status'] === 'success') {
            http_response_code(201);
            echo json_encode(['success' => true, 'message' => $result['message']]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $result['message']]);
        }
        break;

    case 'DELETE':
        $data = json_decode(file_get_contents('php://input'), true);

        if (empty($data['ids']) || !is_array($data['ids'])) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => "Invalid or missing 'ids' parameter for deletion."]);
            exit;
        }

        $result = $recruitAndPartner->delete($data['ids']);

        if ($result['status'] === 'success') {
            http_response_code(200);
            echo json_encode(['success' => true, 'message' => $result['message']]);
        } else {
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => $result['message']]);
        }
        break;
}
?> 