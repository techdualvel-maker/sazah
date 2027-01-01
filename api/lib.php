<?php
declare(strict_types=1);

/** A mistake the visitor or editor can fix. Its message is shown to them. */
final class Problem extends RuntimeException
{
    public function __construct(public readonly int $status, string $message, public readonly ?string $field = null)
    {
        parent::__construct($message);
    }
}

const TONES = ['ivory', 'gold', 'rose', 'burgundy', 'midnight', 'charcoal'];

function config(string $key): mixed
{
    static $config = null;
    if ($config === null) {
        $file = config_file();
        if (!$file) {
            throw new Problem(503, 'The database is not connected yet. Create sazah-config.php as described in api/config.sample.php.');
        }
        $config = require $file;
    }
    return $config[$key] ?? '';
}

/**
 * Folders just above the website, where private files belong: no browser can open them, and a new
 * deployment does not overwrite them. Hosts that deploy from GitHub may serve the site from a build
 * folder linked to public_html, so both the address the server uses and the real folder count.
 */
function private_dirs(): array
{
    $dirs = [];
    foreach ([$_SERVER['DOCUMENT_ROOT'] ?? '', PHP_SAPI === 'cli' ? (string) getcwd() : '', dirname(__DIR__)] as $site) {
        if ($site !== '') {
            $dirs[] = dirname(rtrim($site, '/\\'));
        }
    }
    return array_values(array_unique($dirs));
}

/** The settings file: above the website first; inside it as a fallback (.htaccess blocks it there). */
function config_file(): ?string
{
    $places = array_map(fn ($dir) => "$dir/sazah-config.php", private_dirs());
    array_push($places, dirname(__DIR__) . '/sazah-config.php', __DIR__ . '/sazah-config.php', __DIR__ . '/config.php');
    foreach ($places as $file) {
        if (is_file($file)) {
            return $file;
        }
    }
    return null;
}

/** Where uploaded photos are kept: beside the settings file when that is outside the website. */
function uploads_root(): string
{
    try {
        $set = (string) config('uploads_dir');
    } catch (Problem) {
        $set = '';
    }
    if ($set === '') {
        $file = config_file();
        $home = $file && in_array(dirname($file), private_dirs(), true) ? dirname($file) : private_dirs()[0];
        $set = "$home/sazah-uploads";
    }
    return rtrim($set, '/\\');
}

/** $fresh opens a new connection, for after a long wait in which the old one may have been closed. */
function db(bool $fresh = false): PDO
{
    static $pdo = null;
    if ($pdo === null || $fresh) {
        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', config('db_host'), (int) (config('db_port') ?: 3306), config('db_name'));
        $pdo = new PDO($dsn, (string) config('db_user'), (string) config('db_pass'), [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
            PDO::ATTR_TIMEOUT => 4,
        ]);
        $pdo->exec("SET time_zone = '+00:00', sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ENGINE_SUBSTITUTION'");
    }
    return $pdo;
}

function q(string $sql, array $args = []): PDOStatement
{
    $statement = db()->prepare($sql);
    $statement->execute($args);
    return $statement;
}

function transaction(callable $work): mixed
{
    db()->beginTransaction();
    try {
        $result = $work();
        db()->commit();
        return $result;
    } catch (Throwable $error) {
        if (db()->inTransaction()) {
            db()->rollBack();
        }
        throw $error;
    }
}

function encode(mixed $value): string
{
    return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_THROW_ON_ERROR);
}

function respond(mixed $data, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo encode($data);
    exit;
}

function body(): array
{
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
        throw new Problem(415, 'Send the request as JSON.');
    }
    $data = json_decode((string) file_get_contents('php://input', length: 1_000_000), true);
    if (!is_array($data)) {
        throw new Problem(400, 'The request could not be read.');
    }
    return $data;
}

