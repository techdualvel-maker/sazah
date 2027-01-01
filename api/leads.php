<?php
declare(strict_types=1);

/* ---------- Leads: everything sent through the website's forms ---------- */

const STAGES = ['new', 'contacted', 'qualified', 'quoted', 'won', 'lost'];

function lead_out(array $row): array
{
    return [
        'id' => (int) $row['id'], 'name' => $row['name'], 'email' => $row['email'], 'phone' => $row['phone'], 'product' => $row['product'],
        'message' => $row['message'], 'status' => $row['status'], 'form' => $row['form'], 'source' => $row['source'], 'campaign' => $row['campaign'],
        'landing' => $row['landing'], 'heard' => $row['heard'], 'notes' => (string) $row['notes'], 'seen' => (bool) $row['seen'], 'createdAt' => iso($row['created_at']),
    ];
}

/** Filters: q, source, form, days and status. `all` returns every match at once, for the CSV file. */
function leads_list(): never
{
    $asked = fn (string $key) => is_string($_GET[$key] ?? null) ? trim($_GET[$key]) : '';
    $where = ['1 = 1'];
    $args = [];
    if ($asked('q') !== '') {
        $like = '%' . addcslashes($asked('q'), '%_\\') . '%';
        $where[] = '(name LIKE ? OR email LIKE ? OR phone LIKE ? OR product LIKE ? OR message LIKE ?)';
        array_push($args, $like, $like, $like, $like, $like);
    }
    foreach (['source', 'form'] as $column) {
        if ($asked($column) !== '') {
            $where[] = "$column = ?";
            $args[] = $asked($column);
        }
    }
    if ((int) $asked('days') > 0) {
        $where[] = 'created_at >= ?';
        $args[] = gmdate('Y-m-d H:i:s', time() - min(3650, (int) $asked('days')) * 86400);
    }
    $counts = array_fill_keys(STAGES, 0);
    foreach (q('SELECT status, COUNT(*) AS n FROM messages WHERE ' . implode(' AND ', $where) . ' GROUP BY status', $args) as $row) {
        $counts[$row['status']] = (int) $row['n'];
    }
    $total = array_sum($counts);
    if (in_array($asked('status'), STAGES, true)) {
        $where[] = 'status = ?';
        $args[] = $asked('status');
        $total = $counts[$asked('status')];
    }
    $size = $asked('all') !== '' ? 10000 : 25;
    $skip = $asked('all') !== '' ? 0 : (max(1, min(10000, (int) $asked('page'))) - 1) * $size;
    respond([
        'total' => $total,
        'counts' => $counts,
        'sources' => q("SELECT DISTINCT source FROM messages WHERE source <> '' ORDER BY source")->fetchAll(PDO::FETCH_COLUMN),
        'items' => array_map('lead_out', q('SELECT * FROM messages WHERE ' . implode(' AND ', $where) . " ORDER BY created_at DESC, id DESC LIMIT $size OFFSET $skip", $args)->fetchAll()),
    ]);
}

/** How many leads each source and each form has brought in. */
function leads_counts(): never
{
    $since = gmdate('Y-m-d H:i:s', time() - 30 * 86400);
    $count = fn (string $column) => array_map(
        fn ($row) => ['name' => $row['name'], 'total' => (int) $row['total'], 'recent' => (int) $row['recent'], 'last' => iso($row['last'])],
        q("SELECT $column AS name, COUNT(*) AS total, SUM(created_at >= ?) AS recent, MAX(created_at) AS last FROM messages GROUP BY $column", [$since])->fetchAll(),
    );
    respond(['sources' => $count('source'), 'forms' => $count('form')]);
}

/** Changes only what was sent: the stage, the notes, or whether it has been opened. */
function lead_save(int $id): never
{
    $data = body();
    $set = [];
    $args = [];
    if (isset($data['status'])) {
        if (!in_array($data['status'], STAGES, true)) {
            throw new Problem(422, 'Choose one of the stages.', 'status');
        }
        $set[] = 'status = ?';
        $args[] = $data['status'];
    }
    if (isset($data['notes'])) {
        $set[] = 'notes = ?';
        $args[] = text($data, 'notes', 'Notes', 4000, required: false, multiline: true);
    }
    if (isset($data['seen'])) {
        $set[] = 'seen = ?';
        $args[] = (int) ($data['seen'] === true);
    }
    if ($set) {
        q('UPDATE messages SET ' . implode(', ', $set) . ' WHERE id = ?', [...$args, $id]);
    }
    respond(lead_out(q('SELECT * FROM messages WHERE id = ?', [$id])->fetch() ?: throw new Problem(404, 'That lead no longer exists.')));
}

