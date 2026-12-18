<?php
declare(strict_types=1);

// Serves the React site: the live design, and at /demo the first design, whose app also holds the
// admin. It adds the current content to the page, so visitors never see old words flash by, and
// writes each page's own title and description, so search engines and link previews see them
// without running any script. If the database is down, the built-in content still shows.
require __DIR__ . '/api/lib.php';

$path = '/' . trim((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH), '/');

// Uploaded product photos live outside the website folder; hand them out from there.
if (preg_match('~^/uploads/(\d{4}/[a-f0-9]{24}\.webp)$~', $path, $match)) {
    $file = uploads_root() . '/' . $match[1];
    if (!is_file($file)) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: image/webp');
    header('Content-Length: ' . filesize($file));
    header('Cache-Control: public, max-age=31536000, immutable');
    header('X-Content-Type-Options: nosniff');
    readfile($file);
    exit;
}
$site = null;
try {
    $site = site_data();
} catch (Throwable $error) {
    if (!$error instanceof Problem) {
        error_log('SAZAH: ' . $error->getMessage());
    }
}
try {
    $base = rtrim((string) config('site_url'), '/');
} catch (Problem) {
    $base = '';
}

$words = array_replace(seed()['content'], (array) ($site['content'] ?? []));
$pages = $site['pages'] ?? array_filter(seed()['pages'], fn ($p) => $p['published']); // the site shows its built-in pages then
$support = array_column($pages, null, 'slug');
$routes = [
    '/' => [$words['home']['pageTitle'], $words['home']['meta']],
    '/about' => [$words['about']['pageTitle'], $words['about']['meta']],
    '/products' => [$words['products']['pageTitle'], $words['products']['meta']],
    '/contact' => ['Contact | SAZAH', 'Ask SAZAH about a hijab, bracelet, neck piece or accessory. Send a message and the team will reply by email.'],
    '/support' => ['Support | SAZAH', 'Answers and helpful information from SAZAH.'],
];
foreach ($site['products'] ?? seed()['items'] as $product) {
    $routes['/products/' . $product['slug']] = [$product['name'] . ' | SAZAH', $product['summary']];
}
foreach ($support as $slug => $page) {
    $routes["/support/$slug"] = [$page['title'] . ' | SAZAH', $page['meta']];
}

if ($path === '/robots.txt') {
    header('Content-Type: text/plain; charset=utf-8');
    echo "User-agent: *\nDisallow: /admin\nDisallow: /api/\n" . ($base ? "Sitemap: $base/sitemap.xml\n" : '');
    exit;
}
if ($path === '/sitemap.xml') {
    if (!$base) {
        http_response_code(404);
        exit;
    }
    header('Content-Type: application/xml; charset=utf-8');
    echo '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';
    foreach (array_keys($routes) as $route) {
        echo '<url><loc>' . htmlspecialchars($base . ($route === '/' ? '/' : $route), ENT_XML1) . '</loc></url>';
    }
    echo '</urlset>';
    exit;
}

$admin = $path === '/admin' || str_starts_with($path, '/admin/');
$demo = $path === '/demo' || str_starts_with($path, '/demo/');
if ($demo) {
    $path = '/' . trim(substr($path, 5), '/');
}
$known = isset($routes[$path]);
[$title, $description] = $admin ? ['SAZAH admin', ''] : ($routes[$path] ?? $routes['/']);
$e = fn (string $text) => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

http_response_code($admin || $known ? 200 : 404);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
header("Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'");

$tags = '<title data-static>' . $e($title) . '</title>';
if ($admin || $demo || !$known) { // search engines should list only the live design
    $tags .= '<meta name="robots" content="noindex" />';
} else {
    $tags .= '<meta data-static name="description" content="' . $e($description) . '" />'
        . '<meta property="og:type" content="website" /><meta property="og:site_name" content="SAZAH" />'
        . '<meta property="og:title" content="' . $e($title) . '" /><meta property="og:description" content="' . $e($description) . '" />';
    if ($base) {
        $tags .= '<link rel="canonical" href="' . $e($base . $path) . '" /><meta property="og:url" content="' . $e($base . $path) . '" />'
            . '<meta property="og:image" content="' . $e("$base/share.jpg") . '" />';
    }
}
$data = $site && !$admin
    ? '<script type="application/json" id="sazah-data">' . json_encode($site, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . '</script>'
    : '';

$html = (string) file_get_contents(__DIR__ . ($admin || $demo ? '/demo.html' : '/index.html'));
$html = (string) preg_replace_callback('~<!-- page:start -->.*<!-- page:end -->~s', fn () => $tags, $html);
echo str_replace('<div id="root"></div>', '<div id="root"></div>' . $data, $html);
