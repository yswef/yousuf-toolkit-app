<?php

declare(strict_types=1);

require dirname(__DIR__, 2) . '/src/bootstrap.php';

$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$action = (string) ($_GET['action'] ?? 'list');
$db = db();

function course_public_row(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'category' => (string) $row['category'],
        'title' => (string) $row['title'],
        'description' => (string) $row['description'],
        'rating' => (float) $row['rating'],
        'lessons_count' => (int) $row['lessons_count'],
        'quizzes_count' => (int) $row['quizzes_count'],
        'assignments_count' => (int) $row['assignments_count'],
        'status' => (string) $row['status'],
        'site_url' => (string) $row['site_url'],
    ];
}

function course_enrollment_row(array $row): array
{
    $progress = null;
    if (!empty($row['progress_json'])) {
        $decoded = json_decode((string) $row['progress_json'], true);
        $progress = is_array($decoded) ? $decoded : null;
    }
    return [
        'id' => (int) $row['id'],
        'course_id' => (int) $row['course_id'],
        'enrolled_at' => (int) $row['enrolled_at'],
        'last_attended_date' => $row['last_attended_date'] ?: null,
        'progress' => $progress,
        'course' => [
            'id' => (int) $row['course_id'],
            'title' => (string) $row['title'],
            'category' => (string) $row['category'],
            'rating' => (float) $row['rating'],
            'lessons_count' => (int) $row['lessons_count'],
            'quizzes_count' => (int) $row['quizzes_count'],
            'assignments_count' => (int) $row['assignments_count'],
            'site_url' => (string) $row['site_url'],
        ],
    ];
}

function course_date_or_null(string $value): ?string
{
    $date = DateTimeImmutable::createFromFormat('!Y-m-d', $value);
    $errors = DateTimeImmutable::getLastErrors();
    if ($date === false ||
        (is_array($errors) && ((int) $errors['warning_count'] > 0 || (int) $errors['error_count'] > 0)) ||
        $date->format('Y-m-d') !== $value) {
        return null;
    }
    return $value;
}

function course_valid_url(string $value): bool
{
    if ($value === '' || strlen($value) > 512 || filter_var($value, FILTER_VALIDATE_URL) === false) {
        return false;
    }
    $parts = parse_url($value);
    $scheme = strtolower((string) ($parts['scheme'] ?? ''));
    return is_array($parts) && !empty($parts['host']) && in_array($scheme, ['http', 'https'], true) &&
        !isset($parts['user']) && !isset($parts['pass']) && !isset($parts['query']) && !isset($parts['fragment']);
}

function course_int_input($value, string $field): int
{
    if (!is_numeric($value)) {
        fail($field . ' must be an integer', 422);
    }
    $number = (int) $value;
    if ($number < 0 || $number > 1000000 || (float) $value != $number) {
        fail($field . ' is out of range', 422);
    }
    return $number;
}

function course_require_admin(): void
{
    global $config;
    $expected = (string) ($config['admin_token'] ?? '');
    $provided = (string) ($_SERVER['HTTP_X_ADMIN_TOKEN'] ?? '');
    if ($expected === '' || $provided === '' || !hash_equals($expected, $provided)) {
        fail('forbidden', 403);
    }
}

if ($action === 'list' && $method === 'GET') {
    $category = trim((string) ($_GET['category'] ?? ''));
    $sql = "SELECT id,category,title,description,rating,lessons_count,quizzes_count,assignments_count,status,site_url
            FROM courses WHERE status = 'published'";
    $params = [];
    if ($category !== '') {
        $sql .= ' AND category = ?';
        $params[] = $category;
    }
    $sql .= ' ORDER BY rating DESC, id DESC LIMIT 100';
    $query = $db->prepare($sql);
    $query->execute($params);
    $rows = $query->fetchAll(PDO::FETCH_ASSOC);
    respond(['ok' => true, 'courses' => array_map('course_public_row', $rows)]);
}

if ($action === 'detail' && $method === 'GET') {
    $id = (int) ($_GET['id'] ?? 0);
    if ($id <= 0) fail('course id required', 422);
    $query = $db->prepare("SELECT * FROM courses WHERE id = ? AND status = 'published' LIMIT 1");
    $query->execute([$id]);
    $row = $query->fetch(PDO::FETCH_ASSOC);
    if (!is_array($row)) fail('course not found', 404);
    $related = $db->prepare("SELECT * FROM courses WHERE status = 'published' AND category = ? AND id <> ? ORDER BY rating DESC, id DESC LIMIT 3");
    $related->execute([(string) $row['category'], $id]);
    respond([
        'ok' => true,
        'course' => course_public_row($row),
        'recommendations' => array_map('course_public_row', $related->fetchAll(PDO::FETCH_ASSOC)),
    ]);
}

