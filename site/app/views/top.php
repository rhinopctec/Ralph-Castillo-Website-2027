<?php
/** Page header. Variables: $title, $description, $active (nav key), $path (canonical), $noindex, $turnstile */
$title       = ($title ?? 'Ralph Castillo') . ' | Ralph Castillo';
$description = $description ?? t('meta.default');
$active      = $active ?? '';
$path        = $path ?? null;
$links = '';
foreach (['projects' => '/#projects', 'work' => '/#work', 'skills' => '/#skills', 'certifications' => '/#certifications', 'helpdesk' => '/helpdesk/', 'contact' => '/contact.php'] as $key => $href) {
    $links .= '<a href="' . e(url($href)) . '"' . ($active === $key ? ' aria-current="page"' : '') . '>' . e(t('nav.' . $key)) . '</a>';
}
$other = lang() === 'es' ? 'en' : 'es';
$links .= '<a class="lang" href="' . e(lang_url($other)) . '" lang="' . $other . '" hreflang="' . $other . '">' . e(LANGS[$other]) . '</a>';
?>
<!DOCTYPE html>
<html lang="<?= e(lang()) ?>">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title><?= e($title) ?></title>
<meta name="description" content="<?= e($description) ?>">
<?php if (!empty($noindex)): ?>
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<?php endif; ?>
<?php if ($path !== null): ?>
<link rel="canonical" href="<?= e(localized_url($path, lang())) ?>">
<?php foreach (LANGS as $code => $name): ?>
<link rel="alternate" hreflang="<?= e($code) ?>" href="<?= e(localized_url($path, $code)) ?>">
<?php endforeach; ?>
<meta property="og:url" content="<?= e(localized_url($path, lang())) ?>">
<?php endif; ?>
<meta property="og:type" content="website">
<meta property="og:title" content="<?= e($title) ?>">
<meta property="og:description" content="<?= e($description) ?>">
<meta property="og:image" content="<?= e(absolute_url('/img/og.jpg')) ?>">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#39C6E0">
<link rel="icon" type="image/png" href="<?= e(url('/img/favicon.png')) ?>">
<link rel="preload" as="font" type="font/woff2" href="<?= e(url('/fonts/redhat-display.woff2')) ?>" crossorigin>
<link rel="stylesheet" href="<?= e(asset('style.css')) ?>">
<link rel="stylesheet" href="<?= e(asset('css/site.css')) ?>">
<link rel="stylesheet" href="<?= e(asset('css/chat.css')) ?>">
<script src="<?= e(asset('js/site.js')) ?>" defer></script>
<?php if (!empty($turnstile) && turnstile_enabled()): ?>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<?php endif; ?>
</head>
<body class="site" data-chars="<?= e(t('ui.chars')) ?>" data-copied="<?= e(t('ui.copied')) ?>">
<a class="skip" href="#main"><?= e(t('nav.skip')) ?></a>

<header class="bar">
  <a class="brand" href="<?= e(url('/')) ?>">Ralph Castillo</a>
  <nav class="links" aria-label="<?= e(t('nav.main')) ?>"><?= $links ?></nav>
  <details class="menu">
    <summary><?= e(t('nav.menu')) ?></summary>
    <nav aria-label="<?= e(t('nav.menu')) ?>"><?= $links ?></nav>
  </details>
</header>

<main id="main">
<?php foreach (take_flashes() as $f): ?>
  <div class="wrap"><div class="alert alert-<?= e($f['type']) ?>" role="status"><?= e($f['message']) ?></div></div>
<?php endforeach; ?>
