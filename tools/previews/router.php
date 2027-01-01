<?php // the test server's stand-in for .htaccess
$p = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH); $d = $_SERVER['DOCUMENT_ROOT'];
if (preg_match('~^/(app(/|$)|_init\.php|\.)~', $p)) { http_response_code(403); exit('403'); }
if (is_dir($d.$p)) { $p = rtrim($p, '/') . '/index.php'; }
if (is_file($d.$p)) { if (!str_ends_with($p, '.php')) return false; $_SERVER['SCRIPT_NAME'] = $p; $_SERVER['SCRIPT_FILENAME'] = $d.$p; chdir(dirname($d.$p)); require $d.$p; return true; }
require $d.'/404.php';
