<?php
// Local development only: lets PHP's built-in server follow the same routes as .htaccess.
//   php -S localhost:8080 -t release release/tools/dev-router.php
if (PHP_SAPI !== 'cli-server') {
    http_response_code(404);
    exit;
}
$root = $_SERVER['DOCUMENT_ROOT'];
$path = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
if (preg_match('~^/api(/|$)~', $path)) {
    require "$root/api/index.php";
} elseif (preg_match('~^/tools(/|$)|/\.|\.php$~', $path)) {
    http_response_code(403);
} elseif ($path !== '/' && !str_contains($path, '..') && is_file($root . $path)) {
    return false;
} else {
    require "$root/app.php";
}
