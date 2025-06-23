<?php
require_once 'includes/config.php';
require_once 'includes/database.php';
require_once 'includes/events.php';
require_once __DIR__ . '/middleware/auth.php';

// CORS headers are already set in config.php, no need to duplicate them here

$db = new Database();
$conn = $db->getConnection();

$requestMethod = $_SERVER['REQUEST_METHOD'];

if ($requestMethod !== 'GET') {
    validate_token();
}

$resource = isset($_GET['resource']) ? $_GET['resource'] : null;
$id = isset($_GET['id']) ? $_GET['id'] : null;

// Handle API routing
if ($resource === 'events') {
    switch ($requestMethod) {
        case 'GET':
            if ($id) getEvent($conn, $id);
            else {
                $filters = [];
                if (!empty($_GET['categories'])) {
                    $filters['categories'] = explode(',', $_GET['categories']);
                }
                if (!empty($_GET['date'])) {
                    $filters['date'] = $_GET['date'];
                }
                if (!empty($_GET['title'])) {
                    $filters['title'] = $_GET['title'];
                }
                if (!empty($_GET['count'])) {
                    $filters['count'] = $_GET['count'];
                }
                getEvents($conn, $filters);
            }
            break;
        case 'POST':
            createEvent($conn);
            break;
        case 'PUT':
            if ($id) updateEvent($conn, $id);
            break;
        case 'DELETE':
            if ($id) deleteEvent($conn, $id);
            break;
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method Not Allowed']);
    }
} else {
    http_response_code(404);
    echo json_encode(['error' => 'Resource Not Found']);
}
?>