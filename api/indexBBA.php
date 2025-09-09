<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS, GET, DELETE, PUT");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'includes/database.php';
require_once 'includes/bba.php';
require_once __DIR__ . '/middleware/auth.php';

if ($_SERVER['REQUEST_METHOD'] === 'DELETE' || $_SERVER['REQUEST_METHOD'] === 'PUT') {
    validate_token();
}

$database = new Database();
$db = $database->getConnection();

$bba = new BBA($db);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Handle both JSON and FormData
    $data = null;
    $file_path = null;
    
    if (isset($_POST['fullname'])) {
        // FormData submission
        $data = (object) $_POST;
        
        // Handle file upload
        if (isset($_FILES['file']) && $_FILES['file']['error'] === UPLOAD_ERR_OK) {
            $upload_dir = __DIR__ . '/uploads/bba/';
            if (!file_exists($upload_dir)) {
                if (!mkdir($upload_dir, 0755, true)) {
                    http_response_code(500);
                    echo json_encode(array("success" => false, "message" => "Unable to create upload directory. Please contact administrator."));
                    exit();
                }
            }
            
            // Check if directory is writable
            if (!is_writable($upload_dir)) {
                http_response_code(500);
                echo json_encode(array("success" => false, "message" => "Upload directory is not writable. Please contact administrator."));
                exit();
            }
            
            $file_extension = strtolower(pathinfo($_FILES['file']['name'], PATHINFO_EXTENSION));
            $allowed_extensions = ['pdf', 'doc', 'docx'];
            $max_file_size = 5 * 1024 * 1024; // 5MB limit
            
            // Check file size
            if ($_FILES['file']['size'] > $max_file_size) {
                http_response_code(400);
                echo json_encode(array("success" => false, "message" => "File size too large. Maximum 5MB allowed."));
                exit();
            }
            
            if (in_array($file_extension, $allowed_extensions)) {
                // Sanitize filename and create unique name
                $original_name = basename($_FILES['file']['name']);
                $sanitized_name = preg_replace('/[^a-zA-Z0-9._-]/', '_', $original_name);
                 $file_name = uniqid() . '_' . $sanitized_name;
                 $file_path = $upload_dir . $file_name;
                 $relative_file_path = 'uploads/bba/' . $file_name; // Save relative path in database
                
                if (!move_uploaded_file($_FILES['file']['tmp_name'], $file_path)) {
                    http_response_code(500);
                    echo json_encode(array("success" => false, "message" => "File upload failed."));
                    exit();
                }
            } else {
                http_response_code(400);
                echo json_encode(array("success" => false, "message" => "Invalid file format. Only PDF, DOC, DOCX are allowed."));
                exit();
            }
        }
    } else {
        // JSON submission
        $data = json_decode(file_get_contents("php://input"));
    }

    if (
        !empty($data->fullname) &&
        !empty($data->contact) &&
        !empty($data->email) &&
        !empty($data->address) &&
        !empty($data->course) &&
        !empty($data->completed12th)
    ) {
        // Server-side validation
        $name_regex = "/^[a-zA-Z\s]+$/";
        $phone_regex = "/^[6-9]\d{9}$/";
        
        if (!preg_match($name_regex, $data->fullname)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid name format. Only letters and spaces are allowed."));
            exit();
        }

        if (!filter_var($data->email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid email format."));
            exit();
        }

        if (!preg_match($phone_regex, $data->contact)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid phone number format. Must be 10 digits starting with 6, 7, 8, or 9."));
            exit();
        }

        if (!in_array($data->completed12th, ['yes', 'no'])) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid eligibility selection."));
            exit();
        }

        $bba->fullname = $data->fullname;
        $bba->contact = $data->contact;
        $bba->email = $data->email;
        $bba->address = $data->address;
        $bba->course = $data->course;
        $bba->completed12th = $data->completed12th;
         $bba->file_path = isset($relative_file_path) ? $relative_file_path : null;

        if ($bba->create()) {
            http_response_code(201);
            echo json_encode(array("success" => true, "message" => "BBA application submitted successfully."));
        } else {
            // If database insert fails, delete uploaded file
            if ($file_path && file_exists($file_path)) {
                unlink($file_path);
            }
            http_response_code(503);
            echo json_encode(array("success" => false, "message" => "Unable to save BBA application."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Unable to save BBA application. Data is incomplete."));
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // Check if requesting a specific submission by ID
    if (isset($_GET['id']) && !empty($_GET['id'])) {
        $id = intval($_GET['id']);
        if ($bba->readOne($id)) {
            http_response_code(200);
            echo json_encode(array(
                "success" => true,
                "data" => array(
                    "id" => $id,
                    "fullname" => $bba->fullname,
                    "contact" => $bba->contact,
                    "email" => $bba->email,
                    "address" => $bba->address,
                    "course" => $bba->course,
                    "completed12th" => $bba->completed12th,
                    "file_path" => $bba->file_path
                )
            ));
        } else {
            http_response_code(404);
            echo json_encode(array("success" => false, "message" => "BBA submission not found."));
        }
    } else {
        // Get all submissions
        $stmt = $bba->readAll();
        $num = $stmt->rowCount();

        if ($num > 0) {
            $submissions_arr = array();
            $submissions_arr["data"] = array();

            while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
                extract($row);
                $submission_item = array(
                    "id" => $id,
                    "fullname" => $fullname,
                    "contact" => $contact,
                    "email" => $email,
                    "address" => $address,
                    "course" => $course,
                    "completed12th" => $completed12th,
                    "file_path" => $file_path,
                    "submission_date" => $submission_date,
                    "updated_at" => $updated_at
                );
                array_push($submissions_arr["data"], $submission_item);
            }
            http_response_code(200);
            $submissions_arr["success"] = true;
            echo json_encode($submissions_arr);
        } else {
            http_response_code(200);
            echo json_encode(
                array("success" => false, "message" => "No BBA submissions found.", "data" => [])
            );
        }
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->ids) && is_array($data->ids)) {
        $sanitized_ids = array_map('intval', $data->ids);
        $deleted_count = $bba->deleteMultiple($sanitized_ids);

        if ($deleted_count !== false) {
            if ($deleted_count > 0) {
                http_response_code(200);
                echo json_encode(array("success" => true, "message" => $deleted_count . " BBA submission(s) deleted successfully."));
            } else {
                http_response_code(404);
                echo json_encode(array("success" => false, "message" => "No matching BBA submissions found to delete."));
            }
        } else {
            http_response_code(503);
            echo json_encode(array("success" => false, "message" => "Unable to delete BBA submissions."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Unable to delete BBA submissions. IDs are missing or invalid."));
    }
} elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));

    if (!empty($data->id) && 
        !empty($data->fullname) &&
        !empty($data->contact) &&
        !empty($data->email) &&
        !empty($data->address) &&
        !empty($data->course) &&
        !empty($data->completed12th)) {
        
        // Server-side validation
        $name_regex = "/^[a-zA-Z\s]+$/";
        $phone_regex = "/^[6-9]\d{9}$/";
        
        if (!preg_match($name_regex, $data->fullname)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid name format."));
            exit();
        }

        if (!filter_var($data->email, FILTER_VALIDATE_EMAIL)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid email format."));
            exit();
        }

        if (!preg_match($phone_regex, $data->contact)) {
            http_response_code(400);
            echo json_encode(array("success" => false, "message" => "Invalid phone number format."));
            exit();
        }

        $bba->fullname = $data->fullname;
        $bba->contact = $data->contact;
        $bba->email = $data->email;
        $bba->address = $data->address;
        $bba->course = $data->course;
        $bba->completed12th = $data->completed12th;
        $bba->file_path = $data->file_path ?? null;

        if ($bba->update($data->id)) {
            http_response_code(200);
            echo json_encode(array("success" => true, "message" => "BBA submission updated successfully."));
        } else {
            http_response_code(503);
            echo json_encode(array("success" => false, "message" => "Unable to update BBA submission."));
        }
    } else {
        http_response_code(400);
        echo json_encode(array("success" => false, "message" => "Unable to update BBA submission. Data is incomplete."));
    }
} else {
    http_response_code(405);
    echo json_encode(array("message" => "Method not allowed."));
}
?>
