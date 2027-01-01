<?php
require __DIR__ . '/_init.php';

$topics = tl('contact.topics');
$errors = [];
$asked = $_GET['topic'] ?? '';
$old = ['topic' => is_string($asked) && isset($topics[$asked]) ? $asked : 'role'];

if (is_post()) {
    require_csrf();
    $old = [
        'name' => post_line('name', 80), 'email' => post_line('email', 254), 'phone' => post_line('phone', 25), 'company' => post_line('company', 120),
        'topic' => post_choice('topic', $topics, 'role'), 'message' => post_text('message', 4000),
    ];
    if (honeypot_tripped()) {
        flash('success', t('contact.sent_plain'));
        redirect('/contact.php');
    }
    if ($old['name'] === '')             $errors['name'] = t('errors.name');
    if (!valid_email($old['email']))     $errors['email'] = t('errors.email');
    if (!valid_phone($old['phone']))     $errors['phone'] = t('errors.phone');
    if (mb_strlen($old['message']) < 10) $errors['message'] = t('errors.message');
    if (!$errors && !turnstile_passed()) $errors['turnstile'] = t('errors.turnstile');
    if (!$errors && rate_limited('contact:' . client_ip(), 5, 3600)) {
        $errors['rate'] = t('errors.rate_contact');
    }
    if (!$errors) {
        db()->prepare('INSERT INTO contact_messages (name, email, phone, company, topic, message, lang) VALUES (?, ?, ?, ?, ?, ?, ?)')
            ->execute([$old['name'], $old['email'], $old['phone'], $old['company'], $old['topic'], $old['message'], lang()]);
        $id = (int)db()->lastInsertId();
        $from = $old;
        $language = LANGS[lang()];
        flash('success', t('contact.sent', $old['name']));
        header('Location: ' . url('/contact.php'), true, 303);
        finish_then(function () use ($id, $from, $language) {
            with_lang('en', function () use ($id, $from, $language) {
                $topic = t('contact.topics.' . $from['topic']);
                $rows = ['From' => $from['name'], 'Email' => $from['email'], 'Phone' => $from['phone'] ?: '-', 'Company' => $from['company'] ?: '-',
                         'Topic' => $topic, 'Language' => $language, 'Message' => $from['message']];
                $intro = 'Reply to this email to answer ' . $from['name'] . ' directly.';
                $adminUrl = absolute_url('/admin/messages.php') . '#m' . $id;
                send_mail((string)cfg('mail.staff_to'), "Website message: $topic from {$from['name']}",
                    email_html('New website message', $intro, $rows, $adminUrl, 'Open in admin'),
                    email_text('New website message', $intro, $rows, $adminUrl), $from['email'], $from['name']);
            });
        });
        exit;
    }
}

view('top', ['title' => t('meta.contact_title'), 'description' => t('meta.contact_desc'), 'active' => 'contact', 'path' => '/contact.php', 'turnstile' => true]);
view('hero', ['heading' => t('contact.title'), 'lead' => t('contact.lead'), 'img' => 'wave']);
$p1 = (string)cfg('site.phone_primary');
$mail = (string)cfg('site.email_public');
?>
<section class="page">
  <div class="wrap layout-form">
    <form class="form-card" method="post" action="<?= e(url('/contact.php')) ?>" novalidate data-once>
      <?= csrf_field() ?>
      <?= honeypot_field() ?>
      <?= form_error_summary($errors) ?>
      <p class="muted"><?= e(t('contact.ticket_hint')) ?> <a href="<?= e(url('/support.php')) ?>"><?= e(t('contact.ticket_link')) ?></a></p>
      <div class="form-grid">
        <?= field('text', 'name', t('contact.name'), $old, $errors, ['required' => true, 'autocomplete' => 'name', 'max' => 80]) ?>
        <?= field('email', 'email', t('contact.email'), $old, $errors, ['required' => true, 'autocomplete' => 'email', 'max' => 254]) ?>
        <?= field('tel', 'phone', t('contact.phone'), $old, $errors, ['autocomplete' => 'tel', 'max' => 25]) ?>
        <?= field('text', 'company', t('contact.company'), $old, $errors, ['autocomplete' => 'organization', 'max' => 120]) ?>
        <?= field('select', 'topic', t('contact.topic'), $old, $errors, ['required' => true, 'options' => $topics, 'class' => 'span-2']) ?>
        <?= field('textarea', 'message', t('contact.message'), $old, $errors, ['required' => true, 'max' => 4000, 'rows' => 7, 'class' => 'span-2']) ?>
      </div>
      <?= turnstile_widget() ?>
      <div class="form-foot">
        <button class="btn" type="submit" data-loading="<?= e(t('ui.sending')) ?>"><?= icon('mail') ?><?= e(t('contact.send')) ?></button>
        <p class="muted"><?= e(t('contact.privacy')) ?> <a href="<?= e(url('/privacy.php')) ?>"><?= e(t('contact.privacy_link')) ?></a>.</p>
      </div>
    </form>
    <aside class="side">
      <h2><?= e(t('contact.direct')) ?></h2>
      <ul class="direct">
        <li><a href="<?= e(phone_href($p1)) ?>"><?= e($p1) ?></a></li>
        <li><a href="mailto:<?= e($mail) ?>"><?= e($mail) ?></a></li>
        <li><a href="<?= e(cfg('site.linkedin')) ?>" target="_blank" rel="noopener"><?= e(t('contact.linkedin')) ?></a></li>
        <li><a href="<?= e(url('/Ralph_Castillo_Resume.pdf')) ?>" download><?= e(t('contact.resume')) ?></a></li>
        <li><a href="<?= e(url('/Ralph_Castillo.vcf')) ?>" download><?= e(t('contact.card')) ?></a></li>
      </ul>
    </aside>
  </div>
</section>
<?php view('bottom'); ?>
