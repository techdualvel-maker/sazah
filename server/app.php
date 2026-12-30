<?php
declare(strict_types=1);

// Serves the React site: the live design, at /demo the previous design, and at /first-design
// the first design, whose app also holds the admin. It adds the current content to the page, so
// visitors never see old words flash by, and writes each page's own title and description, so search
// engines and link previews see them without running any script. If the database is down, the
// built-in content still shows.
require __DIR__ . '/api/lib.php';

/** The business details search engines read, in schema.org's format. */
function business(array $words, string $base): string
{
    $b = $words['seo']['business'];
    $place = array_filter(['streetAddress' => $b['street'], 'addressLocality' => $b['city'], 'addressRegion' => $b['region'], 'postalCode' => $b['postcode']]);
    $links = array_values(array_filter(array_map(fn ($s) => $s['label'] === 'WhatsApp' ? '' : $s['url'], $words['contact']['social'])));
    return (string) json_encode(array_filter([
        '@context' => 'https://schema.org', '@type' => 'Organization', 'name' => $b['name'], 'slogan' => $words['settings']['tagline'],
        'url' => $base, 'logo' => $base ? "$base/share.jpg" : '', 'email' => $b['email'], 'telephone' => $b['phone'], 'sameAs' => $links,
        'address' => $place ? ['@type' => 'PostalAddress'] + $place + ['addressCountry' => $b['country']] : null,
    ]), JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}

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

$saved = (array) ($site['content'] ?? []);
$words = merged(seed()['content'] + seed()['settings'], $saved);
$seo = $words['seo'];
$full = fn (string $link) => str_starts_with($link, '/') ? $base . $link : $link;

// Old addresses, sent on to new ones as set in the admin under SEO.
foreach ($seo['redirects'] as $redirect) {
    if (rtrim($redirect['from'], '/') === $path && $redirect['to'] !== $path && !preg_match('~^/(admin|api|uploads)(/|$)~', $path)) {
        header('Location: ' . $redirect['to'], true, 301);
        exit;
    }
}
$pages = $site['pages'] ?? array_filter(seed()['pages'], fn ($p) => $p['published']); // the site shows its built-in pages then
$support = array_column($pages, null, 'slug');
$routes = [
    '/' => [$words['home']['pageTitle'], $words['home']['meta']],
    '/about' => [$words['about']['pageTitle'], $words['about']['meta']],
    '/products' => [$words['products']['pageTitle'], $words['products']['meta']],
    '/contact' => [$words['contactPage']['pageTitle'], $words['contactPage']['meta']],
    '/support' => [$words['supportPage']['pageTitle'], $words['supportPage']['meta']],
];
foreach ($site['products'] ?? seed()['items'] as $product) {
    $routes['/products/' . $product['slug']] = [$product['name'] . ' | SAZAH', $product['summary']];
}
if (!in_array('Malaysian Satin', array_column($site['products'] ?? [], 'type'), true)) { // shown until it is added in the admin: see demo/src/pieces.js
    $routes += ['/products/malaysian-satin-hijabs' => ['Malaysian Satin Hijabs | SAZAH', 'Smooth drapes with a soft, luminous finish.']];
}
foreach ($support as $slug => $page) {
    $routes["/support/$slug"] = [$page['title'] . ' | SAZAH', $page['meta']];
}

if ($path === '/robots.txt') {
    header('Content-Type: text/plain; charset=utf-8');
    if (!$seo['index']) {
        echo "User-agent: *\nDisallow: /\n";
        exit;
    }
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
$previous = $path === '/demo' || str_starts_with($path, '/demo/');
$first = $path === '/first-design' || str_starts_with($path, '/first-design/');
$demo = $previous || $first;
if ($demo) {
    $path = '/' . trim(substr($path, strlen($previous ? '/demo' : '/first-design')), '/');
}
$known = isset($routes[$path]);
[$title, $description] = $admin ? ['SAZAH admin', ''] : ($routes[$path] ?? $routes['/']);
$e = fn (string $text) => htmlspecialchars($text, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$closed = $words['settings']['maintenance']['on'] && !$admin;
http_response_code($closed ? 503 : ($admin || $known ? 200 : 404));
if ($closed) { // tells search engines to come back rather than forget the page
    header('Retry-After: 3600');
}
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: strict-origin-when-cross-origin');
// Only this website's own files may load, plus Google Analytics or the Meta Pixel once their codes are saved.
$allow = ['script-src' => "'self'", 'connect-src' => "'self'", 'img-src' => "'self' data: blob:"];
if ($seo['ga'] !== '' && !$admin) {
    $allow['script-src'] .= ' https://www.googletagmanager.com';
    $allow['connect-src'] .= ' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com';
    $allow['img-src'] .= ' https://*.google-analytics.com https://www.googletagmanager.com';
}
if ($seo['pixel'] !== '' && !$admin) {
    $allow['script-src'] .= ' https://connect.facebook.net';
    $allow['connect-src'] .= ' https://www.facebook.com https://connect.facebook.net';
    $allow['img-src'] .= ' https://www.facebook.com';
}
$policy = "default-src 'self'; font-src 'self' data:; style-src 'self' 'unsafe-inline'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; object-src 'none'";
foreach ($allow as $what => $from) {
    $policy .= "; $what $from";
}
header("Content-Security-Policy: $policy");

$tags = '<title data-static>' . $e($title) . '</title>';
if ($admin || $demo || !$known || !$seo['index']) { // search engines should list only the live design
    $tags .= '<meta name="robots" content="noindex" />';
} else {
    $tags .= '<meta data-static name="description" content="' . $e($description) . '" />'
        . '<meta property="og:type" content="website" /><meta property="og:site_name" content="' . $e($words['settings']['siteName']) . '" />'
        . '<meta property="og:title" content="' . $e($title) . '" /><meta property="og:description" content="' . $e($description) . '" />';
    if ($base) {
        $tags .= '<link rel="canonical" href="' . $e($base . $path) . '" /><meta property="og:url" content="' . $e($base . $path) . '" />'
            . '<meta property="og:image" content="' . $e($full($seo['image'] ?: '/share.jpg')) . '" /><meta name="twitter:card" content="summary_large_image" />';
    }
}
if (!$admin && !$demo) {
    foreach (['google' => 'google-site-verification', 'bing' => 'msvalidate.01', 'meta' => 'facebook-domain-verification'] as $key => $name) {
        $tags .= $seo[$key] !== '' ? "<meta name=\"$name\" content=\"" . $e($seo[$key]) . '" />' : '';
    }
    $tags .= '<script type="application/ld+json">' . business($words, $base) . '</script>';
}
$data = $site && !$admin
    ? '<script type="application/json" id="sazah-data">' . json_encode($site, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE) . '</script>'
    : '';

$html = (string) file_get_contents(__DIR__ . ($previous ? '/previous.html' : ($admin || $first ? '/demo.html' : '/index.html')));
$html = (string) preg_replace_callback('~<!-- page:start -->.*<!-- page:end -->~s', fn () => $tags, $html);
echo str_replace('<div id="root"></div>', '<div id="root"></div>' . $data, $html);
