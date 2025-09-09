<?php
/**
 * Test script to debug upload directory permissions
 */

header("Content-Type: application/json; charset=UTF-8");

$upload_dir = 'uploads/bba/';

$results = [
    'upload_directory' => $upload_dir,
    'directory_exists' => file_exists($upload_dir),
    'is_directory' => is_dir($upload_dir),
    'is_readable' => is_readable($upload_dir),
    'is_writable' => is_writable($upload_dir),
    'permissions' => file_exists($upload_dir) ? substr(sprintf('%o', fileperms($upload_dir)), -4) : 'N/A',
    'owner_info' => file_exists($upload_dir) ? posix_getpwuid(fileowner($upload_dir)) : 'N/A',
    'group_info' => file_exists($upload_dir) ? posix_getgrgid(filegroup($upload_dir)) : 'N/A',
    'current_user' => get_current_user(),
    'temp_dir' => sys_get_temp_dir(),
    'temp_writable' => is_writable(sys_get_temp_dir())
];

// Try to create a test file
$test_file = $upload_dir . 'test_' . time() . '.txt';
$test_content = 'Test file created at ' . date('Y-m-d H:i:s');

if (file_exists($upload_dir)) {
    if (is_writable($upload_dir)) {
        if (file_put_contents($test_file, $test_content)) {
            $results['test_file_created'] = true;
            $results['test_file_path'] = $test_file;
            // Clean up test file
            unlink($test_file);
        } else {
            $results['test_file_created'] = false;
            $results['test_file_error'] = 'Failed to create test file';
        }
    } else {
        $results['test_file_created'] = false;
        $results['test_file_error'] = 'Directory not writable';
    }
} else {
    $results['test_file_created'] = false;
    $results['test_file_error'] = 'Directory does not exist';
}

echo json_encode($results, JSON_PRETTY_PRINT);
?>
