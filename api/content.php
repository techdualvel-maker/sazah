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
        'newLeads' => $count('messages WHERE seen = 0'),
        'pages' => $count('pages WHERE published = 1'),
        'draftPages' => q('SELECT id, title FROM pages WHERE published = 0 ORDER BY position, id')->fetchAll(),
        'hasContact' => ($contact['email'] ?? '') !== '' || ($contact['phone'] ?? '') !== '',
    ]);
}

/* ---------- Page wording ---------- */

/** Keep exactly the fields the page has. Lists can grow and shrink; icons and tones stay as designed. */
function conform(mixed $value, mixed $shape, string $path): mixed
{
    if (is_array($shape)) {
        if ($shape && array_is_list($shape) && $path !== 'home.cta.tones') {
            $rows = array_slice(is_array($value) ? array_values($value) : [], 0, 12);
            if ($path === 'contact.social') { // the first ones have their own icons and always stay
                $rows = array_pad($rows, count($shape), null);
            }
            return array_map(fn ($row, $i) => conform($row, $shape[$i] ?? $shape[0], "$path.$i"), $rows, array_keys($rows));
        }
        $result = [];
        foreach ($shape as $key => $inner) {
            $fixed = in_array($key, ['icon', 'tone', 'slug'], true) || preg_match('~^contact\.social\.[0-2]\.label$~', "$path.$key");
            $result[$key] = $fixed
                ? $inner
                : conform(is_array($value) ? ($value[$key] ?? null) : null, $inner, "$path.$key");
        }
        return $result;
    }
    $key = substr((string) strrchr($path, '.'), 1);
    if ($key === 'image') {
        return follow($value, 'photo', $path);
    }
    if ($key === 'to') {
        return follow($value, 'link!', $path);
    }
    $address = $key === 'address';
    $clean = text([$path => $value ?? ''], $path, 'This field', $address ? 300 : 600, required: !str_starts_with($path, 'contact.'), multiline: $address || in_array($key, ['text', 'lead'], true));
    if ($clean !== '' && in_array($key, ['url', 'map'], true) && !preg_match('~^https://[^\s"<>]+$~i', $clean)) {
        throw new Problem(422, 'Start the link with https://', $path);
    }
    if ($clean !== '' && $path === 'contact.email' && !filter_var($clean, FILTER_VALIDATE_EMAIL)) {
        throw new Problem(422, 'Enter a valid email address.', $path);
    }
    return $clean;
}

/** Checks a setting against its rule from src/content/settings.js, where the rules are explained. */
function follow(mixed $value, mixed $rule, string $path): mixed
{
    if (is_array($rule)) {
        $result = [];
        if (isset($rule['list'])) {
            foreach (array_slice(is_array($value) ? array_values($value) : [], 0, $rule['max']) as $i => $row) {
                $result[] = follow($row, $rule['list'], "$path.$i");
            }
            return $result;
        }
        foreach ($rule as $key => $inner) {
            $result[$key] = follow(is_array($value) ? ($value[$key] ?? null) : null, $inner, "$path.$key");
        }
        return $result;
    }
    [$kind, $limit, $most] = array_pad(explode(':', $rule, 3), 3, '');
    $required = str_ends_with($kind, '!');
    $kind = rtrim($kind, '!');
    if ($kind === 'bool') {
        return $value === true;
    }
    if ($kind === 'int') {
        return max((int) $limit, min((int) $most, is_numeric($value) ? (int) $value : (int) $most));
    }
    if ($kind === 'pick') {
        $options = explode('|', $limit);
        return in_array($value, $options, true) ? $value : $options[0];
    }
    $clean = text([$path => $value ?? ''], $path, 'This field', ctype_digit($limit) ? (int) $limit : 300, $required, $kind === 'long');
    if ($clean === '') {
        return '';
    }
    [$pattern, $message] = match ($kind) {
        'https' => ['~^https://[^\s"<>]+$~i', 'Start the link with https://'],
        'link' => ['~^(/(?!/)[^\s"<>]*|https://[^\s"<>]+)$~i', 'Use an address on this website, such as /products, or a full link starting with https://'],
        'path' => ['~^/(?!/)[^\s"<>?#]*$~', 'Use an address on this website, such as /old-page'],
        'photo' => ['~^/(uploads|pieces)/[A-Za-z0-9_/-]+\.webp$~', 'Choose the picture again.'],
        'colour' => ['~^#[0-9a-f]{6}$~i', 'Choose a colour.'],
        'code' => ['~^[A-Za-z0-9_-]+$~', 'Use only the code itself: letters, digits, - and _.'],
        default => [null, ''],
    };
    if ($pattern && !preg_match($pattern, $clean)) {
        throw new Problem(422, $message, $path);
    }
    if ($kind === 'email' && !filter_var($clean, FILTER_VALIDATE_EMAIL)) {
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
    respond(['original' => seed()['content'] + seed()['settings'], 'saved' => (object) $saved]);
}

function content_save(string $section): never
{
    $rule = seed()['rules'][$section] ?? null;
    $shape = seed()['content'][$section] ?? seed()['settings'][$section] ?? throw new Problem(404, 'That page does not exist.');
    $data = body();
    if (($data['reset'] ?? false) === true) {
        q('DELETE FROM content WHERE section = ?', [$section]);
        respond($shape);
    }
    $value = $rule ? follow($data['value'] ?? null, $rule, $section) : conform($data['value'] ?? null, $shape, $section);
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
