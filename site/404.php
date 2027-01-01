<?php
require __DIR__ . '/_init.php';
http_response_code(404);
view('error', ['title' => t('errors.404_title'), 'message' => t('errors.404')]);
