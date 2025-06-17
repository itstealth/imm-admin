<?php
// Include the database connection
require_once 'database.php';

function getEvents($conn, $filters = [])
{
    try {
        $sql = "
            SELECT e.*,
                   GROUP_CONCAT(DISTINCT t.tag) AS tags,
                   GROUP_CONCAT(DISTINCT g.image_url) AS gallery
            FROM events e
            LEFT JOIN event_tags t ON e.id = t.event_id
            LEFT JOIN event_gallery g ON e.id = g.event_id
        ";
        $whereClauses = [];
        $params = [];

        if (!empty($filters['categories'])) {
            $inPlaceholders = implode(',', array_fill(0, count($filters['categories']), '?'));
            $whereClauses[] = "e.category IN ({$inPlaceholders})";
            foreach ($filters['categories'] as $cat) {
                $params[] = $cat;
            }
        }
        
        if (!empty($filters['date'])) {
            $whereClauses[] = "e.date = ?";
            $params[] = $filters['date'];
        }

        if (!empty($filters['title'])) {
            $whereClauses[] = "e.title LIKE ?";
            $params[] = '%' . $filters['title'] . '%';
        }

        if (!empty($whereClauses)) {
            $sql .= " WHERE " . implode(' AND ', $whereClauses);
        }

        $sql .= " GROUP BY e.id";
        
        // Always order by the event date, newest first
        $sql .= " ORDER BY e.date DESC";

        if (!empty($filters['count']) && is_numeric($filters['count'])) {
            $sql .= " LIMIT ?";
            $params[] = (int)$filters['count'];
        }

        $stmt = $conn->prepare($sql);
        $stmt->execute($params);
        $events = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Process arrays
        foreach ($events as &$event) {
            $event['tags'] = $event['tags'] ? explode(',', $event['tags']) : [];
            $event['gallery'] = $event['gallery'] ? explode(',', $event['gallery']) : [];
        }

        echo json_encode($events);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function getEvent($conn, $id)
{
    try {
        $event = getEventById($conn, $id);

        if ($event) {
            echo json_encode($event);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Event not found']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function createEvent($conn)
{
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        // Validate required fields
        if (
            empty($data['title']) || empty($data['date']) ||
            empty($data['category']) || empty($data['image'])
        ) {
            http_response_code(400);
            echo json_encode(['error' => 'Missing required fields']);
            return;
        }

        // Handle description - can be NULL in the database
        if (!isset($data['description']) || $data['description'] === '') {
            $data['description'] = null;
        }

        // Process image
        $imagePath = saveBase64Image($data['image'], 'thumbnail');

        // Insert event
        $stmt = $conn->prepare("
            INSERT INTO events (title, date, category, description, image)
            VALUES (:title, :date, :category, :description, :image)
        ");
        $stmt->execute([
            ':title' => $data['title'],
            ':date' => $data['date'],
            ':category' => $data['category'],
            ':description' => $data['description'],
            ':image' => $imagePath
        ]);
        $eventId = $conn->lastInsertId();

        // Insert tags
        if (!empty($data['tags'])) {
            $stmt = $conn->prepare("INSERT INTO event_tags (event_id, tag) VALUES (:event_id, :tag)");
            foreach ($data['tags'] as $tag) {
                $stmt->execute([':event_id' => $eventId, ':tag' => $tag]);
            }
        }

        // Insert gallery
        if (!empty($data['gallery'])) {
            $stmt = $conn->prepare("INSERT INTO event_gallery (event_id, image_url) VALUES (:event_id, :image_url)");
            foreach ($data['gallery'] as $image) {
                $galleryPath = saveBase64Image($image, 'gallery');
                $stmt->execute([':event_id' => $eventId, ':image_url' => $galleryPath]);
            }
        }

        // Return created event
        http_response_code(201);
        echo json_encode(getEventById($conn, $eventId));
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function updateEvent($conn, $id)
{
    try {
        $data = json_decode(file_get_contents('php://input'), true);

        // Check if event exists
        $eventExists = $conn->prepare("SELECT id FROM events WHERE id = ?");
        $eventExists->execute([$id]);
        if (!$eventExists->fetch()) {
            http_response_code(404);
            echo json_encode(['error' => 'Event not found']);
            return;
        }

        // Update event details
        $sql = "UPDATE events SET
                title = :title,
                date = :date,
                category = :category,
                description = :description";

        // Handle description - can be NULL in the database
        if (!isset($data['description']) || $data['description'] === '') {
            $data['description'] = null;
        }

        $params = [
            ':title' => $data['title'],
            ':date' => $data['date'],
            ':category' => $data['category'],
            ':description' => $data['description'],
            ':id' => $id
        ];

        // Handle image if it has changed (starts with data:image)
        if (!empty($data['image']) && strpos($data['image'], 'data:image') === 0) {
            $imagePath = saveBase64Image($data['image'], 'thumbnail');
            $sql .= ", image = :image";
            $params[':image'] = $imagePath;
        }

        $sql .= " WHERE id = :id";

        $stmt = $conn->prepare($sql);
        $stmt->execute($params);

        // Update tags - first delete existing
        $deleteTags = $conn->prepare("DELETE FROM event_tags WHERE event_id = ?");
        $deleteTags->execute([$id]);

        // Then insert new tags
        if (!empty($data['tags'])) {
            $stmt = $conn->prepare("INSERT INTO event_tags (event_id, tag) VALUES (:event_id, :tag)");
            foreach ($data['tags'] as $tag) {
                $stmt->execute([':event_id' => $id, ':tag' => $tag]);
            }
        }

        // Handle gallery updates
        // The frontend sends the 'gallery' array representing the desired final state.
        // This can be an empty array if all images are to be removed.
        if (isset($data['gallery'])) {
            // First, delete all existing gallery images for this event.
            $deleteGallery = $conn->prepare("DELETE FROM event_gallery WHERE event_id = ?");
            $deleteGallery->execute([$id]);

            // Now, if the provided gallery array is not empty, insert each image.
            if (is_array($data['gallery']) && !empty($data['gallery'])) {
                $stmtInsertGallery = $conn->prepare("INSERT INTO event_gallery (event_id, image_url) VALUES (:event_id, :image_url)");
                foreach ($data['gallery'] as $image) {
                    $galleryPath = $image; // Default to existing URL

                    // Check if the image is a new base64 encoded image.
                    // Ensure $image is a string before calling strpos.
                    if (is_string($image) && strpos($image, 'data:image') === 0) {
                        try {
                            $galleryPath = saveBase64Image($image, 'gallery');
                        } catch (Exception $e) {
                            // Log error and skip this image, allowing others to process.
                            error_log("Error saving gallery image for event ID $id: " . $e->getMessage());
                            continue; // Skip to the next image
                        }
                    }

                    // Ensure galleryPath is a non-empty string before inserting.
                    // This handles cases where saveBase64Image might have failed silently (if not throwing exception)
                    // or if an empty/invalid URL was somehow passed from frontend.
                    if (is_string($galleryPath) && !empty(trim($galleryPath))) {
                        $stmtInsertGallery->execute([':event_id' => $id, ':image_url' => $galleryPath]);
                    } else {
                        error_log("Skipping invalid or empty gallery image path for event ID: " . $id . ". Image data: " . print_r($image, true));
                    }
                }
            }
            // If $data['gallery'] was an empty array, all images were deleted by the DELETE query above,
            // and this block correctly does not add any new ones.
        }
        // If the 'gallery' key was not present in $data, no changes are intended or made to the gallery.

        // Return updated event
        echo json_encode(getEventById($conn, $id));
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function deleteEvent($conn, $id)
{
    try {
        // Start transaction
        $conn->beginTransaction();

        // Delete tags
        $deleteTags = $conn->prepare("DELETE FROM event_tags WHERE event_id = ?");
        $deleteTags->execute([$id]);

        // Delete gallery
        $deleteGallery = $conn->prepare("DELETE FROM event_gallery WHERE event_id = ?");
        $deleteGallery->execute([$id]);

        // Delete event
        $deleteEvent = $conn->prepare("DELETE FROM events WHERE id = ?");
        $deleteEvent->execute([$id]);

        // Check if event was actually deleted
        if ($deleteEvent->rowCount() === 0) {
            $conn->rollBack();
            http_response_code(404);
            echo json_encode(['error' => 'Event not found']);
            return;
        }

        // Commit transaction
        $conn->commit();

        // Return success
        echo json_encode(['success' => true, 'message' => 'Event deleted successfully']);
    } catch (Exception $e) {
        // Rollback on error
        $conn->rollBack();
        http_response_code(500);
        echo json_encode(['error' => $e->getMessage()]);
    }
}

function saveBase64Image($base64Data, $type)
{
    $uploadDir = __DIR__ . '/../uploads/';
    if (!is_dir($uploadDir)) mkdir($uploadDir, 0755, true);

    $parts = explode(',', $base64Data);
    $meta = explode(';', $parts[0])[0];
    $extension = str_replace('data:image/', '', $meta);
    $filename = $type . '_' . uniqid() . '.' . $extension;
    $filePath = $uploadDir . $filename;

    file_put_contents($filePath, base64_decode($parts[1]));

    // Return the relative path from the API root for client access
    return 'uploads/' . $filename;
}

function getEventById($conn, $id)
{
    $stmt = $conn->prepare("
        SELECT e.*,
               GROUP_CONCAT(DISTINCT t.tag) AS tags,
               GROUP_CONCAT(DISTINCT g.image_url) AS gallery
        FROM events e
        LEFT JOIN event_tags t ON e.id = t.event_id
        LEFT JOIN event_gallery g ON e.id = g.event_id
        WHERE e.id = ?
        GROUP BY e.id
    ");
    $stmt->execute([$id]);
    $event = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($event) {
        $event['tags'] = $event['tags'] ? explode(',', $event['tags']) : [];
        $event['gallery'] = $event['gallery'] ? explode(',', $event['gallery']) : [];
    }

    return $event;
}
