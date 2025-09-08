<?php
class BBA {
    private $conn;
    private $table_name = "bba_submissions";

    public $fullname;
    public $contact;
    public $email;
    public $address;
    public $course;
    public $completed12th;
    public $file_path;

    public function __construct($db) {
        $this->conn = $db;
    }

    public function create() {
        $query = "INSERT INTO " . $this->table_name . "
                  SET fullname = :fullname, contact = :contact, email = :email, 
                      address = :address, course = :course, completed12th = :completed12th, 
                      file_path = :file_path, updated_at = CURRENT_TIMESTAMP";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->fullname = htmlspecialchars(strip_tags($this->fullname));
        $this->contact = htmlspecialchars(strip_tags($this->contact));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->address = htmlspecialchars(strip_tags($this->address));
        $this->course = htmlspecialchars(strip_tags($this->course));
        $this->completed12th = htmlspecialchars(strip_tags($this->completed12th));
        $this->file_path = htmlspecialchars(strip_tags($this->file_path));

        // Bind values
        $stmt->bindParam(":fullname", $this->fullname);
        $stmt->bindParam(":contact", $this->contact);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":address", $this->address);
        $stmt->bindParam(":course", $this->course);
        $stmt->bindParam(":completed12th", $this->completed12th);
        $stmt->bindParam(":file_path", $this->file_path);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function readAll() {
        $query = "SELECT id, fullname, contact, email, address, course, completed12th, 
                         file_path, submission_date, updated_at FROM " . $this->table_name . " 
                  ORDER BY submission_date DESC";

        $stmt = $this->conn->prepare($query);
        $stmt->execute();

        return $stmt;
    }

    public function readOne($id) {
        $query = "SELECT id, fullname, contact, email, address, course, completed12th, 
                         file_path, submission_date, updated_at FROM " . $this->table_name . " 
                  WHERE id = :id LIMIT 0,1";

        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();

        if ($stmt->rowCount() > 0) {
            $row = $stmt->fetch(PDO::FETCH_ASSOC);
            $this->fullname = $row['fullname'];
            $this->contact = $row['contact'];
            $this->email = $row['email'];
            $this->address = $row['address'];
            $this->course = $row['course'];
            $this->completed12th = $row['completed12th'];
            $this->file_path = $row['file_path'];
            return true;
        }
        return false;
    }

    public function deleteMultiple($ids) {
        if (empty($ids) || !is_array($ids)) {
            return false;
        }
        
        // First, get file paths to delete files
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $select_query = "SELECT file_path FROM " . $this->table_name . " WHERE id IN (" . $placeholders . ")";
        $select_stmt = $this->conn->prepare($select_query);
        
        foreach ($ids as $k => $id) {
            $select_stmt->bindValue(($k + 1), (int)$id, PDO::PARAM_INT);
        }
        
        $select_stmt->execute();
        $files_to_delete = $select_stmt->fetchAll(PDO::FETCH_COLUMN);
        
        // Delete files from filesystem
        foreach ($files_to_delete as $file_path) {
            if (!empty($file_path) && file_exists($file_path)) {
                unlink($file_path);
            }
        }
        
        // Delete records from database
        $query = "DELETE FROM " . $this->table_name . " WHERE id IN (" . $placeholders . ")";
        $stmt = $this->conn->prepare($query);

        foreach ($ids as $k => $id) {
            $stmt->bindValue(($k + 1), (int)$id, PDO::PARAM_INT);
        }

        if ($stmt->execute()) {
            return $stmt->rowCount();
        }
        return false;
    }

    public function update($id) {
        $query = "UPDATE " . $this->table_name . "
                  SET fullname = :fullname, contact = :contact, email = :email, 
                      address = :address, course = :course, completed12th = :completed12th, 
                      file_path = :file_path
                  WHERE id = :id";

        $stmt = $this->conn->prepare($query);

        // Sanitize
        $this->fullname = htmlspecialchars(strip_tags($this->fullname));
        $this->contact = htmlspecialchars(strip_tags($this->contact));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->address = htmlspecialchars(strip_tags($this->address));
        $this->course = htmlspecialchars(strip_tags($this->course));
        $this->completed12th = htmlspecialchars(strip_tags($this->completed12th));
        $this->file_path = htmlspecialchars(strip_tags($this->file_path));

        // Bind values
        $stmt->bindParam(":fullname", $this->fullname);
        $stmt->bindParam(":contact", $this->contact);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":address", $this->address);
        $stmt->bindParam(":course", $this->course);
        $stmt->bindParam(":completed12th", $this->completed12th);
        $stmt->bindParam(":file_path", $this->file_path);
        $stmt->bindParam(":id", $id);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }
}
?>
