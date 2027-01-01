<?php
/** Command-line site check:  php app/tools/check.php */
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
$_SERVER['REMOTE_ADDR'] = '127.0.0.1';
require __DIR__ . '/../bootstrap.php';
require_once APP_DIR . '/lib/health.php';
foreach (health_checks() as $c) {
    printf("%-6s %-40s %s\n", strtoupper($c['status']), $c['name'], str_replace("\n", "\n" . str_repeat(' ', 48), $c['detail']));
}