function leads_delete(): never
{
    $ids = array_values(array_filter((array) (body()['ids'] ?? []), 'is_int'));
    if (!$ids || count($ids) > 500) {
        throw new Problem(422, 'Choose the leads to delete.');
    }
    q('DELETE FROM messages WHERE id IN (' . implode(', ', array_fill(0, count($ids), '?')) . ')', $ids);
    respond(['ok' => true]);
}

/* ---------- Dashboard figures ---------- */

function analytics(): never
{
    $days = (int) ($_GET['days'] ?? 30);
    $days = in_array($days, [7, 30, 90], true) ? $days : 30;
    $offset = max(-840, min(840, (int) ($_GET['offset'] ?? 0))); // minutes ahead of UTC, so days start at the viewer's midnight
    $today = intdiv(time() + $offset * 60, 86400) * 86400 - $offset * 60;
    $utc = fn (int $time) => gmdate('Y-m-d H:i:s', $time);
    $since = $utc($today - ($days - 1) * 86400);
    $before = $utc($today - (2 * $days - 1) * 86400);

    $daily = [];
    for ($i = $days - 1; $i >= 0; $i--) {
        $daily[gmdate('Y-m-d', $today + $offset * 60 - $i * 86400)] = ['views' => 0, 'leads' => 0];
    }
    foreach (['views' => ['visits', 'at'], 'leads' => ['messages', 'created_at']] as $measure => [$table, $at]) {
        foreach (q("SELECT DATE($at + INTERVAL $offset MINUTE) AS d, COUNT(*) AS n FROM $table WHERE $at >= ? GROUP BY d", [$since]) as $row) {
            if (isset($daily[$row['d']])) {
                $daily[$row['d']][$measure] = (int) $row['n'];
            }
        }
    }
    $visits = q('SELECT SUM(at >= ?) AS views, SUM(at < ?) AS views_before, COUNT(DISTINCT IF(at >= ?, visitor, NULL)) AS visitors,
                 COUNT(DISTINCT IF(at < ?, visitor, NULL)) AS visitors_before FROM visits WHERE at >= ?', [$since, $since, $since, $since, $before])->fetch();
    $leads = q('SELECT SUM(created_at >= ?) AS leads, SUM(created_at < ?) AS leads_before FROM messages WHERE created_at >= ?', [$since, $since, $before])->fetch();
    $top = fn (string $column, string $table, string $at) => array_map(
        fn ($row) => ['label' => $row['label'], 'value' => (int) $row['value']],
        q("SELECT $column AS label, COUNT(*) AS value FROM $table WHERE $at >= ? GROUP BY $column ORDER BY value DESC, label LIMIT 100", [$since])->fetchAll(),
    );
    respond([
        'daily' => array_map(fn ($day, $counts) => ['day' => $day] + $counts, array_keys($daily), array_values($daily)),
        'totals' => array_map('intval', $visits + $leads),
        'pages' => $top('path', 'visits', 'at'),
        'sources' => $top('source', 'visits', 'at'),
        'devices' => $top('device', 'visits', 'at'),
        'leadSources' => $top('source', 'messages', 'created_at'),
        'forms' => $top('form', 'messages', 'created_at'),
        'recent' => array_map('lead_out', q('SELECT * FROM messages ORDER BY created_at DESC, id DESC LIMIT 6')->fetchAll()),
    ]);
}

/** Everything the website stores, except passwords and the picture files themselves. */
function backup(array $user): never
{
    if ($user['role'] !== 'owner') {
        throw new Problem(403, 'Only an owner can download a backup.');
    }
    $content = [];
    foreach (q('SELECT section, value FROM content') as $row) {
        $content[$row['section']] = json_decode($row['value'], true);
    }
    respond([
        'madeAt' => gmdate('c'),
        'content' => (object) $content,
        'categories' => categories(),
        'products' => array_map('product_admin', q(PRODUCT_ROWS . ' ORDER BY p.id')->fetchAll()),
        'pages' => array_map('page_out', q('SELECT * FROM pages ORDER BY id')->fetchAll()),
        'leads' => array_map('lead_out', q('SELECT * FROM messages ORDER BY id')->fetchAll()),
        'inventory' => array_map(fn ($row) => stock_out($row) + ['listings' => (object) listings_of((int) $row['id'])], q('SELECT * FROM stock ORDER BY id')->fetchAll()),
        'media' => array_map('media_out', q('SELECT * FROM media ORDER BY id')->fetchAll()),
    ]);
}