/** A trimmed line or block of text, checked for length. */
function text(array $data, string $field, string $label, int $max, bool $required = true, bool $multiline = false): string
{
    $value = $data[$field] ?? '';
    if (!is_string($value) || !mb_check_encoding($value, 'UTF-8')) {
        throw new Problem(422, "$label must be text.", $field);
    }
    $value = str_replace(["\r\n", "\r"], "\n", $value);
    $value = preg_replace($multiline ? '/[^\P{C}\n\t]/u' : '/\p{C}+/u', '', $value) ?? '';
    $value = trim($value);
    if ($required && $value === '') {
        throw new Problem(422, "$label is required.", $field);
    }
    if (mb_strlen($value) > $max) {
        throw new Problem(422, "$label can be up to $max characters.", $field);
    }
    return $value;
}

function email(array $data, string $field = 'email'): string
{
    $value = strtolower(text($data, $field, 'Email', 190));
    if (!filter_var($value, FILTER_VALIDATE_EMAIL)) {
        throw new Problem(422, 'Enter a valid email address.', $field);
    }
    return $value;
}

function password(array $data, string $field = 'password'): string
{
    $value = $data[$field] ?? '';
    if (!is_string($value) || mb_strlen($value) < 12) {
        throw new Problem(422, 'Use a password of at least 12 characters.', $field);
    }
    if (strlen($value) > 72) {
        throw new Problem(422, 'Use a password of up to 72 characters.', $field);
    }
    return $value;
}

function slugify(string $name): string
{
    $slug = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower($name)) ?? '', '-');
    return substr($slug, 0, 70) ?: 'item';
}

/** $table is always one of our own literals, never input. */
function free_slug(string $table, string $name): string
{
    $base = slugify($name);
    for ($i = 1, $slug = $base; q("SELECT 1 FROM $table WHERE slug = ?", [$slug])->fetchColumn(); $slug = $base . '-' . ++$i);
    return $slug;
}

/** Count something against a limit; refuse politely once it is used up. */
function limit(string $what, string $who, int $max, int $minutes, string $message, bool $count = true): void
{
    $bucket = hash('sha256', $what . '|' . $who);
    $since = gmdate('Y-m-d H:i:s', time() - $minutes * 60);
    if ((int) q('SELECT COUNT(*) FROM attempts WHERE bucket = ? AND at > ?', [$bucket, $since])->fetchColumn() >= $max) {
        throw new Problem(429, $message);
    }
    if ($count) {
        q('INSERT INTO attempts (bucket, at) VALUES (?, ?)', [$bucket, gmdate('Y-m-d H:i:s')]);
        if (random_int(1, 50) === 1) {
            q('DELETE FROM attempts WHERE at < ?', [gmdate('Y-m-d H:i:s', time() - 86400)]);
        }
    }
}

function forget(string $what, string $who): void
{
    q('DELETE FROM attempts WHERE bucket = ?', [hash('sha256', $what . '|' . $who)]);
}

/** Stored in UTC; sent so the browser can show local time. */
function iso(?string $datetime): ?string
{
    return $datetime ? str_replace(' ', 'T', $datetime) . 'Z' : null;
}

/** Extra detail a page sends by itself: shortened to fit, never a reason to refuse. */
function clip(array $data, string $field, int $max): string
{
    $value = $data[$field] ?? '';
    $value = is_string($value) && mb_check_encoding($value, 'UTF-8') ? $value : '';
    return mb_substr(trim(preg_replace('/\p{C}+/u', '', $value) ?? ''), 0, $max);
}

function visitor(): string
{
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}

function seed(): array
{
    static $seed = null;
    return $seed ??= json_decode((string) file_get_contents(__DIR__ . '/seed.json'), true, flags: JSON_THROW_ON_ERROR);
}

function product_out(array $row): array
{
    return [
        'slug' => $row['slug'], 'name' => $row['name'], 'category' => $row['category'], 'type' => $row['type'],
        'summary' => $row['summary'], 'description' => $row['description'], 'details' => json_decode($row['details'], true) ?: [],
        'image' => $row['image'], 'imageAlt' => $row['image_alt'], 'tone' => $row['tone'], 'featured' => (bool) $row['featured'],
        'look' => json_decode($row['look'] ?? '', true) ?: null, // null: chosen automatically from the type
    ];
}

