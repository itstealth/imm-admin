<?php
require_once __DIR__ . '/vendor/autoload.php';
require_once __DIR__ . '/includes/config.php';
require_once __DIR__ . '/includes/database.php';

use Firebase\JWT\JWT;

// It's strongly recommended to move this to a secure, non-public configuration file.
define('JWT_SECRET', 'YOUR_SUPER_SECRET_KEY_CHANGE_ME'); 
define('JWT_ALGORITHM', 'HS256');

$database = new Database();
$db = $database->getConnection();

$data = json_decode(file_get_contents("php://input"));

if (
    !empty($data->email) &&
    !empty($data->password)
) {
    $query = "SELECT id, username, email, password, role FROM users WHERE email = :email LIMIT 0,1";

    $stmt = $db->prepare($query);

    $email = htmlspecialchars(strip_tags($data->email));
    $stmt->bindParam(':email', $email);
    
    $stmt->execute();
    $num = $stmt->rowCount();

    if ($num > 0) {
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        $id = $row['id'];
        $username = $row['username'];
        $password_hash = $row['password'];
        $role = $row['role'];

        if (password_verify($data->password, $password_hash)) {
            $issuer_claim = $_SERVER['HTTP_HOST'];
            $audience_claim = "THE_AUDIENCE";
            $issuedat_claim = time(); 
            $notbefore_claim = $issuedat_claim;
            $expire_claim = $issuedat_claim + (60 * 60); // 1 hour

            $token = array(
                "iss" => $issuer_claim,
                "aud" => $audience_claim,
                "iat" => $issuedat_claim,
                "nbf" => $notbefore_claim,
                "exp" => $expire_claim,
                "data" => array(
                    "id" => $id,
                    "username" => $username,
                    "email" => $email,
                    "role" => $role
                )
            );

            http_response_code(200);

            $jwt = JWT::encode($token, JWT_SECRET, JWT_ALGORITHM);
            echo json_encode(
                array(
                    "message" => "Successful login.",
                    "token" => $jwt,
                    "role" => $role,
                    "expiresIn" => $expire_claim
                )
            );
        } else {
            http_response_code(401);
            echo json_encode(array("message" => "Login failed. Invalid credentials."));
        }
    } else {
        http_response_code(401);
        echo json_encode(array("message" => "Login failed. User not found."));
    }
} else {
    http_response_code(400);
    echo json_encode(array("message" => "Unable to login. Data is incomplete."));
}
?> 