<?php
require __DIR__ . '/_init.php';
view('top', ['title' => t('meta.privacy_title'), 'description' => t('meta.privacy_desc'), 'path' => '/privacy.php']);
?>
<section class="page"><div class="wrap narrow">
  <h1><?= e(t('privacy.title')) ?></h1>
  <div class="prose">
    <?php foreach (tl('privacy.sections') as [$h, $p]): ?><h2><?= e($h) ?></h2><p><?= e(str_replace('%s', (string)cfg('site.email_public'), $p)) ?></p><?php endforeach; ?>
    <?php if (chat_enabled()): $chat = tl('chat.privacy'); ?><h2 id="chat"><?= e($chat[0]) ?></h2><p><?= e($chat[chat_ai_enabled() ? 2 : 1]) ?></p><?php endif; ?>
  </div>
</div></section>
<?php view('bottom'); ?>
