<?php
/** Email sending (PHPMailer over SMTP) with branded templates. */

require_once APP_DIR . '/vendor/phpmailer/Exception.php';
require_once APP_DIR . '/vendor/phpmailer/PHPMailer.php';
require_once APP_DIR . '/vendor/phpmailer/SMTP.php';

use PHPMailer\PHPMailer\Exception as MailException;
use PHPMailer\PHPMailer\PHPMailer;

/**
 * Send an email. Returns true on success. Failures are logged, never shown to visitors,
 * so a mail problem never loses a ticket (tickets are saved before mail is sent).
 */
function send_mail(string $to, string $subject, string $html, string $text, ?string $replyTo = null, ?string $replyName = null): bool
{
    $subject = trim(preg_replace('/[\r\n]+/', ' ', $subject) ?? '');
    if (!valid_email($to)) {
        return false;
    }

    if (cfg('mail.transport') === 'log') {
        $line = sprintf("[%s] TO: %s | SUBJECT: %s%s\n%s\n%s\n", date('c'), $to, $subject,
            $replyTo ? " | REPLY-TO: $replyTo" : '', $text, str_repeat('-', 70));
        @file_put_contents(DATA_DIR . '/mail.log', $line, FILE_APPEND | LOCK_EX);
        return true;
    }

    $password = (string)cfg('mail.password', '');
    if ($password === '' || stripos($password, 'CHANGE ME') === 0) {
        error_log('Ralph Castillo mail: SMTP password not configured in app/config.php');
        return false;
    }

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host       = (string)cfg('mail.host');
        $mail->Port       = (int)cfg('mail.port', 587);
        $mail->SMTPAuth   = true;
        $mail->Username   = (string)cfg('mail.username');
        $mail->Password   = $password;
        $mail->SMTPSecure = ((int)cfg('mail.port', 587) === 465) ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->CharSet    = PHPMailer::CHARSET_UTF8;
        $mail->Timeout    = 10;

        $mail->setFrom((string)cfg('mail.from_email'), (string)cfg('mail.from_name', 'Ralph Castillo'));
        $mail->addAddress($to);
        if ($replyTo && valid_email($replyTo)) {
            $mail->addReplyTo($replyTo, $replyName ?? '');
        }
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body    = $html;
        $mail->AltBody = $text;
        $mail->send();
        return true;
    } catch (MailException $e) {
        error_log('Ralph Castillo mail error: ' . $mail->ErrorInfo);
        return false;
    }
}

/**
 * Finish the HTTP response first (the visitor's browser moves on immediately), THEN run $work
 * (sending emails). A slow or blocked mail server can no longer make a form look broken.
 * Call it right after sending the redirect header.
 */
function finish_then(callable $work): void
{
    ignore_user_abort(true);
    @set_time_limit(120);
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_write_close();
    }
    if (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } elseif (function_exists('litespeed_finish_request')) {
        litespeed_finish_request();
    } else {
        header('Content-Length: 0');
        header('Connection: close');
        while (ob_get_level() > 0) {
            ob_end_flush();
        }
        flush();
    }
    try {
        $work();
    } catch (Throwable $e) {
        error_log('Ralph Castillo background mail error: ' . $e->getMessage());
    }
}

/**
 * Branded HTML email. $rows = ['Label' => 'value', ...] shown as a table; $body = plain paragraphs.
 * Everything is escaped here, so callers pass plain text.
 */
function email_html(string $heading, string $body, array $rows = [], ?string $buttonUrl = null, ?string $buttonLabel = null): string
{
    $table = '';
    foreach ($rows as $label => $value) {
        $table .= '<tr><td style="padding:6px 12px 6px 0;color:#3b5663;font-size:13px;vertical-align:top;white-space:nowrap">' . e($label)
            . '</td><td style="padding:6px 0;color:#111;font-size:14px">' . nl2br(e($value)) . '</td></tr>';
    }
    $button = $buttonUrl
        ? '<p style="margin:26px 0 8px"><a href="' . e($buttonUrl) . '" style="background:#06131b;color:#ffffff;text-decoration:none;font-weight:700;padding:14px 22px;display:inline-block">' . e($buttonLabel ?? 'Open') . '</a></p>'
        : '';
    $phone = e(cfg('site.phone_primary'));
    return '<!doctype html><html><body style="margin:0;background:#e4f5f9;font-family:Arial,Helvetica,sans-serif">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">'
        . '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">'
        . '<tr><td style="background:#39c6e0;padding:18px 26px;font-size:22px;font-weight:900;letter-spacing:-.03em;color:#06131b">Ralph Castillo</td></tr>'
        . '<tr><td style="padding:26px">'
        . '<h1 style="margin:0 0 14px;font-size:20px;color:#111">' . e($heading) . '</h1>'
        . '<div style="font-size:15px;line-height:1.55;color:#333">' . nl2br(e($body)) . '</div>'
        . ($table ? '<table role="presentation" style="margin-top:18px;border-collapse:collapse">' . $table . '</table>' : '')
        . $button
        . '</td></tr>'
        . '<tr><td style="background:#06131b;padding:16px 26px;color:#a9c6d0;font-size:12px">Ralph Castillo &middot; ' . e(t('ui.tag')) . ' &middot; ' . $phone . '</td></tr>'
        . '</table></td></tr></table></body></html>';
}

function email_text(string $heading, string $body, array $rows = [], ?string $buttonUrl = null): string
{
    $out = $heading . "\n\n" . $body . "\n";
    foreach ($rows as $label => $value) {
        $out .= "\n$label: $value";
    }
    if ($buttonUrl) {
        $out .= "\n\n" . $buttonUrl;
    }
    return $out . "\n\n-- Ralph Castillo, " . cfg('site.phone_primary') . "\n";
}
