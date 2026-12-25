<?php

declare(strict_types=1);
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension

function panel_test_contains(string $haystack, string $needle): bool
{
    return strpos($haystack, $needle) !== false;
}

function check(bool $condition, string $message): void
{
    if (!$condition) throw new RuntimeException($message);
}

ob_start();
require __DIR__ . '/../src/learning_store.php';
check(ob_get_clean() === '', 'Learning store must not emit text before JSON headers');

$malicious = '<script>alert(1)</script><p title="unsafe">Lesson</p>';
$page = learning_sandbox_page($malicious);
check(panel_test_contains($page, 'sandbox="allow-scripts"'), 'Published learning pages must isolate scripts in an opaque-origin iframe');
check(!panel_test_contains($page, 'allow-same-origin'), 'Untrusted learning pages must not regain the panel origin');
check(panel_test_contains($page, 'connect-src'), 'Learning pages must restrict network connections');
check(panel_test_contains($page, "frame-src &#039;none&#039;"), 'Frame navigation must not be allowed even to the host origin');
check(!panel_test_contains($page, '<script>'), 'Untrusted markup must not be inserted into the host page');
check(panel_test_contains($page, '&lt;script&gt;'), 'Learning content must be escaped in srcdoc');
check(learning_site_issues('<meta name="author" content="test"><p>license lesson</p>') === [], 'Ordinary author and license words must not block review');
check(learning_site_issues('<p>All rights reserved</p>') !== [], 'Copyright warning must still be detected');
check(learning_site_url('https://example.test/apps/yd/public/', 7) === 'https://example.test/apps/yd/public/learn/7/', 'Published links must preserve the allocated path');
try {
    learning_site_url('', 1);
    check(false, 'Missing base_url must prevent publishing a broken link');
} catch (RuntimeException $expected) {}

foreach (['https://example.test/public?broken=1', 'https://user:pass@example.test/', 'https://example.test/#fragment'] as $invalid) {
    try {
        learning_site_url($invalid, 1);
        check(false, 'URLs containing credentials, queries or fragments must be rejected');
    } catch (RuntimeException $expected) {}
}

require __DIR__ . '/../src/panel_session.php';
$config = ['admin_token' => 'test-only-admin-token'];
$hash = hash('sha256', $config['admin_token']);
$primary = ['ok' => true, 'auth_config_hash' => $hash, 'active' => 'main', 'accounts' => [['id' => 'main', 'hash' => $hash]]];
check(panel_session_valid($config, $primary), 'Primary admin session should be valid');
check(!panel_session_valid(['admin_token' => 'changed-admin-token'], $primary), 'Rotating the admin token must invalidate sessions');
check(!panel_session_valid($config, ['ok' => true, 'active' => 'preview', 'accounts' => [['id' => 'preview', 'hash' => '']]]), 'Old preview sessions must not become admin sessions');
$revoked = $primary;
$revoked['accounts'][0]['hash'] = hash('sha256', 'another-admin-token');
check(!panel_session_valid($config, $revoked), 'Secondary admins must be revalidated against the database');

putenv('YD_PANEL_PREVIEW=1');
$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['REQUEST_URI'] = '/panel/';
$_GET = [];
ob_start();
require __DIR__ . '/../public/panel/index.php';
$preview = ob_get_clean();
check(panel_test_contains($preview, 'معاينة معزولة'), 'Preview must clearly identify itself as isolated');
check($pdo === null, 'Preview must not connect to any configured database');
check(session_name() === 'yd_panel_preview', 'Preview must not share the administrative session');

$injected = table(['value'], [['<form><script>alert(1)</script></form>']]);
check(!panel_test_contains($injected, '<script>'), 'Untrusted table cells must be escaped');
check(panel_test_contains($injected, '&lt;form&gt;'), 'Untrusted form-looking data must be escaped');
$trusted = table(['action'], [[panelHtml('<form method="post"></form>')]]);
check(panel_test_contains($trusted, '<form method="post">'), 'Explicitly trusted controls must still render');

echo "Panel security tests passed\n";
// Developer signature: Yousuf Alhamzi — yswefalhmzy@gmail.com — Y-Dimension
