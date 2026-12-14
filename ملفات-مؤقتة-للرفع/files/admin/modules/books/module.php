<?php
declare(strict_types=1);

// وحدة الكتب — أضف كتاباً (اسم/مؤلف/وصف/تصنيف) وارفع ملف PDF، فيظهر لاحقاً في تطبيق Y-Dimension للتحميل.
// الرفع يخزن الملف في assets/uploads/ (مسطح) والسجل يحفظ اسم الملف فقط — وحدة مستقلة بلا تعديل على النواة.

$bookCats = [
    'روايات' => 'روايات وأدب', 'دينية' => 'كتب دينية', 'نفسية' => 'علم النفس وتطوير الذات',
    'رياضة' => 'رياضة ولياقة', 'تاريخ' => 'تاريخ وتراجم', 'علوم' => 'علوم وتكنولوجيا', 'أخرى' => 'أخرى',
];
$bookLangs = ['عربي' => 'عربي', 'مترجم' => 'مترجم', 'إنجليزي' => 'إنجليزي'];

/** حفظ رفع PDF: فحص MIME حقيقي + حد 200MB + اسم عشوائي آمن. يعيد اسم الملف أو null. */
$savePdf = static function (array $file): ?string {
    if (empty($file['name']) || !is_uploaded_file($file['tmp_name'])) return null;
    if ((int) $file['size'] > 200 * 1024 * 1024) return null;
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    if ($mime !== 'application/pdf') return null;
    $name = 'book_' . bin2hex(random_bytes(12)) . '.pdf';
    if (!is_dir(upload_dir())) @mkdir(upload_dir(), 0755, true);
    return move_uploaded_file($file['tmp_name'], upload_dir() . $name) ? $name : null;
};

