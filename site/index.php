<?php
/** Home page: index.html is the page itself. This adds the chat and fresh file versions. */
require __DIR__ . '/_init.php';
lang('en');                     // the home page is in English; the chat answers in English and Spanish
ob_start();
view('chat');
$chat = (string)ob_get_clean();
echo strtr((string)file_get_contents(__DIR__ . '/index.html'), [
    'href="style.css"'  => 'href="' . e(asset('style.css')) . '"',
    'src="script.js"'   => 'src="' . e(asset('script.js')) . '"',
    '</head>'           => '<link rel="stylesheet" href="' . e(asset('css/chat.css')) . '">' . "\n"
                         . '<script src="' . e(asset('js/site.js')) . '" defer></script>' . "\n</head>",
    '</body>'           => $chat . "\n</body>",
]);
