<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS, GET, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'includes/database.php';
require_once 'includes/contact.php';
require_once __DIR__ . '/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    validate_token();
}

$database = new Database();
$db = $database->getConnection();

$contact = new Contact($db);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (
        !empty($data->name) &&
        !empty($data->email) &&
        !empty($data->phone) &&
        !empty($data->message)
    ) {
        // Server-side validation
        $name_regex = "/^[a-zA-Z\s]+$/";
        $phone_regex = "/^[6-9]\d{9}$/";
        
        if (!preg_match($name_regex, $data->name)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid name format."));
            exit();
        }

        if (!filter_var($data->email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid email format."));
            exit();
        }

        if (!preg_match($phone_regex, $data->phone)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid phone number format."));
            exit();
        }


        $contact->name = $data->name;
        $contact->email = $data->email;
        $contact->phone = $data->phone;
        $contact->message = $data->message;

        if ($contact->create()) {
            http_response_code(201);
            echo json_encode(array("success" => true, "message" => "Contact submission was successful."));
        } else {
            http_response_code(503);
            echo json_encode(array("success" => false, "message" => "Unable to save contact submission."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Unable to save contact submission. Data is incomplete."));
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $contact->readAll();
    $num = $stmt->rowCount();

    if ($num > 0) {
        $submissions_arr = array();
        $submissions_arr["data"] = array();

        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $submission_item = array(
                "id" => $id,
                "name" => $name,
                "email" => $email,
                "phone" => $phone,
                "message" => $message,
                "submission_date" => $submission_date
            );
            array_push($submissions_arr["data"], $submission_item);
        }
        http_response_code(200);
        $submissions_arr["success"] = true;
        echo json_encode($submissions_arr);
    } else {
        http_response_code(200);
        echo json_encode(
            array("success" => false, "message" => "No submissions found.", "data" => [])
        );
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->ids) && is_array($data->ids)) {
        $sanitized_ids = array_map('intval', $data->ids);
        $deleted_count = $contact->deleteMultiple($sanitized_ids);

        if ($deleted_count !== false) {
            if ($deleted_count > 0) {
                http_response_code(200);
                echo json_encode(array("success" => true, "message" => $deleted_count . " submission(s) deleted successfully."));
            } else {
                http_response_code(404);
                echo json_encode(array("success" => false, "message" => "No matching submissions found to delete."));
            }
        } else {
            http_response_code(503);
            echo json_encode(array("success" => false, "message" => "Unable to delete submissions."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Unable to delete submissions. IDs are missing or invalid."));
    }
} else {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed."));
}
?> 