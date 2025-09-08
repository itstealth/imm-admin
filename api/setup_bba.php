<?php
/**
 * Setup script for BBA submissions table
 * Run this once to create the required database table
 * 
 * Usage: Visit this URL in your browser: http://your-domain/api/setup_bba.php
 */

header("Content-Type: application/json; charset=UTF-8");

require_once 'includes/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    
    // Read the SQL file
    $sql = file_get_contents('create_bba_table.sql');
    
    if ($sql === false) {
        throw new Exception("Could not read create_bba_table.sql file");
    }
    
    // Execute the SQL
    $db->exec($sql);
    
    // Try to create uploads directory and files
    $upload_dir = 'uploads/bba/';
    $directory_created = false;
    $htaccess_created = false;
    
    // Create uploads directory if it doesn't exist
    if (!file_exists($upload_dir)) {
        if (mkdir($upload_dir, 0755, true)) {
            $directory_created = true;
        }
    } else {
        $directory_created = true; // Directory already exists
    }
    
    // Create .htaccess files for security (only if directory exists)
    if ($directory_created) {
        $htaccess_content = '# BBA uploads directory security
# Allow access to uploaded files
<Files "*">
    Order Allow,Deny
    Allow from all
</Files>

# Prevent execution of PHP files
<Files "*.php">
    Order Deny,Allow
    Deny from all
</Files>

# Prevent execution of other script files
<FilesMatch "\.(php|php3|php4|php5|phtml|pl|py|jsp|asp|sh|cgi)$">
    Order Deny,Allow
    Deny from all
</FilesMatch>

# Set proper MIME types
<IfModule mod_mime.c>
    AddType application/pdf .pdf
    AddType application/msword .doc
    AddType application/vnd.openxmlformats-officedocument.wordprocessingml.document .docx
</IfModule>

# Enable CORS for file downloads
<IfModule mod_headers.c>
    Header set Access-Control-Allow-Origin "*"
    Header set Access-Control-Allow-Methods "GET, OPTIONS"
    Header set Access-Control-Allow-Headers "Content-Type"
</IfModule>

# Cache control for uploaded files
<IfModule mod_expires.c>
    ExpiresActive On
    ExpiresByType application/pdf "access plus 1 month"
    ExpiresByType application/msword "access plus 1 month"
    ExpiresByType application/vnd.openxmlformats-officedocument.wordprocessingml.document "access plus 1 month"
</IfModule>';

        // Write .htaccess file for BBA uploads
        if (file_put_contents($upload_dir . '.htaccess', $htaccess_content)) {
            $htaccess_created = true;
        }
        
        // Create main uploads .htaccess if it doesn't exist
        $main_htaccess = 'uploads/.htaccess';
        if (!file_exists($main_htaccess)) {
            $main_htaccess_content = '# Allow access to uploaded files
<Files "*">
    Order Allow,Deny
    Allow from all
</Files>

# Prevent execution of PHP files in uploads directory
<Files "*.php">
    Order Deny,Allow
    Deny from all
</Files>

# Prevent execution of other script files
<FilesMatch "\.(php|php3|php4|php5|phtml|pl|py|jsp|asp|sh|cgi)$">
    Order Deny,Allow
    Deny from all
</FilesMatch>

# Set proper MIME types for common file types
<IfModule mod_mime.c>
    AddType application/pdf .pdf
    AddType application/msword .doc
    AddType application/vnd.openxmlformats-officedocument.wordprocessingml.document .docx
</IfModule>

# Enable CORS for file downloads
<IfModule mod_headers.c>
    Header set Access-Control-Allow-Origin "*"
    Header set Access-Control-Allow-Methods "GET, OPTIONS"
    Header set Access-Control-Allow-Headers "Content-Type"
</IfModule>';
            
            file_put_contents($main_htaccess, $main_htaccess_content);
        }
    }
    
    // Prepare response based on what was actually created
    $response_details = [
        'table' => 'bba_submissions created with all indexes',
        'upload_directory' => $directory_created ? 'uploads/bba/ created' : 'uploads/bba/ - permission denied (create manually)',
        'security_files' => $htaccess_created ? '.htaccess files created for file security' : '.htaccess files - permission denied (create manually)',
        'features' => [
            'File upload support (PDF, DOC, DOCX)',
            '5MB file size limit',
            'Secure file handling',
            'Database indexes for performance',
            'Audit trail with updated_at field'
        ]
    ];
    
    if (!$directory_created || !$htaccess_created) {
        $response_details['manual_steps'] = [
            'Create directory: mkdir -p uploads/bba/',
            'Set permissions: chmod 755 uploads/bba/',
            'Create .htaccess files manually if needed'
        ];
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'BBA submissions table created successfully!',
        'details' => $response_details
    ], JSON_PRETTY_PRINT);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error setting up BBA submissions: ' . $e->getMessage(),
        'error_details' => $e->getTraceAsString()
    ], JSON_PRETTY_PRINT);
}
?>
