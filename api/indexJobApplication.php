<?php
header('Access-Control-Allow-Origin: *');
header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Methods: POST, GET, DELETE, OPTIONS');
header('Access-Control-Max-Age: 3600');
header('Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

include_once 'includes/database.php';
include_once 'includes/jobApplication.php';
include_once __DIR__ . '/middleware/auth.php';

$database = new Database();
$db = $database->getConnection();
$application = new JobApplication($db);

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET' || $method === 'DELETE') {
    validate_token();
}

switch ($method) {
    case 'GET':
        $stmt = $application->readAll();
        $num = $stmt->rowCount();

        if ($num > 0) {
            $applications_arr = array();
            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $application_item = array(
                    'id' => $id,
                    'job_id' => $job_id,
                    'job_title' => $job_title,
                    'name' => $name,
                    'email' => $email,
                    'phone' => $phone,
                    'message' => $message,
                    'resume_path' => $resume_path,
                    'submission_date' => $submission_date
                );
                array_push($applications_arr, $application_item);
            }
            http_response_code(200);
            echo json_encode($applications_arr);
        } else {
            http_response_code(200);
            echo json_encode(array());
        }
        break;

    case 'POST':
        $upload_dir_base = 'uploads/resumes/';
        $upload_dir = __DIR__ . '/' . $upload_dir_base;

        if (!is_dir($upload_dir)) {
            mkdir($upload_dir, 0777, true);
        }

        $resume_path = '';
        if (isset($_FILES['resume']) && $_FILES['resume']['error'] == UPLOAD_ERR_OK) {
            $file_name = uniqid() . '-' . basename($_FILES['resume']['name']);
            $target_file = $upload_dir . $file_name;
            if (@move_uploaded_file($_FILES['resume']['tmp_name'], $target_file)) {
                $resume_path = $upload_dir_base . $file_name;
            } else {
                http_response_code(500);
                echo json_encode(array('message' => 'Server error: Could not save the uploaded file. Please check server logs or directory permissions.'));
                exit();
            }
        }

        if (
            !empty($_POST['job_id']) &&
            !empty($_POST['name']) &&
            !empty($_POST['email']) &&
            !empty($_POST['phone']) &&
            !empty($resume_path)
        ) {
            $application->job_id = $_POST['job_id'];
            $application->name = $_POST['name'];
            $application->email = $_POST['email'];
            $application->phone = $_POST['phone'];
            $application->message = isset($_POST['message']) ? $_POST['message'] : '';
            $application->resume_path = $resume_path;

            if ($application->create()) {
                http_response_code(201);
                echo json_encode(array('message' => 'Application was submitted.'));
            } else {
                http_response_code(503);
                echo json_encode(array('message' => 'Unable to submit application.'));
            }
        } else {
            http_response_code(400);
            echo json_encode(array('message' => 'Unable to submit application. Data is incomplete or resume failed to upload.'));
        }
        break;

    case 'DELETE':
        if (isset($_GET['id'])) {
            $application->id = $_GET['id'];
            if ($application->delete()) {
                http_response_code(200);
                echo json_encode(array('message' => 'Application was deleted.'));
            } else {
                http_response_code(503);
                echo json_encode(array('message' => 'Unable to delete application.'));
            }
        } else {
            http_response_code(400);
            echo json_encode(array('message' => 'ID not provided for deletion.'));
        }
        break;
}
