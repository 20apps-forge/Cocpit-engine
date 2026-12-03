<?php
declare(strict_types=1);

// Demo-only collector endpoint; use a real backend in production.
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit;
}

$raw = file_get_contents('php://input');
if ($raw === false) {
    http_response_code(400);
    exit;
}

$payload = json_decode($raw, true);
if (!is_array($payload) || !isset($payload['events']) || !is_array($payload['events'])) {
    http_response_code(400);
    exit;
}

$logFile = __DIR__ . '/events.log';
foreach ($payload['events'] as $event) {
    if (is_array($event)) {
        file_put_contents($logFile, json_encode($event) . PHP_EOL, FILE_APPEND | LOCK_EX);
    }
}

http_response_code(204);
