<?php
// This is a temporary utility script. 
// DELETE THIS FILE from your server after you have used it.

$password = '';
$hash = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_POST['password'])) {
    $password = $_POST['password'];
    // Generate the hash using the server's default algorithm
    $hash = password_hash($password, PASSWORD_DEFAULT);
}

?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Password Hash Generator</title>
    <style>
        body { font-family: sans-serif; max-width: 600px; margin: 40px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
        input[type="text"], button { font-size: 1.2em; padding: 10px; margin-top: 5px; width: 100%; box-sizing: border-box; }
        button { background-color: #007bff; color: white; border: none; cursor: pointer; margin-top: 15px; }
        pre { background-color: #f0f0f0; padding: 10px; border: 1px solid #ccc; word-wrap: break-word; }
        .warning { color: red; font-weight: bold; }
    </style>
</head>
<body>
    <h1>Password Hash Generator</h1>
    <form action="generate-hash.php" method="POST">
        <label for="password">Enter Password to Hash:</label><br>
        <input type="text" id="password" name="password" required>
        <button type="submit">Generate Hash</button>
    </form>

    <?php if ($hash): ?>
        <h2>Generated Hash</h2>
        <p>For password: <strong><?= htmlspecialchars($password) ?></strong></p>
        <pre><?= htmlspecialchars($hash) ?></pre>
    <?php endif; ?>

    <p class="warning">
        <strong>Important:</strong> After you are done creating users, immediately delete this 'generate-hash.php' file from your server.
    </p>
</body>
</html>

?> 