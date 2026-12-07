<?php
/**
 * API des confirmations de présence — mariage de Chahinez & Chadi.
 *
 * POST ?action=rsvp     public  : { famille, personnes: string[], site (piège à robots) }
 * POST ?action=login    public  : { password } → { token }
 * GET  ?action=list     admin   : familles et membres
 * POST ?action=delete   admin   : { id }
 *
 * Admin : en-tête X-Admin-Token (l'en-tête Authorization n'arrive pas toujours à PHP chez IONOS).
 * Données : base SQLite et configuration hors du dossier web (voir scripts/deploy.py).
 */
declare(strict_types=1);

// le site est servi depuis le même domaine que l'API ; ces origines servent aux copies temporaires et au développement
const ORIGINS = [
    'https://28zaaky.github.io',
    'http://localhost:5180',
    'http://127.0.0.1:5180',
    'http://192.168.1.147:5180',
];
const MAX_GUESTS = 12;
const MAX_LEN = 80;
const TOKEN_TTL = 12 * 3600;

$dataDir = getenv('RSVP_DATA') ?: dirname(__DIR__) . '/chahinez-chadi-data';

/* ── En-têtes (IONOS ne transmet pas les Header de .htaccess aux réponses PHP) ── */
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: no-referrer');
header('Cache-Control: no-store');
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, ORIGINS, true)) {
    header("Access-Control-Allow-Origin: $origin");
    header('Vary: Origin');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Admin-Token');
    header('Access-Control-Max-Age: 600');
}
if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function reply(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

function input(): array
{
    $raw = file_get_contents('php://input', false, null, 0, 20000) ?: '';
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function clean(mixed $s): string
{
    $s = is_string($s) ? $s : '';
    $s = preg_replace('/[\x00-\x1F\x7F]/u', ' ', $s) ?? '';
    $s = trim(preg_replace('/\s+/u', ' ', $s) ?? '');
    return mb_substr($s, 0, MAX_LEN);
}

/* ── Configuration et base ─────────────────────────────────────────────── */
$configFile = "$dataDir/config.php";
if (!is_file($configFile)) reply(500, ['error' => 'Service non configuré.']);
$config = require $configFile; // ['password_hash' => …, 'secret' => …]

try {
    $db = new PDO("sqlite:$dataDir/rsvp.sqlite", null, null, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
} catch (Throwable) {
    reply(500, ['error' => 'Base indisponible.']);
}
$db->exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
$db->exec('CREATE TABLE IF NOT EXISTS families (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL
)');
$db->exec('CREATE TABLE IF NOT EXISTS members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    family_id INTEGER NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    full_name TEXT NOT NULL
)');
$db->exec('CREATE TABLE IF NOT EXISTS hits (
    bucket TEXT NOT NULL,
    at INTEGER NOT NULL
)');

/** Limite de fréquence par adresse IP (adresse hachée, jamais stockée en clair). */
function throttle(PDO $db, string $secret, string $kind, int $max, int $window): void
{
    $bucket = $kind . ':' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $secret);
    $now = time();
    $db->prepare('DELETE FROM hits WHERE at < ?')->execute([$now - 86400]);
    $q = $db->prepare('SELECT COUNT(*) FROM hits WHERE bucket = ? AND at > ?');
    $q->execute([$bucket, $now - $window]);
    if ((int) $q->fetchColumn() >= $max) reply(429, ['error' => 'Trop de tentatives, réessayez un peu plus tard.']);
    $db->prepare('INSERT INTO hits (bucket, at) VALUES (?, ?)')->execute([$bucket, $now]);
}

function token(string $secret): string
{
    $exp = (string) (time() + TOKEN_TTL);
    return $exp . '.' . hash_hmac('sha256', "admin|$exp", $secret);
}

function requireAdmin(string $secret): void
{
    $t = $_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '';
    [$exp, $sig] = array_pad(explode('.', $t, 2), 2, '');
    $ok = ctype_digit($exp) && (int) $exp > time() && hash_equals(hash_hmac('sha256', "admin|$exp", $secret), $sig);
    if (!$ok) reply(401, ['error' => 'Session expirée, reconnectez-vous.']);
}

/* ── Routes ────────────────────────────────────────────────────────────── */
$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($action === 'rsvp' && $method === 'POST') {
    $in = input();
    if (!empty($in['site'])) reply(200, ['ok' => true]); // robot : on ne garde rien
    throttle($db, $config['secret'], 'rsvp', 10, 3600);
    $family = clean($in['famille'] ?? '');
    $people = array_values(array_filter(array_map('clean', is_array($in['personnes'] ?? null) ? $in['personnes'] : [])));
    if ($family === '') reply(422, ['error' => 'Indiquez le nom de famille.']);
    if (!$people) reply(422, ['error' => 'Indiquez au moins une personne.']);
    if (count($people) > MAX_GUESTS) reply(422, ['error' => 'Trop de personnes pour une seule réponse.']);

    $db->beginTransaction();
    $db->prepare('INSERT INTO families (name, created_at) VALUES (?, ?)')->execute([$family, gmdate('c')]);
    $id = (int) $db->lastInsertId();
    $add = $db->prepare('INSERT INTO members (family_id, position, full_name) VALUES (?, ?, ?)');
    foreach ($people as $i => $p) $add->execute([$id, $i + 1, $p]);
    $db->commit();
    reply(201, ['ok' => true]);
}

if ($action === 'login' && $method === 'POST') {
    throttle($db, $config['secret'], 'login', 8, 900);
    $pwd = (string) (input()['password'] ?? '');
    if (!password_verify($pwd, $config['password_hash'])) reply(401, ['error' => 'Mot de passe incorrect.']);
    reply(200, ['token' => token($config['secret'])]);
}

if ($action === 'list' && $method === 'GET') {
    requireAdmin($config['secret']);
    $families = $db->query('SELECT id, name, created_at FROM families ORDER BY created_at DESC')->fetchAll(PDO::FETCH_ASSOC);
    $members = $db->query('SELECT family_id, full_name FROM members ORDER BY family_id, position')->fetchAll(PDO::FETCH_ASSOC);
    $byFamily = [];
    foreach ($members as $m) $byFamily[$m['family_id']][] = $m['full_name'];
    reply(200, ['families' => array_map(fn ($f) => [
        'id' => (int) $f['id'],
        'name' => $f['name'],
        'createdAt' => $f['created_at'],
        'members' => $byFamily[$f['id']] ?? [],
    ], $families)]);
}

if ($action === 'delete' && $method === 'POST') {
    requireAdmin($config['secret']);
    $id = (int) (input()['id'] ?? 0);
    $db->prepare('DELETE FROM families WHERE id = ?')->execute([$id]);
    reply(200, ['ok' => true]);
}

reply(404, ['error' => 'Action inconnue.']);
