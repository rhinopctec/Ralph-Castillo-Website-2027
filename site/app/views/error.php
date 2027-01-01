<?php view('top', ['title' => $title ?? t('errors.generic_title'), 'noindex' => true]); ?>
<section class="oops">
  <img src="<?= e(url('/img/hunt-960.webp')) ?>" alt="" width="960" height="1280">
  <div>
    <h1><?= e($title ?? t('errors.generic_title')) ?></h1>
    <p class="lead"><?= e($message ?? t('errors.generic', (string)cfg('site.phone_primary'))) ?></p>
    <p class="acts"><a class="btn" href="<?= e(url('/')) ?>"><?= e(t('ui.back_home')) ?></a> <a class="btn line" href="<?= e(url('/helpdesk/')) ?>"><?= e(t('nav.helpdesk')) ?></a></p>
  </div>
</section>
<?php view('bottom'); ?>
