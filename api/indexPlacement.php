<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/placement.php';
require_once __DIR__ . '/middleware/auth.php';

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST' || $method === 'DELETE') {
    validate_token();
}

$placement = new Placement();

try {
    switch ($method) {
        case 'GET':
            $category = $_GET['category'] ?? null;
            $count = $_GET['count'] ?? null;
            $data = $placement->getPlacements($category, $count);
            echo json_encode($data);
            break;

        case 'POST':
            // Force PHP to process the entire request before responding
            ob_start();
            
            if (isset($_POST['id'])) {
                $id = $_POST['id'];
                $title = $_POST['title'] ?? '';
                $year = $_POST['year'] ?? '';
                $category = $_POST['category'] ?? 'Uncategorized';
                $description = $_POST['description'] ?? null;
                $link = $_POST['link'] ?? null;
                $file = $_FILES['file'] ?? null;
                $logo_file = $_FILES['logo_file'] ?? null;
                
                $result = $placement->updatePlacement($id, $title, $year, $category, $description, $link, $file, $logo_file);
                http_response_code(200);
                echo json_encode(['message' => 'Placement data updated successfully', 'id' => $id]);
            } else {
                $title = $_POST['title'] ?? '';
                $year = $_POST['year'] ?? '';
                $category = $_POST['category'] ?? 'Uncategorized';
                $description = $_POST['description'] ?? null;
                $link = $_POST['link'] ?? null;
                $file = $_FILES['file'] ?? null;
                $logo_file = $_FILES['logo_file'] ?? null;
                
                if (!$file) throw new Exception('No file uploaded.');
                $id = $placement->uploadPlacement($title, $year, $category, $description, $link, $file, $logo_file);
                
                // Ensure database operation is complete
                $placement->closeConnection();
                
                http_response_code(201);
                echo json_encode(['id' => $id, 'message' => 'Placement data uploaded successfully']);
            }
            
            // Make sure all output is sent before ending the script
            ob_end_flush();
            break;

        case 'DELETE':
            $id = $_GET['id'] ?? null;
            if (!$id) throw new Exception('Missing placement ID.');
            $placement->deletePlacement($id);
            http_response_code(200);
            echo json_encode(['message' => 'Placement data deleted successfully']);
            break;

        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?> 