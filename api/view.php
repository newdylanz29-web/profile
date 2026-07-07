<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function get_viewer_ip(): string
{
    $candidates = [
        $_SERVER['HTTP_CF_CONNECTING_IP'] ?? '',
        $_SERVER['HTTP_X_REAL_IP'] ?? '',
        $_SERVER['REMOTE_ADDR'] ?? '',
    ];

    foreach ($candidates as $candidate) {
        $candidate = trim(explode(',', $candidate)[0]);
        if (filter_var($candidate, FILTER_VALIDATE_IP)) {
            return $candidate;
        }
    }

    return 'unknown';
}

$storeFile = __DIR__ . '/views-store.php';
$storePrefix = "<?php exit; ?>\n";
$salt = 'holyfox-profile-view-counter-v1';
$ipHash = hash('sha256', $salt . '|' . get_viewer_ip());
$now = gmdate('c');

$handle = fopen($storeFile, 'c+');
if ($handle === false) {
    http_response_code(500);
    echo json_encode(['error' => 'Cannot open view store']);
    exit;
}

flock($handle, LOCK_EX);
$raw = stream_get_contents($handle);
if (is_string($raw) && substr($raw, 0, strlen($storePrefix)) === $storePrefix) {
    $raw = substr($raw, strlen($storePrefix));
}
$store = json_decode($raw ?: '{}', true);
if (!is_array($store)) $store = [];
if (!isset($store['ips']) || !is_array($store['ips'])) $store['ips'] = [];

$isNewViewer = !isset($store['ips'][$ipHash]);
if ($isNewViewer) {
    $store['ips'][$ipHash] = $now;
}

$store['views'] = count($store['ips']);
$store['updatedAt'] = $now;

rewind($handle);
ftruncate($handle, 0);
fwrite($handle, $storePrefix . json_encode($store, JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT));
fflush($handle);
flock($handle, LOCK_UN);
fclose($handle);

echo json_encode([
    'views' => $store['views'],
    'counted' => $isNewViewer,
]);
