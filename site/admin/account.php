<?php
require __DIR__ . '/../_init.php';
$admin = require_admin();

$errors = [];
if (is_post()) {
    require_csrf();
    $current = is_string($_POST['current'] ?? null) ? $_POST['current'] : '';
    $new = is_string($_POST['new'] ?? null) ? $_POST['new'] : '';
    $new2 = is_string($_POST['new2'] ?? null) ? $_POST['new2'] : '';

    $q = db()->prepare('SELECT password_hash FROM admins WHERE id = ?');
    $q->execute([$admin['id']]);
    $hash = (string)$q->fetchColumn();

    if (rate_limited('pwchange:' . $admin['id'], 10, 3600)) {
        $errors['current'] = 'Too many attempts. Try again later.';
    } elseif (!password_verify($current, $hash)) {
        $errors['current'] = 'Your current password is not correct.';
    } elseif ($problem = password_problem($new, $admin['username'])) {
        $errors['new'] = $problem;
    } elseif ($new !== $new2) {
        $errors['new2'] = 'The new passwords do not match.';
    }
    if (!$errors) {
        db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([hash_password($new), $admin['id']]);
        audit($admin['username'], 'password_changed');
        session_regenerate_id(true);
        flash('success', 'Password changed.');
        redirect('/admin/account.php');
    }
}

$logins = db()->prepare("SELECT action, ip, created_at FROM audit_log WHERE actor = ? AND action LIKE 'login%' ORDER BY id DESC LIMIT 10");
$logins->execute([$admin['username']]);

view('admin-top', ['title' => 'Account', 'admin' => $admin, 'active' => 'account']);
?>
<h1 class="h2">Your account</h1>
<p class="muted">Signed in as <strong><?= e($admin['username']) ?></strong>.</p>
<div class="admin-grid">
  <form class="form-card" method="post" action="<?= e(url('/admin/account.php')) ?>" novalidate>
    <?= csrf_field() ?>
    <h2 class="h3">Change password</h2>
    <?php foreach (['current' => ['Current password', 'current-password'], 'new' => ['New password (12+ characters)', 'new-password'], 'new2' => ['Repeat new password', 'new-password']] as $name => [$label, $ac]): ?>
    <div class="field<?= isset($errors[$name]) ? ' has-error' : '' ?>">
      <label for="f-<?= $name ?>"><?= e($label) ?></label>
      <input id="f-<?= $name ?>" name="<?= $name ?>" type="password" autocomplete="<?= $ac ?>" required>
      <?php if (isset($errors[$name])): ?><p class="field-error"><?= e($errors[$name]) ?></p><?php endif; ?>
    </div>
    <?php endforeach; ?>
    <div class="form-foot"><button class="btn btn-primary" type="submit">Update password</button></div>
  </form>
  <div class="card">
    <h2 class="h3">Recent sign-ins</h2>
    <div class="table-wrap">
      <table class="admin-table">
        <thead><tr><th scope="col">When</th><th scope="col">Event</th><th scope="col">IP</th></tr></thead>
        <tbody>
        <?php foreach ($logins as $l): ?>
          <tr><td><?= e(format_dt($l['created_at'])) ?></td><td><?= e(str_replace('_', ' ', $l['action'])) ?></td><td><?= e($l['ip']) ?></td></tr>
        <?php endforeach; ?>
        </tbody>
      </table>
    </div>
  </div>
</div>
<?php view('admin-bottom'); ?>
