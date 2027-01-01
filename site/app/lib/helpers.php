<?php
/** Small helpers used by pages and views. */

/** Escape text for HTML output. Use for EVERY value printed into a page. */
function e($value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/** Site-relative URL, e.g. url('/contact.php'). */
function url(string $path = '/'): string
{
    return rtrim((string)cfg('site.base_path', ''), '/') . $path;
}

/** Absolute URL for emails and canonical tags. */
function absolute_url(string $path = '/'): string
{
    return rtrim((string)cfg('site.url', ''), '/') . url($path);
}

function asset(string $path): string
{
    $file = rtrim((string)($_SERVER['DOCUMENT_ROOT'] ?? ''), '/') . url('/' . $path);
    $version = is_file($file) ? substr((string)filemtime($file), -6) : '1';
    return url('/' . $path) . '?v=' . $version;
}

function redirect(string $path): void
{
    header('Location: ' . url($path), true, 303);
    exit;
}

function is_post(): bool
{
    return ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
}

/** Trimmed POST text, line endings normalised, cut to $max characters. */
function post_text(string $name, int $max = 200): string
{
    $value = $_POST[$name] ?? '';
    if (!is_string($value)) {
        return '';
    }
    $value = trim(str_replace(["\r\n", "\r"], "\n", $value));
    $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value) ?? '';
    return mb_substr($value, 0, $max);
}

/** Single-line value (names, subjects): no line breaks allowed. */
function post_line(string $name, int $max = 120): string
{
    return trim(preg_replace('/\s+/u', ' ', post_text($name, $max)) ?? '');
}

/** Value must be one of the allowed keys, otherwise $default. */
function post_choice(string $name, array $allowed, string $default = ''): string
{
    $value = post_text($name, 60);
    return array_key_exists($value, $allowed) ? $value : $default;
}

function valid_email(string $email): bool
{
    return (bool)filter_var($email, FILTER_VALIDATE_EMAIL) && mb_strlen($email) <= 254;
}

function valid_phone(string $phone): bool
{
    return $phone === '' || (bool)preg_match('/^[0-9 +().\-]{7,25}$/', $phone);
}

