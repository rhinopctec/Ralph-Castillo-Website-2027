<?php
require __DIR__ . '/../_init.php';

if (admin_count() === 0) {
    redirect('/admin/setup.php');
}
if (current_admin()) {
    redirect('/admin/tickets.php');
}

$error = null;
$username = '';
if (is_post()) {
    require_csrf();
    $username = post_line('username', 60);
    $password = is_string($_POST['password'] ?? null) ? substr($_POST['password'], 0, 200) : '';
    $error = admin_login($username, $password);
    if ($error === null) {
        redirect('/admin/tickets.php');
    }
}

view('admin-top', ['title' => 'Sign in', 'admin' => null]);
?>
<div class="auth-wrap">
  <form class="form-card" method="post" action="<?= e(url('/admin/')) ?>" novalidate>
    <?= csrf_field() ?>
    <div>
      <h1 class="h2">Sign in</h1>
    </div>
    <?php if ($error): ?><div class="alert alert-error" role="alert"><?= e($error) ?></div><?php endif; ?>
    <div class="field">
      <label for="username">Username</label>
      <input id="username" name="username" type="text" autocomplete="username" required value="<?= e($username) ?>" autofocus>
    </div>
    <div class="field">
      <label for="password">Password</label>
      <input id="password" name="password" type="password" autocomplete="current-password" required>
    </div>
    <button class="btn btn-primary btn-block" type="submit"><?= icon('lock') ?>Sign in</button>
  </form>
</div>
<?php view('admin-bottom'); ?>
