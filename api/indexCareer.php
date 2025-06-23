<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, GET, PUT, DELETE, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once 'includes/database.php';
include_once 'includes/career.php';
include_once __DIR__ . '/middleware/auth.php';

$database = new Database();
$db = $database->getConnection();
$career = new Career($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
    validate_token();
}

switch ($method) {
    case 'GET':
        if (isset($_GET['id']) || isset($_GET['slug'])) {
            $career->id = isset($_GET['id']) ? $_GET['id'] : null;
            $career->slug = isset($_GET['slug']) ? $_GET['slug'] : null;
            $career->readOne();
            if ($career->title) {
                $career_item = array(
                    "id" => $career->id,
                    "title" => $career->title,
                    "department" => $career->department,
                    "location" => $career->location,
                    "type" => $career->type,
                    "experience" => $career->experience,
                    "description" => $career->description,
                    "fullDescription" => $career->fullDescription,
                    "skills" => $career->skills,
                    "slug" => $career->slug,
                    "is_active" => $career->is_active
                );
                http_response_code(200);
                echo json_encode($career_item);
            } else {
                http_response_code(404);
                echo json_encode(array("message" => "Job not found."));
            }
        } else {
             $scope = isset($_GET['scope']) ? $_GET['scope'] : 'all'; // 'all' or 'active'
            if ($scope === 'active') {
                $stmt = $career->readActive();
            } else {
                $stmt = $career->readAll();
            }
            $num = $stmt->rowCount();

            if ($num > 0) {
                $careers_arr = array();
                while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                    extract($row);
                    $skills_decoded = json_decode($skills, true);
                    $career_item = array(
                        "id" => $id,
                        "title" => $title,
                        "department" => $department,
                        "location" => $location,
                        "type" => $type,
                        "experience" => $experience,
                        "description" => $description,
                        "fullDescription" => $fullDescription,
                        "skills" => $skills_decoded,
                        "slug" => $slug,
                        "is_active" => $is_active,
                        "created_at" => $created_at
                    );
                    array_push($careers_arr, $career_item);
                }
                http_response_code(200);
                echo json_encode($careers_arr);
            } else {
                http_response_code(200);
                echo json_encode(array());
            }
        }
        break;

    case 'POST':
        $data = json_decode(file_get_contents("php://input"));

        if (!empty($data->title) && !empty($data->department) && !empty($data->slug)) {
            $career->title = $data->title;
            $career->department = $data->department;
            $career->location = $data->location;
            $career->type = $data->type;
            $career->experience = $data->experience;
            $career->description = $data->description;
            $career->fullDescription = $data->fullDescription;
            $career->skills = $data->skills;
            $career->slug = $data->slug;
            $career->is_active = $data->is_active;

            if ($career->create()) {
                http_response_code(201);
                echo json_encode(array("message" => "Job was created."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to create job."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to create job. Data is incomplete."));
        }
        break;

    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));

        if (!empty($data->id)) {
            $career->id = $data->id;
            $career->title = $data->title;
            $career->department = $data->department;
            $career->location = $data->location;
            $career->type = $data->type;
            $career->experience = $data->experience;
            $career->description = $data->description;
            $career->fullDescription = $data->fullDescription;
            $career->skills = $data->skills;
            $career->slug = $data->slug;
            $career->is_active = $data->is_active;

            if ($career->update()) {
                http_response_code(200);
                echo json_encode(array("message" => "Job was updated."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to update job."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "Unable to update job. ID not provided."));
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $career->id = $_GET['id'];
            if ($career->delete()) {
                http_response_code(200);
                echo json_encode(array("message" => "Job was deleted."));
            } else {
                http_response_code(503);
                echo json_encode(array("message" => "Unable to delete job."));
            }
        } else {
            http_response_code(400);
            echo json_encode(array("message" => "ID not provided for deletion."));
        }
        break;
} 