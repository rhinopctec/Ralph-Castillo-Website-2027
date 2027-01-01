<?php
/**
 * Serves the larger security tools that run inside the Staff Dashboard tabs:
 *   ?t=ircc  IR Command Center
 *   ?t=eha   Email Header Appliance
 * Staff sign-in required. The tool files live outside the web root in app/views/dashboard/tools/.
 */
require __DIR__ . '/../_init.php';
require_admin();

$tools = ['ircc' => 'ircc.html', 'eha' => 'eha.html'];
$t = is_string($_GET['t'] ?? null) ? $_GET['t'] : '';
if (!isset($tools[$t])) {
    http_response_code(404);
    exit('Unknown tool');
}

// The tools are single files with inline scripts and styles. They may only be shown inside this site.
// The Email Header Appliance's optional "live domain checks" read public DNS (Cloudflare) and the domain
// registry (RDAP, which redirects to each registry's own server), so it may connect to any https address.
$connect = $t === 'eha' ? "'self' https:" : "'self'";
header("Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; "
    . "img-src 'self' data: blob:; font-src 'self' data:; connect-src $connect; frame-src 'none'; "
    . "form-action 'self'; base-uri 'self'; frame-ancestors 'self'; object-src 'none'");
header('X-Frame-Options: SAMEORIGIN');
header('Content-Type: text/html; charset=utf-8');

$site = (array)cfg('site', []);
$web = preg_replace('#^https?://#i', '', rtrim((string)($site['url'] ?? ''), '/'));
$js = fn($v) => json_encode((string)$v, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);

echo strtr(file_get_contents(APP_DIR . '/views/dashboard/tools/' . $tools[$t]), [
    '__RPT_EMAIL__' => $js($site['email_support'] ?? ''),
    '__RPT_PHONE__' => $js($site['phone_primary'] ?? ''),
    '__RPT_WEB__'   => $js($web),
    '__RPT_FONTS__' => url('/fonts/'),
]);
