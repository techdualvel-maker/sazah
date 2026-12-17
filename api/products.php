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
        in_array($data['tone'] ?? '', TONES, true) ? $data['tone'] : 'rose',
        (int) !empty($data['featured']),
        (int) !empty($data['published']),
    ];
    if ($old) {
        q('UPDATE products SET category_id = ?, type = ?, name = ?, summary = ?, description = ?, details = ?, image = ?, image_alt = ?,
           tone = ?, featured = ?, published = ? WHERE id = ?', [...$values, $id]);
        if ($old['image'] !== $image) {
            discard_photo($old['image']);
        }
    } else {
        $last = (int) q('SELECT COALESCE(MAX(position), 0) + 1 FROM products')->fetchColumn();
        q('INSERT INTO products (category_id, type, name, summary, description, details, image, image_alt, tone, featured, published, slug, position)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', [...$values, free_slug('products', $name), $last]);
        $id = (int) db()->lastInsertId();
    }
    respond(product_admin(q(PRODUCT_ROWS . ' WHERE p.id = ?', [$id])->fetch()), $old ? 200 : 201);
}

function product_delete(int $id): never
{
    $image = (string) q('SELECT image FROM products WHERE id = ?', [$id])->fetchColumn();
    q('DELETE FROM products WHERE id = ?', [$id]);
    discard_photo($image);
    respond(['ok' => true]);
}

/** Remove an uploaded photo once nothing uses it. */
function discard_photo(string $image): void
{
    if (preg_match('~^/uploads/\d{4}/[a-f0-9]{24}\.webp$~', $image) && !q('SELECT 1 FROM products WHERE image = ? LIMIT 1', [$image])->fetchColumn()) {
        @unlink(uploads_root() . substr($image, strlen('/uploads')));
    }
}

function upload(): never
{
    $file = $_FILES['photo'] ?? null;
    if (!$file || is_array($file['error'])) {
        throw new Problem(422, 'Choose a photo of up to 10 MB.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK || $file['size'] > 10 * 1024 * 1024 || !is_uploaded_file($file['tmp_name'])) {
        throw new Problem(422, 'That photo is too large or did not finish uploading. The limit is 10 MB.');
    }
    // Trust the file's contents, never its name or the type the browser claims.
    $info = @getimagesize($file['tmp_name']);
    $open = [IMAGETYPE_JPEG => 'imagecreatefromjpeg', IMAGETYPE_PNG => 'imagecreatefrompng', IMAGETYPE_WEBP => 'imagecreatefromwebp'][$info[2] ?? 0] ?? null;
    if (!$open) {
        throw new Problem(422, 'Use a JPG, PNG or WebP photo.');
    }
    if ($info[0] * $info[1] > 40_000_000) {
        throw new Problem(422, 'That photo has too many pixels. Resize it to under 6000 pixels a side.');
    }
    if (!function_exists('imagewebp') || !function_exists($open)) {
        throw new Problem(503, 'Photo uploads need the PHP "gd" extension with WebP. Turn it on in your hosting panel.');
    }
    @ini_set('memory_limit', '384M');
    $picture = @$open($file['tmp_name']);
    if (!$picture) {
        throw new Problem(422, 'That photo could not be opened. Save it again as a JPG and retry.');
    }
    if ($info[2] === IMAGETYPE_JPEG && function_exists('exif_read_data')) { // phones store rotation as a note
        $turn = [3 => 180, 6 => -90, 8 => 90][@exif_read_data($file['tmp_name'])['Orientation'] ?? 1] ?? 0;
        $picture = $turn ? imagerotate($picture, $turn, 0) : $picture;
    }
    // Redrawing the picture keeps pages fast and drops location data or anything hidden in the file.
    [$w, $h] = [imagesx($picture), imagesy($picture)];
    $scale = min(1, 1600 / max($w, $h));
    [$nw, $nh] = [max(1, (int) round($w * $scale)), max(1, (int) round($h * $scale))];
    $out = imagecreatetruecolor($nw, $nh);
    imagealphablending($out, false);
    imagesavealpha($out, true);
    imagecopyresampled($out, $picture, 0, 0, 0, 0, $nw, $nh, $w, $h);

    $year = gmdate('Y');
    $folder = uploads_root() . "/$year";
    if (!is_dir($folder) && !@mkdir($folder, 0755, true)) {
        throw new Problem(503, 'The photos folder could not be created. Set uploads_dir in sazah-config.php to a folder the website can write to.');
    }
    $name = bin2hex(random_bytes(12)) . '.webp';
    $path = "/uploads/$year/$name";
    if (!@imagewebp($out, "$folder/$name", 86)) {
        throw new Problem(503, 'The photo could not be saved. Check that the uploads folder can be written to.');
    }
    respond(['path' => $path, 'width' => $nw, 'height' => $nh], 201);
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
