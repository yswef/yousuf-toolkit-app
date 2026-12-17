<div class="modal-overlay" id="downloadModal">
    <div class="modal-box">
        <h2 class="book-name-display">بيانات الكتاب</h2>
        <form id="downloadForm" enctype="multipart/form-data">
            <input type="hidden" name="book_id">
            <div class="field-row" data-field="page_count">
                <label>عدد الصفحات المسجل</label>
                <input type="text" name="rec_pages" readonly>
            </div>
            <div class="field-row" data-field="file_size">
                <label>حجم الملف المسجل</label>
                <input type="text" name="rec_size" readonly>
            </div>
            <div class="field-row">
                <label>ملف PDF</label>
                <input type="file" name="pdf_file" accept="application/pdf" required>
            </div>
            <button type="submit" class="btn">رفع ومقارنة</button>

            <div class="confirm-step" style="display:none; margin-top:14px;">
                <p style="font-size:13px; color:var(--text-dim)">
                    راجع الحقول الحمراء يدوياً قبل التأكيد (فحص مرتين).
                </p>
                <button type="button" name="confirm_btn" id="confirmMoveBtn" class="btn">تأكيد ونقل للمكتبة</button>
            </div>
        </form>
        <button class="btn secondary" data-close-modal="downloadModal" style="margin-top:10px;">إغلاق</button>
    </div>
</div>

<div class="modal-overlay" id="rejectModal">
    <div class="modal-box">
        <h2>سبب الرفض</h2>
        <form id="rejectForm">
            <input type="hidden" name="book_id">
            <div class="field-row">
                <label>السبب</label>
                <select name="reason" required>
                    <option value="لم_أجده">لم أجده</option>
                    <option value="مدفوع_وحقوق">كان بفلوس / عليه حقوق</option>
                    <option value="ليس_جيداً">ليس جيداً</option>
                    <option value="أخرى">أسباب أخرى</option>
                </select>
            </div>
            <div class="field-row">
                <label>ملاحظة (اختياري)</label>
                <textarea name="note" rows="3"></textarea>
            </div>
            <button type="submit" class="btn danger">تأكيد الرفض</button>
        </form>
        <button class="btn secondary" data-close-modal="rejectModal" style="margin-top:10px;">إغلاق</button>
    </div>
</div>
