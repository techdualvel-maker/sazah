<?php
declare(strict_types=1);

/* ---------- Media: every uploaded picture, kept until someone deletes it here ---------- */

function media_out(array $row): array
{
    return [
        'id' => (int) $row['id'], 'path' => $row['path'], 'name' => $row['name'], 'alt' => $row['alt'],
        'width' => (int) $row['width'], 'height' => (int) $row['height'], 'createdAt' => iso($row['created_at']),
    ];
}

function media_list(): never
{
    respond(array_map('media_out', q('SELECT * FROM media ORDER BY id DESC')->fetchAll()));
}

function media_save(int $id): never
{
    $data = body();
    $values = [text($data, 'name', 'Name', 160, required: false), text($data, 'alt', 'Description', 200, required: false), $id];
    q('UPDATE media SET name = ?, alt = ? WHERE id = ?', $values);
    respond(media_out(q('SELECT * FROM media WHERE id = ?', [$id])->fetch() ?: throw new Problem(404, 'That picture no longer exists.')));
}

function media_delete(int $id): never
{
    $path = (string) q('SELECT path FROM media WHERE id = ?', [$id])->fetchColumn();
    if ($path === '') {
        throw new Problem(404, 'That has already been deleted.');
    }
    if (q('SELECT 1 FROM products WHERE image = ? LIMIT 1', [$path])->fetchColumn()
        || q('SELECT 1 FROM stock WHERE image = ? LIMIT 1', [$path])->fetchColumn()
        || q('SELECT 1 FROM content WHERE value LIKE ? LIMIT 1', ['%' . $path . '%'])->fetchColumn()) {
        throw new Problem(409, 'This picture is in use. Replace it where it appears, then delete it.');
    }
    if (preg_match('~^/uploads/\d{4}/[a-f0-9]{24}\.webp$~', $path)) {
        @unlink(uploads_root() . substr($path, strlen('/uploads')));
    }
    remove('media', $id);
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
    q('INSERT INTO media (path, name, width, height, created_at) VALUES (?, ?, ?, ?, ?)',
        [$path, clip($_POST, 'name', 160), $nw, $nh, gmdate('Y-m-d H:i:s')]);
    respond(media_out(q('SELECT * FROM media WHERE path = ?', [$path])->fetch()), 201);
}
