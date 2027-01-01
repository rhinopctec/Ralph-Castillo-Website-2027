<?php
/**
 * Staff Dashboard: the staff tools (link directory, shift report, notes, asset
 * inventory, runbooks, change log, cybersecurity tools, triage, licenses, ...) inside the
 * staff area. Protected by the website's staff sign-in; the old browser-only login is gone.
 *
 * Tool data is saved in this browser (localStorage), exactly as before. Use "Backup data"
 * to export it, and "Restore data" on another computer.
 */
require __DIR__ . '/../_init.php';
$admin = require_admin();

// The tools run as self-contained pages inside this one and use inline scripts and styles,
// so this page (staff only) gets its own, slightly wider policy. No outside sources are allowed.
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
    . "img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self' blob: data:; "
    . "form-action 'self'; base-uri 'self'; frame-ancestors 'none'; object-src 'none'");

// HelpDesk numbers for the Overview
$stats = ['new' => 0, 'open' => 0, 'waiting' => 0, 'urgent' => 0, 'messages' => 0];
$recent = [];
try {
    foreach (db()->query("SELECT status, COUNT(*) AS n FROM tickets GROUP BY status") as $row) {
        $stats[$row['status']] = (int)$row['n'];
    }
    $stats['urgent'] = (int)db()->query("SELECT COUNT(*) FROM tickets WHERE priority IN ('urgent','high') AND status IN ('new','open','waiting')")->fetchColumn();
    $stats['messages'] = (int)db()->query('SELECT COUNT(*) FROM contact_messages WHERE handled = 0')->fetchColumn();
    $recent = db()->query("SELECT id, number, subject, name, priority, status, updated_at FROM tickets
                           WHERE status IN ('new','open','waiting')
                           ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END, updated_at DESC
                           LIMIT 5")->fetchAll();
} catch (Throwable $e) {
    error_log('Ralph Castillo dashboard stats: ' . $e->getMessage());
}

$hour = (int)date('G');
$greeting = $hour < 12 ? 'Good morning' : ($hour < 18 ? 'Good afternoon' : 'Good evening');
$firstName = explode(' ', trim($admin['name']))[0];

$tabs = [
    'frame-overview' => 'Overview', 'frame-links' => 'IT Link Directory', 'frame-shift' => 'IT Shift Report',
    'frame-notes' => "Technician's Notes", 'frame-assets' => 'Asset Inventory', 'frame-runbooks' => 'Troubleshooting Runbooks',
    'frame-changelog' => 'Change Log', 'frame-ircc' => 'IR Command Center', 'frame-eha' => 'Email Header Appliance',
    'frame-cybersec' => 'Cybersecurity Tools', 'frame-quarantine' => 'Quarantine Triage',
    'frame-ticket-triage' => 'Ticket Triage', 'frame-client-directory' => 'Client Directory', 'frame-subnet-calc' => 'Subnet Calculator',
    'frame-licenses' => 'License Tracker', 'frame-maintenance' => 'Maintenance Windows', 'frame-cheatsheet' => 'Command Cheat Sheet',
    'frame-onboarding' => 'Onboarding/Offboarding', 'frame-backup-log' => 'Backup Verification', 'frame-postmortem' => 'Postmortem Generator',
    'frame-health-scorecard' => 'Health Scorecard',
];

// These two are full pages served by admin/tool.php; the others are built in the browser.
$pageTools = ['frame-ircc' => url('/admin/tool.php?t=ircc'), 'frame-eha' => url('/admin/tool.php?t=eha')];

view('admin-top', [
    'title' => 'Staff Dashboard',
    'admin' => $admin,
    'active' => 'dashboard',
    'bodyClass' => 'admin admin-dash',
    'mainClass' => 'dash',
    'extraCss' => ['css/dashboard.css'],
]);
?>
<div class="dash-toolbar">
  <div class="dash-title">
    <h1>Dashboard</h1>
  </div>
  <div class="dash-actions">
    <button class="dash-btn" id="exportBtn" type="button"><?= icon('printer') ?>Export / Print</button>
    <button class="dash-btn" id="backupBtn" type="button"><?= icon('database') ?>Backup data</button>
    <button class="dash-btn" id="restoreBtn" type="button"><?= icon('inbox') ?>Restore data</button>
    <input type="file" id="restoreFileInput" accept="application/json" hidden>
  </div>
</div>

<nav class="shell-tabs" aria-label="Dashboard tools">
  <?php foreach ($tabs as $target => $label): ?>
  <button class="tab-btn" type="button" data-target="<?= e($target) ?>"><?= e($label) ?></button>
  <?php endforeach; ?>
</nav>

<div class="frame-wrap">
  <div id="frame-overview" class="app-frame">

    <section class="dash-hero">
      <div class="dash-hero-text">
        <h2 class="h1"><?= e($greeting) ?>, <span class="accent"><?= e($firstName) ?></span></h2>
        <p class="lead">Here's what needs attention today. Your help desk queue is live; the tools below save in this browser.</p>
        <div class="btn-row">
          <a class="btn btn-primary btn-sm" href="<?= e(url('/admin/tickets.php')) ?>"><?= icon('ticket') ?>Open tickets</a>
          <a class="btn btn-ghost btn-sm" href="<?= e(url('/admin/messages.php')) ?>"><?= icon('inbox') ?>Messages</a>
          <a class="btn btn-ghost btn-sm" href="<?= e(url('/')) ?>" target="_blank" rel="noopener"><?= icon('monitor') ?>View website</a>
        </div>
      </div>
      <img class="dash-hero-art" src="<?= e(url('/img/laptop-520.webp')) ?>" alt="" width="520" height="730">
    </section>

    <section class="dash-section" aria-labelledby="hd-title">
      <div class="dash-section-head">
        <h2 id="hd-title">Help desk</h2>
        <a class="link-arrow" href="<?= e(url('/admin/tickets.php')) ?>">All tickets <?= icon('arrow') ?></a>
      </div>
      <div class="hd-stats">
        <a class="hd-stat" href="<?= e(url('/admin/tickets.php?status=new')) ?>"><span class="n"><?= (int)$stats['new'] ?></span><span class="l">New tickets</span></a>
        <a class="hd-stat" href="<?= e(url('/admin/tickets.php?status=open')) ?>"><span class="n"><?= (int)$stats['open'] ?></span><span class="l">In progress</span></a>
        <a class="hd-stat" href="<?= e(url('/admin/tickets.php?status=waiting')) ?>"><span class="n"><?= (int)$stats['waiting'] ?></span><span class="l">Waiting on customer</span></a>
        <a class="hd-stat<?= $stats['urgent'] ? ' flag' : '' ?>" href="<?= e(url('/admin/tickets.php')) ?>"><span class="n"><?= (int)$stats['urgent'] ?></span><span class="l">High / urgent</span></a>
        <a class="hd-stat<?= $stats['messages'] ? ' flag' : '' ?>" href="<?= e(url('/admin/messages.php')) ?>"><span class="n"><?= (int)$stats['messages'] ?></span><span class="l">Unread messages</span></a>
      </div>
      <div class="ov-card">
        <h3 class="ov-card-title">Queue <span class="muted">(most urgent first)</span></h3>
        <?php if (!$recent): ?>
          <div class="ov-empty">No open tickets. Nice work.</div>
        <?php else: foreach ($recent as $t): ?>
          <a class="ov-row ov-link" href="<?= e(url('/admin/ticket.php?id=' . (int)$t['id'])) ?>">
            <div><div class="ov-title"><?= e($t['subject']) ?></div><div class="ov-sub"><?= e($t['number']) ?> &middot; <?= e($t['name']) ?> &middot; <?= e(format_dt($t['updated_at'])) ?></div></div>
            <span class="badge badge-<?= e($t['priority']) ?>"><?= e(ucfirst($t['priority'])) ?></span>
          </a>
        <?php endforeach; endif; ?>
      </div>
    </section>

    <section class="dash-section" aria-labelledby="sec-title">
      <div class="dash-section-head"><h2 id="sec-title">Incident response &amp; email security</h2></div>
      <div class="sec-grid">
        <button class="sec-tile" type="button" data-jump="frame-ircc">
          <span class="sec-icon"><?= icon('shield') ?></span>
          <span class="sec-text"><strong>IR Command Center</strong><span>Run an incident case: hosts, findings, IOCs, evidence, NIST playbook and the client report.</span>
            <span class="sec-case" id="ovIrcc">No case opened in this browser yet.</span></span>
        </button>
        <button class="sec-tile" type="button" data-jump="frame-eha">
          <span class="sec-icon"><?= icon('mail') ?></span>
          <span class="sec-text"><strong>Email Header Appliance</strong><span>Check who really sent an email: SPF, DKIM, DMARC, look-alike domains, links, attachments and QR codes.</span>
            <span class="sec-case" id="ovEha">Results can be sent straight into the IR Command Center.</span></span>
        </button>
      </div>
    </section>

    <section class="dash-section" aria-labelledby="ql-title">
      <div class="dash-section-head"><h2 id="ql-title">Quick launch</h2><button class="link-arrow" type="button" data-jump="frame-links">Edit in Link Directory <?= icon('arrow') ?></button></div>
      <div class="ql-grid" id="ovQuick"><div class="ov-empty">Pin links in the IT Link Directory (star icon) and they appear here.</div></div>
    </section>

    <section class="dash-section" aria-labelledby="ops-title">
      <div class="dash-section-head">
        <h2 id="ops-title">Operations</h2>
        <span class="ov-updated muted" id="ovUpdated"></span>
      </div>
      <div class="ov-stats" id="ovStats"></div>
      <div class="ov-grid">
        <div class="ov-card"><h3 class="ov-card-title">Priority tickets (triage tool)<button type="button" data-jump="frame-ticket-triage">Open tool &rarr;</button></h3><div id="ovTickets"></div></div>
        <div class="ov-card"><h3 class="ov-card-title">Licenses &amp; renewals<button type="button" data-jump="frame-licenses">Open tool &rarr;</button></h3><div id="ovLicenses"></div></div>
        <div class="ov-card"><h3 class="ov-card-title">Maintenance windows<button type="button" data-jump="frame-maintenance">Open tool &rarr;</button></h3><div id="ovMaintenance"></div></div>
        <div class="ov-card"><h3 class="ov-card-title">Client health<button type="button" data-jump="frame-health-scorecard">Open tool &rarr;</button></h3><div id="ovHealth"></div></div>
        <div class="ov-card"><h3 class="ov-card-title">Backup verification<button type="button" data-jump="frame-backup-log">Open tool &rarr;</button></h3><div id="ovBackups"></div></div>
        <div class="ov-card"><h3 class="ov-card-title">Recent changes<button type="button" data-jump="frame-changelog">Open tool &rarr;</button></h3><div id="ovChangelog"></div></div>
      </div>
    </section>

    <section class="dash-section dash-site" aria-labelledby="site-title">
      <div>
        <h2 id="site-title">Website &amp; staff tools</h2>
        <ul class="site-links">
          <li><a href="<?= e(url('/')) ?>" target="_blank" rel="noopener"><?= icon('monitor') ?>Home page</a></li>
          <li><a href="<?= e(url('/helpdesk/')) ?>" target="_blank" rel="noopener"><?= icon('headset') ?>Help desk (customer view)</a></li>
          <li><a href="<?= e(url('/support.php')) ?>" target="_blank" rel="noopener"><?= icon('ticket') ?>Support request form</a></li>
          <li><a href="<?= e(url('/remote-support.php')) ?>" target="_blank" rel="noopener"><?= icon('remote') ?>Remote support downloads</a></li>
          <li><a href="<?= e(url('/contact.php')) ?>" target="_blank" rel="noopener"><?= icon('mail') ?>Contact form</a></li>
          <li><a href="<?= e(url('/admin/health.php')) ?>"><?= icon('shield') ?>Site check</a></li>
          <li><a href="<?= e(url('/admin/account.php')) ?>"><?= icon('user') ?>My account</a></li>
        </ul>
        <p class="muted small">Dashboard tool data is stored in this browser. Use <strong>Backup data</strong> regularly, and <strong>Restore data</strong> to move it to another computer.</p>
      </div>
    </section>
  </div>
  <?php foreach (array_slice($tabs, 1, null, true) as $target => $label): ?>
  <iframe id="<?= e($target) ?>" class="app-frame" title="<?= e($label) ?>"<?= isset($pageTools[$target]) ? ' src="' . e($pageTools[$target]) . '"' : '' ?>></iframe>
  <?php endforeach; ?>
</div>

<div class="boot-note" id="bootNote" role="status">Restored last tab</div>

<div class="export-overlay" id="exportOverlay">
  <div class="export-modal" role="dialog" aria-modal="true" aria-labelledby="exportTitle">
    <div class="export-modal-head">
      <h3 id="exportTitle">Export / print report</h3>
      <button class="export-modal-x" id="closeExportModal" type="button" aria-label="Close">&times;</button>
    </div>
    <div class="export-modal-body">
      <p class="export-hint">Choose what to include, then copy it as plain text or open a printable report (Print &rarr; Save as PDF for a PDF file).</p>
      <div class="export-check-grid" id="exportCheckGrid"></div>
    </div>
    <div class="export-modal-foot">
      <button class="dash-btn" id="exportCopyBtn" type="button">Copy as text</button>
      <button class="btn btn-primary btn-sm" id="exportPrintBtn" type="button">Print / Save as PDF</button>
    </div>
  </div>
</div>

<script data-font-base="<?= e(url('/fonts/')) ?>">
<?php
readfile(APP_DIR . '/views/dashboard/theme.js');
echo "\n";
echo str_replace('__RPT_LOGO_URL__', addslashes(url('/img/face.png')), file_get_contents(APP_DIR . '/views/dashboard/app.js'));
?>
</script>
<script src="<?= e(asset('js/dashboard.js')) ?>"></script>
<?php view('admin-bottom'); ?>
