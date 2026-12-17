<?php
// For anyone locked out, from the server's command line only:
//   php tools/reset-password.php someone@example.com
declare(strict_types=1);
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
require __DIR__ . '/../api/lib.php';
$email = strtolower($argv[1] ?? '');
$password = rtrim(strtr(base64_encode(random_bytes(15)), '+/', 'ab'), '=');
$done = q('UPDATE users SET password_hash = ?, version = version + 1 WHERE email = ?', [password_hash($password, PASSWORD_DEFAULT), $email])->rowCount();
echo $done ? "New password for $email: $password\nSign in and change it under Team.\n" : "No administrator uses that email.\n";
exit($done ? 0 : 1);
