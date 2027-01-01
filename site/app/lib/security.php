<?php
/** Security: headers, sessions, CSRF, client IP, rate limits, spam checks. */

function is_https(): bool
{
    return (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')
        || (($_SERVER['SERVER_PORT'] ?? '') === '443');
}

function send_security_headers(): void
{
    if (headers_sent()) {
        return;
    }
    // No inline scripts or styles anywhere on the site, so the policy can be strict.
    $csp = implode('; ', [
        "default-src 'self'",
        "script-src 'self' https://challenges.cloudflare.com https://static.cloudflareinsights.com",
        "style-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://cloudflareinsights.com",
        "frame-src https://challenges.cloudflare.com",
        "form-action 'self'",
        "base-uri 'self'",
        "frame-ancestors 'none'",
        "object-src 'none'",
    ]);
    header('Content-Security-Policy: ' . $csp);
    header('X-Content-Type-Options: nosniff');
    header('X-Frame-Options: DENY');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()');
    header('Cross-Origin-Opener-Policy: same-origin');
    if (is_https()) {
        header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    }
    header_remove('X-Powered-By');
}

function start_session(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    ini_set('session.cookie_httponly', '1');
    if (PHP_VERSION_ID < 80400) {           // these settings are fixed/secure by default in PHP 8.4+
        ini_set('session.sid_length', '48');
        ini_set('session.sid_bits_per_character', '6');
    }
    $dir = DATA_DIR . '/sessions';
    if ((is_dir($dir) || @mkdir($dir, 0700, true)) && is_writable($dir)) {
        session_save_path($dir);
        ini_set('session.gc_probability', '1');   // we clean our own folder
        ini_set('session.gc_divisor', '100');
    }
    ini_set('session.gc_maxlifetime', '28800');   // 8 hours, so staff aren't signed out early
    session_name('rc_session');
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => url('/') ?: '/',
        'secure'   => is_https(),
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

// ---------------------------------------------------------------- CSRF
function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="_csrf" value="' . e(csrf_token()) . '">';
}

/** Stop the request if the form's CSRF token is missing or wrong. */
function require_csrf(): void
{
    $sent = $_POST['_csrf'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
        http_response_code(400);
        view('error', ['title' => t('errors.expired_title'), 'message' => t('errors.expired')]);
        exit;
    }
}

// ---------------------------------------------------------------- client IP
function client_ip(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (cfg('security.behind_cloudflare', false) && !empty($_SERVER['HTTP_CF_CONNECTING_IP'])) {
        $ip = $_SERVER['HTTP_CF_CONNECTING_IP'];
    }
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : '0.0.0.0';
}

// ---------------------------------------------------------------- rate limiting
/**
 * Count a hit in $bucket and report whether the limit is exceeded.
 * Example: rate_limited('contact:' . client_ip(), 5, 3600)  -> 5 per hour.
 */
function rate_limited(string $bucket, int $max, int $windowSeconds, bool $record = true): bool
{
    $pdo = db();
    $now = time();
    if (random_int(1, 50) === 1) {
        $pdo->prepare('DELETE FROM rate_hits WHERE at < ?')->execute([$now - 86400]);
    }
    $key = hash('sha256', $bucket);
    $count = $pdo->prepare('SELECT COUNT(*) FROM rate_hits WHERE bucket = ? AND at > ?');
    $count->execute([$key, $now - $windowSeconds]);
    if ((int)$count->fetchColumn() >= $max) {
        return true;
    }
    if ($record) {
        $pdo->prepare('INSERT INTO rate_hits (bucket, at) VALUES (?, ?)')->execute([$key, $now]);
    }
    return false;
}

function rate_record(string $bucket): void
{
    db()->prepare('INSERT INTO rate_hits (bucket, at) VALUES (?, ?)')->execute([hash('sha256', $bucket), time()]);
}

function rate_clear(string $bucket): void
{
    db()->prepare('DELETE FROM rate_hits WHERE bucket = ?')->execute([hash('sha256', $bucket)]);
}

// ---------------------------------------------------------------- spam checks
// Hidden spam trap. Its name and attributes are chosen so browsers and password managers
// never auto-fill it (an auto-filled trap would silently reject real customers).
function honeypot_field(): string
{
    return '<div class="hp" aria-hidden="true"><label for="rc_hp_note">Do not fill this in</label>'
        . '<input type="text" id="rc_hp_note" name="rc_hp_note" value="" tabindex="-1" autocomplete="off"'
        . ' data-lpignore="true" data-1p-ignore="true" data-bwignore="true" data-form-type="other"></div>';
}

function honeypot_tripped(): bool
{
    $tripped = isset($_POST['rc_hp_note']) && trim((string)$_POST['rc_hp_note']) !== '';
    if ($tripped) {
        error_log('Ralph Castillo spam trap triggered from ' . client_ip() . ' on ' . ($_SERVER['REQUEST_URI'] ?? ''));
    }
    return $tripped;
}

function turnstile_enabled(): bool
{
    return cfg('turnstile.site_key', '') !== '' && cfg('turnstile.secret_key', '') !== '';
}

function turnstile_widget(): string
{
    if (!turnstile_enabled()) {
        return '';
    }
    return '<div class="cf-turnstile" data-sitekey="' . e(cfg('turnstile.site_key')) . '" data-theme="light"></div>';
}

function turnstile_passed(): bool
{
    if (!turnstile_enabled()) {
        return true;
    }
    $token = $_POST['cf-turnstile-response'] ?? '';
    if (!is_string($token) || $token === '' || strlen($token) > 2048) {
        return false;
    }
    $payload = http_build_query(['secret' => cfg('turnstile.secret_key'), 'response' => $token, 'remoteip' => client_ip()]);
    $response = false;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');
        curl_setopt_array($ch, [CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8]);
        $response = curl_exec($ch);
        curl_close($ch);
    } else {
        $ctx = stream_context_create(['http' => ['method' => 'POST', 'header' => "Content-Type: application/x-www-form-urlencoded\r\n", 'content' => $payload, 'timeout' => 8]]);
        $response = @file_get_contents('https://challenges.cloudflare.com/turnstile/v0/siteverify', false, $ctx);
    }
    $data = is_string($response) ? json_decode($response, true) : null;
    return is_array($data) && !empty($data['success']);
}
