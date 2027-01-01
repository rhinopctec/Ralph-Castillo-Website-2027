<?php
/**
 * Create or reset a staff account from the command line (SSH):
 *   php app/tools/create-admin.php <username> "<Display Name>"
 * You'll be asked for the password (not shown, not saved in shell history).
 */
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
$_SERVER['REMOTE_ADDR'] = '127.0.0.1';
define('APP_CLI', true);
require __DIR__ . '/../bootstrap.php';

[$script, $username, $display] = array_pad($argv, 3, '');
if (!preg_match('/^[A-Za-z0-9._-]{3,40}$/', $username) || $display === '') {
    fwrite(STDERR, "Usage: php app/tools/create-admin.php <username> \"<Display Name>\"\n");
    exit(1);
}
$read = function (string $prompt): string {
    fwrite(STDOUT, $prompt);
    if (stripos(PHP_OS, 'WIN') !== 0) { shell_exec('stty -echo'); }
    $value = rtrim((string)fgets(STDIN), "\r\n");
    if (stripos(PHP_OS, 'WIN') !== 0) { shell_exec('stty echo'); }
    fwrite(STDOUT, "\n");
    return $value;
};
$pass = $read('Password (12+ characters): ');
if ($problem = password_problem($pass, $username)) {
    fwrite(STDERR, "$problem\n");
    exit(1);
}
if ($pass !== $read('Repeat password: ')) {
    fwrite(STDERR, "Passwords do not match.\n");
    exit(1);
}
$exists = db()->prepare('SELECT id FROM admins WHERE username = ?');
$exists->execute([$username]);
if ($id = $exists->fetchColumn()) {
    db()->prepare('UPDATE admins SET password_hash = ?, display_name = ? WHERE id = ?')->execute([hash_password($pass), $display, $id]);
    audit('cli', 'admin_password_reset', $username);
    echo "Password reset for $username.\n";
} else {
    create_admin($username, $display, $pass);
    audit('cli', 'admin_created', $username);
    echo "Staff account $username created.\n";
}
