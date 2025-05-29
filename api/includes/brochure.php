<?php
class Brochure {
    private $conn;
    private $table_name = "brochure_submissions";

    public $name;
    public $mobile;
    public $email;
    public $state;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                  SET name = :name, mobile = :mobile, email = :email, state = :state";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->mobile = htmlspecialchars(strip_tags($this->mobile));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->state = htmlspecialchars(strip_tags($this->state));

        // Bind values
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":mobile", $this->mobile);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":state", $this->state);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function readAll() {
        $query = "SELECT id, name, mobile, email, state, submission_date FROM " . $this->table_name . " ORDER BY submission_date DESC";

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