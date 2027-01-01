<?php
// Writes config.php from the sample, using the answers given to install.sh. Runs once, inside the container.
$s = file_get_contents('/var/www/html/app/config.sample.php');
$set = function (string $from, string $to) use (&$s) {
    if (substr_count($s, $from) !== 1) { fwrite(STDERR, "config.sample.php changed: $from\n"); exit(1); }
    $s = str_replace($from, $to, $s);
};
$q = fn($name) => var_export((string)getenv($name), true);
$set("'setup_key' => ''", "'setup_key' => " . $q('SETUP_KEY'));
$set("'behind_cloudflare' => false", "'behind_cloudflare' => true");
if (getenv('SMTP_USER') && getenv('SMTP_PASS')) {
    $set("'transport'  => 'log'", "'transport'  => 'smtp'");
    $set("'host'       => 'CHANGE ME'", "'host'       => " . $q('SMTP_HOST'));
    $set("'username'   => 'CHANGE ME'", "'username'   => " . $q('SMTP_USER'));
    // the database section has the same placeholder, so aim at the one right after the mail user name
    $s = preg_replace_callback("/('username'   => .*\n\s*'password'   => )'CHANGE ME'/", fn($m) => $m[1] . $q('SMTP_PASS'), $s, 1, $n);
    if ($n !== 1) { fwrite(STDERR, "mail password line not found\n"); exit(1); }
}
echo $s;
