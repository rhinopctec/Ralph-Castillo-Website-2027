<?php
require __DIR__ . '/../_init.php';
$admin = require_admin();

$filters = ['active' => 'Active', 'new' => 'New', 'open' => 'In progress', 'waiting' => 'Waiting on customer', 'resolved' => 'Resolved', 'closed' => 'Closed', 'all' => 'All'];
$filter = is_string($_GET['status'] ?? null) && isset($filters[$_GET['status']]) ? $_GET['status'] : 'active';
$q = is_string($_GET['q'] ?? null) ? mb_substr(trim($_GET['q']), 0, 80) : '';

$counts = ['all' => 0, 'active' => 0];
foreach (db()->query('SELECT status, COUNT(*) AS n FROM tickets GROUP BY status') as $row) {
    $counts[$row['status']] = (int)$row['n'];
    $counts['all'] += (int)$row['n'];
    if (in_array($row['status'], ['new', 'open', 'waiting'], true)) {
        $counts['active'] += (int)$row['n'];
    }
}

$where = [];
$args = [];
if ($filter === 'active') {
    $where[] = "status IN ('new','open','waiting')";
} elseif ($filter !== 'all') {
    $where[] = 'status = ?';
    $args[] = $filter;
}
if ($q !== '') {
    $where[] = '(number LIKE ? OR name LIKE ? OR email LIKE ? OR subject LIKE ? OR company LIKE ?)';
    $like = like_pattern($q);
    array_push($args, $like, $like, $like, $like, $like);
}
$sql = 'SELECT * FROM tickets' . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
     . " ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END, updated_at DESC LIMIT 300";
$sql = str_replace('LIKE ?', "LIKE ? ESCAPE '!'", $sql);
$stmt = db()->prepare($sql);
$stmt->execute($args);
$tickets = $stmt->fetchAll();

view('admin-top', ['title' => 'Tickets', 'admin' => $admin, 'active' => 'tickets']);
?>
<div class="admin-head">
  <h1 class="h2">Tickets</h1>
  <a class="btn btn-ghost btn-sm" href="<?= e(url('/support.php')) ?>" target="_blank" rel="noopener"><?= icon('ticket') ?>New ticket (public form)</a>
</div>

<div class="filters">
  <?php foreach ($filters as $key => $label): ?>
  <a class="chip" href="<?= e(url('/admin/tickets.php') . '?status=' . $key) ?>"<?= $filter === $key ? ' aria-current="true"' : '' ?>><?= e($label) ?> <small><?= (int)($counts[$key] ?? 0) ?></small></a>
  <?php endforeach; ?>
  <form class="search-form" method="get" action="<?= e(url('/admin/tickets.php')) ?>" role="search">
    <input type="hidden" name="status" value="<?= e($filter) ?>">
    <label class="sr-only" for="q">Search tickets</label>
    <input id="q" name="q" type="search" value="<?= e($q) ?>" placeholder="Number, name, email, subject">
    <button class="btn btn-ghost btn-sm" type="submit"><?= icon('search') ?><span class="sr-only">Search</span></button>
  </form>
</div>

<div class="table-wrap">
<?php if (!$tickets): ?>
  <p class="empty">No tickets here<?= $q !== '' ? ' matching "' . e($q) . '"' : '' ?>.</p>
<?php else: ?>
  <table class="admin-table">
    <thead><tr><th scope="col">Ticket</th><th scope="col">Subject</th><th scope="col">Customer</th><th scope="col">Urgency</th><th scope="col">Status</th><th scope="col">Updated</th></tr></thead>
    <tbody>
    <?php foreach ($tickets as $t): ?>
      <tr>
        <td class="num"><?= e($t['number']) ?></td>
        <td><a href="<?= e(url('/admin/ticket.php') . '?id=' . (int)$t['id']) ?>"><?= e($t['subject']) ?></a><span class="sub"><?= e(label(TICKET_CATEGORIES, $t['category'])) ?></span></td>
        <td><?= e($t['name']) ?><span class="sub"><?= e($t['company'] ?: $t['email']) ?></span></td>
        <td><span class="badge badge-<?= e($t['priority']) ?>"><?= e(ucfirst($t['priority'])) ?></span></td>
        <td><span class="badge badge-<?= e($t['status']) ?>"><?= e(label(ADMIN_STATUSES, $t['status'])) ?></span></td>
        <td><?= e(format_dt($t['updated_at'])) ?></td>
      </tr>
    <?php endforeach; ?>
    </tbody>
  </table>
<?php endif; ?>
</div>
<?php view('admin-bottom'); ?>
