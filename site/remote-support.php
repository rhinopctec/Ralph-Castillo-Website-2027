<?php
require __DIR__ . '/_init.php';
view('top', ['title' => t('meta.remote_title'), 'description' => t('meta.remote_desc'), 'active' => 'helpdesk', 'path' => '/remote-support.php']);
$remote = (string)cfg('site.remote_support_url', '');
$p1 = (string)cfg('site.phone_primary');
view('hero', ['heading' => t('remote.title'), 'lead' => t('remote.lead'), 'img' => 'thumbs',
    'actions' => '<p class="acts"><a class="btn" href="#apps">' . e(t('remote.see')) . '</a> <a class="btn line" href="' . e(phone_href($p1)) . '">' . e($p1) . '</a></p>']);
/* Links open each maker's own download page, so people always get the genuine version. */
$tools = [
    'anydesk'     => ['AnyDesk', 'https://anydesk.com/en/downloads', 'anydesk.com'],
    'anyviewer'   => ['AnyViewer', 'https://www.anyviewer.com/download.html', 'anyviewer.com'],
    'ultraviewer' => ['UltraViewer', 'https://www.ultraviewer.net/en/download.html', 'ultraviewer.net'],
    'teamviewer'  => ['TeamViewer', 'https://www.teamviewer.com/downloads', 'teamviewer.com'],
];
?>
<section class="page" id="apps">
  <div class="wrap fixes">
    <div><h2><?= e(t('remote.dl_title')) ?></h2><p class="lead"><?= e(t('remote.dl_lead')) ?></p></div>
    <ul class="apps">
      <?php if ($remote !== ''): ?><li><h3><?= e(t('remote.own')) ?></h3><p><?= e(t('remote.own_d')) ?></p><a class="btn" href="<?= e($remote) ?>" rel="noopener"><?= e(t('helpdesk.remote_start')) ?></a></li><?php endif; ?>
      <?php foreach ($tools as $key => [$name, $href, $site]): ?>
      <li><h3><?= e($name) ?></h3><p><?= e(t('remote.tools.' . $key)) ?></p><a href="<?= e($href) ?>" target="_blank" rel="noopener noreferrer"><?= e(t('remote.from', $site)) ?></a></li>
      <?php endforeach; ?>
      <li class="small"><?= e(t('remote.note')) ?></li>
    </ul>
  </div>
</section>
<section class="warn">
  <div class="wrap">
    <h2><?= e(t('remote.safe')) ?></h2>
    <ul><?php foreach (tl('remote.safe_list') as $s): ?><li><?= e($s) ?></li><?php endforeach; ?></ul>
  </div>
</section>
<?php view('bottom'); ?>
