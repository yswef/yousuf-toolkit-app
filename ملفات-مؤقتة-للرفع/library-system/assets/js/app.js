// sidebar
const sidebar = document.getElementById('sidebar');
const overlay = document.getElementById('sidebarOverlay');
document.getElementById('sidebarToggle')?.addEventListener('click', () => {
    sidebar.classList.add('open');
    overlay.classList.add('show');
});
overlay?.addEventListener('click', closeSidebar);
function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
}

// generic modal helpers, modals are just .modal-overlay divs with data-modal="name"
function openModal(id) {
    document.getElementById(id)?.classList.add('show');
}
function closeModal(id) {
    document.getElementById(id)?.classList.remove('show');
}
document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
});

// long-press (or just click on desktop) to copy a name in ar/en
document.querySelectorAll('.copyable').forEach(el => {
    let timer;
    const doCopy = () => {
        navigator.clipboard.writeText(el.dataset.copy || el.textContent.trim()).then(() => {
            el.classList.add('copied');
            setTimeout(() => el.classList.remove('copied'), 1500);
        });
    };
    el.addEventListener('click', doCopy); // desktop
    el.addEventListener('touchstart', () => { timer = setTimeout(doCopy, 500); });
    el.addEventListener('touchend', () => clearTimeout(timer));
});

async function postJson(url, data) {
    const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    });
    if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'unknown error' }));
        throw new Error(body.error || `request failed (${res.status})`);
    }
    return res.json();
}

// favorite star toggle
document.querySelectorAll('.favorite-toggle').forEach(btn => {
    btn.addEventListener('click', async () => {
        try {
            const r = await postJson('/actions/toggle_favorite.php', { book_id: btn.dataset.bookId });
            btn.classList.toggle('active', r.is_favorite);
        } catch (e) {
            alert('تعذر تحديث المفضلة: ' + e.message);
        }
    });
});

document.querySelectorAll('.author-favorite-toggle').forEach(btn => {
    btn.addEventListener('click', async () => {
        try {
            const r = await postJson('/actions/toggle_author_favorite.php', { author_id: btn.dataset.authorId });
            btn.classList.toggle('active', r.is_favorite);
        } catch (e) {
            alert('تعذر تحديث المفضلة: ' + e.message);
        }
    });
});

// delete with undo (soft delete, status flips to 'deleted')
document.querySelectorAll('.btn-delete').forEach(btn => {
    btn.addEventListener('click', async () => {
        if (!confirm('نقل الكتاب لسلة المحذوفات؟')) return;
        try {
            await postJson('/actions/delete_book.php', { book_id: btn.dataset.bookId });
            btn.closest('.book-row')?.remove();
        } catch (e) {
            alert('فشل الحذف: ' + e.message);
        }
    });
});

document.querySelectorAll('.btn-restore').forEach(btn => {
    btn.addEventListener('click', async () => {
        try {
            await postJson('/actions/restore_book.php', { book_id: btn.dataset.bookId });
            btn.closest('.book-row')?.remove();
        } catch (e) {
            alert('فشل الاسترجاع: ' + e.message);
        }
    });
});

// reject modal: open, pick reason, submit
document.querySelectorAll('.btn-reject').forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = document.getElementById('rejectModal');
        modal.querySelector('[name=book_id]').value = btn.dataset.bookId;
        openModal('rejectModal');
    });
});
document.getElementById('rejectForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const bookId = form.book_id.value;
    try {
        await postJson('/actions/reject_book.php', {
            book_id: bookId,
            reason: form.reason.value,
            note: form.note.value,
        });
        document.querySelector(`.book-row[data-book-id="${bookId}"]`)?.remove();
        closeModal('rejectModal');
        form.reset();
    } catch (e2) {
        alert('فشل الرفض: ' + e2.message);
    }
});

// download/compare modal: opens with the book's recorded data, lets you upload the pdf,
// server compares page count + size and flags mismatched fields in red
document.querySelectorAll('.btn-download').forEach(btn => {
    btn.addEventListener('click', () => {
        const modal = document.getElementById('downloadModal');
        modal.querySelector('[name=book_id]').value = btn.dataset.bookId;
        modal.querySelector('.compare-result')?.remove();
        modal.querySelectorAll('.field-row').forEach(f => f.classList.remove('mismatch'));
        fetch('/actions/get_book.php?id=' + btn.dataset.bookId)
            .then(r => r.json())
            .then(book => {
                modal.querySelector('[name=rec_pages]').value = book.page_count ?? '';
                modal.querySelector('[name=rec_size]').value = book.file_size ?? '';
                modal.querySelector('.book-name-display').textContent = book.name_ar;
            });
        openModal('downloadModal');
    });
});

document.getElementById('downloadForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const fd = new FormData(form);
    const submitBtn = form.querySelector('button[type=submit]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'جاري الرفع والمقارنة...';
    try {
        const res = await fetch('/actions/upload_compare.php', { method: 'POST', body: fd });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'فشل الرفع');

        form.querySelectorAll('.field-row').forEach(f => f.classList.remove('mismatch'));
        const noteEl = form.querySelector('.compare-note');
        if (noteEl) noteEl.remove();
        if (data.page_count_unknown) {
            const note = document.createElement('p');
            note.className = 'compare-note';
            note.style.cssText = 'font-size:12px;color:var(--yellow);margin-top:8px;';
            note.textContent = 'تعذّر عدّ الصفحات تلقائياً لهذا الملف (بنية PDF مضغوطة) — راجع العدد يدوياً.';
            form.querySelector('.confirm-step').before(note);
        }
        if (data.mismatches?.length) {
            data.mismatches.forEach(field => {
                form.querySelector(`[data-field="${field}"]`)?.classList.add('mismatch');
            });
            form.querySelector('[name=confirm_btn]').textContent = 'تأكيد رغم الاختلاف (تحقق يدوياً أولاً)';
        } else {
            form.querySelector('[name=confirm_btn]').textContent = 'تأكيد ونقل للمكتبة';
        }
        form.querySelector('.confirm-step').style.display = 'block';
    } catch (e2) {
        alert(e2.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'رفع ومقارنة';
    }
});

document.getElementById('confirmMoveBtn')?.addEventListener('click', async () => {
    const form = document.getElementById('downloadForm');
    if (!confirm('تأكيد نهائي: نقل الكتاب للمكتبة؟')) return;
    try {
        await postJson('/actions/confirm_move.php', { book_id: form.book_id.value });
        document.querySelector(`.book-row[data-book-id="${form.book_id.value}"]`)?.remove();
        closeModal('downloadModal');
    } catch (e) {
        alert('فشل التأكيد: ' + e.message);
    }
});
