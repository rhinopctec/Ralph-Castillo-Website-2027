<?php
/**
 * One-time creation of the first staff account.
 * Works only while NO staff account exists AND app/config.php has a 'setup_key'.
 */
require __DIR__ . '/../_init.php';

$setupKey = (string)cfg('security.setup_key', '');
if (admin_count() > 0) {
    flash('info', 'Setup is already complete. Please sign in.');
    redirect('/admin/');
}

$errors = [];
$old = [];
if (is_post() && $setupKey !== '') {
    require_csrf();
    $old = ['username' => post_line('username', 40), 'display_name' => post_line('display_name', 60)];
    $key = is_string($_POST['setup_key'] ?? null) ? $_POST['setup_key'] : '';
    $pass = is_string($_POST['password'] ?? null) ? $_POST['password'] : '';
    $pass2 = is_string($_POST['password2'] ?? null) ? $_POST['password2'] : '';

    if (rate_limited('setup:' . client_ip(), 10, 3600)) {
        $errors['setup_key'] = 'Too many attempts. Try again later.';
    } elseif (!hash_equals($setupKey, $key)) {
        $errors['setup_key'] = 'The setup key is not correct.';
    }
    if (!preg_match('/^[A-Za-z0-9._-]{3,40}$/', $old['username'])) {
        $errors['username'] = 'Use 3-40 letters, numbers, dots, dashes or underscores.';
    }
    if ($old['display_name'] === '') {
        $errors['display_name'] = 'Enter the name customers will see on replies.';
    }
    if ($problem = password_problem($pass, $old['username'])) {
        $errors['password'] = $problem;
    } elseif ($pass !== $pass2) {
        $errors['password2'] = 'The passwords do not match.';
    }
    if (!$errors) {
        create_admin($old['username'], $old['display_name'], $pass);
        audit($old['username'], 'admin_created', 'first account via setup');
        flash('success', 'Account created. Now remove the setup_key from app/config.php, then sign in.');
        redirect('/admin/');
    }
}

view('admin-top', ['title' => 'Setup', 'admin' => null]);
?>
<div class="auth-wrap">
<?php if ($setupKey === ''): ?>
  <div class="form-card">
    <h1 class="h2">Setup is locked</h1>
    <p>To create the first staff account, add a long random <code>setup_key</code> in <code>app/config.php</code> (security section), then reload this page.</p>
  </div>
<?php else: ?>
  <form class="form-card" method="post" action="<?= e(url('/admin/setup.php')) ?>" novalidate>
    <?= csrf_field() ?>
    <div>
      <h1 class="h2">Create staff account</h1>
    </div>
    <?= form_error_summary($errors) ?>
    <div class="field<?= isset($errors['setup_key']) ? ' has-error' : '' ?>">
      <label for="f-setup_key">Setup key (from config.php)</label>
      <input id="f-setup_key" name="setup_key" type="password" autocomplete="off" required>
    </div>
    <?= field('text', 'username', 'Username', $old, $errors, ['required' => true, 'autocomplete' => 'username', 'max' => 40]) ?>
    <?= field('text', 'display_name', 'Your name (shown on replies)', $old, $errors, ['required' => true, 'max' => 60]) ?>
    <div class="field<?= isset($errors['password']) ? ' has-error' : '' ?>">
      <label for="f-password">Password <span class="optional">(12+ characters)</span></label>
      <input id="f-password" name="password" type="password" autocomplete="new-password" minlength="12" required>
      <?php if (isset($errors['password'])): ?><p class="field-error"><?= e($errors['password']) ?></p><?php endif; ?>
    </div>
    <div class="field<?= isset($errors['password2']) ? ' has-error' : '' ?>">
      <label for="f-password2">Repeat password</label>
      <input id="f-password2" name="password2" type="password" autocomplete="new-password" required>
      <?php if (isset($errors['password2'])): ?><p class="field-error"><?= e($errors['password2']) ?></p><?php endif; ?>
    </div>
    <button class="btn btn-primary btn-block" type="submit">Create account</button>
  </form>
<?php endif; ?>
</div>
<?php view('admin-bottom'); ?>
