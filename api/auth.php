<?php
declare(strict_types=1);

const SESSION_IDLE = 8 * 3600;

function open_session(): void
{
    $https = ($_SERVER['HTTPS'] ?? '') === 'on' || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';
    ini_set('session.use_strict_mode', '1');
    ini_set('session.gc_maxlifetime', (string) SESSION_IDLE);
    session_name('sazah_admin');
    session_set_cookie_params(['path' => '/', 'httponly' => true, 'secure' => $https, 'samesite' => 'Strict']);
    session_start();
    $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
}

function needs_setup(): bool
{
    try {
        return !q('SELECT 1 FROM users LIMIT 1')->fetchColumn();
    } catch (PDOException $error) {
        if ($error->getCode() === '42S02') { // the tables do not exist yet
            return true;
        }
        throw $error;
    }
}

function current_user(): ?array
{
    if (empty($_SESSION['user']) || time() - ($_SESSION['seen'] ?? 0) > SESSION_IDLE) {
        return null;
    }
    $user = q('SELECT id, name, email, role, version FROM users WHERE id = ?', [$_SESSION['user']])->fetch();
    if (!$user || (int) $user['version'] !== $_SESSION['version']) { // removed, or password changed elsewhere
        return null;
    }
    $_SESSION['seen'] = time();
    return ['id' => (int) $user['id'], 'name' => $user['name'], 'email' => $user['email'], 'role' => $user['role']];
}

function sign_in(int $id, int $version): void
{
    session_regenerate_id(true);
    $_SESSION = ['user' => $id, 'version' => $version, 'seen' => time(), 'csrf' => bin2hex(random_bytes(24))];
}

function session_out(): never
{
    $setup = needs_setup();
    respond(['user' => $setup ? null : current_user(), 'csrf' => $_SESSION['csrf'], 'needsSetup' => $setup]);
}

/** Routes for /api/admin. Everything below the sign-in line needs a signed-in administrator. */
function admin(string $path, string $method): never
{
    open_session();
    if ($method !== 'GET' && !hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF'] ?? '')) {
        throw new Problem(419, 'Your session expired. Reload the page and try again.');
    }
    [$area, $rest] = array_pad(explode('/', $path, 2), 2, '');
    $id = ctype_digit($rest) ? (int) $rest : 0;
    $route = "$method $area" . ($id ? '/#' : ($rest !== '' ? "/$rest" : ''));

    match ($route) {
        'GET session' => session_out(),
        'POST setup' => setup(),
        'POST login' => login(),
        default => null,
    };

    $user = current_user() ?? throw new Problem(401, 'Please sign in.');
    needs_tables(); // brings an older database up to date
    if ($area === 'users' && $user['role'] !== 'owner') {
        throw new Problem(403, 'Only an owner can manage the team.');
    }
    if ($area === 'ai' && $user['role'] !== 'owner') {
        throw new Problem(403, 'Only an owner can change the AI key.');
    }
    if (str_starts_with($route, 'PUT content/')) {
        content_save($rest);
    }

    match ($route) {
        'POST logout' => logout(),
        'POST password' => change_password($user),
        'GET overview' => overview(),
        'POST upload' => upload(),

        'GET products' => products_list(),
        'POST products' => product_save(0),
        'PUT products/#' => product_save($id),
        'DELETE products/#' => product_delete($id),
        'POST products/order' => reorder('products'),

        'GET categories' => respond(categories()),
        'POST categories' => category_save(0),
        'PUT categories/#' => category_save($id),
        'DELETE categories/#' => category_delete($id),
        'POST categories/order' => reorder('categories'),

        'GET content' => content_list(),

        'GET pages' => pages_list(),
        'POST pages' => page_save(0),
        'PUT pages/#' => page_save($id),
        'DELETE pages/#' => remove('pages', $id),
        'POST pages/order' => reorder('pages'),

        'GET leads' => leads_list(),
        'GET leads/counts' => leads_counts(),
        'POST leads/delete' => leads_delete(),
        'PUT leads/#' => lead_save($id),
        'GET analytics' => analytics(),

        'GET media' => media_list(),
        'PUT media/#' => media_save($id),
        'DELETE media/#' => media_delete($id),

        'GET inventory' => stock_list(),
        'POST inventory' => stock_save(0),
        'GET inventory/#' => stock_one($id),
        'PUT inventory/#' => stock_save($id),
        'DELETE inventory/#' => stock_delete($id),
        'POST inventory/count' => stock_count(),
        'PUT listings/#' => listing_save($id),
        'POST listings/#' => listing_write($id, $user),
        'PUT ai/key' => ai_key_save(),
        'DELETE ai/key' => ai_key_remove(),

        'GET users' => users_list(),
        'POST users' => user_add(),
        'DELETE users/#' => user_delete($id, $user),
        'GET backup' => backup($user),
        default => throw new Problem(404, 'Nothing here.'),
    };
}

