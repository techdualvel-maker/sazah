<?php
declare(strict_types=1);

/* ---------- Inventory: what SAZAH sells, with a ready listing for each marketplace ---------- */

const FACTS = ['kind' => ['What it is', 80], 'material' => ['Material', 120], 'colour' => ['Colour', 120], 'size' => ['Size', 120], 'pack' => ['In the pack', 160], 'notes' => ['Anything else', 2000]];
const AI_MODEL = 'claude-opus-5-6';
// Google's models with a free plan that read photos, best first. Each has its own daily free limit, so the next one takes over.
const GEMINI_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];

function stock_out(array $row): array
{
    return [
        'id' => (int) $row['id'], 'name' => $row['name'], 'sku' => $row['sku'], 'image' => $row['image'],
        'facts' => (json_decode($row['facts'], true) ?: []) + array_map(fn () => '', FACTS),
        'price' => $row['price'] === null ? '' : (string) (float) $row['price'], 'mrp' => $row['mrp'] === null ? '' : (string) (float) $row['mrp'],
        'quantity' => (int) $row['quantity'], 'updatedAt' => iso($row['updated_at']),
    ];
}

function stock_row(int $id): array
{
    return q('SELECT * FROM stock WHERE id = ?', [$id])->fetch() ?: throw new Problem(404, 'That item no longer exists.');
}

function platform_of(array $data): array
{
    foreach (seed()['platforms'] as $platform) {
        if ($platform['id'] === ($data['platform'] ?? '')) {
            return $platform;
        }
    }
    throw new Problem(422, 'Choose a platform.');
}

function listing_out(array $row): array
{
    return ['value' => json_decode($row['value'], true), 'ask' => json_decode($row['ask'], true) ?: [], 'updatedAt' => iso($row['updated_at'])];
}

function listings_of(int $id): array
{
    return array_map('listing_out', array_column(q('SELECT * FROM listings WHERE stock_id = ?', [$id])->fetchAll(), null, 'platform'));
}

function stock_list(): never
{
    $ready = [];
    foreach (q('SELECT stock_id, platform FROM listings') as $row) {
        $ready[$row['stock_id']][] = $row['platform'];
    }
    respond([
        'items' => array_map(fn ($row) => stock_out($row) + ['ready' => $ready[$row['id']] ?? []], q('SELECT * FROM stock ORDER BY id DESC')->fetchAll()),
        'ai' => ai_state(),
    ]);
}

function stock_one(int $id, int $status = 200): never
{
    respond(['item' => stock_out(stock_row($id)), 'listings' => (object) listings_of($id), 'ai' => ai_state()], $status);
}

function money(array $data, string $field, string $label): ?string
{
    $value = str_replace([',', '₹', ' '], '', text($data, $field, $label, 20, required: false));
    if ($value === '') {
        return null;
    }
    if (!preg_match('/^\d{1,8}(\.\d{1,2})?$/', $value)) {
        throw new Problem(422, "$label must be a number, such as 499.", $field);
    }
    return $value;
}

