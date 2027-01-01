<?php
/** Fallbacks for hosts where the PHP "mbstring" extension is switched off. */
if (!function_exists('mb_substr')) {
    function mb_substr($s, $start, $length = null, $enc = null)
    {
        $chars = preg_split('//u', (string)$s, -1, PREG_SPLIT_NO_EMPTY) ?: [];
        return implode('', array_slice($chars, $start, $length));
    }
}
if (!function_exists('mb_strlen')) {
    function mb_strlen($s, $enc = null)
    {
        return preg_match_all('/./us', (string)$s);
    }
}