function categories(): array
{
    return array_map(
        fn ($c) => ['id' => (int) $c['id'], 'slug' => $c['slug'], 'name' => $c['name'], 'text' => $c['text'], 'types' => json_decode($c['types'], true) ?: []],
        q('SELECT * FROM categories ORDER BY position, id')->fetchAll(),
    );
}

function needs_tables(): bool
{
    $tables = q('SHOW TABLES')->fetchAll(PDO::FETCH_COLUMN);
    if (!in_array('categories', $tables, true)) {
        return true;
    }
    if (!in_array('visits', $tables, true)) { // set up before leads, media and visits were added
        try {
            upgrade();
        } catch (Throwable $error) { // visitors still get the website; the admin will show the problem
            error_log('SAZAH upgrade: ' . $error);
        }
    }
    if (!q("SHOW COLUMNS FROM products LIKE 'look'")->fetch()) { // set up before the admin controlled the live design
        try {
            hand_over();
        } catch (Throwable $error) {
            error_log('SAZAH hand over: ' . $error);
        }
    }
    if (!in_array('listings', $tables, true)) { // set up before the inventory was added
        try {
            create_tables(); // adds only what is missing
        } catch (Throwable $error) {
            error_log('SAZAH inventory tables: ' . $error);
        }
    }
    return false;
}

function create_tables(): void
{
    foreach (array_filter(array_map('trim', explode(';', (string) file_get_contents(__DIR__ . '/schema.sql')))) as $sql) {
        db()->exec($sql);
    }
}

/** Brings an older database up to date. Every step can safely run twice; `visits` is created last and marks the end. */
function upgrade(): void
{
    if (!(int) q("SELECT GET_LOCK('sazah_upgrade', 10)")->fetchColumn()) {
        return; // another visit is doing it
    }
    try {
        $have = array_column(q('SHOW COLUMNS FROM messages')->fetchAll(), 'Field');
        $add = [
            'form' => "VARCHAR(20) NOT NULL DEFAULT 'contact'",
            'source' => "VARCHAR(80) NOT NULL DEFAULT ''",
            'campaign' => "VARCHAR(200) NOT NULL DEFAULT ''",
            'landing' => "VARCHAR(200) NOT NULL DEFAULT ''",
            'heard' => "VARCHAR(80) NOT NULL DEFAULT ''",
            'notes' => 'TEXT NULL',
            'seen' => 'TINYINT(1) NOT NULL DEFAULT 0',
        ];
        foreach ($add as $column => $type) {
            if (!in_array($column, $have, true)) {
                db()->exec("ALTER TABLE messages ADD COLUMN $column $type");
            }
        }
        // The old inbox marks become a stage and an opened mark.
        db()->exec("UPDATE messages SET seen = 1, status = IF(status = 'done', 'contacted', 'new') WHERE status IN ('read', 'done')");
        create_tables();
        db()->exec("INSERT IGNORE INTO media (path, name, alt, created_at) SELECT image, MIN(name), MIN(image_alt), UTC_TIMESTAMP() FROM products WHERE image LIKE '/uploads/%' GROUP BY image");
    } finally {
        q("SELECT RELEASE_LOCK('sazah_upgrade')")->fetchColumn();
    }
}

/**
 * Once only: writes into the database what the live design used to decide by itself, so the website looks
 * the same but the admin now decides it. That is Malaysian Satin as a product, the order of categories,
 * types and products, and every published product on the home page. The `look` column is added last and
 * marks the end, so a try that is cut short starts again without harm.
 */
