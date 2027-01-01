<?php
require __DIR__ . '/_init.php';

$errors = [];
$old = ['priority' => 'normal', 'contact_pref' => 'email', 'category' => ''];

if (is_post()) {
    require_csrf();
    $old = [
        'name' => post_line('name', 80), 'email' => post_line('email', 254), 'phone' => post_line('phone', 25), 'company' => post_line('company', 120),
        'contact_pref' => post_choice('contact_pref', TICKET_CONTACT_PREFS, 'email'),
        'subject'      => post_line('subject', 120),
        'category'     => post_choice('category', TICKET_CATEGORIES, ''),
        'priority'     => post_choice('priority', TICKET_PRIORITIES, 'normal'),
        'device'       => post_choice('device', TICKET_DEVICES, ''),
        'description'  => post_text('description', 6000),
        'lang'         => lang(),
    ];
    if (honeypot_tripped()) {
        redirect('/helpdesk/');
    }
    if ($old['name'] === '')                 $errors['name'] = t('errors.name');
    if (!valid_email($old['email']))         $errors['email'] = t('errors.email');
    if (!valid_phone($old['phone']))         $errors['phone'] = t('errors.phone');
    if ($old['contact_pref'] === 'phone' && $old['phone'] === '') {
        $errors['phone'] = t('errors.phone_needed');
    }
    if (mb_strlen($old['subject']) < 4)      $errors['subject'] = t('errors.subject');
    if ($old['category'] === '')             $errors['category'] = t('errors.category');
    if (mb_strlen($old['description']) < 20) $errors['description'] = t('errors.description');
    if (!$errors && !turnstile_passed())     $errors['turnstile'] = t('errors.turnstile');
    if (!$errors && rate_limited('ticket:' . client_ip(), 5, 3600)) {
        $errors['rate'] = t('errors.rate_ticket');
    }
    if (!$errors) {
        $ticket = create_ticket($old);
        $description = $old['description'];
        header('Location: ' . url('/helpdesk/ticket.php') . '?t=' . rawurlencode($ticket['number']) . '&k=' . rawurlencode($ticket['access_key']) . '&new=1', true, 303);
        finish_then(function () use ($ticket, $description) { notify_ticket_created($ticket, $description); });
        exit;
    }
}

view('top', ['title' => t('meta.support_title'), 'description' => t('meta.support_desc'), 'active' => 'helpdesk', 'path' => '/support.php', 'turnstile' => true]);
view('hero', ['heading' => t('support.title'), 'lead' => t('support.lead'), 'img' => 'arms']);
$p1 = (string)cfg('site.phone_primary');
?>
<section class="page">
  <div class="wrap layout-form">
    <form class="form-card" method="post" action="<?= e(url('/support.php')) ?>" novalidate data-once>
      <?= csrf_field() ?>
      <?= honeypot_field() ?>
      <?= form_error_summary($errors) ?>
      <div class="form-grid">
        <h2 class="form-section-title"><?= e(t('support.about_you')) ?></h2>
        <?= field('text', 'name', t('contact.name'), $old, $errors, ['required' => true, 'autocomplete' => 'name', 'max' => 80]) ?>
        <?= field('email', 'email', t('contact.email'), $old, $errors, ['required' => true, 'autocomplete' => 'email', 'max' => 254, 'hint' => t('support.email_hint')]) ?>
        <?= field('tel', 'phone', t('contact.phone'), $old, $errors, ['autocomplete' => 'tel', 'max' => 25]) ?>
        <?= field('text', 'company', t('contact.company'), $old, $errors, ['autocomplete' => 'organization', 'max' => 120]) ?>
        <?= field('radios', 'contact_pref', t('support.pref'), $old, $errors, ['required' => true, 'options' => tl('opt.pref'), 'class' => 'span-2']) ?>
        <h2 class="form-section-title"><?= e(t('support.problem')) ?></h2>
        <?= field('text', 'subject', t('support.subject'), $old, $errors, ['required' => true, 'max' => 120, 'placeholder' => t('support.subject_ph'), 'class' => 'span-2']) ?>
        <?= field('select', 'category', t('support.category'), $old, $errors, ['required' => true, 'options' => ['' => t('support.choose')] + tl('opt.category')]) ?>
        <?= field('select', 'device', t('support.device'), $old, $errors, ['options' => tl('opt.device')]) ?>
        <?= field('radios', 'priority', t('support.priority'), $old, $errors, ['required' => true, 'options' => tl('opt.priority'), 'class' => 'span-2']) ?>
        <?= field('textarea', 'description', t('support.description'), $old, $errors, ['required' => true, 'max' => 6000, 'rows' => 8, 'class' => 'span-2', 'hint' => t('support.description_hint')]) ?>
      </div>
      <?= turnstile_widget() ?>
      <div class="form-foot">
        <button class="btn" type="submit" data-loading="<?= e(t('support.creating')) ?>"><?= icon('ticket') ?><?= e(t('support.submit')) ?></button>
        <p class="muted"><?= e(t('support.agree')) ?> <a href="<?= e(url('/privacy.php')) ?>"><?= e(t('contact.privacy_link')) ?></a>.</p>
      </div>
    </form>
    <aside class="side">
      <h2><?= e(t('support.next')) ?></h2>
      <ol class="steps"><?php foreach (tl('support.steps') as [$h, $p]): ?><li><strong><?= e($h) ?></strong><?= e($p) ?></li><?php endforeach; ?></ol>
      <div class="urgent">
        <h2><?= e(t('support.urgent_t')) ?></h2>
        <p><?= e(t('support.urgent_d')) ?></p>
        <a href="<?= e(phone_href($p1)) ?>"><?= e($p1) ?></a>
      </div>
    </aside>
  </div>
</section>
<?php view('bottom'); ?>
