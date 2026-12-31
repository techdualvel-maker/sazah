<?php
declare(strict_types=1);

const PRODUCT_ROWS = 'SELECT p.*, c.slug AS category FROM products p JOIN categories c ON c.id = p.category_id';

function product_admin(array $row): array
{
    return ['id' => (int) $row['id'], 'categoryId' => (int) $row['category_id'], 'published' => (bool) $row['published']] + product_out($row);
}

function products_list(): never
{
    respond(array_map('product_admin', q(PRODUCT_ROWS . ' ORDER BY c.position, p.position, p.id')->fetchAll()));
}

/** The product's own 3D look, ready to store. Null when everything is left on automatic. */
function look(mixed $value): ?string
{
    $look = follow($value, seed()['rules']['pieceLook'], 'look');
    $look['colours'] = array_values(array_unique(array_filter($look['colours'], fn ($id) => $id !== '')));
    return array_filter(['view' => $look['view'] === 'photo' ? '' : $look['view']] + $look) ? encode($look) : null;
}

function product_save(int $id): never
{
    $data = body();
    $old = $id ? (q('SELECT * FROM products WHERE id = ?', [$id])->fetch() ?: throw new Problem(404, 'That product no longer exists.')) : null;
    $name = text($data, 'name', 'Name', 120);
    $category = q('SELECT * FROM categories WHERE id = ?', [(int) ($data['categoryId'] ?? 0)])->fetch()
        ?: throw new Problem(422, 'Choose a category.', 'categoryId');
    $type = text($data, 'type', 'Type', 80);
    if (!in_array($type, json_decode($category['types'], true) ?: [], true)) {
        throw new Problem(422, "Choose a type that belongs to {$category['name']}.", 'type');
    }
    $image = text($data, 'image', 'Photo', 200, required: false);
    if ($image !== '' && !preg_match('~^/(uploads|products)/[A-Za-z0-9_/-]+\.(webp|jpe?g|png)$~', $image)) {
        throw new Problem(422, 'Upload the photo again.', 'image');
    }
    $details = [];
    foreach (array_slice(is_array($data['details'] ?? null) ? $data['details'] : [], 0, 12) as $row) {
        $row = is_array($row) ? $row : [];
        $label = text($row, 'label', 'Detail name', 40, required: false);
        $value = text($row, 'value', 'Detail', 160, required: false);
        if ($label !== '' && $value !== '') {
            $details[] = ['label' => $label, 'value' => $value];
        }
    }
    $values = [
        (int) $category['id'],
        $type,
        $name,
        text($data, 'summary', 'Short line', 200, required: false),
        text($data, 'description', 'Description', 4000, required: false, multiline: true),
        encode($details),
        $image,
        text($data, 'imageAlt', 'Photo description', 200, required: false),
        in_array($data['tone'] ?? '', TONES, true) ? $data['tone'] : ($old['tone'] ?? 'rose'),
        (int) !empty($data['featured']),
        (int) !empty($data['published']),
        array_key_exists('look', $data) ? look($data['look']) : ($old['look'] ?? null),
    ];
    if ($old) {
        q('UPDATE products SET category_id = ?, type = ?, name = ?, summary = ?, description = ?, details = ?, image = ?, image_alt = ?,
           tone = ?, featured = ?, published = ?, look = ? WHERE id = ?', [...$values, $id]);
    } else {
        $last = (int) q('SELECT COALESCE(MAX(position), 0) + 1 FROM products')->fetchColumn();
        q('INSERT INTO products (category_id, type, name, summary, description, details, image, image_alt, tone, featured, published, look, slug, position)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [...$values, free_slug('products', $name), $last]);
        $id = (int) db()->lastInsertId();
    }
    respond(product_admin(q(PRODUCT_ROWS . ' WHERE p.id = ?', [$id])->fetch()), $old ? 200 : 201);
}

function product_delete(int $id): never
{
    remove('products', $id); // its photo stays in Media
}

function category_save(int $id): never
{
    $data = body();
    if ($id && !q('SELECT 1 FROM categories WHERE id = ?', [$id])->fetchColumn()) {
        throw new Problem(404, 'That category no longer exists.');
    }
    $name = text($data, 'name', 'Name', 80);
    $intro = text($data, 'text', 'Introduction', 300, required: false);
    $types = [];
    $renamed = [];
    foreach (array_slice(is_array($data['types'] ?? null) ? $data['types'] : [], 0, 40) as $row) {
        $row = is_array($row) ? $row : [];
        $type = text($row, 'name', 'Type', 80, required: false);
        if ($type === '') {
            continue;
        }
        if (in_array(mb_strtolower($type), array_map('mb_strtolower', $types), true)) {
            throw new Problem(422, "\"$type\" is listed twice.", 'types');
        }
        $types[] = $type;
        if (is_string($row['was'] ?? null) && $row['was'] !== '' && $row['was'] !== $type) {
            $renamed[$row['was']] = $type;
        }
    }
    if (!$types) {
        throw new Problem(422, 'Add at least one type, such as Chiffon.', 'types');
    }
    if (!$id) {
        $last = (int) q('SELECT COALESCE(MAX(position), 0) + 1 FROM categories')->fetchColumn();
        q('INSERT INTO categories (slug, name, text, types, position) VALUES (?, ?, ?, ?, ?)', [free_slug('categories', $name), $name, $intro, encode($types), $last]);
        respond(categories(), 201);
    }
    transaction(function () use ($id, $name, $intro, $types, $renamed) {
        foreach (q('SELECT id, type FROM products WHERE category_id = ?', [$id])->fetchAll() as $product) {
            $type = $renamed[$product['type']] ?? $product['type'];
            if (!in_array($type, $types, true)) {
                throw new Problem(409, "\"{$product['type']}\" still has products. Move or delete them first.", 'types');
            }
            if ($type !== $product['type']) {
                q('UPDATE products SET type = ? WHERE id = ?', [$type, $product['id']]);
            }
        }
        q('UPDATE categories SET name = ?, text = ?, types = ? WHERE id = ?', [$name, $intro, encode($types), $id]);
    });
    respond(categories());
}

function category_delete(int $id): never
{
    if (q('SELECT 1 FROM products WHERE category_id = ? LIMIT 1', [$id])->fetchColumn()) {
        throw new Problem(409, 'This category still has products. Move or delete them first.');
    }
    if ((int) q('SELECT COUNT(*) FROM categories')->fetchColumn() < 2) {
        throw new Problem(409, 'Keep at least one category.');
    }
    remove('categories', $id);
}
