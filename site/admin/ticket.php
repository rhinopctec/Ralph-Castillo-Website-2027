<?php
require __DIR__ . '/../_init.php';
$admin = require_admin();

$id = (int)($_GET['id'] ?? 0);
$ticket = get_ticket($id);
if (!$ticket) {
    flash('error', 'Ticket not found.');
    redirect('/admin/tickets.php');
}
$self = '/admin/ticket.php?id=' . $id;
$errors = [];
$old = ['reply_status' => 'waiting', 'kind' => 'reply'];

if (is_post()) {
    require_csrf();
    $action = post_text('action', 20);

    if ($action === 'reply') {
        $old = [
            'body'         => post_text('body', 8000),
            'kind'         => post_choice('kind', ['reply' => 1, 'note' => 1], 'reply'),
            'reply_status' => post_choice('reply_status', TICKET_STATUSES, 'waiting'),
        ];
        if (mb_strlen($old['body']) < 2) {
            $errors['body'] = 'Write a reply or note first.';
        } else {
            if ($old['kind'] === 'note') {
                add_ticket_message($id, 'note', $admin['name'], $old['body']);
                audit($admin['username'], 'note', $ticket['number']);
                flash('success', 'Internal note added (not visible to the customer).');
            } else {
                add_ticket_message($id, 'staff', $admin['name'], $old['body'], $old['reply_status']);
                $fresh = get_ticket($id);
                audit($admin['username'], 'reply', $ticket['number']);
                flash('success', 'Reply saved and emailed to ' . $ticket['email'] . '.');
                header('Location: ' . url($self) . '#latest', true, 303);
                $staffName = $admin['name'];
                $body = $old['body'];
                finish_then(function () use ($fresh, $staffName, $body) { notify_staff_reply($fresh, $staffName, $body); });
                exit;
            }
            redirect($self . '#latest');
        }
    } elseif ($action === 'update') {
        $status = post_choice('status', TICKET_STATUSES, $ticket['status']);
        $priority = post_choice('priority', TICKET_PRIORITIES, $ticket['priority']);
        set_ticket_fields($id, $status, $priority);
        audit($admin['username'], 'update', "{$ticket['number']} status=$status priority=$priority");
        flash('success', 'Ticket updated.');
        redirect($self);
    } elseif ($action === 'delete') {
        db()->prepare('DELETE FROM tickets WHERE id = ?')->execute([$id]);
        audit($admin['username'], 'delete', $ticket['number'] . ' ' . $ticket['subject']);
        flash('success', 'Ticket ' . $ticket['number'] . ' deleted.');
        redirect('/admin/tickets.php');
    }
}

$messages = ticket_messages($id, true);
view('admin-top', ['title' => $ticket['number'], 'admin' => $admin, 'active' => 'tickets']);
?>
<p><a class="link-arrow" href="<?= e(url('/admin/tickets.php')) ?>">&larr; All tickets</a></p>
<div class="ticket-head">
  <div>
    <p class="eyebrow"><?= e($ticket['number']) ?> &middot; <?= e(label(TICKET_CATEGORIES, $ticket['category'])) ?></p>
    <h1 class="h2"><?= e($ticket['subject']) ?></h1>
  </div>
  <div class="btn-row">
    <span class="badge badge-<?= e($ticket['priority']) ?>"><?= e(ucfirst($ticket['priority'])) ?></span>
    <span class="badge badge-<?= e($ticket['status']) ?>"><?= e(label(ADMIN_STATUSES, $ticket['status'])) ?></span>
  </div>
</div>

