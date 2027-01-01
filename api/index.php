<?php
declare(strict_types=1);

// Every /api request arrives here. Errors meant for people are Problems; anything else is
// logged on the server and answered with a plain apology.
require __DIR__ . '/lib.php';
require __DIR__ . '/public.php';
require __DIR__ . '/auth.php';
require __DIR__ . '/products.php';
require __DIR__ . '/content.php';
require __DIR__ . '/media.php';
require __DIR__ . '/listings.php';
require __DIR__ . '/leads.php';

header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

try {
    $path = trim(substr((string) parse_url($_SERVER['REQUEST_URI'] ?? '', PHP_URL_PATH), strlen('/api')), '/');
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    // Some shared hosts block PUT and DELETE, so the admin sends them as POST with this header.
    if ($method === 'POST' && in_array($_SERVER['HTTP_X_METHOD'] ?? '', ['PUT', 'DELETE'], true)) {
        $method = $_SERVER['HTTP_X_METHOD'];
    }
    $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($method !== 'GET' && $origin !== '') {
        $port = parse_url($origin, PHP_URL_PORT);
        $from = parse_url($origin, PHP_URL_HOST) . ($port ? ":$port" : '');
        if (strtolower($from) !== strtolower($_SERVER['HTTP_HOST'] ?? '')) {
            throw new Problem(403, 'This request came from another site.');
        }
    }

    if ($path === 'site' && $method === 'GET') {
        respond(site_data());
    }
    if ($path === 'messages' && $method === 'POST') {
        post_message();
    }
    if ($path === 'visit' && $method === 'POST') {
        record_visit();
    }
    if (str_starts_with($path, 'admin/')) {
        admin(substr($path, 6), $method);
    }
    throw new Problem(404, 'Nothing here.');
} catch (Problem $problem) {
    respond(['error' => $problem->getMessage(), 'field' => $problem->field], $problem->status);
} catch (Throwable $error) {
    error_log('SAZAH: ' . $error);
    // 1044-1049 and 2002-2006: wrong name or password, unknown database, or no server.
    $offline = $error instanceof PDOException && in_array((int) ($error->errorInfo[1] ?? $error->getCode()), [1044, 1045, 1049, 2002, 2003, 2005, 2006], true);
    respond(
        ['error' => $offline ? 'The database could not be reached. Check the details in api/config.php.' : 'Something went wrong. Please try again.'],
        $offline ? 503 : 500,
    );
}
