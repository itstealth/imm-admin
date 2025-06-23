<?php
require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/database.php';
require_once __DIR__ . '/middleware/auth.php';

// Authenticate and get user data. This will exit if not authenticated.
$authData = validate_token();

// Role check: Only admins can access this endpoint
if (!isset($authData['role']) || $authData['role'] !== 'admin') {
    http_response_code(403); // Forbidden
    echo json_encode(["message" => "Forbidden: You do not have permission to perform this action."]);
    exit();
}

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get all users
        $stmt = $db->query("SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC");
        $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo json_encode($users);
        break;

    case 'POST':
        // Create a new user
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->username) || empty($data->email) || empty($data->password) || empty($data->role)) {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data."]);
            exit();
        }

        $query = "INSERT INTO users (username, email, password, role) VALUES (:username, :email, :password, :role)";
        $stmt = $db->prepare($query);

        $password_hash = password_hash($data->password, PASSWORD_DEFAULT);

        $stmt->bindParam(':username', $data->username);
        $stmt->bindParam(':email', $data->email);
        $stmt->bindParam(':password', $password_hash);
        $stmt->bindParam(':role', $data->role);

        if ($stmt->execute()) {
            http_response_code(201);
            echo json_encode(["message" => "User created."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to create user."]);
        }
        break;

    case 'PUT':
        // Update a user
        $data = json_decode(file_get_contents("php://input"));
        if (empty($data->id) || empty($data->role)) {
            http_response_code(400);
            echo json_encode(["message" => "Incomplete data."]);
            exit();
        }

        // Logic to update password if provided
        if (!empty($data->password)) {
            $query = "UPDATE users SET role = :role, password = :password WHERE id = :id";
            $stmt = $db->prepare($query);
            $password_hash = password_hash($data->password, PASSWORD_DEFAULT);
            $stmt->bindParam(':password', $password_hash);
        } else {
            $query = "UPDATE users SET role = :role WHERE id = :id";
            $stmt = $db->prepare($query);
        }

        $stmt->bindParam(':role', $data->role);
        $stmt->bindParam(':id', $data->id, PDO::PARAM_INT);
        
        if ($stmt->execute()) {
            echo json_encode(["message" => "User updated."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to update user."]);
        }
        break;
        
    case 'DELETE':
        // Delete a user
        $id = isset($_GET['id']) ? $_GET['id'] : null;
        if (!$id) {
            http_response_code(400);
            echo json_encode(["message" => "User ID not provided."]);
            exit();
        }
        // Prevent admin from deleting themselves
        if ($id == $authData['id']) {
            http_response_code(400);
            echo json_encode(["message" => "Cannot delete the currently logged-in user."]);
            exit();
        }

        $query = "DELETE FROM users WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(':id', $id, PDO::PARAM_INT);

        if ($stmt->execute()) {
            echo json_encode(["message" => "User deleted."]);
        } else {
            http_response_code(500);
            echo json_encode(["message" => "Failed to delete user."]);
        }
        break;
        
    default:
        http_response_code(405);
        echo json_encode(["message" => "Method not allowed."]);
        break;
}
?> 