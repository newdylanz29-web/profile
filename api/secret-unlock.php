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

$payload = json_decode((string) file_get_contents('php://input'), true);
$answers = is_array($payload) && isset($payload['answers']) && is_array($payload['answers'])
    ? $payload['answers']
    : [];

$hashes = [
    'q1' => ['5569fee58852767e54549a63c670a7b9239373162057ab9cfa115cbd7c8e0312'],
    'q2' => [
        'cfccfcdeb2a5022c816b8c3e50353698c6994a2a7bea4b8ea6aef2fe56880f22',
        '4f9db7f8e5068a3ed09c4bdf2ddd980a290126b497155aba1b4a385622d13144',
    ],
    'q3' => [
        'edb945ceb76842650f31c6a9aca3738c8b279d26215c172000dbb359d1122565',
        '9fe5e0a43712f05785002103cfac2add80771a19d76f2c562633f65375ea5581',
        '2a043f367b9f0b049e6058c73f48e6ddcb18817643ee2670e9723b549cf92522',
        'bf81d5020b8144437d0264d3d4d6299efcdd0eceae863dd38d7bb3aaaf65b910',
        '51945df720a5a6e216939c07a49713aa1745b28c88a901548d3c499fc34a7057',
        '13bbbbfaaf34c58eb5865c9dd5a14f2a5f90574f2d71836d80e665fc2a534182',
        '99dd7c430a2df2a02d96a037c69e993b9ade9986bbcfb365db5f3e4b48f55a02',
        '1adb9cc750c4b720ab417abb40cb764bb123db073305311e646821a9883871fd',
        'df224bb7fbd8007a594eff43282bd9f20bc81e068ca0f51dc3b5bda7c6b6bfd0',
        'b2b8ae9ffb956e2b14cce0c2e19700ac2d9b6734f2901c3cc4d53bc0e53b7f6c',
    ],
    'q4' => [
        [
            '6ca5cab77e702c787b4c14b3d3bf26bad43da606be6eed04ab0b9720120ae081',
            '834c3f2a14761344390c63cd617290a7e788def05f64f34e61670eba5d2a8c81',
            '8517b64a7dfada982abdf62810e1c248d645151dc3d2352075c5cad87b3a2221',
        ],
        [
            '09fc4d396def2851157d5a4dc35f7e86f56c079a7a95c3365f14d368f4c23454',
            'd6a72360eeb5ee83ad84df5da11791b59f9b26a295165a7a44719a6e3fcbd4fe',
        ],
        [
            '59a4432dd23c905b15cdbec9f74a19330b9120e7672add44930595e6fa106243',
            '8db8074f03421353e962756839c036480f498141e07c7af8cfeb6b36cc59e562',
            '0209442e115ad7bc79fd281d91423a86b619e3c711fe574b7cc198d2e3c461c4',
        ],
        [
            '5694d08a2e53ffcae0c3103e5ad6f6076abd960eb1f8a56577040bc1028f702b',
            '4f1d5073699e13bec20d5ad5e61ddfd4d06fd8e35fc5e4d5260eb72a968aa009',
            'ef260e9aa3c673af240d17a2660480361a8e081d1ffeca2a5ed0e3219fc18567',
            '9623c1ece5cf9eac8c087030d2c4be5747556cf40920ebfeba1fcc0cc976f123',
        ],
        [
            '3524a999125607cc498c6d0300828b0fe9ee90ca7bda75eb3eabd9133fa9a994',
            'ff460cf152ea8401e167a3305e73d0665154452c988abaf46fece3035bf55b09',
            'cde48537ca2c28084ff560826d0e6388b7c57a51497a6cb56f397289e52ff41b',
        ],
    ],
    'q5' => [
        '545cb767e4317077b4ce62f1139040d503e61929047a05159642ee09cc76bb7f',
        '4b2f2ae302905c6447f8b59844490cb8e072e8f90aba9bbf7785cea9ca2a4207',
        '57cd5be2dda0570e03573bd0bc3f22b2ceb0d9e3100c935bcfa4d3b53d5e45ba',
    ],
];

