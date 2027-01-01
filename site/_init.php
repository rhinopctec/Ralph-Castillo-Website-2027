<?php
/**
 * Finds the private "app" folder and starts the site.
 * Preferred layout:   /home/you/app          (private, outside the web root)
 *                     /home/you/public_html  (this folder)
 * Fallback layout:    public_html/app  (only if your host can't place folders outside the web root;
 *                     the included .htaccess blocks web access to it)
 */
define('PUBLIC_DIR', __DIR__);
$candidates = [
    dirname(__DIR__) . '/app/bootstrap.php',
    __DIR__ . '/app/bootstrap.php',
];
foreach ($candidates as $bootstrap) {
    if (is_file($bootstrap)) {
        require $bootstrap;
        return;
    }
}
http_response_code(503);
echo 'Site setup incomplete: the app folder was not found.';
exit;
