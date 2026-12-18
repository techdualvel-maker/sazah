<?php
declare(strict_types=1);

/* ---------- Shared by lists. $table is always one of our own literals, never input. ---------- */

function reorder(string $table): never
{
    $ids = body()['ids'] ?? null;
    if (!is_array($ids) || count($ids) > 2000) {
        throw new Problem(422, 'The new order could not be read.');
    }
    transaction(function () use ($table, $ids) {
        foreach (array_values($ids) as $i => $id) {
            q("UPDATE $table SET position = ? WHERE id = ?", [$i, is_int($id) ? $id : 0]);
        }
    });
    respond(['ok' => true]);
}

function remove(string $table, int $id): never
{
    if (!q("DELETE FROM $table WHERE id = ?", [$id])->rowCount()) {
        throw new Problem(404, 'That has already been deleted.');
    }
    respond(['ok' => true]);
}

/* ---------- Dashboard ---------- */

function overview(): never
{
    $count = fn (string $from) => (int) q("SELECT COUNT(*) FROM $from")->fetchColumn();
    $contact = json_decode((string) q("SELECT value FROM content WHERE section = 'contact'")->fetchColumn(), true) ?: seed()['content']['contact'];
    respond([
        'products' => $count('products WHERE published = 1'),
        'productDrafts' => $count('products WHERE published = 0'),
        'withoutPhoto' => $count("products WHERE image = ''"),
        'newMessages' => $count("messages WHERE status = 'new'"),
        'pages' => $count('pages WHERE published = 1'),
        'draftPages' => q('SELECT id, title FROM pages WHERE published = 0 ORDER BY position, id')->fetchAll(),
        'hasContact' => ($contact['email'] ?? '') !== '' || ($contact['phone'] ?? '') !== '',
        'latest' => array_map('message_out', q('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 4')->fetchAll()),
    ]);
}

/* ---------- Page wording ---------- */

/** Keep exactly the fields the page has. Icons, links and tones stay as designed; only words change. */
function conform(mixed $value, mixed $shape, string $path): mixed
{
    if (is_array($shape)) {
        $result = [];
        foreach ($shape as $key => $inner) {
            $fixed = in_array($key, ['to', 'icon', 'tone', 'slug'], true) || str_starts_with("$path.$key", 'contact.social.') && $key === 'label';
            $result[$key] = $fixed
                ? $inner
                : conform(is_array($value) ? ($value[$key] ?? null) : null, $inner, "$path.$key");
        }
        return $result;
    }
    $key = substr((string) strrchr($path, '.'), 1);
    $address = $key === 'address';
    $clean = text([$path => $value ?? ''], $path, 'This field', $address ? 300 : 600, required: !str_starts_with($path, 'contact.'), multiline: $address);
    if ($clean !== '' && $key === 'url' && !preg_match('~^https://[^\s"<>]+$~i', $clean)) {
        throw new Problem(422, 'Start the link with https://', $path);
    }
    if ($clean !== '' && $path === 'contact.email' && !filter_var($clean, FILTER_VALIDATE_EMAIL)) {
        throw new Problem(422, 'Enter a valid email address.', $path);
    }
    return $clean;
}

function content_list(): never
{
    $saved = [];
    foreach (q('SELECT section, value FROM content') as $row) {
        $saved[$row['section']] = json_decode($row['value'], true);
    }
    respond(['original' => seed()['content'], 'saved' => (object) $saved]);
}

function content_save(string $section): never
{
    $shape = seed()['content'][$section] ?? throw new Problem(404, 'That page does not exist.');
    $data = body();
    if (($data['reset'] ?? false) === true) {
        q('DELETE FROM content WHERE section = ?', [$section]);
        respond($shape);
    }
    $value = conform($data['value'] ?? null, $shape, $section);
    q('INSERT INTO content (section, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)', [$section, encode($value)]);
    respond($value);
}

/* ---------- Support pages ---------- */

function page_out(array $row): array
{
    return ['id' => (int) $row['id'], 'slug' => $row['slug'], 'title' => $row['title'], 'meta' => $row['meta'], 'body' => $row['body'], 'published' => (bool) $row['published']];
}

function pages_list(): never
{
    respond(array_map('page_out', q('SELECT * FROM pages ORDER BY position, id')->fetchAll()));
}

function page_save(int $id): never
{
    $data = body();
    if ($id && !q('SELECT 1 FROM pages WHERE id = ?', [$id])->fetchColumn()) {
        throw new Problem(404, 'That page no longer exists.');
    }
    $title = text($data, 'title', 'Title', 120);
    $published = !empty($data['published']);
    $body = text($data, 'body', 'Page text', 40000, required: $published, multiline: true);
    if ($published && preg_match('/\[[^\]]*\]/u', $body)) {
        throw new Problem(422, 'Replace the notes in [square brackets] with your own details before publishing.', 'body');
    }
    $values = [$title, text($data, 'meta', 'Search description', 200, required: false), $body, (int) $published];
    if ($id) {
        q('UPDATE pages SET title = ?, meta = ?, body = ?, published = ? WHERE id = ?', [...$values, $id]);
    } else {
        $last = (int) q('SELECT COALESCE(MAX(position), 0) + 1 FROM pages')->fetchColumn();
        q('INSERT INTO pages (title, meta, body, published, slug, position) VALUES (?, ?, ?, ?, ?, ?)', [...$values, free_slug('pages', $title), $last]);
        $id = (int) db()->lastInsertId();
    }
    respond(page_out(q('SELECT * FROM pages WHERE id = ?', [$id])->fetch()));
}

/* ---------- Messages ---------- */

/** Stored in UTC; sent so the browser can show local time. */
function iso(?string $datetime): ?string
{
    return $datetime ? str_replace(' ', 'T', $datetime) . 'Z' : null;
}

function message_out(array $row): array
{
    return [
        'id' => (int) $row['id'], 'name' => $row['name'], 'email' => $row['email'], 'phone' => $row['phone'],
        'product' => $row['product'], 'message' => $row['message'], 'status' => $row['status'], 'createdAt' => iso($row['created_at']),
    ];
}

function messages_list(): never
{
    $status = in_array($_GET['status'] ?? '', ['new', 'read', 'done'], true) ? $_GET['status'] : null;
    $skip = (max(1, min(10000, (int) ($_GET['page'] ?? 1))) - 1) * 30;
    $where = $status ? 'WHERE status = ?' : '';
    $args = $status ? [$status] : [];
    respond([
        'total' => (int) q("SELECT COUNT(*) FROM messages $where", $args)->fetchColumn(),
        'items' => array_map('message_out', q("SELECT * FROM messages $where ORDER BY created_at DESC, id DESC LIMIT 30 OFFSET $skip", $args)->fetchAll()),
    ]);
}

function message_mark(int $id): never
{
    $status = body()['status'] ?? '';
    if (!in_array($status, ['new', 'read', 'done'], true)) {
        throw new Problem(422, 'Choose new, read or done.');
    }
    q('UPDATE messages SET status = ? WHERE id = ?', [$status, $id]);
    respond(['ok' => true]);
}
