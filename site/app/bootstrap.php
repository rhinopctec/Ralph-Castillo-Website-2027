<?php
/**
 * Ralph Castillo - application bootstrap.
 * Every public page loads this through public_html/_init.php.
 */
declare(strict_types=1);

define('APP_DIR', __DIR__);
define('DATA_DIR', __DIR__ . '/data');

// ---------------------------------------------------------------- errors: log, never show
error_reporting(E_ALL);
ini_set('display_errors', '0');
ini_set('log_errors', '1');
if (is_dir(DATA_DIR) && is_writable(DATA_DIR)) {
    ini_set('error_log', DATA_DIR . '/php-error.log');
}

// ---------------------------------------------------------------- config
if (!is_readable(APP_DIR . '/config.php')) {
    http_response_code(503);
    echo 'Site not configured yet: copy app/config.sample.php to app/config.php.';
    exit;
}
$GLOBALS['CONFIG'] = require APP_DIR . '/config.php';

date_default_timezone_set(cfg('site.timezone', 'America/Chicago'));

require APP_DIR . '/lib/compat.php';
require APP_DIR . '/lib/helpers.php';
require APP_DIR . '/lib/i18n.php';
require APP_DIR . '/lib/db.php';
require APP_DIR . '/lib/security.php';
require APP_DIR . '/lib/mailer.php';
require APP_DIR . '/lib/tickets.php';
require APP_DIR . '/lib/auth.php';
require APP_DIR . '/lib/chat.php';

/** Read a config value with dot notation, e.g. cfg('mail.host'). */
function cfg(string $key, $default = null)
{
    $value = $GLOBALS['CONFIG'];
    foreach (explode('.', $key) as $part) {
        if (!is_array($value) || !array_key_exists($part, $value)) {
            return $default;
        }
        $value = $value[$part];
    }
    return $value;
}

if (PHP_SAPI !== 'cli') {
    // Any unexpected error: log the real reason, show the visitor a friendly page (never a blank screen).
    set_exception_handler(function (Throwable $e) {
        error_log('Ralph Castillo fatal: ' . get_class($e) . ': ' . $e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
        if (!headers_sent()) {
            http_response_code(500);
        }
        $phone = (string)cfg('site.phone_primary');
        try {
            view('error', ['title' => t('errors.generic_title'), 'message' => t('errors.generic', $phone)]);
        } catch (Throwable $inner) {
            echo 'Sorry, something went wrong. Please call ' . htmlspecialchars($phone) . '.';
        }
    });
    send_security_headers();
    // Pages hold per-visitor form tokens: they must never be cached by Cloudflare or a browser cache.
    header('Cache-Control: no-store, private');
    start_session();
    lang(); // reads ?lang=xx and stores the choice before any output
}
