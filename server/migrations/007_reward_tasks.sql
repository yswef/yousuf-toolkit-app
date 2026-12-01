ALTER TABLE users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 0;

CREATE TABLE reward_tasks (
    id VARCHAR(80) NOT NULL,
    title VARCHAR(160) NOT NULL,
    description VARCHAR(600) NOT NULL DEFAULT '',
    xp INT UNSIGNED NOT NULL DEFAULT 10,
    coins INT UNSIGNED NOT NULL DEFAULT 2,
    kind VARCHAR(24) NOT NULL DEFAULT 'claim',
    active TINYINT(1) NOT NULL DEFAULT 1,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reward_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reward_task_claims (
    user_id INT UNSIGNED NOT NULL,
    task_id VARCHAR(80) NOT NULL,
    note VARCHAR(600) NOT NULL DEFAULT '',
    claimed_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, task_id),
    KEY idx_reward_claimed (claimed_at),
    CONSTRAINT fk_reward_claim_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_reward_claim_task FOREIGN KEY (task_id) REFERENCES reward_tasks (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE reward_email_codes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    code_hash VARCHAR(255) NOT NULL,
    expires_at BIGINT NOT NULL,
    used_at BIGINT NOT NULL DEFAULT 0,
    attempts TINYINT UNSIGNED NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL,
    PRIMARY KEY (id),
    KEY idx_reward_code_user (user_id, created_at),
    CONSTRAINT fk_reward_code_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO reward_tasks (id,title,description,xp,coins,kind,active,created_at) VALUES
('permission_notifications','تفعيل الإشعارات','فعّل الإشعارات لتصلك تذكيرات ومكافآت التطبيق.',10,2,'claim',1,0),
('permission_usage','السماح بإحصاءات الاستخدام','افتح إعدادات الوصول للاستخدام واسمح للتطبيق بقراءة وقت الاستخدام.',10,2,'claim',1,0),
('permission_contacts','السماح بجهات الاتصال','فعّل صلاحية جهات الاتصال عند استخدام ميزة الحسابات.',10,2,'claim',1,0),
('permission_sms','السماح بقراءة الرسائل','فعّل صلاحية الرسائل لقراءة إشعارات التحويلات المالية التي تختارها.',10,2,'claim',1,0),
('permission_microphone','السماح بالميكروفون','فعّل الميكروفون لتسجيل الملاحظات الصوتية والإدخال بالصوت.',10,2,'claim',1,0),
('permission_location','السماح بالموقع','فعّل الموقع للميزات التي تحتاج تحديد المكان.',10,2,'claim',1,0),
('permission_media','السماح بالصور والوسائط','فعّل صلاحية الصور للوصول إلى الصور التي تختارها داخل التطبيق.',10,2,'claim',1,0),
('permission_phone','السماح بحالة الهاتف','فعّل حالة الهاتف لاستخدام معلومات الجهاز المرتبطة بأدواته.',10,2,'claim',1,0),
('permission_storage','السماح بإدارة الملفات','فعّل الوصول إلى الملفات لإدارة الملفات التي تختارها داخل التطبيق.',10,2,'claim',1,0),
('permission_alarm','السماح بالتنبيهات الدقيقة','فعّل التنبيهات الدقيقة حتى تعمل التذكيرات في وقتها.',10,2,'claim',1,0),
('review_app','تقييم التطبيق','قيّم التطبيق واكتب رأيك وملاحظة مفيدة. اكتب الملاحظة في خانة الإكمال.',50,10,'note',1,0),
('verify_email','توثيق البريد الإلكتروني','أرسل رمز تحقق إلى بريد حسابك وأدخله لإكمال التوثيق.',0,100,'email',1,0),
('purchase_app','شراء التطبيق','اشترِ التطبيق وفعّل ترخيص حسابك، ثم استلم مكافأة العملات.',0,1000,'license',1,0),
('first_coin_pack','شراء أول حزمة عملات','عند توفر الدفع داخل التطبيق، ستحصل على ضعف العملات في أول عملية شراء.',0,0,'purchase',1,0),
('share_forum','المشاركة في المنتدى','شارك نصيحة مفيدة أو ساعد مستخدماً آخر في المنتدى.',10,2,'claim',1,0),
('invite_friend','دعوة صديق','شارك التطبيق مع صديق وعرّفه على ميزاته.',10,2,'claim',1,0),
('complete_profile','إكمال الملف الشخصي','أضف اسمك وهدفك وفريقك إلى ملفك الشخصي.',10,2,'claim',1,0);