return [
    'title' => ['ar' => 'الكتب (المكتبة)', 'en' => 'Books Library'], 'icon' => '📚', 'group' => 'content', 'order' => 55, 'version' => 1,
    'schema' => fn(array $T) => [
        "CREATE TABLE IF NOT EXISTS books_catalog (id {$T['id']}, title VARCHAR(255), author VARCHAR(255) NULL, category VARCHAR(60) NULL,
          description {$T['big']} NULL, lang VARCHAR(20) NULL, pages INT DEFAULT 0, pdf_file VARCHAR(255) NULL,
          cover VARCHAR(255) NULL, sort_order INT DEFAULT 0, hidden INT DEFAULT 0, downloads INT DEFAULT 0,
          ts_created {$T['ts_created']}, ts_updated {$T['ts_updated']})" . $T['tail'],
        "CREATE INDEX IF NOT EXISTS idx_books_catalog_cat ON books_catalog (category, sort_order)",
    ],
    'badge' => fn(): int => (int) val("SELECT COUNT(*) FROM books_catalog WHERE pdf_file IS NULL OR pdf_file = ''"),
    'widgets' => fn(): array => [
        ['label' => '📚 كتب', 'value' => (string) (int) val('SELECT COUNT(*) FROM books_catalog')],
        ['label' => '📎 بملف PDF', 'value' => (string) (int) val("SELECT COUNT(*) FROM books_catalog WHERE pdf_file <> '' AND pdf_file IS NOT NULL")],
    ],
    'actions' => [
        'save' => function () use ($bookCats, $bookLangs, $savePdf): void {
            $id = PN('id');
            $old = $id ? row('SELECT * FROM books_catalog WHERE id=?', [$id]) : null;
            $title = mb_substr(P('title'), 0, 255);
            if ($title === '') { flash('اسم الكتاب مطلوب', false); adm_back('books', ['edit' => $id]); }
            $d = [
                'title' => $title,
                'author' => mb_substr(P('author'), 0, 255),
                'category' => array_key_exists(P('category'), $bookCats) ? P('category') : array_key_first($bookCats),
                'description' => mb_substr(P('description'), 0, 60000),
                'lang' => array_key_exists(P('lang'), $bookLangs) ? P('lang') : array_key_first($bookLangs),
                'pages' => PN('pages'),
                'sort_order' => PN('sort_order'),
                'hidden' => PB('hidden'),
                'ts_updated' => time(),
            ];
            if (!empty($_FILES['pdf_file']['name'])) {
                $n = $savePdf($_FILES['pdf_file']);
                if ($n) {
                    if (!empty($old['pdf_file'])) delete_upload((string) $old['pdf_file']);
                    $d['pdf_file'] = $n;
                } else {
                    flash('تعذّر رفع ملف PDF (يجب أن يكون PDF حتى 200MB).', false);
                }
            }
            if (!empty($_FILES['cover']['name'])) {
                $img = handle_image_upload($_FILES['cover']);
                if ($img) { if (!empty($old['cover'])) delete_upload((string) $old['cover']); $d['cover'] = $img; }
            }
            if ($old) { upd('books_catalog', $d, 'id=?', [$id]); $newId = $id; }
            else { $d['ts_created'] = time(); $newId = ins('books_catalog', $d); }
            audit('books_save', (string) $newId);
            flash('تم الحفظ.');
            adm_back('books');
        },
        'delete' => function (): void {
            $id = PN('id');
            $old = row('SELECT * FROM books_catalog WHERE id=?', [$id]);
            if (!$old) return;
            if (!empty($old['pdf_file'])) delete_upload((string) $old['pdf_file']);
            if (!empty($old['cover'])) delete_upload((string) $old['cover']);
            q('DELETE FROM books_catalog WHERE id=?', [$id]);
            audit('books_delete', (string) $id);
            flash('تم الحذف.');
            adm_back('books');
        },
    ],
    'view' => function (array $mod) use ($bookCats, $bookLangs): void {
        adm_h('📚 الكتب (المكتبة)', 'أضف كتاباً وارفع PDF — يظهر لاحقاً في تطبيق Y-Dimension');
        $id = isset($_GET['edit']) ? (int) $_GET['edit'] : 0;
        $r = $id ? row('SELECT * FROM books_catalog WHERE id=?', [$id]) : null;
        if ($id && !$r) { echo '<div class="note bad">الكتاب غير موجود.</div>'; return; }

        if ($id || isset($_GET['new'])) {
            f_open('books', 'save', ['id' => $id], true, 'form');
            f_in('title', 'اسم الكتاب', (string) ($r['title'] ?? ''), 'text', 'maxlength="255" required');
            f_in('author', 'المؤلف', (string) ($r['author'] ?? ''), 'text', 'maxlength="255"');
            f_sel('category', 'التصنيف', $bookCats, $r['category'] ?? 'أخرى');
            f_sel('lang', 'اللغة', $bookLangs, $r['lang'] ?? 'عربي');
            f_ta('description', 'الوصف (يظهر في التطبيق)', (string) ($r['description'] ?? ''), 4);
            f_in('pages', 'عدد الصفحات', (string) (int) ($r['pages'] ?? 0), 'number');
            echo '<div class="f-row"><label>ملف PDF</label><input type="file" name="pdf_file" accept="application/pdf">';
            if (!empty($r['pdf_file'])) {
                echo '<p><small>الملف الحالي: <a href="' . e(upload_url((string) $r['pdf_file'])) . '" target="_blank">' . e((string) $r['pdf_file']) . '</a> — رفع ملف جديد يستبدله.</small></p>';
            }
            echo '</div>';
            f_image('cover', 'الغلاف', $r['cover'] ?? null);
            f_in('sort_order', 'الترتيب', (string) (int) ($r['sort_order'] ?? 0), 'number');
            f_chk('hidden', 'مخفي عن التطبيق', !empty($r['hidden']));
            echo '<div class="f-row"><button class="btn" type="submit">حفظ</button> <a class="btn ghost" href="' . e(adm_url('books')) . '">رجوع</a></div>';
            echo '</form>';
            return;
        }

        echo '<div class="row" style="margin-bottom:14px"><a class="btn" href="' . e(adm_url('books', ['new' => 1])) . '">+ إضافة كتاب</a></div>';
        $data = rows('SELECT * FROM books_catalog ORDER BY sort_order, id');
        if (!$data) { echo '<div class="panel"><p class="muted">لا توجد كتب بعد — أضف أول كتاب.</p></div>'; return; }
        echo '<div class="panel tw"><table><thead><tr><th>الكتاب</th><th>التصنيف</th><th>الصفحات</th><th>PDF</th><th>تحميلات</th><th></th></tr></thead><tbody>';
        foreach ($data as $row) {
            echo '<tr><td><b>' . e($row['title']) . '</b><br><small>' . e((string) $row['author']) . '</small></td>';
            echo '<td>' . e((string) $row['category']) . '</td><td>' . (int) $row['pages'] . '</td>';
            echo '<td>' . (!empty($row['pdf_file']) ? '✅' : '—') . '</td><td>' . (int) $row['downloads'] . '</td>';
            echo '<td class="acts"><a class="btn ghost sm" href="' . e(adm_url('books', ['edit' => $row['id']])) . '">تعديل</a>';
            btn_post('books', 'delete', ['id' => $row['id']], 'حذف', 'btn danger sm', 'حذف هذا الكتاب نهائياً؟');
            echo '</td></tr>';
        }
        echo '</tbody></table></div>';
    },
];
