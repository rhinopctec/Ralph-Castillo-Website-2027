<?php
require __DIR__ . '/../_init.php';

$errors = [];
$old = [];

if (is_post()) {
    require_csrf();
    $old = ['number' => post_line('number', 20), 'email' => post_line('email', 254)];
    if (!preg_match('/^(RC-?)?[A-Za-z0-9]{6}$/i', str_replace(' ', '', $old['number']))) $errors['number'] = t('errors.number');
    if (!valid_email($old['email'])) $errors['email'] = t('errors.email');
    if (!$errors && rate_limited('lookup:' . client_ip(), 10, 3600)) $errors['rate'] = t('errors.rate_lookup');

    if (!$errors) {
        $ticket = null;
        if (!honeypot_tripped()) {
            $q = db()->prepare('SELECT * FROM tickets WHERE number = ? AND LOWER(email) = LOWER(?)');
            $q->execute([normalize_ticket_number($old['number']), $old['email']]);
            $ticket = $q->fetch() ?: null;
        }
        // Same answer whether or not the ticket exists, so nobody can probe for tickets.
        flash('success', t('status.sent'));
        header('Location: ' . url('/helpdesk/status.php'), true, 303);
        if ($ticket) {
            finish_then(function () use ($ticket) { notify_ticket_link($ticket); });
        }
        exit;
    }
}

view('top', ['title' => t('meta.status_title'), 'description' => t('meta.status_desc'), 'active' => 'helpdesk', 'path' => '/helpdesk/status.php']);
?>
<section class="page">
  <div class="wrap narrow">
    <h1><?= e(t('status.title')) ?></h1>
    <p class="lead"><?= e(t('status.lead')) ?></p>
    <form class="form-card" method="post" action="<?= e(url('/helpdesk/status.php')) ?>" novalidate data-once>
      <?= csrf_field() ?>
      <?= honeypot_field() ?>
      <?= form_error_summary($errors) ?>
      <div class="form-grid">
        <?= field('text', 'number', t('status.number'), $old, $errors, ['required' => true, 'max' => 20, 'placeholder' => 'RC-7KQ4M2', 'autocomplete' => 'off']) ?>
        <?= field('email', 'email', t('status.email'), $old, $errors, ['required' => true, 'max' => 254, 'autocomplete' => 'email']) ?>
      </div>
      <div class="form-foot">
        <button class="btn" type="submit" data-loading="<?= e(t('ui.sending')) ?>"><?= icon('mail') ?><?= e(t('status.send')) ?></button>
        <a class="link-arrow" href="<?= e(url('/support.php')) ?>"><?= e(t('status.new')) ?></a>
      </div>
    </form>
  </div>
</section>
<?php view('bottom'); ?>
