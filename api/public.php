<?php
declare(strict_types=1);

/** A visitor's answers from the product popup or the Contact page. Which ones are needed is set in the admin, under Forms. */
function post_message(): never
{
    $data = body();
    // Real visitors never see this field, so only automated senders fill it in.
    if (($data['website'] ?? '') !== '') {
        respond(['ok' => true], 201);
    }
    needs_tables(); // brings an older database up to date
    $form = ($data['form'] ?? '') === 'enquiry' ? 'enquiry' : 'contact';
    $fields = setting('forms')['items'][$form]['fields'];
    $needed = fn (string $key) => $fields[$key]['show'] && $fields[$key]['required'];

    $name = text($data, 'name', 'Name', 80);
    $email = ($data['email'] ?? '') !== '' || $needed('email') ? email($data) : '';
    $phone = text($data, 'phone', 'Phone', 30, $needed('phone'));
    if ($phone !== '' && !preg_match('/^[+()\d\s.\-]{5,30}$/', $phone)) {
        throw new Problem(422, 'Enter a valid phone number.', 'phone');
    }
    if ($email === '' && $phone === '') {
        throw new Problem(422, 'Add a phone number or an email address, so we can reply.', 'phone');
    }
    $message = text($data, 'message', 'Message', 3000, $needed('message'), multiline: true);
    $product = '';
    if (is_string($data['piece'] ?? null) && $data['piece'] !== '') {
        $product = (string) q('SELECT name FROM products WHERE slug = ? AND published = 1', [$data['piece']])->fetchColumn();
    }
    limit('message', visitor(), 5, 60, 'You have sent several messages already. Please try again in an hour.');

    $lead = [
        'name' => $name, 'email' => $email, 'phone' => $phone, 'product' => $product, 'message' => $message, 'form' => $form,
        'source' => clip($data, 'source', 80), 'campaign' => clip($data, 'campaign', 200), 'landing' => clip($data, 'landing', 200),
        'heard' => clip($data, 'heard', 80), 'created_at' => gmdate('Y-m-d H:i:s'),
    ];
    q('INSERT INTO messages (' . implode(', ', array_keys($lead)) . ') VALUES (' . implode(', ', array_fill(0, count($lead), '?')) . ')', array_values($lead));
    notify($lead);
    respond(['ok' => true], 201);
}

/** Email is a courtesy copy. The lead is already saved, so a failure here never reaches the visitor. */
function notify(array $lead): void
{
    $to = setting('forms')['notify'] ?: (string) config('notify_email');
    $host = preg_replace('/^www\./', '', (string) parse_url((string) config('site_url'), PHP_URL_HOST));
    $from = (string) config('mail_from') ?: "website@$host";
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
        return;
    }
    $lines = [];
    foreach (['name' => 'Name', 'phone' => 'Phone', 'email' => 'Email', 'product' => 'Product', 'source' => 'Came from', 'heard' => 'Heard about us'] as $key => $label) {
        if ($lead[$key] !== '') {
            $lines[] = "$label: {$lead[$key]}";
        }
    }
    $headers = ['From' => "SAZAH website <$from>", 'Content-Type' => 'text/plain; charset=utf-8'];
    if ($lead['email'] !== '') {
        $headers['Reply-To'] = $lead['email'];
    }
    if (!@mail($to, 'New enquiry from the SAZAH website', implode("\n", $lines) . "\n\n" . $lead['message'], $headers)) {
        error_log('SAZAH: a lead was saved but its email copy could not be sent.');
    }
}

/**
 * Counts one page view. Nothing that identifies a person is stored: the visitor mark is scrambled
 * with the day, so it cannot be followed from one day to the next or turned back into an address.
 */
function record_visit(): never
{
    $data = body();
    $agent = (string) ($_SERVER['HTTP_USER_AGENT'] ?? '');
    $path = clip($data, 'path', 120);
    if ($agent === '' || preg_match('/bot|crawl|spider|slurp|preview|monitor|lighthouse|headless|curl|wget|python/i', $agent) || !preg_match('~^/[A-Za-z0-9/_-]*$~', $path)) {
        respond(['ok' => true]);
    }
    if (needs_tables()) {
        throw new Problem(503, 'The site has not been set up yet.');
    }
    $now = gmdate('Y-m-d H:i:s');
    $mark = substr(hash('sha256', gmdate('Y-m-d') . visitor() . $agent . config('setup_key')), 0, 16);
    if ((int) q('SELECT COUNT(*) FROM visits WHERE visitor = ? AND at > ?', [$mark, gmdate('Y-m-d H:i:s', time() - 3600)])->fetchColumn() < 120) {
        $device = in_array($data['device'] ?? '', ['mobile', 'tablet', 'desktop'], true) ? $data['device'] : 'desktop';
        q('INSERT INTO visits (at, path, source, device, visitor) VALUES (?, ?, ?, ?, ?)', [$now, $path, clip($data, 'source', 80), $device, $mark]);
        if (random_int(1, 300) === 1) {
            q('DELETE FROM visits WHERE at < ?', [gmdate('Y-m-d H:i:s', time() - 400 * 86400)]);
        }
    }
    respond(['ok' => true]);
}
