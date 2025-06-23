<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS, DELETE");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'includes/database.php';
require_once 'includes/brochure.php';
require_once __DIR__ . '/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    validate_token();
}

$database = new Database();
$db = $database->getConnection();

$brochure = new Brochure($db);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"));

    if (
        !empty($data->name) &&
        !empty($data->mobile) &&
        !empty($data->email) &&
        !empty($data->state)
    ) {
        $brochure->name = $data->name;
        $brochure->mobile = $data->mobile;
        $brochure->email = $data->email;
        $brochure->state = $data->state;

        if ($brochure->create()) {
            http_response_code(201);
            echo json_encode(array("message" => "Brochure submission was successful."));
        } else {
            http_response_code(503);
            echo json_encode(array("message" => "Unable to record brochure submission."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("message" => "Unable to record brochure submission. Data is incomplete."));
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $brochure->readAll();
    $num = $stmt->rowCount();

    if ($num > 0) {
        $submissions_arr = array();
        $submissions_arr["data"] = array();

        while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
            extract($row);
            $submission_item = array(
                "id" => $id,
                "name" => $name,
                "mobile" => $mobile,
                "email" => $email,
                "state" => $state,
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
        $deleted_count = $brochure->deleteMultiple($sanitized_ids);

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