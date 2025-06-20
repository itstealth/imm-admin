<?php
class Contact {
    private $conn;
    private $table_name = "contact_submissions";

    public $name;
    public $email;
    public $phone;
    public $message;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                  SET name = :name, email = :email, phone = :phone, message = :message";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->phone = htmlspecialchars(strip_tags($this->phone));
        $this->message = htmlspecialchars(strip_tags($this->message));

        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":phone", $this->phone);
        $stmt->bindParam(":message", $this->message);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function readAll() {
        $query = "SELECT id, name, email, phone, message, submission_date FROM " . $this->table_name . " ORDER BY submission_date DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    public function deleteMultiple($ids) {
        if (empty($ids) || !is_array($ids)) {
            return false;
        }
        // Create a string of placeholders for the IN clause
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        
        $query = "DELETE FROM " . $this->table_name . " WHERE id IN (" . $placeholders . ")";
        $stmt = $this->conn->prepare($query);

        // Bind each id to a placeholder
        foreach ($ids as $k => $id) {
            $stmt->bindValue(($k + 1), (int)$id, PDO::PARAM_INT);
        }

        if ($stmt->execute()) {
            return $stmt->rowCount(); // Return the number of affected rows
        }
        return false;
    }
}
?> 