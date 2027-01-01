<?php
require __DIR__ . '/../_init.php';
$admin = require_admin();

$topics = tl('contact.topics');

if (is_post()) {
    require_csrf();
    $id = (int)($_POST['id'] ?? 0);
    $action = post_text('action', 20);
    if ($action === 'toggle') {
        db()->prepare('UPDATE contact_messages SET handled = 1 - handled WHERE id = ?')->execute([$id]);
        audit($admin['username'], 'message_toggle', (string)$id);
    } elseif ($action === 'delete') {
        db()->prepare('DELETE FROM contact_messages WHERE id = ?')->execute([$id]);
        audit($admin['username'], 'message_delete', (string)$id);
        flash('success', 'Message deleted.');
    } elseif ($action === 'to_ticket') {
        $q = db()->prepare('SELECT * FROM contact_messages WHERE id = ?');
        $q->execute([$id]);
        if ($m = $q->fetch()) {
            $ticket = create_ticket([
                'name' => $m['name'], 'email' => $m['email'], 'phone' => $m['phone'], 'company' => $m['company'],
                'subject' => mb_substr(($topics[$m['topic']] ?? 'Message') . ' from ' . $m['name'], 0, 120),
                'category' => 'other', 'priority' => 'normal', 'device' => '', 'contact_pref' => 'email',
                'description' => $m['message'], 'lang' => $m['lang'],
            ]);
            db()->prepare('UPDATE contact_messages SET handled = 1 WHERE id = ?')->execute([$id]);
            audit($admin['username'], 'message_to_ticket', $ticket['number']);
            flash('success', 'Ticket ' . $ticket['number'] . ' created. Reply from the ticket to email the customer their link.');
            redirect('/admin/ticket.php?id=' . $ticket['id']);
        }
    }
    redirect('/admin/messages.php' . (isset($_GET['all']) ? '?all=1' : '') . '#m' . $id);
}

$showAll = isset($_GET['all']);
$rows = db()->query('SELECT * FROM contact_messages' . ($showAll ? '' : ' WHERE handled = 0') . ' ORDER BY id DESC LIMIT 300')->fetchAll();

view('admin-top', ['title' => 'Messages', 'admin' => $admin, 'active' => 'messages']);
?>
<div class="admin-head">
  <h1 class="h2">Contact messages</h1>
  <div class="filters">
    <a class="chip" href="<?= e(url('/admin/messages.php')) ?>"<?= !$showAll ? ' aria-current="true"' : '' ?>>To handle</a>
    <a class="chip" href="<?= e(url('/admin/messages.php?all=1')) ?>"<?= $showAll ? ' aria-current="true"' : '' ?>>All</a>
  </div>
</div>

<?php if (!$rows): ?>
  <div class="card"><p class="empty">No messages <?= $showAll ? 'yet' : 'waiting' ?>.</p></div>
<?php endif; ?>

<div class="thread">
<?php foreach ($rows as $m): ?>
  <article class="msg msg-card<?= $m['handled'] ? ' handled' : '' ?>" id="m<?= (int)$m['id'] ?>">
    <header class="msg-head">
      <strong><?= e($m['name']) ?><?= $m['company'] ? ' &middot; ' . e($m['company']) : '' ?></strong>
      <span><?= e($topics[$m['topic']] ?? $m['topic']) ?> &middot; <?= e(LANGS[valid_lang($m['lang'])]) ?> &middot; <?= e(format_dt($m['created_at'])) ?></span>
    </header>
    <p class="muted">
      <a href="mailto:<?= e($m['email']) ?>"><?= e($m['email']) ?></a>
      <?php if ($m['phone']): ?> &middot; <a href="<?= e(phone_href($m['phone'])) ?>"><?= e($m['phone']) ?></a><?php endif; ?>
    </p>
    <p class="msg-body"><?= e($m['message']) ?></p>
    <div class="btn-row">
      <form class="inline-form" method="post" action="<?= e(url('/admin/messages.php' . ($showAll ? '?all=1' : ''))) ?>">
        <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$m['id'] ?>"><input type="hidden" name="action" value="toggle">
        <button class="btn btn-ghost btn-sm" type="submit"><?= icon('check') ?><?= $m['handled'] ? 'Mark as not handled' : 'Mark handled' ?></button>
      </form>
      <form class="inline-form" method="post" action="<?= e(url('/admin/messages.php')) ?>">
        <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$m['id'] ?>"><input type="hidden" name="action" value="to_ticket">
        <button class="btn btn-ghost btn-sm" type="submit"><?= icon('ticket') ?>Convert to ticket</button>
      </form>
      <form class="inline-form" method="post" action="<?= e(url('/admin/messages.php')) ?>">
        <?= csrf_field() ?><input type="hidden" name="id" value="<?= (int)$m['id'] ?>"><input type="hidden" name="action" value="delete">
        <button class="btn btn-danger btn-sm" type="submit" data-confirm="Delete this message permanently?">Delete</button>
      </form>
    </div>
  </article>
<?php endforeach; ?>
</div>
<?php view('admin-bottom'); ?>
