<?php
require __DIR__ . '/../_init.php';
view('top', ['title' => t('meta.helpdesk_title'), 'description' => t('meta.helpdesk_desc'), 'active' => 'helpdesk', 'path' => '/helpdesk/']);
view('hero', ['heading' => t('helpdesk.title'), 'lead' => t('helpdesk.lead'), 'img' => 'laptop']);
$remote = (string)cfg('site.remote_support_url', '');
$doors = ['open' => url('/support.php'), 'status' => url('/helpdesk/status.php'), 'remote' => $remote !== '' ? $remote : url('/remote-support.php')];
?>
<section class="doors">
  <div class="wrap"><?php foreach ($doors as $key => $href): ?>
    <a href="<?= e($href) ?>"><strong><?= e(t("helpdesk.{$key}_t")) ?></strong><span><?= e(t("helpdesk.{$key}_d")) ?></span><?= icon('arrow') ?></a>
  <?php endforeach; ?></div>
</section>
<section class="page" id="self-help">
  <div class="wrap fixes">
    <div><h2><?= e(t('helpdesk.faq_title')) ?></h2><p class="lead"><?= e(t('helpdesk.faq_lead')) ?></p></div>
    <div>
      <label class="faq-search"><span class="sr-only"><?= e(t('helpdesk.faq_label')) ?></span><?= icon('search') ?><input type="search" id="faq-search" placeholder="<?= e(t('helpdesk.faq_search')) ?>"></label>
      <div class="faq">
        <?php foreach (tl('helpdesk.faq') as [$q, $steps]): ?>
        <details><summary><?= e($q) ?></summary><ol><?php foreach ($steps as $s): ?><li><?= e($s) ?></li><?php endforeach; ?></ol></details>
        <?php endforeach; ?>
        <p class="faq-empty"><a href="<?= e(url('/support.php')) ?>"><?= e(t('helpdesk.faq_empty')) ?></a></p>
      </div>
    </div>
  </div>
</section>
<?php view('bottom'); ?>
