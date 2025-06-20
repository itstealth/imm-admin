<?php
class JobApplication
{
    private $conn;
    private $table_name = "job_applications";

    public $id;
    public $job_id;
    public $name;
    public $email;
    public $phone;
    public $message;
    public $resume_path;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function create()
    {
        $query = "INSERT INTO " . $this->table_name . " SET job_id=:job_id, name=:name, email=:email, phone=:phone, message=:message, resume_path=:resume_path";
        $stmt = $this->conn->prepare($query);

        $this->job_id = htmlspecialchars(strip_tags($this->job_id));
        $this->name = htmlspecialchars(strip_tags($this->name));
        $this->email = htmlspecialchars(strip_tags($this->email));
        $this->phone = htmlspecialchars(strip_tags($this->phone));
        $this->message = htmlspecialchars(strip_tags($this->message));
        $this->resume_path = htmlspecialchars(strip_tags($this->resume_path));

        $stmt->bindParam(":job_id", $this->job_id);
        $stmt->bindParam(":name", $this->name);
        $stmt->bindParam(":email", $this->email);
        $stmt->bindParam(":phone", $this->phone);
        $stmt->bindParam(":message", $this->message);
        $stmt->bindParam(":resume_path", $this->resume_path);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }

    public function readAll()
    {
        $query = "SELECT a.*, j.title as job_title FROM " . $this->table_name . " a LEFT JOIN job_listings j ON a.job_id = j.id ORDER BY a.submission_date DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    public function delete()
    {
        $query = "DELETE FROM " . $this->table_name . " WHERE id = ?";
        $stmt = $this->conn->prepare($query);
        $this->id = htmlspecialchars(strip_tags($this->id));
        $stmt->bindParam(1, $this->id);

        if ($stmt->execute()) {
            return true;
        }
        return false;
    }
} 