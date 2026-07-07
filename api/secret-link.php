<?php
declare(strict_types=1);

session_start();

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'method_not_allowed']);
    exit;
}

$unlockedAt = isset($_SESSION['secret_unlocked_at']) ? (int) $_SESSION['secret_unlocked_at'] : 0;
if (empty($_SESSION['secret_unlocked']) || $unlockedAt < time() - 3600) {
    http_response_code(403);
    echo json_encode(['error' => 'secret_locked']);
    exit;
}

$secretLink = 'https://example.com/secret';
$secretLabel = 'Mở đường link bí mật';

$localConfig = __DIR__ . '/secret-link.local.php';
if (is_file($localConfig)) {
    $custom = require $localConfig;
    if (is_array($custom)) {
        $secretLink = isset($custom['url']) && is_string($custom['url']) ? $custom['url'] : $secretLink;
        $secretLabel = isset($custom['label']) && is_string($custom['label']) ? $custom['label'] : $secretLabel;
    } elseif (is_string($custom)) {
        $secretLink = $custom;
    }
}

echo json_encode([
    'url' => $secretLink,
    'label' => $secretLabel,
], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
