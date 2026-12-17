<?php
declare(strict_types=1);

/** A visitor's message from the Contact page. */
function post_message(): never
{
    $data = body();
    // Real visitors never see this field, so only automated senders fill it in.
    if (($data['website'] ?? '') !== '') {
        respond(['ok' => true], 201);
    }
    $name = text($data, 'name', 'Name', 80);
    $email = email($data);
    $phone = text($data, 'phone', 'Phone', 30, required: false);
    if ($phone !== '' && !preg_match('/^[+()\d\s.\-]{5,30}$/', $phone)) {
        throw new Problem(422, 'Enter a valid phone number, or leave it blank.', 'phone');
    }
    $message = text($data, 'message', 'Message', 3000, multiline: true);
    $product = '';
    if (is_string($data['piece'] ?? null) && $data['piece'] !== '') {
        $product = (string) q('SELECT name FROM products WHERE slug = ? AND published = 1', [$data['piece']])->fetchColumn();
    }
    limit('message', visitor(), 5, 60, 'You have sent several messages already. Please try again in an hour.');

    q('INSERT INTO messages (name, email, phone, product, message, created_at) VALUES (?, ?, ?, ?, ?, ?)',
        [$name, $email, $phone, $product, $message, gmdate('Y-m-d H:i:s')]);
    notify($name, $email, $phone, $product, $message);
    respond(['ok' => true], 201);
}

/** Email is a courtesy copy. The message is already saved, so a failure here never reaches the visitor. */
function notify(string $name, string $email, string $phone, string $product, string $message): void
{
    $to = (string) config('notify_email');
    $from = (string) config('mail_from');
    if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !filter_var($from, FILTER_VALIDATE_EMAIL)) {
        return;
    }
    $lines = array_filter(["Name: $name", "Email: $email", $phone ? "Phone: $phone" : '', $product ? "About: $product" : '']);
    $headers = ['From' => "SAZAH website <$from>", 'Reply-To' => $email, 'Content-Type' => 'text/plain; charset=utf-8'];
    if (!@mail($to, 'New message from the SAZAH website', implode("\n", $lines) . "\n\n" . $message, $headers)) {
        error_log('SAZAH: a message was saved but its email copy could not be sent.');
    }
}
