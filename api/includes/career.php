<?php
class Career
{
    private $conn;
    private $table_name = "job_listings";

    public $id;
    public $title;
    public $department;
    public $location;
    public $type;
    public $experience;
    public $description;
    public $fullDescription;
    public $skills;
    public $slug;
    public $is_active;

    public function __construct($db)
    {
        $this->conn = $db;
    }

    public function create()
    {
        $query = "INSERT INTO " . $this->table_name . " SET title=:title, department=:department, location=:location, type=:type, experience=:experience, description=:description, fullDescription=:fullDescription, skills=:skills, slug=:slug, is_active=:is_active";
        $stmt = $this->conn->prepare($query);

        $this->title = htmlspecialchars(strip_tags($this->title));
        $this->department = htmlspecialchars(strip_tags($this->department));
        $this->location = htmlspecialchars(strip_tags($this->location));
        $this->type = htmlspecialchars(strip_tags($this->type));
        $this->experience = htmlspecialchars(strip_tags($this->experience));
        $this->description = htmlspecialchars(strip_tags($this->description));
        $this->fullDescription = htmlspecialchars(strip_tags($this->fullDescription));
        $this->skills = json_encode($this->skills);
        $this->slug = htmlspecialchars(strip_tags($this->slug));
        $this->is_active = isset($this->is_active) ? $this->is_active : 1;

        $stmt->bindParam(":title", $this->title);
        $stmt->bindParam(":department", $this->department);
        $stmt->bindParam(":location", $this->location);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":experience", $this->experience);
        $stmt->bindParam(":description", $this->description);
        $stmt->bindParam(":fullDescription", $this->fullDescription);
        $stmt->bindParam(":skills", $this->skills);
        $stmt->bindParam(":slug", $this->slug);
        $stmt->bindParam(":is_active", $this->is_active);

        if ($stmt->execute()) {
            $this->id = $this->conn->lastInsertId();
            return true;
        }
        return false;
    }

    public function readAll()
    {
        $query = "SELECT * FROM " . $this->table_name . " ORDER BY created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }
    
    public function readActive()
    {
        $query = "SELECT * FROM " . $this->table_name . " WHERE is_active = 1 ORDER BY created_at DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt;
    }

    public function readOne()
    {
        $query = "SELECT * FROM " . $this->table_name . " WHERE id = ? OR slug = ? LIMIT 0,1";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(1, $this->id);
        $stmt->bindParam(2, $this->slug);
        $stmt->execute();
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($row) {
            $this->title = $row['title'];
            $this->department = $row['department'];
            $this->location = $row['location'];
            $this->type = $row['type'];
            $this->experience = $row['experience'];
            $this->description = $row['description'];
            $this->fullDescription = $row['fullDescription'];
            $this->skills = json_decode($row['skills']);
            $this->slug = $row['slug'];
            $this->is_active = $row['is_active'];
            $this->id = $row['id'];
        }
    }


    public function update()
    {
        $query = "UPDATE " . $this->table_name . " SET title=:title, department=:department, location=:location, type=:type, experience=:experience, description=:description, fullDescription=:fullDescription, skills=:skills, slug=:slug, is_active=:is_active WHERE id = :id";
        $stmt = $this->conn->prepare($query);

        $this->title = htmlspecialchars(strip_tags($this->title));
        $this->department = htmlspecialchars(strip_tags($this->department));
        $this->location = htmlspecialchars(strip_tags($this->location));
        $this->type = htmlspecialchars(strip_tags($this->type));
        $this->experience = htmlspecialchars(strip_tags($this->experience));
        $this->description = htmlspecialchars(strip_tags($this->description));
        $this->fullDescription = htmlspecialchars(strip_tags($this->fullDescription));
        $this->skills = json_encode($this->skills);
        $this->slug = htmlspecialchars(strip_tags($this->slug));
        $this->is_active = isset($this->is_active) ? $this->is_active : 1;
        $this->id = htmlspecialchars(strip_tags($this->id));

        $stmt->bindParam(":title", $this->title);
        $stmt->bindParam(":department", $this->department);
        $stmt->bindParam(":location", $this->location);
        $stmt->bindParam(":type", $this->type);
        $stmt->bindParam(":experience", $this->experience);
        $stmt->bindParam(":description", $this->description);
        $stmt->bindParam(":fullDescription", $this->fullDescription);
        $stmt->bindParam(":skills", $this->skills);
        $stmt->bindParam(":slug", $this->slug);
        $stmt->bindParam(":is_active", $this->is_active);
        $stmt->bindParam(":id", $this->id);

        if ($stmt->execute()) {
            return true;
        }
        return false;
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