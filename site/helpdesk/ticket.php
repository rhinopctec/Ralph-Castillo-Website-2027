<?php
require __DIR__ . '/../_init.php';

// Private page: never cached, never indexed, never leaks its URL to other sites.
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Robots-Tag: noindex, nofollow');

$number = is_string($_GET['t'] ?? null) ? $_GET['t'] : '';
$key    = is_string($_GET['k'] ?? null) ? $_GET['k'] : '';
$ticket = find_ticket_for_customer($number, $key);

if (!$ticket) {
    usleep(300000); // slow down guessing
    http_response_code(404);
    view('error', ['title' => t('errors.ticket_title'), 'message' => t('errors.ticket')]);
    exit;
}

$self = url('/helpdesk/ticket.php') . '?t=' . rawurlencode($ticket['number']) . '&k=' . rawurlencode($ticket['access_key']);
$errors = [];
$old = [];

if (is_post()) {
    require_csrf();
    $action = post_text('action', 20);
    if (rate_limited('ticket-post:' . client_ip(), 30, 3600)) {
        $errors['body'] = t('errors.rate_reply');
    } elseif ($action === 'reply') {
        $old['body'] = post_text('body', 6000);
        if (mb_strlen($old['body']) < 2) {
            $errors['body'] = t('errors.reply');
        } elseif ($ticket['status'] === 'closed') {
            $errors['body'] = t('errors.closed');
        } else {
            $newStatus = in_array($ticket['status'], ['waiting', 'resolved'], true) ? 'open' : null;
            add_ticket_message((int)$ticket['id'], 'customer', $ticket['name'], $old['body'], $newStatus);
            flash('success', t('ticket.reply_ok'));
            header('Location: ' . $self . '#latest', true, 303);
            $body = $old['body'];
            finish_then(function () use ($ticket, $body) { notify_customer_reply($ticket, $body); });
            exit;
        }
    } elseif ($action === 'resolve' && !in_array($ticket['status'], ['resolved', 'closed'], true)) {
        add_ticket_message((int)$ticket['id'], 'customer', $ticket['name'], t('ticket.solved_note'), 'resolved');
        flash('success', t('ticket.solved_ok'));
        header('Location: ' . $self, true, 303);
        finish_then(function () use ($ticket) { notify_customer_reply($ticket, 'The customer marked this ticket as resolved.'); });
        exit;
    }
}

$messages = ticket_messages((int)$ticket['id']);
view('top', ['title' => t('ticket.label') . ' ' . $ticket['number'], 'active' => 'helpdesk', 'noindex' => true]);
$meta = [
    t('ticket.category') => t('opt.category.' . $ticket['category']),
    t('ticket.urgency')  => t('opt.priority.' . $ticket['priority']),
    t('ticket.opened')   => format_dt($ticket['created_at']),
    t('ticket.updated')  => format_dt($ticket['updated_at']),
];
?>
<section class="page">
  <div class="wrap narrow">
    <?php if (isset($_GET['new'])): ?>
    <div class="alert alert-success" role="status"><strong><?= e(t('ticket.created')) ?></strong> <?= e(t('ticket.created_d')) ?></div>
    <div class="ticket-box no-print">
      <p class="muted"><?= e(t('ticket.your_number')) ?></p>
      <p class="ticket-number"><?= e($ticket['number']) ?></p>
      <label class="muted" for="ticket-link"><?= e(t('ticket.link')) ?></label>
      <div class="copy-box"><input id="ticket-link" type="text" readonly value="<?= e(ticket_link($ticket)) ?>"><button class="btn line" type="button" data-copy="ticket-link"><?= e(t('ticket.copy')) ?></button></div>
    </div>
    <?php endif; ?>

    <div class="ticket-head">
      <div><p class="eyebrow"><?= e(t('ticket.label')) ?> <?= e($ticket['number']) ?></p><h1><?= e($ticket['subject']) ?></h1></div>
      <span class="badge badge-<?= e($ticket['status']) ?>"><?= e(t('opt.status.' . $ticket['status'])) ?></span>
    </div>
    <div class="ticket-meta"><?php foreach ($meta as $k => $v): ?><div class="meta"><span><?= e($k) ?></span><strong><?= e($v) ?></strong></div><?php endforeach; ?></div>

    <h2 class="sr-only"><?= e(t('ticket.conversation')) ?></h2>
    <div class="thread">
      <?php foreach ($messages as $i => $m): ?>
      <article class="msg msg-<?= e($m['author_type']) ?>"<?= $i === count($messages) - 1 ? ' id="latest"' : '' ?>>
        <header class="msg-head"><strong><?= e($m['author_name']) ?></strong><time datetime="<?= e($m['created_at']) ?>Z"><?= e(format_dt($m['created_at'])) ?></time></header>
        <p class="msg-body"><?= e($m['body']) ?></p>
      </article>
      <?php endforeach; ?>
    </div>

    <?php if ($ticket['status'] !== 'closed'): ?>
    <form class="form-card no-print" method="post" action="<?= e($self) ?>" novalidate data-once>
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="reply">
      <?= field('textarea', 'body', t('ticket.reply'), $old, $errors, ['required' => true, 'max' => 6000, 'rows' => 5, 'hint' => t('ticket.reply_hint')]) ?>
      <div class="form-foot"><button class="btn" type="submit" data-loading="<?= e(t('ui.sending')) ?>"><?= icon('chat') ?><?= e(t('ticket.send')) ?></button></div>
    </form>
    <?php if ($ticket['status'] !== 'resolved'): ?>
    <form class="form-foot no-print" method="post" action="<?= e($self) ?>" data-once>
      <?= csrf_field() ?>
      <input type="hidden" name="action" value="resolve">
      <button class="btn line" type="submit" data-confirm="<?= e(t('ticket.confirm')) ?>"><?= icon('check') ?><?= e(t('ticket.solved')) ?></button>
    </form>
    <?php endif; ?>
    <?php else: ?>
    <div class="alert alert-info"><?= e(t('ticket.closed')) ?> <a href="<?= e(url('/support.php')) ?>"><?= e(t('ticket.open_new')) ?></a>.</div>
    <?php endif; ?>
  </div>
</section>
<?php view('bottom'); ?>
