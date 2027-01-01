<?php
/**
 * Site check: open /admin/health.php
 * Allowed for signed-in staff, or with the setup_key from app/config.php (for before an account exists).
 */
require __DIR__ . '/../_init.php';
require_once APP_DIR . '/lib/health.php';
header('Cache-Control: no-store');

$admin = current_admin();
$setupKey = (string)cfg('security.setup_key', '');
$allowed = (bool)$admin;
$message = null;

// This page must work even when the database is down, so nothing here touches the database
// until the checks run (and the checks catch database errors themselves).
$keyError = null;
if (!$allowed && is_post() && $setupKey !== '') {
    require_csrf();
    $key = is_string($_POST['setup_key'] ?? null) ? $_POST['setup_key'] : '';
    $tries = (int)($_SESSION['health_tries'] ?? 0);
    if ($tries >= 10) {
        $keyError = 'Too many attempts. Close the browser and try again later.';
        usleep(500000);
    } elseif (hash_equals($setupKey, $key)) {
        $_SESSION['health_ok'] = time();
        unset($_SESSION['health_tries']);
    } else {
        $_SESSION['health_tries'] = $tries + 1;
        $keyError = 'That is not the setup_key from app/config.php.';
        usleep(500000);
    }
}
if (!$allowed && !empty($_SESSION['health_ok']) && time() - $_SESSION['health_ok'] < 1800) {
    $allowed = true;
}

if ($allowed && is_post() && post_text('action', 20) === 'testmail') {
    require_csrf();
    $to = (string)cfg('mail.staff_to');
    $ok = send_mail($to, 'Ralph Castillo website test email', email_html('Test email', 'If you can read this, the website can send email.'), email_text('Test email', 'If you can read this, the website can send email.'));
    $message = $ok ? ['success', "Test email sent to $to. Check the inbox (and spam)."] : ['error', 'Sending failed. See the error lines below (app/data/php-error.log).'];
}

view('admin-top', ['title' => 'Site check', 'admin' => $admin]);
?>
<h1 class="h2">Site check</h1>
<?php if (!$allowed): ?>
  <div class="auth-wrap">
    <form class="form-card" method="post" action="<?= e(url('/admin/health.php')) ?>">
      <?= csrf_field() ?>
      <p>Sign in as staff, or enter the <code>setup_key</code> from <code>app/config.php</code>.</p>
      <?php if ($keyError): ?><div class="alert alert-error" role="alert"><?= e($keyError) ?></div><?php endif; ?>
      <?php if ($setupKey === ''): ?><div class="alert alert-info">No <code>setup_key</code> is set in app/config.php yet. Add one (any long random text) to use this page before you have a staff account.</div><?php endif; ?>
      <div class="field"><label for="setup_key">Setup key</label><input id="setup_key" name="setup_key" type="password" autocomplete="off"></div>
      <button class="btn btn-primary" type="submit">Run check</button>
      <p class="muted"><a href="<?= e(url('/admin/')) ?>">Staff sign in</a></p>
    </form>
  </div>
<?php else: ?>
  <?php if ($message): ?><div class="alert alert-<?= e($message[0]) ?>"><?= e($message[1]) ?></div><?php endif; ?>
  <p class="muted">Anything marked <strong>FAIL</strong> stops forms or tickets from working. Fix those first.</p>
  <div class="table-wrap">
    <table class="admin-table">
      <thead><tr><th scope="col">Check</th><th scope="col">Result</th><th scope="col">Details</th></tr></thead>
      <tbody>
      <?php foreach (health_checks() as $c): ?>
        <tr>
          <td><?= e($c['name']) ?></td>
          <td><span class="badge <?= $c['status'] === 'ok' ? 'badge-resolved' : ($c['status'] === 'warn' ? 'badge-waiting' : 'badge-urgent') ?>"><?= strtoupper(e($c['status'])) ?></span></td>
          <td><span class="msg-body"><?= e($c['detail']) ?></span></td>
        </tr>
      <?php endforeach; ?>
      </tbody>
    </table>
  </div>
  <form method="post" action="<?= e(url('/admin/health.php')) ?>" class="form-foot">
    <?= csrf_field() ?>
    <input type="hidden" name="action" value="testmail">
    <button class="btn btn-primary" type="submit" data-loading="Sending..."><?= icon('mail') ?>Send a test email to <?= e(cfg('mail.staff_to')) ?></button>
  </form>
<?php endif; ?>
<?php view('admin-bottom'); ?>
