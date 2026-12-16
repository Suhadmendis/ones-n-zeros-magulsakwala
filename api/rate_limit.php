<?php

// File-based fixed-window rate limiter (no schema change needed).
// Records one hit and returns false once $max hits are used up in the window.
function rate_limit_hit(string $key, int $max, int $window): bool {
    $fp = @fopen(rate_limit_path($key), 'c+');
    if (!$fp) {
        error_log('rate limit: cannot open state file for key=' . $key);
        return false; // fail closed — deny rather than allow unbounded requests
    }
    flock($fp, LOCK_EX);
    $now = time();
    $hits = json_decode(stream_get_contents($fp), true) ?: [];
    $hits = array_values(array_filter($hits, fn ($t) => $t > $now - $window));
    $allowed = count($hits) < $max;
    if ($allowed) {
        $hits[] = $now;
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($hits));
    }
    flock($fp, LOCK_UN);
    fclose($fp);
    return $allowed;
}

function rate_limit_clear(string $key): void {
    @unlink(rate_limit_path($key));
}

function rate_limit_path(string $key): string {
    return sys_get_temp_dir() . '/ms_rl_' . hash('sha256', __DIR__ . '|' . $key);
}

function client_ip(): string {
    return $_SERVER['REMOTE_ADDR'] ?? 'unknown';
}