function hand_over(): void
{
    if (!(int) q("SELECT GET_LOCK('sazah_hand_over', 10)")->fetchColumn()) {
        return; // another visit is doing it
    }
    try {
        if (q("SHOW COLUMNS FROM products LIKE 'look'")->fetch()) {
            return;
        }
        transaction(function () {
            $first = fn (array $order, string $value) => ($at = array_search($value, $order, true)) === false ? 99 : $at;
            $fabrics = ['Malaysian Chiffon', 'Malaysian Satin', 'Chiffon', 'Crushed', 'Malaysian Cotton'];
            $satin = current(array_filter(seed()['items'], fn ($p) => $p['type'] === 'Malaysian Satin'));
            $categories = categories();
            foreach ($categories as &$c) {
                if ($c['slug'] !== 'hijabs') {
                    continue;
                }
                if (!q("SELECT 1 FROM products WHERE type = 'Malaysian Satin' AND published = 1 LIMIT 1")->fetchColumn()) {
                    q('INSERT INTO products (slug, category_id, type, name, summary, description, details, image, image_alt, tone, featured, published, position)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0)',
                        [free_slug('products', $satin['slug']), $c['id'], $satin['type'], $satin['name'], $satin['summary'], '', encode($satin['details']), '', '', $satin['tone']]);
                }
                $c['types'] = array_values(array_unique([...$c['types'], 'Malaysian Satin']));
                usort($c['types'], fn ($a, $b) => $first($fabrics, $a) <=> $first($fabrics, $b));
                q('UPDATE categories SET types = ? WHERE id = ?', [encode($c['types']), $c['id']]);
            }
            unset($c);
            usort($categories, fn ($a, $b) => $first(['hijabs', 'jewellery', 'accessories'], $a['slug']) <=> $first(['hijabs', 'jewellery', 'accessories'], $b['slug']));
            $place = 0;
            foreach ($categories as $i => $c) {
                q('UPDATE categories SET position = ? WHERE id = ?', [$i, $c['id']]);
                $products = q('SELECT id, type FROM products WHERE category_id = ? ORDER BY position, id', [$c['id']])->fetchAll();
                usort($products, fn ($a, $b) => $first($c['types'], $a['type']) <=> $first($c['types'], $b['type']));
                foreach ($products as $p) {
                    q('UPDATE products SET position = ? WHERE id = ?', [$place++, $p['id']]);
                }
            }
            q('UPDATE products SET featured = 1 WHERE published = 1');
        });
        db()->exec('ALTER TABLE products ADD COLUMN look TEXT NULL');
    } finally {
        q("SELECT RELEASE_LOCK('sazah_hand_over')")->fetchColumn();
    }
}

/** Saved values over the starting ones, so a setting added later still has a value. Lists are replaced whole. */
function merged(array $base, array $over): array
{
    foreach ($base as $key => $value) {
        if (!array_key_exists($key, $over) || $over[$key] === null) {
            continue;
        }
        $deeper = is_array($value) && !array_is_list($value) && is_array($over[$key]);
        $base[$key] = $deeper ? merged($value, $over[$key]) : $over[$key];
    }
    return $base;
}

/** One section of the settings, as saved in the admin. */
function setting(string $section): array
{
    $saved = json_decode((string) q('SELECT value FROM content WHERE section = ?', [$section])->fetchColumn(), true);
    return merged(seed()['settings'][$section], is_array($saved) ? $saved : []);
}

/** Everything the public site shows. Drafts never leave the server. */
function site_data(): array
{
    if (needs_tables()) {
        throw new Problem(503, 'The site has not been set up yet.');
    }
    $content = [];
    foreach (q('SELECT section, value FROM content') as $row) {
        $content[$row['section']] = json_decode($row['value'], true);
    }
    // Kept for the admin: where leads are emailed, and reviews that are switched off.
    unset($content['forms']['notify']);
    if (isset($content['reviews']['items'])) {
        $content['reviews']['items'] = array_values(array_filter($content['reviews']['items'], fn ($r) => !empty($r['show'])));
    }
    try {
        $alts = array_column(q("SELECT path, alt FROM media WHERE alt <> ''")->fetchAll(), 'alt', 'path');
    } catch (PDOException) { // the table is added by upgrade()
        $alts = [];
    }
    $products = q('SELECT p.*, c.slug AS category FROM products p JOIN categories c ON c.id = p.category_id
                   WHERE p.published = 1 ORDER BY c.position, p.position, p.id')->fetchAll();
    $categories = categories();
    if (!$categories) {
        throw new Problem(503, 'The site has not been set up yet.');
    }
    return [
        'content' => (object) $content,
        'categories' => $categories,
        'products' => array_map('product_out', $products),
        'pages' => q('SELECT slug, title, meta, body FROM pages WHERE published = 1 ORDER BY position, id')->fetchAll(),
        'alts' => (object) $alts,
    ];
}
