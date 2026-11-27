<?php
// Shared spam guard for send_email.php and subscribe.php. Only defines a
// function, so requesting this file directly does nothing.
//
// Three checks, cheapest first:
// 1. The hidden "website" field: people never see it, bots fill it in.
// 2. "elapsed": milliseconds the page was open before sending. A person
//    takes longer than a few seconds; a script posts at once.
// 3. A limit per visitor (IP address) per script, kept in the server's
//    temp folder: at most $max requests per hour.
// Caught bots get a normal-looking "OK" without anything being sent, so
// they don't learn what tripped them. Over the limit gets a 429.

/**
 * Stops the request (exits) when it looks like spam or is over the limit.
 * $name: the script's own name, so each form has its own limit.
 */
function guard_request(string $name, int $max = 5): void
{
    $trap = trim((string) ($_POST['website'] ?? ''));
    $elapsed = $_POST['elapsed'] ?? '';
    if ($trap !== '' || (is_numeric($elapsed) && (int) $elapsed < 3000)) {
        http_response_code(200);
        echo 'OK';
        exit;
    }

    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $file = sys_get_temp_dir() . '/hsstudio-' . $name . '-' . sha1($ip) . '.json';
    $now = time();
    $recent = [];
    if (is_file($file)) {
        $saved = json_decode((string) @file_get_contents($file), true);
        if (is_array($saved)) {
            $recent = array_values(array_filter($saved, fn($t) => is_int($t) && $t > $now - 3600));
        }
    }
    if (count($recent) >= $max) {
        http_response_code(429);
        echo 'Too many requests';
        exit;
    }
    $recent[] = $now;
    @file_put_contents($file, json_encode($recent), LOCK_EX);
}
