<?php
/** Staff area header. Variables: $title, $admin (array|null), $active */
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex, nofollow');
$active = $active ?? '';
$openCount = 0;
$newMsgs = 0;
if (!empty($admin)) {
    try {
        $openCount = (int)db()->query("SELECT COUNT(*) FROM tickets WHERE status IN ('new','open')")->fetchColumn();
        $newMsgs = (int)db()->query('SELECT COUNT(*) FROM contact_messages WHERE handled = 0')->fetchColumn();
    } catch (Throwable $e) {
        // database problem: the page still renders (the site check page shows the reason)
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<title><?= e($title ?? 'Staff') ?> | Ralph Castillo Admin</title>
<link rel="icon" type="image/png" href="<?= e(url('/img/favicon.png')) ?>">
<link rel="stylesheet" href="<?= e(asset('style.css')) ?>">
<link rel="stylesheet" href="<?= e(asset('css/site.css')) ?>">
<link rel="stylesheet" href="<?= e(asset('css/admin.css')) ?>">
<?php foreach (($extraCss ?? []) as $css): ?><link rel="stylesheet" href="<?= e(asset($css)) ?>">
<?php endforeach; ?>
<script src="<?= e(asset('js/site.js')) ?>" defer></script>
</head>
<body class="<?= e($bodyClass ?? 'admin') ?>">
<a class="skip-link" href="#main">Skip to content</a>
<header class="admin-bar">
  <div class="admin-bar-inner">
    <a class="brand" href="<?= e(url('/admin/tickets.php')) ?>">
      <img class="brand-logo" src="<?= e(url('/img/face.png')) ?>" alt="" width="40" height="40">
      <span class="wordmark">Ralph Castillo</span><span class="admin-tag">Admin</span>
    </a>
    <?php if (!empty($admin)): ?>
    <nav class="admin-nav" aria-label="Staff">
      <a href="<?= e(url('/admin/dashboard.php')) ?>"<?= $active === 'dashboard' ? ' aria-current="page"' : '' ?>><?= icon('gauge') ?>Dashboard</a>
      <a href="<?= e(url('/admin/tickets.php')) ?>"<?= $active === 'tickets' ? ' aria-current="page"' : '' ?>><?= icon('ticket') ?>Tickets<?php if ($openCount): ?><span class="count"><?= $openCount ?></span><?php endif; ?></a>
      <a href="<?= e(url('/admin/messages.php')) ?>"<?= $active === 'messages' ? ' aria-current="page"' : '' ?>><?= icon('inbox') ?>Messages<?php if ($newMsgs): ?><span class="count"><?= $newMsgs ?></span><?php endif; ?></a>
      <a href="<?= e(url('/admin/account.php')) ?>"<?= $active === 'account' ? ' aria-current="page"' : '' ?>><?= icon('user') ?><?= e($admin['name']) ?></a>
      <form method="post" action="<?= e(url('/admin/logout.php')) ?>">
        <?= csrf_field() ?>
        <button type="submit" class="admin-logout"><?= icon('logout') ?>Sign out</button>
      </form>
    </nav>
    <?php endif; ?>
  </div>
</header>
<main id="main" class="<?= e($mainClass ?? 'admin-main') ?>">
<?php foreach (take_flashes() as $f): ?>
  <div class="alert alert-<?= e($f['type']) ?>" role="status"><?= e($f['message']) ?></div>
<?php endforeach; ?>