<div class="admin-grid">
  <div>
    <div class="thread">
      <?php foreach ($messages as $i => $m): ?>
      <article class="msg msg-<?= e($m['author_type']) ?>"<?= $i === count($messages) - 1 ? ' id="latest"' : '' ?>>
        <header class="msg-head">
          <strong><?= e($m['author_name']) ?><?= $m['author_type'] === 'note' ? ' &middot; internal note' : ($m['author_type'] === 'staff' ? ' &middot; staff' : ' &middot; customer') ?></strong>
          <time datetime="<?= e($m['created_at']) ?>Z"><?= e(format_dt($m['created_at'])) ?></time>
        </header>
        <p class="msg-body"><?= e($m['body']) ?></p>
      </article>
      <?php endforeach; ?>
    </div>

    <form class="form-card" method="post" action="<?= e(url($self)) ?>" novalidate data-once>
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="reply">
      <h2 class="h3">Respond</h2>
      <div class="reply-type" role="radiogroup" aria-label="Type">
        <label class="choice"><input type="radio" name="kind" value="reply"<?= $old['kind'] === 'reply' ? ' checked' : '' ?>><span>Reply to customer (emailed)</span></label>
        <label class="choice"><input type="radio" name="kind" value="note"<?= $old['kind'] === 'note' ? ' checked' : '' ?>><span>Internal note</span></label>
      </div>
      <?= field('textarea', 'body', 'Message', $old, $errors, ['required' => true, 'max' => 8000, 'rows' => 7]) ?>
      <div class="form-foot">
        <?= field('select', 'reply_status', 'Status after a reply', $old, $errors, ['options' => ADMIN_STATUSES, 'required' => true]) ?>
        <button class="btn btn-primary" type="submit" data-loading="Sending..."><?= icon('chat') ?>Send</button>
      </div>
    </form>
  </div>

  <aside class="admin-side">
    <div class="card">
      <h2 class="h3">Customer</h2>
      <dl class="kv">
        <div><dt>Name</dt><dd><?= e($ticket['name']) ?></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:<?= e($ticket['email']) ?>?subject=<?= e(rawurlencode('[' . $ticket['number'] . '] ' . $ticket['subject'])) ?>"><?= e($ticket['email']) ?></a></dd></div>
        <div><dt>Phone</dt><dd><?= $ticket['phone'] ? '<a href="' . e(phone_href($ticket['phone'])) . '">' . e($ticket['phone']) . '</a>' : '-' ?></dd></div>
        <div><dt>Company</dt><dd><?= e($ticket['company'] ?: '-') ?></dd></div>
        <div><dt>Contact by</dt><dd><?= e(label(TICKET_CONTACT_PREFS, $ticket['contact_pref'])) ?></dd></div>
        <div><dt>Language</dt><dd><?= e(LANGS[valid_lang($ticket['lang'])]) ?></dd></div>
        <div><dt>Where</dt><dd><?= e(label(TICKET_DEVICES, $ticket['device'])) ?></dd></div>
        <div><dt>Opened</dt><dd><?= e(format_dt($ticket['created_at'])) ?></dd></div>
      </dl>
    </div>

    <form class="card" method="post" action="<?= e(url($self)) ?>">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="update">
      <h2 class="h3">Update ticket</h2>
      <?= field('select', 'status', 'Status', ['status' => $ticket['status']], [], ['options' => ADMIN_STATUSES, 'required' => true]) ?>
      <?= field('select', 'priority', 'Urgency', ['priority' => $ticket['priority']], [], ['options' => TICKET_PRIORITIES, 'required' => true]) ?>
      <button class="btn btn-primary btn-sm" type="submit">Save changes</button>
    </form>

    <div class="card">
      <h2 class="h3">Customer link</h2>
      <p class="muted">The customer's private ticket page.</p>
      <div class="copy-box">
        <input id="cust-link" type="text" readonly value="<?= e(ticket_link($ticket)) ?>" aria-label="Customer ticket link">
        <button class="btn btn-ghost btn-sm" type="button" data-copy="cust-link">Copy</button>
      </div>
    </div>

    <form class="card" method="post" action="<?= e(url($self)) ?>">
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="delete">
      <h2 class="h3">Delete</h2>
      <p class="muted">For spam or duplicates. This can't be undone.</p>
      <button class="btn btn-danger btn-sm" type="submit" data-confirm="Delete ticket <?= e($ticket['number']) ?> permanently?">Delete ticket</button>
    </form>
  </aside>
</div>
<?php view('admin-bottom'); ?>
