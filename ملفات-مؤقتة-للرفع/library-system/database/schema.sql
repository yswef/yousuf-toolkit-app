-- library-system schema
-- status on `books` drives which "page" a book shows up on instead of
-- duplicating tables for moved/deleted/rejected — fewer joins, one source of truth.

CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_ar TEXT NOT NULL UNIQUE,
    description TEXT,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tags (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    UNIQUE(category_id, name_ar)
);
CREATE INDEX IF NOT EXISTS idx_tags_category ON tags(category_id);

-- level 3 of the sidebar. target is 700+ across the site, seeded gradually (see docs/content-plan.md)
CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    is_hidden INTEGER NOT NULL DEFAULT 0,
    sort_order INTEGER NOT NULL DEFAULT 0,
    UNIQUE(tag_id, name_ar)
);
CREATE INDEX IF NOT EXISTS idx_topics_tag ON topics(tag_id);

CREATE TABLE IF NOT EXISTS authors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_ar TEXT,
    name_en TEXT,
    bio TEXT,
    birth_year TEXT,
    nationality TEXT,
    website TEXT,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS series (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_ar TEXT NOT NULL,
    color_code TEXT NOT NULL DEFAULT '#6366f1'
);

-- page 10: batches of newly-moved books waiting to be pulled out as json/zip
-- (defined before `books` since books.extraction_batch_id points at it)
CREATE TABLE IF NOT EXISTS extraction_batches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    status TEXT NOT NULL DEFAULT 'open', -- open | extracted
    book_count INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    extracted_at TEXT
);

CREATE TABLE IF NOT EXISTS books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_ar TEXT NOT NULL,
    name_en TEXT,
    category_id INTEGER REFERENCES categories(id),
    tag_id INTEGER REFERENCES tags(id),
    topic_id INTEGER REFERENCES topics(id),
    release_date TEXT,
    author_id INTEGER REFERENCES authors(id),
    description TEXT,
    rating REAL NOT NULL DEFAULT 0,
    sales_count INTEGER NOT NULL DEFAULT 0,
    page_count INTEGER NOT NULL DEFAULT 0,
    has_part2 INTEGER NOT NULL DEFAULT 0,
    series_id INTEGER REFERENCES series(id),
    part_number INTEGER NOT NULL DEFAULT 0,
    similar_books TEXT,      -- JSON array, stored as text (sqlite has no native array type)
    keywords TEXT,           -- JSON array, stored as text
    language TEXT,
    is_bilingual INTEGER NOT NULL DEFAULT 0,
    publisher TEXT,
    isbn TEXT,
    file_format TEXT NOT NULL DEFAULT 'PDF',
    file_size TEXT,          -- human-readable, e.g. "12.4 MB", comes from the json
    download_url TEXT,
    read_status TEXT NOT NULL DEFAULT 'غير_مقروء',
    my_rating INTEGER NOT NULL DEFAULT 0,
    my_notes TEXT,
    read_count INTEGER NOT NULL DEFAULT 0,
    difficulty_level TEXT,
    target_audience TEXT,
    cover_image TEXT,        -- set once a book is accepted/moved (first PDF page render)
    status TEXT NOT NULL DEFAULT 'pending', -- pending | moved | deleted | rejected
    reject_reason TEXT,
    reject_note TEXT,
    is_favorite INTEGER NOT NULL DEFAULT 0,
    uploaded_pdf_path TEXT,
    uploaded_page_count INTEGER,
    uploaded_file_size INTEGER, -- bytes, measured straight off the uploaded file
    data_mismatch INTEGER NOT NULL DEFAULT 0,
    added_at TEXT NOT NULL DEFAULT (datetime('now')),
    moved_at TEXT,
    deleted_at TEXT,
    rejected_at TEXT,
    extraction_batch_id INTEGER REFERENCES extraction_batches(id)
);
CREATE INDEX IF NOT EXISTS idx_books_status ON books(status);
CREATE INDEX IF NOT EXISTS idx_books_category ON books(category_id);
CREATE INDEX IF NOT EXISTS idx_books_tag ON books(tag_id);
CREATE INDEX IF NOT EXISTS idx_books_topic ON books(topic_id);
CREATE INDEX IF NOT EXISTS idx_books_series ON books(series_id);
CREATE INDEX IF NOT EXISTS idx_books_author ON books(author_id);
CREATE INDEX IF NOT EXISTS idx_books_name_ar ON books(name_ar);

-- page 6: things not yet acquired (missing series parts, missing translation of a book you have)
CREATE TABLE IF NOT EXISTS remaining_books (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_book_id INTEGER REFERENCES books(id) ON DELETE SET NULL,
    category_id INTEGER REFERENCES categories(id),
    series_id INTEGER REFERENCES series(id),
    name_ar TEXT,
    name_en TEXT,
    reason TEXT NOT NULL, -- missing_part | missing_translation
    language_needed TEXT,
    part_number INTEGER NOT NULL DEFAULT 0,
    color_code TEXT NOT NULL DEFAULT '#6366f1',
    fulfilled INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_remaining_category ON remaining_books(category_id);

-- page 2: global bestsellers reference list, separate from the user's own library
CREATE TABLE IF NOT EXISTS best_sellers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domain TEXT NOT NULL,
    book_name_ar TEXT,
    book_name_en TEXT,
    author_name TEXT,
    rating REAL,
    sales_count INTEGER,
    notes TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_bestsellers_domain ON best_sellers(domain);

-- page 11
CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
);
