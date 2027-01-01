<?php
/** AI answers for the chat. The chat window posts here; {"ok":false} tells it to use the prepared answers. */
require __DIR__ . '/_init.php';

function chat_respond(array $data, int $status = 200): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Robots-Tag: noindex');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (!is_post()) {
    header('Allow: POST');
    chat_respond(['ok' => false], 405);
}
$sent = $_POST['_csrf'] ?? '';
if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) {
    chat_respond(['ok' => false], 400);
}
if (isset($_POST['reset'])) {
    unset($_SESSION['chat']);
    chat_respond(['ok' => true]);
}
$question = post_text('q', 500);
if ($question === '' || !chat_ai_enabled()) {
    chat_respond(['ok' => false]);
}
$lang = valid_lang($_POST['lang'] ?? null);
lang($lang);

// Limits that keep the bill predictable: per visitor, and for the whole site per day.
if (rate_limited('chat:' . client_ip(), (int)cfg('chat.per_visitor_hour', 30), 3600)
    || rate_limited('chat-day', (int)cfg('chat.per_day', 500), 86400)) {
    chat_respond(['ok' => false]);
}

$history = array_slice((array)($_SESSION['chat'] ?? []), -4);
session_write_close();          // other pages stay fast while the answer is on its way
$answer = chat_ask($question, $history, $lang);
if ($answer === null) {
    chat_respond(['ok' => false]);
}
@session_start();
$_SESSION['chat'] = array_slice(array_merge((array)($_SESSION['chat'] ?? []), [['q' => $question, 'a' => $answer['reply']]]), -4);
session_write_close();
chat_respond(['ok' => true] + $answer);
