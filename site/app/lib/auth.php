<?php
/** Staff (admin) accounts and sign-in. */

const LOGIN_MAX_FAILS = 5;          // failed attempts allowed...
const LOGIN_WINDOW    = 900;        // ...per 15 minutes, per IP and per username
const SESSION_MAX_AGE = 8 * 3600;   // forced sign-in again after 8 hours

function admin_count(): int
{
    return (int)db()->query('SELECT COUNT(*) FROM admins')->fetchColumn();
}

function password_problem(string $password, string $username = ''): ?string
{
    if (mb_strlen($password) < 12) {
        return 'Use at least 12 characters.';
    }
    if ($username !== '' && stripos($password, $username) !== false) {
        return 'The password must not contain the username.';
    }
    return null;
}

function hash_password(string $password): string
{
    return defined('PASSWORD_ARGON2ID') ? password_hash($password, PASSWORD_ARGON2ID) : password_hash($password, PASSWORD_DEFAULT);
}

function create_admin(string $username, string $displayName, string $password): void
{
    db()->prepare('INSERT INTO admins (username, display_name, password_hash) VALUES (?, ?, ?)')
        ->execute([$username, $displayName, hash_password($password)]);
}

/** Returns null on success or an error message. */
function admin_login(string $username, string $password): ?string
{
    $ipBucket = 'login-ip:' . client_ip();
    $userBucket = 'login-user:' . strtolower($username);
    if (rate_limited($ipBucket, LOGIN_MAX_FAILS, LOGIN_WINDOW, false) || rate_limited($userBucket, LOGIN_MAX_FAILS, LOGIN_WINDOW, false)) {
        audit($username ?: '?', 'login_locked');
        return 'Too many failed attempts. Wait 15 minutes and try again.';
    }

    $q = db()->prepare('SELECT * FROM admins WHERE username = ?');
    $q->execute([$username]);
    $admin = $q->fetch();

    // Always run password_verify so response time doesn't reveal whether the username exists.
    $hash = $admin['password_hash'] ?? '$2y$10$SUHst/buQr0DKSjSK28V0OS49hQ.yYmdUEDG/bj8YbpeFD.nKtKQW';
    if (!$admin || !password_verify($password, $hash)) {
        rate_record($ipBucket);
        rate_record($userBucket);
        audit($username ?: '?', 'login_failed');
        return 'Wrong username or password.';
    }

    if (password_needs_rehash($admin['password_hash'], defined('PASSWORD_ARGON2ID') ? PASSWORD_ARGON2ID : PASSWORD_DEFAULT)) {
        db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([hash_password($password), $admin['id']]);
    }
    rate_clear($userBucket);
    session_regenerate_id(true);
    $_SESSION['admin'] = [
        'id'       => (int)$admin['id'],
        'username' => $admin['username'],
        'name'     => $admin['display_name'],
        'since'    => time(),
        'seen'     => time(),
        'ua'       => hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? ''),
    ];
    db()->prepare('UPDATE admins SET last_login_at = ' . sql_now() . ' WHERE id = ?')->execute([$admin['id']]);
    audit($admin['username'], 'login');
    return null;
}

function current_admin(): ?array
{
    $a = $_SESSION['admin'] ?? null;
    if (!$a) {
        return null;
    }
    $idle = (int)cfg('security.admin_idle_minutes', 30) * 60;
    $expired = (time() - $a['seen'] > $idle) || (time() - $a['since'] > SESSION_MAX_AGE)
        || !hash_equals($a['ua'], hash('sha256', $_SERVER['HTTP_USER_AGENT'] ?? ''));
    if ($expired) {
        unset($_SESSION['admin']);
        return null;
    }
    $_SESSION['admin']['seen'] = time();
    return $_SESSION['admin'];
}

/** Use at the top of every admin page. */
function require_admin(): array
{
    header('Cache-Control: no-store');
    header('X-Robots-Tag: noindex, nofollow');
    $admin = current_admin();
    if (!$admin) {
        flash('info', 'Please sign in.');
        redirect('/admin/');
    }
    return $admin;
}

function admin_logout(): void
{
    if (!empty($_SESSION['admin'])) {
        audit($_SESSION['admin']['username'], 'logout');
    }
    $_SESSION = [];
    session_regenerate_id(true);
}