/** First run: create the tables, plant the approved content, and make the first administrator. */
function setup(): never
{
    $data = body();
    $key = (string) config('setup_key');
    if (strlen($key) < 16) {
        throw new Problem(503, 'Add a setup_key of 16 characters or more in api/config.php first.');
    }
    if (!needs_setup()) {
        throw new Problem(409, 'The site is already set up. Sign in instead.');
    }
    create_tables();
    limit('setup', visitor(), 8, 15, 'Too many tries. Wait 15 minutes, then try again.');
    if (!hash_equals($key, is_string($data['setupKey'] ?? null) ? trim($data['setupKey']) : '')) {
        throw new Problem(403, 'That does not match the setup_key in api/config.php.', 'setupKey');
    }
    $name = text($data, 'name', 'Name', 80);
    $email = email($data);
    $hash = password_hash(password($data), PASSWORD_DEFAULT);

    $id = transaction(function () use ($name, $email, $hash) {
        if (!q('SELECT 1 FROM categories LIMIT 1')->fetchColumn()) {
            plant_seed();
        }
        q("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'owner')", [$name, $email, $hash]);
        return (int) db()->lastInsertId();
    });
    sign_in($id, 1);
    session_out();
}

function plant_seed(): void
{
    $ids = [];
    foreach (seed()['categories'] as $i => $c) {
        q('INSERT INTO categories (slug, name, text, types, position) VALUES (?, ?, ?, ?, ?)', [$c['slug'], $c['name'], $c['text'], encode($c['types']), $i]);
        $ids[$c['slug']] = (int) db()->lastInsertId();
    }
    foreach (seed()['items'] as $i => $p) {
        q('INSERT INTO products (slug, category_id, type, name, summary, description, details, image, image_alt, tone, featured, published, position)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
            [$p['slug'], $ids[$p['category']], $p['type'], $p['name'], $p['summary'], $p['description'], encode($p['details']),
                $p['image'], $p['imageAlt'], $p['tone'], (int) $p['featured'], $i]);
    }
    foreach (seed()['pages'] as $i => $p) {
        q('INSERT INTO pages (slug, title, meta, body, published, position) VALUES (?, ?, ?, ?, ?, ?)',
            [$p['slug'], $p['title'], $p['meta'], $p['body'], (int) $p['published'], $i]);
    }
}

function login(): never
{
    if (needs_setup()) {
        throw new Problem(409, 'Create the first administrator before signing in.');
    }
    $data = body();
    $email = email($data);
    $given = is_string($data['password'] ?? null) ? $data['password'] : '';
    $wait = 'Too many tries. Wait 15 minutes, then try again.';
    limit('login-ip', visitor(), 20, 15, $wait, count: false);
    limit('login', $email . '|' . visitor(), 6, 15, $wait);

    $user = q('SELECT id, password_hash, version FROM users WHERE email = ?', [$email])->fetch();
    // Always check a hash, so a wrong email takes as long as a wrong password.
    $hash = $user['password_hash'] ?? '$2y$10$' . str_repeat('a', 53);
    if (!password_verify($given, $hash) || !$user) {
        limit('login-ip', visitor(), 20, 15, $wait);
        throw new Problem(401, 'That email and password do not match.');
    }
    if (password_needs_rehash($hash, PASSWORD_DEFAULT)) {
        q('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($given, PASSWORD_DEFAULT), $user['id']]);
    }
    forget('login', $email . '|' . visitor());
    q('UPDATE users SET last_login = ? WHERE id = ?', [gmdate('Y-m-d H:i:s'), $user['id']]);
    sign_in((int) $user['id'], (int) $user['version']);
    session_out();
}

function logout(): never
{
    session_regenerate_id(true);
    $_SESSION = ['csrf' => bin2hex(random_bytes(24))];
    session_out();
}

function change_password(array $user): never
{
    $data = body();
    limit('password', (string) $user['id'], 6, 15, 'Too many tries. Wait 15 minutes, then try again.');
    $row = q('SELECT password_hash, version FROM users WHERE id = ?', [$user['id']])->fetch();
    if (!password_verify(is_string($data['current'] ?? null) ? $data['current'] : '', $row['password_hash'])) {
        throw new Problem(422, 'Your current password is not right.', 'current');
    }
    q('UPDATE users SET password_hash = ?, version = version + 1 WHERE id = ?', [password_hash(password($data), PASSWORD_DEFAULT), $user['id']]);
    forget('password', (string) $user['id']);
    sign_in($user['id'], (int) $row['version'] + 1); // this browser stays in; every other one is signed out
    session_out();
}

function users_list(int $status = 200): never
{
    respond(array_map(
        fn ($u) => ['id' => (int) $u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role'], 'lastLogin' => iso($u['last_login'])],
        q('SELECT * FROM users ORDER BY id')->fetchAll(),
    ), $status);
}

function user_add(): never
{
    $data = body();
    $name = text($data, 'name', 'Name', 80);
    $email = email($data);
    if (q('SELECT 1 FROM users WHERE email = ?', [$email])->fetchColumn()) {
        throw new Problem(409, 'Someone already uses that email.', 'email');
    }
    $role = ($data['role'] ?? '') === 'owner' ? 'owner' : 'editor';
    q('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)', [$name, $email, password_hash(password($data), PASSWORD_DEFAULT), $role]);
    users_list(201);
}

function user_delete(int $id, array $me): never
{
    if ($id === $me['id']) {
        throw new Problem(409, 'You cannot remove yourself.');
    }
    q('DELETE FROM users WHERE id = ?', [$id]);
    users_list();
}
