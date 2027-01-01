<?php
/**
 * Languages. English is the default; visitors switch with ?lang=xx and the choice is kept in a cookie.
 * Texts live in app/lang/{en,es}.php. Missing texts fall back to English.
 */
const LANGS = ['en' => 'English', 'es' => 'Español'];
const DEFAULT_LANG = 'en';

function valid_lang($code): string
{
    return is_string($code) && isset(LANGS[$code]) ? $code : DEFAULT_LANG;
}

/** Current language. Pass a code to change it for the rest of the request. */
function lang(?string $set = null): string
{
    static $lang = null;
    if ($set !== null) {
        return $lang = valid_lang($set);
    }
    if ($lang !== null) {
        return $lang;
    }
    // The staff area is in English.
    if (strpos((string)($_SERVER['SCRIPT_NAME'] ?? ''), url('/admin/')) === 0) {
        return $lang = 'en';
    }
    $asked = $_GET['lang'] ?? null;
    if (is_string($asked) && isset(LANGS[$asked])) {
        if (!headers_sent()) {
            setcookie('rc_lang', $asked, ['expires' => time() + 31536000, 'path' => url('/') ?: '/',
                'secure' => is_https(), 'httponly' => true, 'samesite' => 'Lax']);
        }
        return $lang = $asked;
    }
    return $lang = valid_lang($_COOKIE['rc_lang'] ?? null);
}

/** Run $work in another language (customer emails use the ticket's language, staff emails use English). */
function with_lang(string $code, callable $work)
{
    $before = lang();
    lang($code);
    try {
        return $work();
    } finally {
        lang($before);
    }
}

function lang_lookup(string $code, string $key)
{
    static $files = [];
    if (!isset($files[$code])) {
        $files[$code] = require APP_DIR . '/lang/' . $code . '.php';
    }
    $value = $files[$code];
    foreach (explode('.', $key) as $part) {
        if (!is_array($value) || !array_key_exists($part, $value)) {
            return null;
        }
        $value = $value[$part];
    }
    return $value;
}

/** Plain text for $key; %s placeholders are filled from $args. Escape it with e() before printing. */
function t(string $key, ...$args): string
{
    $text = lang_lookup(lang(), $key) ?? lang_lookup(DEFAULT_LANG, $key);
    if (!is_string($text)) {
        return $key;
    }
    return $args ? vsprintf($text, $args) : $text;
}

/** List (array) for $key. */
function tl(string $key): array
{
    $list = lang_lookup(lang(), $key) ?? lang_lookup(DEFAULT_LANG, $key);
    return is_array($list) ? $list : [];
}

/** Escaped HTML for $key, where *words* become the accent colour. */
function th(string $key, ...$args): string
{
    return preg_replace('/\*([^*]+)\*/', '<span class="accent">$1</span>', e(t($key, ...$args))) ?? '';
}

/** Address of the current page in another language. */
function lang_url(string $code): string
{
    $query = array_filter($_GET, 'is_string');
    unset($query['lang'], $query['new']);
    $path = strtok((string)($_SERVER['REQUEST_URI'] ?? '/'), '?') ?: '/';
    return '/' . ltrim($path, '/') . '?' . http_build_query($query + ['lang' => $code]);
}

/** Public address of $path in language $code, for canonical and hreflang tags. */
function localized_url(string $path, string $code): string
{
    return absolute_url($path) . ($code === DEFAULT_LANG ? '' : '?lang=' . $code);
}