function answer_at(array $answers, int $questionIndex, int $valueIndex = 0): string
{
    $row = $answers[$questionIndex] ?? [];
    if (!is_array($row)) {
        return '';
    }

    return isset($row[$valueIndex]) ? (string) $row[$valueIndex] : '';
}

function normalize_secret_text(string $value): string
{
    $value = trim($value);
    $value = function_exists('mb_strtolower') ? mb_strtolower($value, 'UTF-8') : strtolower($value);
    $value = str_replace(['đ', 'Đ'], 'd', $value);
    $ascii = function_exists('iconv') ? @iconv('UTF-8', 'ASCII//TRANSLIT//IGNORE', $value) : false;
    if ($ascii !== false) {
        $value = $ascii;
    }
    $value = preg_replace('/[^a-z0-9\s\/]/', ' ', $value) ?? '';
    $value = preg_replace('/\s+/', ' ', $value) ?? '';
    return trim($value);
}

function normalize_secret_date(string $value): string
{
    $raw = trim((string) preg_replace('/[.\-\s]/', '/', $value));
    if (preg_match('/^\d{8}$/', $raw) === 1) {
        $raw = substr($raw, 0, 2) . '/' . substr($raw, 2, 2) . '/' . substr($raw, 4);
    }
    $parts = array_values(array_filter(explode('/', $raw), static function ($part): bool {
        return $part !== '';
    }));
    if (count($parts) !== 3) {
        return $raw;
    }

    $day = str_pad((string) intval($parts[0]), 2, '0', STR_PAD_LEFT);
    $month = str_pad((string) intval($parts[1]), 2, '0', STR_PAD_LEFT);
    return $day . '/' . $month . '/' . $parts[2];
}

function hash_in_set(string $value, array $hashSet): bool
{
    return in_array(hash('sha256', $value), $hashSet, true);
}

function make_secret_candidates(string $value): array
{
    $text = normalize_secret_text($value);
    $words = array_values(array_filter(explode(' ', $text), static function ($word): bool {
        return $word !== '';
    }));
    $candidates = [$text, preg_replace('/\s+/', '', $text) ?? ''];

    foreach ($words as $word) {
        $candidates[] = $word;
    }

    for ($i = 0; $i < count($words) - 1; $i++) {
        $candidates[] = $words[$i] . ' ' . $words[$i + 1];
        $candidates[] = $words[$i] . $words[$i + 1];
    }

    return array_values(array_unique(array_filter($candidates, static function ($item): bool {
        return $item !== '';
    })));
}

function any_candidate_in_set(array $candidates, array $hashSet): bool
{
    foreach ($candidates as $candidate) {
        if (hash_in_set($candidate, $hashSet)) {
            return true;
        }
    }

    return false;
}

$valid = true;
$valid = $valid && hash_in_set(normalize_secret_date(answer_at($answers, 0)), $hashes['q1']);
$valid = $valid && hash_in_set(normalize_secret_text(answer_at($answers, 1)), $hashes['q2']);
$valid = $valid && any_candidate_in_set(make_secret_candidates(answer_at($answers, 2)), $hashes['q3']);

$hobbyCandidates = make_secret_candidates(answer_at($answers, 3, 0) . ' ' . answer_at($answers, 3, 1));
$matchedHobbies = 0;
foreach ($hashes['q4'] as $group) {
    if (any_candidate_in_set($hobbyCandidates, $group)) {
        $matchedHobbies++;
    }
}
$valid = $valid && $matchedHobbies >= 2;
$valid = $valid && hash_in_set(normalize_secret_text(answer_at($answers, 4)), $hashes['q5']);

if (!$valid) {
    unset($_SESSION['secret_unlocked'], $_SESSION['secret_unlocked_at']);
    http_response_code(403);
    echo json_encode(['unlocked' => false]);
    exit;
}

$_SESSION['secret_unlocked'] = true;
$_SESSION['secret_unlocked_at'] = time();

echo json_encode(['unlocked' => true]);
