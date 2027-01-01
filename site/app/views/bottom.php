</main>

<footer><div class="wrap">
  <p><?= e(t('footer.line')) ?></p>
  <nav class="foot" aria-label="<?= e(t('nav.helpdesk')) ?>">
    <a href="<?= e(url('/support.php')) ?>"><?= e(t('footer.request')) ?></a>
    <a href="<?= e(url('/helpdesk/status.php')) ?>"><?= e(t('footer.status')) ?></a>
    <a href="<?= e(url('/remote-support.php')) ?>"><?= e(t('footer.remote')) ?></a>
    <a href="<?= e(url('/privacy.php')) ?>"><?= e(t('footer.privacy')) ?></a>
  </nav>
</div></footer>
<?php view('chat'); ?>
</body>
</html>