function stock_save(int $id): never
{
    $data = body();
    if ($id) {
        stock_row($id);
    }
    $image = text($data, 'image', 'Photo', 200, required: false);
    if ($image !== '' && !preg_match('~^/(uploads|products)/[A-Za-z0-9_/-]+\.(webp|jpe?g|png)$~', $image)) {
        throw new Problem(422, 'Upload the photo again.', 'image');
    }
    $given = is_array($data['facts'] ?? null) ? $data['facts'] : [];
    $facts = [];
    foreach (FACTS as $key => [$label, $max]) {
        $facts[$key] = text($given, $key, $label, $max, required: false, multiline: $key === 'notes');
    }
    $quantity = $data['quantity'] ?? 0;
    if (!is_int($quantity) || $quantity < 0 || $quantity > 1_000_000) {
        throw new Problem(422, 'Pieces in stock must be a whole number.', 'quantity');
    }
    $sku = text($data, 'sku', 'SKU', 60, required: false);
    if ($sku !== '' && q('SELECT 1 FROM stock WHERE sku = ? AND id <> ?', [$sku, $id])->fetchColumn()) {
        throw new Problem(409, 'Another item already uses that SKU.', 'sku');
    }
    $price = money($data, 'price', 'Selling price');
    $mrp = money($data, 'mrp', 'MRP');
    if ($price !== null && $mrp !== null && (float) $price > (float) $mrp) {
        throw new Problem(422, 'The selling price cannot be more than the MRP.', 'price');
    }
    $values = [text($data, 'name', 'Product name', 160), $sku, $image, encode($facts), $price, $mrp, $quantity];
    if ($id) {
        q('UPDATE stock SET name = ?, sku = ?, image = ?, facts = ?, price = ?, mrp = ?, quantity = ? WHERE id = ?', [...$values, $id]);
        stock_one($id);
    }
    q('INSERT INTO stock (name, sku, image, facts, price, mrp, quantity, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [...$values, gmdate('Y-m-d H:i:s')]);
    stock_one((int) db()->lastInsertId(), 201);
}

/** One more or one fewer, counted by the database so two people selling at once both count. */
function stock_count(): never
{
    $data = body();
    $id = (int) ($data['id'] ?? 0);
    stock_row($id);
    q(($data['by'] ?? 0) > 0 ? 'UPDATE stock SET quantity = LEAST(quantity + 1, 1000000) WHERE id = ?' : 'UPDATE stock SET quantity = quantity - 1 WHERE id = ? AND quantity > 0', [$id]);
    respond(['quantity' => (int) stock_row($id)['quantity']]);
}

function stock_delete(int $id): never
{
    remove('stock', $id); // its listings go with it; the photo stays in Media
}

/** Keeps only the platform's own boxes, as text. Length is advice shown in the admin, never a reason to lose words. */
function listing_clean(array $platform, mixed $value): array
{
    $value = is_array($value) ? $value : [];
    $clean = [];
    foreach ($platform['fields'] as $field) {
        $key = $field['key'];
        if (($field['kind'] ?? '') === 'list') {
            $lines = array_slice(is_array($value[$key] ?? null) ? array_values($value[$key]) : [], 0, $field['count']);
            $lines = array_map(fn ($line) => text(['bullets' => $line], 'bullets', $field['label'], 1000, required: false), $lines);
            $clean[$key] = array_pad($lines, $field['count'], '');
        } else {
            $clean[$key] = text($value, $key, $field['label'], 6000, required: false, multiline: ($field['kind'] ?? '') === 'long');
        }
    }
    return $clean;
}

/** Up to four short notes for the seller. */
function ask_clean(mixed $lines): array
{
    $lines = array_filter(is_array($lines) ? $lines : [], fn ($line) => is_string($line) && mb_check_encoding($line, 'UTF-8') && trim($line) !== '');
    return array_map(fn ($line) => mb_substr(trim($line), 0, 300), array_slice(array_values($lines), 0, 4));
}

function listing_store(int $id, array $platform, array $value, array $ask): never
{
    $now = gmdate('Y-m-d H:i:s');
    q('INSERT INTO listings (stock_id, platform, value, ask, updated_at) VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE value = VALUES(value), ask = VALUES(ask), updated_at = VALUES(updated_at)', [$id, $platform['id'], encode($value), encode($ask), $now]);
    respond(['value' => $value, 'ask' => $ask, 'updatedAt' => iso($now)]);
}

function listing_save(int $id): never
{
    $data = body();
    stock_row($id);
    $platform = platform_of($data);
    $ask = array_key_exists('ask', $data) ? ask_clean($data['ask']) : (listings_of($id)[$platform['id']]['ask'] ?? []);
    listing_store($id, $platform, listing_clean($platform, $data['value'] ?? null), $ask);
}

/* ---------- Writing a listing with AI: Google Gemini on its free plan, or Claude. Without a key the admin uses src/content/writer.js. ---------- */

/** What is still wrong with a listing, in words the writer can act on. */
function listing_faults(array $platform, array $value): array
{
    $faults = [];
    foreach ($platform['fields'] as $field) {
        $bytes = ($field['unit'] ?? '') === 'bytes';
        $texts = (array) $value[$field['key']];
        foreach ($texts as $i => $text) {
            $size = $bytes ? strlen($text) : mb_strlen($text);
            $name = $field['key'] . (count($texts) > 1 ? ' ' . ($i + 1) : '');
            if ($text === '') {
                $faults[] = "$name is empty.";
            } elseif ($size > $field['max']) {
                $faults[] = "$name is $size " . ($bytes ? 'bytes' : 'characters') . ", and the most is {$field['max']}.";
            }
        }
    }
    $small = ['a', 'an', 'and', 'at', 'by', 'for', 'from', 'in', 'of', 'on', 'or', 'the', 'to', 'with'];
    preg_match_all('/[\p{L}\p{N}]+/u', mb_strtolower($value['title']), $words);
    foreach (array_count_values($words[0]) as $word => $times) {
        if ($times > ($platform['id'] === 'amazon' ? 2 : 1) && !in_array((string) $word, $small, true)) {
            $faults[] = "The title says \"$word\" $times times.";
        }
    }
    return $faults;
}

function listing_write(int $id, array $user): never
{
    $data = body();
    $platform = platform_of($data);
    $item = stock_out(stock_row($id));
    $key = ai_key();
    if ($key === '') {
        throw new Problem(409, 'Connect the AI writer first, under AI writer on the Inventory screen.');
    }
    limit('listing', (string) $user['id'], 120, 60, 'That is a lot of listings in one hour. Wait a little, then try again.');
    $brand = setting('settings')['siteName'] ?: 'SAZAH';
    $photo = $item['image'] === '' ? null : photo_for_ai($item['image']);

    session_write_close(); // let this person's other requests, such as the next platform, run at the same time
    ignore_user_abort(true); // a closed tab still gets what was paid for
    @set_time_limit(300);

    $properties = [];
    foreach ($platform['fields'] as $field) {
        $most = "At most {$field['max']} " . (($field['unit'] ?? '') === 'bytes' ? 'bytes' : 'characters') . (($field['kind'] ?? '') === 'list' ? " each. Exactly {$field['count']}." : '.');
        $properties[$field['key']] = (($field['kind'] ?? '') === 'list' ? ['type' => 'array', 'items' => ['type' => 'string']] : ['type' => 'string']) + ['description' => $most];
    }
    $properties['ask'] = ['type' => 'array', 'items' => ['type' => 'string'], 'description' => 'Up to 4 short facts the seller should add or confirm, most useful first. Empty if nothing important is missing.'];

    $facts = ["Product name: {$item['name']}"];
    foreach (FACTS as $name => [$label]) {
        if ($item['facts'][$name] !== '') {
            $facts[] = "$label: {$item['facts'][$name]}";
        }
    }
    $text = "The seller's information:\n" . implode("\n", $facts) . "\n\nWrite the {$platform['name']} listing.";
    $schema = ['type' => 'object', 'properties' => $properties, 'required' => array_keys($properties), 'additionalProperties' => false];
    $writer = is_claude($key) ? claude_writer(...) : gemini_writer(...);
    $ask = $writer($key, listing_brief($brand, $platform), $text, $photo, $schema);

    $best = null;
    for ($try = 1; $try <= 2; $try++) {
        try {
            $made = $ask($try === 1 ? null : "Please fix these and send the whole listing again:\n- " . implode("\n- ", $faults));
            $value = listing_clean($platform, $made);
        } catch (Problem $problem) {
            if ($best) {
                break; // the first version is good enough to keep
            }
            throw $problem;
        }
        $faults = listing_faults($platform, $value);
        if (!$best || count($faults) < count($best['faults'])) {
            $best = ['value' => $value, 'faults' => $faults, 'ask' => ask_clean($made['ask'] ?? [])];
        }
        if (!$faults) {
            break;
        }
    }
    db(fresh: true);
    stock_row($id); // it may have been deleted meanwhile
    listing_store($id, $platform, $best['value'], $best['ask']);
}

function listing_brief(string $brand, array $platform): string
{
    return <<<TEXT
    You write product listings for $brand, an Indian brand of hijabs, jewellery and accessories for women. The seller pastes your words straight into the marketplace, so they must be ready to publish, easy to find in search, and true.

    Finding it in search:
    - First decide the main phrase an Indian buyer would type for exactly this product, and the closest related phrases. Lead the title with what the product is, and use those phrases naturally in the bullets and description.
    - Be specific: type, material, colour, style, occasion and who it is for bring the right buyers. Cover synonyms and regional names where they truly describe this product.
    - Write for people first. Never stuff or repeat keywords.

    Staying true:
    - Use only what the seller tells you and what is plainly visible in the photo. If the two disagree, follow the seller and mention it in "ask".
    - A photo cannot prove material, plating, stone type, purity, weight, size, washability, or that something is skin-friendly, waterproof or tarnish-free. Do not state these unless the seller did. For looks alone, say "gold-tone", "silver-tone" or "red stones" rather than gold, silver or ruby.
    - The photo may include a hand, a stand, a box or other props. Describe only the product being sold.
    - Put facts that buyers or the marketplace will need but that are missing, such as exact size, material or what is in the pack, in "ask", not in the listing.

    Style:
    - Simple, polished Indian English. No hype such as best, No. 1, 100%, guaranteed, premium quality at lowest price. No prices, offers, delivery promises, contact details, links or emoji. No other brand's name.
    - The limits are firm. Count before you answer, and stay a little under. Every box must be filled.

    {$platform['guide']}
    TEXT;
}

/** The photo, small enough to be cheap and sharp enough to read: JPEG on white, up to 1100 px, in base64. */
function photo_for_ai(string $path): string
{
    $file = str_starts_with($path, '/uploads/') ? uploads_root() . substr($path, strlen('/uploads')) : dirname(__DIR__) . $path;
    @ini_set('memory_limit', '384M');
    $picture = is_file($file) ? @imagecreatefromstring((string) file_get_contents($file)) : false;
    if (!$picture) {
        throw new Problem(422, 'The photo could not be opened. Upload it again, then try once more.', 'image');
    }
    [$w, $h] = [imagesx($picture), imagesy($picture)];
    $scale = min(1, 1100 / max($w, $h));
    [$nw, $nh] = [max(1, (int) round($w * $scale)), max(1, (int) round($h * $scale))];
    $out = imagecreatetruecolor($nw, $nh);
    imagefill($out, 0, 0, imagecolorallocate($out, 255, 255, 255));
    imagecopyresampled($out, $picture, 0, 0, 0, 0, $nw, $nh, $w, $h);
    ob_start();
    imagejpeg($out, null, 88);
    return base64_encode((string) ob_get_clean());
}

/* ---------- The key. It stays on the server: never sent to a browser, a page or a backup. ---------- */

function is_claude(string $key): bool
{
    return str_starts_with($key, 'sk-ant-');
}

function ai_key_in_file(): string
{
    return trim((string) config('ai_key') ?: (string) config('anthropic_key'));
}

function ai_key(): string
{
    return ai_key_in_file() ?: (string) q("SELECT value FROM secrets WHERE name IN ('ai_key', 'anthropic_key') ORDER BY name LIMIT 1")->fetchColumn();
}

function ai_state(): array
{
    $key = ai_key();
    return ['ready' => $key !== '', 'by' => $key === '' ? '' : (is_claude($key) ? 'Claude' : 'Google Gemini'), 'inFile' => ai_key_in_file() !== '', 'ending' => $key === '' ? '' : substr($key, -4)];
}

function ai_key_save(): never
{
    $key = text(body(), 'key', 'The key', 300);
    if (!preg_match('/^[A-Za-z0-9._-]{30,}$/', $key)) {
        throw new Problem(422, 'That does not look like a key. Copy it again with the copy button on Google’s page.', 'key');
    }
    limit('ai-key', visitor(), 15, 15, 'Too many tries. Wait 15 minutes, then try again.');
    is_claude($key) ? ai_call('/v1/models/' . AI_MODEL, $key) : gemini_call('models?pageSize=1', $key); // free, and proves the key works
    transaction(function () use ($key) {
        q("DELETE FROM secrets WHERE name IN ('ai_key', 'anthropic_key')");
        q("INSERT INTO secrets (name, value) VALUES ('ai_key', ?)", [$key]);
    });
    respond(ai_state());
}

function ai_key_remove(): never
{
    q("DELETE FROM secrets WHERE name IN ('ai_key', 'anthropic_key')");
    respond(ai_state());
}

/* ---------- Google Gemini ---------- */

/** A conversation: call it with null for the first listing, then with what to fix. */
function gemini_writer(string $key, string $brief, string $text, ?string $photo, array $schema): Closure
{
    $parts = [['text' => $text]];
    if ($photo) {
        array_unshift($parts, ['inlineData' => ['mimeType' => 'image/jpeg', 'data' => $photo]]);
    }
    $request = [
        'systemInstruction' => ['parts' => [['text' => $brief]]],
        'contents' => [['role' => 'user', 'parts' => $parts]],
        'generationConfig' => ['responseMimeType' => 'application/json', 'responseJsonSchema' => $schema, 'maxOutputTokens' => 16000],
    ];
    $models = GEMINI_MODELS;
    return function (?string $fix) use ($key, &$request, &$models): array {
        if ($fix !== null) {
            $request['contents'][] = ['role' => 'user', 'parts' => [['text' => $fix]]];
        }
        while (true) {
            try {
                $reply = gemini_call("models/$models[0]:generateContent", $key, $request);
                break;
            } catch (Problem $problem) { // used up, retired or busy: the next model has its own free limit
                if (!in_array($problem->status, [404, 429, 502], true) || count($models) < 2) {
                    throw $problem;
                }
                array_shift($models);
            }
        }
        $answer = $reply->candidates[0] ?? null;
        $said = implode('', array_map(fn ($part) => empty($part->thought) ? ($part->text ?? '') : '', $answer->content->parts ?? []));
        $made = ($answer->finishReason ?? '') === 'STOP' ? json_decode($said, true) : null;
        if (!is_array($made)) {
            throw new Problem(502, 'The AI writer did not finish. Try again.');
        }
        $request['contents'][] = $answer->content;
        return $made;
    };
}

function gemini_call(string $path, string $key, ?array $data = null): object
{
    [$status, $reply, $slow, $trouble] = ai_send(((string) config('gemini_url') ?: 'https://generativelanguage.googleapis.com') . "/v1beta/$path", ['x-goog-api-key: ' . $key], $data, 60);
    if ($status === 200 && is_object($reply)) {
        return $reply;
    }
    $why = (string) ($reply->error->message ?? $trouble);
    error_log("SAZAH AI writer: Gemini $status $why");
    throw match (true) {
        $status === 401, $status === 403, ($reply->error->details[0]->reason ?? '') === 'API_KEY_INVALID'
            => new Problem(422, 'Google did not accept the key. If you made it just now, wait a minute and try again. Otherwise copy it again.', 'key'),
        $status === 429 => new Problem(429, 'Google’s free limit is used up for now. It opens again later, at the latest tomorrow.'),
        $status === 404 => new Problem(404, 'Google’s free model has changed. Ask your developer to update it.'),
        $slow => new Problem(504, 'The AI writer took too long. Try again.'),
        $status >= 500, $status === 0 => new Problem(502, 'The AI writer could not be reached. Try again in a minute.'),
        default => new Problem(422, 'The AI writer could not take this request. Try another photo, or shorten the notes.'),
    };
}

/** One request to an AI service: [status, reply, timed out, connection trouble]. Objects stay objects, because replies are sent back unchanged. */
function ai_send(string $url, array $headers, ?array $data, int $seconds): array
{
    if (!function_exists('curl_init')) {
        throw new Problem(503, 'The AI writer needs the PHP "curl" extension. Turn it on in your hosting panel.');
    }
    $curl = curl_init($url);
    curl_setopt_array($curl, [
        CURLOPT_CUSTOMREQUEST => $data ? 'POST' : 'GET',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 10,
        CURLOPT_TIMEOUT => $data ? $seconds : 20,
        CURLOPT_HTTPHEADER => [...$headers, 'content-type: application/json'],
    ] + ($data ? [CURLOPT_POSTFIELDS => encode($data)] : []));
    $text = curl_exec($curl);
    return [(int) curl_getinfo($curl, CURLINFO_RESPONSE_CODE), json_decode((string) $text), curl_errno($curl) === CURLE_OPERATION_TIMEDOUT, curl_error($curl)];
}

/* ---------- Claude ---------- */

/** A conversation: call it with null for the first listing, then with what to fix. */
function claude_writer(string $key, string $brief, string $text, ?string $photo, array $schema): Closure
{
    $content = [['type' => 'text', 'text' => $text]];
    if ($photo) {
        array_unshift($content, ['type' => 'image', 'source' => ['type' => 'base64', 'media_type' => 'image/jpeg', 'data' => $photo]]);
    }
    $request = [
        'model' => AI_MODEL,
        'max_tokens' => 16000,
        'fallbacks' => 'default',
        'output_config' => ['effort' => 'medium', 'format' => ['type' => 'json_schema', 'schema' => $schema]],
        'system' => $brief,
        'messages' => [['role' => 'user', 'content' => $content]],
    ];
    return function (?string $fix) use ($key, &$request): array {
        if ($fix !== null) {
            $request['messages'][] = ['role' => 'user', 'content' => $fix];
        }
        $reply = ai_call('/v1/messages', $key, $request);
        $made = ai_answer($reply);
        $request['messages'][] = ['role' => 'assistant', 'content' => $reply->content];
        return $made;
    };
}

function ai_call(string $path, string $key, ?array $data = null): object
{
    for ($try = 1; ; $try++) {
        [$status, $reply, $slow, $trouble] = ai_send(((string) config('anthropic_url') ?: 'https://api.anthropic.com') . $path,
            ['x-api-key: ' . $key, 'anthropic-version: 2026-10-21', 'anthropic-beta: server-side-fallback-2026-07-01'], $data, 120);
        if ($status === 200 && is_object($reply)) {
            return $reply;
        }
        if ($try === 1 && in_array($status, [500, 502, 503, 529], true)) { // a passing hiccup
            sleep(3);
            continue;
        }
        break;
    }
    $type = $reply->error->type ?? '';
    $why = (string) ($reply->error->message ?? $trouble);
    error_log("SAZAH AI writer: $status $type $why");
    throw match (true) {
        $type === 'billing_error' || stripos($why, 'credit balance') !== false || ($reply->error->details->error_code ?? '') === 'enforced_spend_limit_reached'
            => new Problem(402, 'The AI account has no credit left, or reached its monthly limit. Add credit under Billing at platform.claude.com, then try again.'),
        $status === 401 => new Problem(422, 'Claude did not accept the key. Copy it again, or make a new one.', 'key'),
        $status === 403, $status === 404 => new Problem(422, 'This key is not allowed to use the writer’s model. Make a key in a workspace that can use Claude Opus 5.6.', 'key'),
        $status === 429 => new Problem(429, 'The AI writer is busy. Wait a minute, then try again.'),
        $slow => new Problem(504, 'The AI writer took too long. Try again.'),
        $status >= 500, $status === 0 => new Problem(502, 'The AI writer could not be reached. Try again in a minute.'),
        default => new Problem(502, 'The AI writer could not take this request. Try another photo, or shorten the notes.'),
    };
}

/** The listing inside a reply, if it finished properly. */
function ai_answer(object $reply): array
{
    if (($reply->stop_reason ?? '') === 'refusal') {
        throw new Problem(422, 'The AI writer declined this one. Check the photo and the information, then try again.');
    }
    if (($reply->stop_reason ?? '') === 'end_turn') {
        foreach (array_reverse((array) ($reply->content ?? [])) as $block) {
            if (($block->type ?? '') === 'text') {
                $made = json_decode($block->text, true);
                if (is_array($made)) {
                    return $made;
                }
                break;
            }
        }
    }
    throw new Problem(502, 'The AI writer did not finish. Try again.');
}
