<?php
/** The chat button and window, on every public page. It stays hidden without JavaScript. */
if (!chat_enabled()) {
    return;
}
$face = url('/img/face.webp');
?>
<div class="chat no-print" data-chat="<?= e(json_encode(chat_data(), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?>" hidden>
  <button class="chat-open" type="button" aria-expanded="false" aria-controls="chat-panel"><img src="<?= e($face) ?>" alt="" width="56" height="56"><span><?= e(t('chat.open')) ?></span></button>
  <section class="chat-panel" id="chat-panel" role="dialog" aria-label="<?= e(t('chat.title')) ?>" hidden>
    <header class="chat-head">
      <img src="<?= e($face) ?>" alt="" width="56" height="56">
      <div><strong><?= e(t('chat.name')) ?></strong><span><?= e(t('chat.sub')) ?></span></div>
      <button class="chat-icon" type="button" data-chat-reset><?= e(t('chat.reset')) ?></button>
      <button class="chat-icon chat-close" type="button" aria-label="<?= e(t('chat.close')) ?>"><?= icon('close') ?></button>
    </header>
    <div class="chat-log" role="log" aria-live="polite" tabindex="0" aria-label="<?= e(t('chat.log')) ?>"></div>
    <div class="chat-chips">
      <?php foreach (tl('chat.chips') as $chip): ?><button type="button"><?= e($chip) ?></button><?php endforeach; ?>
    </div>
    <form class="chat-form" novalidate>
      <?= csrf_field() ?>
      <label class="sr-only" for="chat-q"><?= e(t('chat.label')) ?></label>
      <input type="text" id="chat-q" name="q" maxlength="500" autocomplete="off" placeholder="<?= e(t('chat.placeholder')) ?>">
      <button type="submit" aria-label="<?= e(t('chat.send')) ?>"><?= icon('arrow') ?></button>
    </form>
    <p class="chat-note"><?= e(t(chat_ai_enabled() ? 'chat.note_ai' : 'chat.note')) ?> <a href="<?= e(url('/privacy.php#chat')) ?>"><?= e(t('footer.privacy')) ?></a></p>
  </section>
</div>