// ---------------------------------------------------------------- flash messages
function flash(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function take_flashes(): array
{
    $items = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return $items;
}

// ---------------------------------------------------------------- views
/** Render a view file from app/views with variables. */
function view(string $name, array $vars = []): void
{
    extract($vars, EXTR_SKIP);
    require APP_DIR . '/views/' . $name . '.php';
}

function format_dt(?string $datetime): string
{
    if (!$datetime) {
        return '';
    }
    $ts = strtotime($datetime . ' UTC');
    return $ts ? date(lang() === 'es' ? 'd/m/Y g:i a' : 'M j, Y g:i a', $ts) : '';
}

function phone_href(string $phone): string
{
    return 'tel:' . preg_replace('/[^0-9+]/', '', $phone);
}

/** Inline stroke icons (no icon font or third-party requests). */
function icon(string $name, string $class = 'icon'): string
{
    $paths = [
        'wrench'   => '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L4.3 12.3a4 4 0 0 1 5-5L12 4l2.7 2.3z"/>',
        'shield'   => '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
        'bug'      => '<rect x="7" y="8" width="10" height="12" rx="5"/><path d="M12 8V5M9 5l1.5 2M15 5l-1.5 2M3 13h4M17 13h4M4 19l3-2M20 19l-3-2M4 8l3 2M20 8l-3 2"/>',
        'gauge'    => '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/>',
        'database' => '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>',
        'wifi'     => '<path d="M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0"/><circle cx="12" cy="19.5" r="1"/>',
        'headset'  => '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
        'building' => '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
        'monitor'  => '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
        'phone'    => '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
        'mail'     => '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
        'clock'    => '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
        'chat'     => '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
        'ticket'   => '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M13 6v12" stroke-dasharray="2 2"/>',
        'search'   => '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
        'check'    => '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
        'arrow'    => '<path d="M5 12h14M13 6l6 6-6 6"/>',
        'lock'     => '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
        'user'     => '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
        'remote'   => '<rect x="2" y="4" width="13" height="10" rx="1.5"/><rect x="11" y="10" width="11" height="10" rx="1.5"/><path d="M6 18h3"/>',
        'medal'    => '<circle cx="12" cy="15" r="6"/><path d="M8.5 9.5L6 3h4l2 4 2-4h4l-2.5 6.5"/><path d="M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
        'bolt'     => '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
        'tag'      => '<path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
        'menu'     => '<path d="M4 7h16M4 12h16M4 17h16"/>',
        'close'    => '<path d="M6 6l12 12M18 6L6 18"/>',
        'logout'   => '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
        'inbox'    => '<path d="M3 13l3-8h12l3 8v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 13h5l1.5 3h5L16 13h5"/>',
        'folder'   => '<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2.5h8.5A1.5 1.5 0 0 1 21 10v7.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5z"/>',
        'printer'  => '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
        'key'      => '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>',
        'cloud'    => '<path d="M7 18a4.5 4.5 0 0 1-1-8.9A5.5 5.5 0 0 1 16.9 8 4 4 0 0 1 17 16H7z"/><path d="M12 12v6M9.5 15.5L12 18l2.5-2.5"/>',
        'network'  => '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="19" r="2.2"/><circle cx="19" cy="19" r="2.2"/><path d="M12 7.2V14M12 14l-6 3M12 14l6 3"/>',
        'compass'  => '<circle cx="12" cy="12" r="9"/><path d="M12 8l2 4-2 4-2-4z"/>',
        'pin'      => '<path d="M12 21s7-6.5 7-12a7 7 0 1 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
        'play'     => '<path d="M7 4l13 8-13 8z"/>',
        'home'     => '<path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/>',
    ];
    $inner = $paths[$name] ?? '';
    return '<svg class="' . e($class) . '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' . $inner . '</svg>';
}

// ---------------------------------------------------------------- form fields
/**
 * Render a labelled form field with its error message.
 * $type: text | email | tel | textarea | select | radios
 * $opts: required, options (for select/radios), hint, max, rows, autocomplete, placeholder, class
 */
function field(string $type, string $name, string $label, array $old, array $errors, array $opts = []): string
{
    $id = 'f-' . $name;
    $value = (string)($old[$name] ?? ($opts['default'] ?? ''));
    $required = !empty($opts['required']);
    $error = $errors[$name] ?? null;
    $describedBy = [];
    $hint = '';
    if (!empty($opts['hint'])) {
        $hint = '<p class="field-hint" id="' . $id . '-hint">' . e($opts['hint']) . '</p>';
        $describedBy[] = $id . '-hint';
    }
    $err = '';
    if ($error) {
        $err = '<p class="field-error" id="' . $id . '-err">' . e($error) . '</p>';
        $describedBy[] = $id . '-err';
    }
    $common = ($required ? ' required' : '')
        . ($error ? ' aria-invalid="true"' : '')
        . ($describedBy ? ' aria-describedby="' . implode(' ', $describedBy) . '"' : '')
        . (!empty($opts['autocomplete']) ? ' autocomplete="' . e($opts['autocomplete']) . '"' : '')
        . (!empty($opts['max']) ? ' maxlength="' . (int)$opts['max'] . '"' : '')
        . (!empty($opts['placeholder']) ? ' placeholder="' . e($opts['placeholder']) . '"' : '');
    $req = $required ? ' <span class="req" aria-hidden="true">*</span>' : ' <span class="optional">' . e(t('ui.optional')) . '</span>';
    $class = 'field' . ($error ? ' has-error' : '') . (!empty($opts['class']) ? ' ' . $opts['class'] : '');

    if ($type === 'radios') {
        $html = '<fieldset id="' . $id . '" class="' . $class . '"' . ($describedBy ? ' aria-describedby="' . implode(' ', $describedBy) . '"' : '') . '><legend>' . e($label) . $req . '</legend>' . $hint . '<div class="choice-grid">';
        foreach ($opts['options'] as $key => $text) {
            $rid = $id . '-' . $key;
            $html .= '<label class="choice" for="' . e($rid) . '"><input type="radio" id="' . e($rid) . '" name="' . e($name) . '" value="' . e($key) . '"'
                . ((string)$key === $value ? ' checked' : '') . ($required ? ' required' : '') . '><span>' . e($text) . '</span></label>';
        }
        return $html . '</div>' . $err . '</fieldset>';
    }

    $html = '<div class="' . $class . '"><label for="' . $id . '">' . e($label) . $req . '</label>';
    if ($type === 'textarea') {
        $html .= '<textarea id="' . $id . '" name="' . e($name) . '" rows="' . (int)($opts['rows'] ?? 6) . '"' . $common . ' data-counter>' . e($value) . '</textarea>';
    } elseif ($type === 'select') {
        $html .= '<select id="' . $id . '" name="' . e($name) . '"' . $common . '>';
        foreach ($opts['options'] as $key => $text) {
            $html .= '<option value="' . e($key) . '"' . ((string)$key === $value ? ' selected' : '') . '>' . e($text) . '</option>';
        }
        $html .= '</select>';
    } else {
        $html .= '<input type="' . e($type) . '" id="' . $id . '" name="' . e($name) . '" value="' . e($value) . '"' . $common . '>';
    }
    return $html . $hint . $err . '</div>';
}

function form_error_summary(array $errors): string
{
    if (!$errors) {
        return '';
    }
    $items = '';
    foreach ($errors as $name => $msg) {
        $items .= '<li><a href="#f-' . e($name) . '">' . e($msg) . '</a></li>';
    }
    return '<div class="alert alert-error" role="alert" tabindex="-1" data-focus><strong>' . e(t('ui.fix')) . '</strong><ul>' . $items . '</ul></div>';
}
