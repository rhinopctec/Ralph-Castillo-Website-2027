<?php /** Inner page banner. Variables: $heading, $lead, $img (cutout name in /img), $actions (HTML) */ ?>
<section class="poster poster-<?= e($img) ?>">
  <div class="wrap">
    <div class="poster-text">
      <h1><?= e($heading) ?></h1>
      <p class="lead"><?= e($lead) ?></p>
      <?= $actions ?? '' ?>
    </div>
    <img src="<?= e(url("/img/$img-lg.webp")) ?>" srcset="<?= e(url("/img/$img-520.webp")) ?> 520w, <?= e(url("/img/$img-lg.webp")) ?> 900w" sizes="(max-width: 900px) 45vw, 420px" alt="<?= e(t('ui.portrait')) ?>">
  </div>
</section>