if ($action === 'my' && $method === 'GET') {
    $user = current_user();
    $query = $db->prepare('SELECT e.*,c.title,c.category,c.rating,c.lessons_count,c.quizzes_count,c.assignments_count,c.site_url
        FROM course_enrollments e JOIN courses c ON c.id=e.course_id
        WHERE e.user_id=? ORDER BY e.enrolled_at DESC, e.id DESC');
    $query->execute([$user['id']]);
    respond(['ok' => true, 'enrollments' => array_map('course_enrollment_row', $query->fetchAll(PDO::FETCH_ASSOC))]);
}

if ($action === 'enroll') {
    if ($method !== 'POST') fail('use POST', 405);
    $user = current_user();
    $in = input();
    $courseId = (int) ($in['course_id'] ?? 0);
    if ($courseId <= 0) fail('course_id required', 422);
    $course = $db->prepare("SELECT id FROM courses WHERE id=? AND status='published' LIMIT 1");
    $course->execute([$courseId]);
    if (!$course->fetch()) fail('course not found', 404);
    $existing = $db->prepare('SELECT id FROM course_enrollments WHERE user_id=? AND course_id=? LIMIT 1');
    $existing->execute([$user['id'], $courseId]);
    $wasExisting = (bool) $existing->fetch();
    $db->beginTransaction();
    try {
        $insert = $db->prepare('INSERT INTO course_enrollments (user_id,course_id,enrolled_at) VALUES (?,?,?)
            ON DUPLICATE KEY UPDATE user_id=VALUES(user_id)');
        $insert->execute([$user['id'], $courseId, time()]);
        $select = $db->prepare('SELECT * FROM course_enrollments WHERE user_id=? AND course_id=? LIMIT 1');
        $select->execute([$user['id'], $courseId]);
        $enrollment = $select->fetch(PDO::FETCH_ASSOC);
        if (!is_array($enrollment)) throw new RuntimeException('enrollment was not saved');
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        fail('could not enroll in course', 500);
    }
    respond(['ok' => true, 'enrollment' => [
        'id' => (int) $enrollment['id'],
        'course_id' => $courseId,
        'enrolled_at' => (int) $enrollment['enrolled_at'],
    ]], $wasExisting ? 200 : 201);
}

if ($action === 'attendance') {
    if ($method !== 'POST') fail('use POST', 405);
    $user = current_user();
    $in = input();
    $enrollmentId = (int) ($in['enrollment_id'] ?? 0);
    $courseId = (int) ($in['course_id'] ?? 0);
    if ($enrollmentId <= 0 && $courseId > 0) {
        $find = $db->prepare('SELECT id FROM course_enrollments WHERE user_id=? AND course_id=? LIMIT 1');
        $find->execute([$user['id'], $courseId]);
        $enrollmentId = (int) ($find->fetchColumn() ?: 0);
    }
    if ($enrollmentId <= 0) fail('enrollment not found', 404);
    $attendedOn = course_date_or_null((string) ($in['attended_on'] ?? ''));
    if ($attendedOn === null || $attendedOn > date('Y-m-d')) fail('invalid attendance date', 422);
    $minutes = course_int_input($in['minutes'] ?? 0, 'minutes');
    if ($minutes > 1440) fail('minutes is out of range', 422);
    $note = mb_substr(trim((string) ($in['note'] ?? '')), 0, 255);
    $db->beginTransaction();
    try {
        $owned = $db->prepare('SELECT id FROM course_enrollments WHERE id=? AND user_id=? FOR UPDATE');
        $owned->execute([$enrollmentId, $user['id']]);
        if (!$owned->fetch()) {
            $db->rollBack();
            fail('enrollment not found', 404);
        }
        $save = $db->prepare('INSERT INTO course_attendance (enrollment_id,attended_on,minutes,note,created_at) VALUES (?,?,?,?,?)
            ON DUPLICATE KEY UPDATE minutes=VALUES(minutes),note=VALUES(note),created_at=VALUES(created_at)');
        $save->execute([$enrollmentId, $attendedOn, $minutes, $note, time()]);
        $statsQuery = $db->prepare('SELECT COUNT(*) AS days,COALESCE(SUM(minutes),0) AS total_minutes FROM course_attendance WHERE enrollment_id=?');
        $statsQuery->execute([$enrollmentId]);
        $stats = $statsQuery->fetch(PDO::FETCH_ASSOC);
        $progress = (string) json_encode([
            'days' => (int) ($stats['days'] ?? 0),
            'minutes' => (int) ($stats['total_minutes'] ?? 0),
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
        $update = $db->prepare('UPDATE course_enrollments SET
            last_attended_date=CASE WHEN last_attended_date IS NULL OR last_attended_date<? THEN ? ELSE last_attended_date END,
            progress_json=? WHERE id=?');
        $update->execute([$attendedOn, $attendedOn, $progress, $enrollmentId]);
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        fail('could not save attendance', 500);
    }
    respond(['ok' => true, 'attendance' => [
        'enrollment_id' => $enrollmentId,
        'attended_on' => $attendedOn,
        'minutes' => $minutes,
        'note' => $note,
        'progress' => json_decode($progress, true),
    ]]);
}

if ($action === 'upload') {
    if ($method !== 'POST') fail('use POST', 405);
    $user = current_user();
    $in = input();
    $title = mb_substr(trim((string) ($in['title'] ?? '')), 0, 255);
    if ($title === '') fail('title required', 422);
    $siteUrl = trim((string) ($in['site_url'] ?? ''));
    if (!course_valid_url($siteUrl)) fail('valid site_url required', 422);
    $rating = (float) ($in['rating'] ?? 0);
    if (!is_numeric($in['rating'] ?? 0) || $rating < 0 || $rating > 5) fail('invalid rating', 422);
    $insert = $db->prepare('INSERT INTO course_uploads
        (user_id,title,category,description,rating,lessons_count,quizzes_count,assignments_count,site_url,status)
        VALUES (?,?,?,?,?,?,?,?,?,\'pending\')');
    $insert->execute([
        $user['id'], $title,
        mb_substr(trim((string) ($in['category'] ?? '')), 0, 100),
        (string) ($in['description'] ?? ''),
        $rating,
        course_int_input($in['lessons_count'] ?? 0, 'lessons_count'),
        course_int_input($in['quizzes_count'] ?? 0, 'quizzes_count'),
        course_int_input($in['assignments_count'] ?? 0, 'assignments_count'),
        $siteUrl,
    ]);
    respond(['ok' => true, 'id' => (int) $db->lastInsertId(), 'status' => 'pending'], 201);
}

if ($action === 'review') {
    if ($method !== 'POST') fail('use POST', 405);
    course_require_admin();
    $in = input();
    $uploadId = (int) ($in['upload_id'] ?? 0);
    $status = (string) ($in['status'] ?? '');
    if ($uploadId <= 0) fail('upload_id required', 422);
    if (!in_array($status, ['approved', 'rejected'], true)) fail('invalid review status', 422);
    $reviewNote = mb_substr(trim((string) ($in['review_note'] ?? '')), 0, 500);
    $db->beginTransaction();
    try {
        $query = $db->prepare('SELECT * FROM course_uploads WHERE id=? FOR UPDATE');
        $query->execute([$uploadId]);
        $upload = $query->fetch(PDO::FETCH_ASSOC);
        if (!is_array($upload)) {
            $db->rollBack();
            fail('upload not found', 404);
        }
        if ($upload['status'] !== 'pending') {
            $db->rollBack();
            fail('upload already reviewed', 409);
        }
        $courseId = null;
        if ($status === 'approved') {
            if (!course_valid_url((string) $upload['site_url'])) {
                $db->rollBack();
                fail('invalid site_url', 422);
            }
            $course = $db->prepare('INSERT INTO courses
                (category,title,description,rating,lessons_count,quizzes_count,assignments_count,status,site_url)
                VALUES (?,?,?,?,?,?,?,\'published\',?)');
            $course->execute([
                $upload['category'], $upload['title'], $upload['description'], $upload['rating'],
                $upload['lessons_count'], $upload['quizzes_count'], $upload['assignments_count'], $upload['site_url'],
            ]);
            $courseId = (int) $db->lastInsertId();
        }
        $update = $db->prepare('UPDATE course_uploads SET status=?,course_id=?,review_note=?,updated_at=NOW() WHERE id=?');
        $update->execute([$status, $courseId, $reviewNote, $uploadId]);
        $db->commit();
    } catch (Throwable $error) {
        if ($db->inTransaction()) $db->rollBack();
        fail('could not review upload', 500);
    }
    respond(['ok' => true, 'id' => $uploadId, 'status' => $status, 'course_id' => $courseId]);
}

fail('unknown course action', 404);
