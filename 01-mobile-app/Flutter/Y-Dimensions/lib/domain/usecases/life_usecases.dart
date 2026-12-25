// حالات الاستخدام (Use Cases) — دوال نقية: (state, input, now) → Result<state>.
// منقولة من Store.kt مع الحفاظ على القواعد: الطاقة، النقاط/XP، تكرار المهام،
// أرشفة المهام المنجزة، ربط الدخل/المصروف بالمحافظ، مكافأة الماء والصلاة.
import '../../core/error/failure.dart';
import '../economy/economy_config.dart';
import '../entities/entities.dart';
import '../entities/life_state.dart';
import '../entities/sleep.dart';

const int _archiveDoneAfterMs = 30 * 24 * 60 * 60 * 1000;
const int _archiveMax = 300;
const int _energyRefillStepMs = 30 * 60 * 1000;
const int _energyRefillAmount = 20;
const int _waterRewardStepMl = 250;
const int _waterMaxMl = 10000;

int _atLeast0(int v) => v < 0 ? 0 : v;
int _capInt(int v, int max) => v < 0 ? 0 : (v > max ? max : v);

String dayKey(DateTime d) =>
    '${d.year.toString().padLeft(4, '0')}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

/// يطبّق قواعد الاقتصاد على LifeState. كل دالة ترجع حالة جديدة ولا تعدّل القديمة.
class LifeRules {
  const LifeRules(this.cfg);
  final EconomyConfig cfg;

  // ---------- نقاط وطاقة ----------
  LifeState _addPoints(LifeState s, int v) =>
      v <= 0 ? s : s.copyWith(points: s.points + v, xp: s.xp + v);

  LifeState _takePoints(LifeState s, int v) => v <= 0
      ? s
      : s.copyWith(
          points: _atLeast0(s.points - v),
          xp: _atLeast0(s.xp - v),
        );

  int energyMax(LifeState s) => s.energyMax(cfg.energyMax);

  /// يبدأ يوماً جديداً: يعيد الطاقة للحد الأقصى ويؤرشف المهام المنجزة القديمة.
  /// يُستدعى قبل أي عملية تعدّل الحالة (كما يفعل ensureDay في الأصل).
  LifeState ensureDay(LifeState s, DateTime now) {
    final today = dayKey(now);
    if (s.energyDay == today) return s;

    final startOfToday = DateTime(now.year, now.month, now.day).millisecondsSinceEpoch;
    final cutoff = now.millisecondsSinceEpoch - _archiveDoneAfterMs;
    final keep = <Task>[];
    final closed = <Task>[];
    for (final t in s.tasks) {
      final stays = !t.done ||
          t.completedAt <= 0 ||
          (t.completedAt >= cutoff &&
              !(t.repeat != RepeatRule.none && t.completedAt < startOfToday));
      (stays ? keep : closed).add(t);
    }
    return s.copyWith(
      energyDay: today,
      energy: energyMax(s),
      tasks: closed.isEmpty ? s.tasks : keep,
      taskArchive: closed.isEmpty
          ? s.taskArchive
          : [...closed, ...s.taskArchive].take(_archiveMax).toList(),
    );
  }

  /// تعبئة تلقائية: +20 طاقة كل 30 دقيقة حتى الحد الأقصى.
  LifeState refillEnergy(LifeState s, DateTime now) {
    final nowMs = now.millisecondsSinceEpoch;
    if (s.energyUpdatedAt == 0) return s.copyWith(energyUpdatedAt: nowMs);
    final steps = (nowMs - s.energyUpdatedAt) ~/ _energyRefillStepMs;
    if (steps <= 0) return s;
    return s.copyWith(
      energy: _capInt(s.energy + steps * _energyRefillAmount, energyMax(s)),
      energyUpdatedAt: s.energyUpdatedAt + steps * _energyRefillStepMs,
    );
  }

  // ---------- المهام ----------
  Result<LifeState> addTask(
    LifeState s,
    DateTime now, {
    required String title,
    String note = '',
    Priority priority = Priority.normal,
    int dueAt = 0,
    RepeatRule repeat = RepeatRule.none,
    String list = '',
  }) {
    if (title.trim().isEmpty) return const Err(Failure(FailureKind.rule, 'task_title_required'));
    final task = Task(
      id: s.seq,
      title: title.trim(),
      note: note.trim(),
      priority: priority,
      createdAt: now.millisecondsSinceEpoch,
      dueAt: dueAt,
      repeat: repeat,
      list: list.trim(),
    );
    return Ok(s.copyWith(tasks: [...s.tasks, task], seq: s.seq + 1));
  }

  /// تبديل إنجاز المهمة: الإنجاز يستهلك طاقة ويمنح نقاطاً؛ التراجع يعيدهما.
  /// المهمة المتكررة تُنشئ تلقائياً نسختها التالية (يومي/أسبوعي/شهري).
  Result<LifeState> toggleTask(LifeState s0, int id, DateTime now) {
    final s = ensureDay(s0, now);
    final idx = s.tasks.indexWhere((t) => t.id == id);
    if (idx < 0) return const Err(Failure(FailureKind.rule, 'task_not_found'));
    final task = s.tasks[idx];
    final nowMs = now.millisecondsSinceEpoch;

    if (!task.done) {
      if (s.energy < cfg.energyCost) {
        return const Err(Failure(FailureKind.rule, 'not_enough_energy'));
      }
      final next = _addPoints(s.copyWith(energy: s.energy - cfg.energyCost), cfg.pointsTask);
      var tasks = [
        for (final t in next.tasks) t.id == id ? t.copyWith(done: true, completedAt: nowMs) : t,
      ];
      var seq = next.seq;
      if (task.repeat != RepeatRule.none && !tasks.any((t) => t.repeatParentId == id)) {
        final today = DateTime(now.year, now.month, now.day);
        final scheduled = task.dueAt > 0
            ? _dateOnly(DateTime.fromMillisecondsSinceEpoch(task.dueAt))
            : today;
        final base = scheduled.isAfter(today) ? scheduled : today;
        final due = _nextOccurrence(base, task.repeat);
        if (due != null) {
          tasks = [
            ...tasks,
            Task(
              id: seq++,
              title: task.title,
              note: task.note,
              priority: task.priority,
              createdAt: nowMs,
              dueAt: due.millisecondsSinceEpoch,
              repeat: task.repeat,
              list: task.list,
              repeatParentId: id,
            ),
          ];
        }
      }
      return Ok(next.copyWith(tasks: tasks, seq: seq));
    }

    // تراجع عن الإنجاز. إن كانت نسخة لاحقة (ابن) من هذه المهمة المتكررة
    // منجزة بالفعل، نمنع التراجع بدل حذف الابن المنجز أو تركه يتيماً بأب غير
    // منجز (يصلح البند 1.6: التراجع عن الاثنين بعد إكمال الثلاثاء كان يترك
    // سلسلة تكرار مختلّة وقد يمنع توليد نسخة جديدة عند إعادة الإكمال).
    if (s.tasks.any((t) => t.repeatParentId == id && t.done)) {
      return const Err(Failure(FailureKind.rule, 'task_child_completed'));
    }
    var next = s.copyWith(energy: _capInt(s.energy + cfg.energyCost, energyMax(s)));
    next = _takePoints(next, cfg.pointsTask);
    final tasks = [
      for (final t in next.tasks)
        if (t.id == id) t.copyWith(done: false, completedAt: 0) else t,
      // الابن غير المنجز (إن وُجد) يُحذف لأن الأب لم يعد منجزاً فلا يصح أن
      // توجد نسخته التالية بعد؛ الابن المنجز مستحيل الوصول هنا لأن الحارس
      // أعلاه يمنع التراجع في تلك الحالة أصلاً.
    ]..removeWhere((t) => t.repeatParentId == id && !t.done);
    return Ok(next.copyWith(tasks: tasks));
  }

  Result<LifeState> postponeTask(LifeState s, int id, DateTime now) {
    final tomorrow9 = DateTime(now.year, now.month, now.day + 1, 9).millisecondsSinceEpoch;
    if (!s.tasks.any((t) => t.id == id)) {
      return const Err(Failure(FailureKind.rule, 'task_not_found'));
    }
    return Ok(s.copyWith(
      tasks: [for (final t in s.tasks) t.id == id ? t.copyWith(dueAt: tomorrow9) : t],
    ));
  }

  LifeState deleteTask(LifeState s, int id) =>
      s.copyWith(tasks: s.tasks.where((t) => t.id != id).toList());

  /// استعادة مهمة محذوفة (Undo) — لا تكرر المعرّف.
  LifeState restoreTask(LifeState s, Task task) =>
      s.tasks.any((t) => t.id == task.id) ? s : s.copyWith(tasks: [...s.tasks, task]);

  LifeState clearDoneTasks(LifeState s) =>
      s.copyWith(tasks: s.tasks.where((t) => !t.done).toList());

  // ---------- النوم ----------
  /// يسجّل نومة (bedAt/wakeAt بـ epoch ms) ويمنح نقاط النوم. يفشل إن كان
  /// وقت الاستيقاظ لا يسبق وقت النوم أو جودة خارج 1..5.
  Result<LifeState> addSleep(
    LifeState s,
    DateTime now, {
    required int bedAt,
    required int wakeAt,
    int quality = 3,
    String note = '',
  }) {
    if (wakeAt <= bedAt) return const Err(Failure(FailureKind.rule, 'sleep_invalid'));
    final q = quality < 1 ? 1 : quality > 5 ? 5 : quality;
    final entry = SleepEntry(
      id: s.seq,
      bedAt: bedAt,
      wakeAt: wakeAt,
      quality: q,
      note: note.trim(),
    );
    final out = _addPoints(
      s.copyWith(sleepLog: [...s.sleepLog, entry], seq: s.seq + 1),
      cfg.pointsSleep,
    );
    return Ok(out);
  }

  /// عدد الليالي المتتالية المسجَّلة (من أحدث إدخال للوراء).
  int sleepStreak(LifeState s) {
    if (s.sleepLog.isEmpty) return 0;
    final days = s.sleepLog
        .map((e) => dayKey(DateTime.fromMillisecondsSinceEpoch(e.bedAt)))
        .toSet()
        .toList()
      ..sort((a, b) => b.compareTo(a));
    var streak = 1;
    for (var i = 1; i < days.length; i++) {
      final prev = DateTime.parse(days[i - 1]);
      final cur = DateTime.parse(days[i]);
      if (prev.difference(cur).inDays == 1) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  }

  // ---------- المحافظ (CRUD يدوي كامل) ----------
  static String _walletCurrency(String c) {
    final t = c.trim().toUpperCase();
    return t.isEmpty ? 'YER' : t;
  }

  /// يضيف محفظة يدوية (بخلاف التلقائية من addLedger).
  Result<LifeState> addWallet(
    LifeState s, {
    required String name,
    required String currency,
    double balance = 0,
  }) {
    if (name.trim().isEmpty) {
      return const Err(Failure(FailureKind.rule, 'wallet_name_required'));
    }
    final cur = _walletCurrency(currency);
    final wallet = Wallet(
      id: s.seq,
      name: name.trim(),
      balance: balance.isFinite ? balance : 0,
      currency: cur,
    );
    return Ok(s.copyWith(wallets: [...s.wallets, wallet], seq: s.seq + 1));
  }

  /// يعدّل محفظة موجودة (الحقول الفارغة تبقى كما هي).
  Result<LifeState> updateWallet(
    LifeState s,
    int id, {
    String? name,
    String? currency,
    double? balance,
  }) {
    final i = s.wallets.indexWhere((w) => w.id == id);
    if (i < 0) return const Err(Failure(FailureKind.rule, 'wallet_not_found'));
    final w = s.wallets[i];
    final cur = currency == null ? w.currency : _walletCurrency(currency);
    final updated = Wallet(
      id: id,
      name: (name ?? w.name).trim(),
      balance: balance == null ? w.balance : (balance.isFinite ? balance : w.balance),
      currency: cur,
    );
    return Ok(s.copyWith(
      wallets: [for (final x in s.wallets) x.id == id ? updated : x],
    ));
  }

  /// يحذف محفظة يدوية (لا يمسّ القيود المالية الأخرى).
  Result<LifeState> deleteWallet(LifeState s, int id) {
    if (!s.wallets.any((w) => w.id == id)) {
      return const Err(Failure(FailureKind.rule, 'wallet_not_found'));
    }
    return Ok(s.copyWith(wallets: s.wallets.where((w) => w.id != id).toList()));
  }

  // ---------- العادات ----------
  Result<LifeState> addHabit(LifeState s, String title) {
    if (title.trim().isEmpty) return const Err(Failure(FailureKind.rule, 'habit_title_required'));
    return Ok(s.copyWith(
      habits: [...s.habits, Habit(id: s.seq, title: title.trim())],
      seq: s.seq + 1,
    ));
  }

  /// تأكيد عادة اليوم: يزيد التتابع إن كان آخر تأكيد أمس وإلا يبدأ من 1،
  /// ويمنح نصف نقاط المهمة.
  Result<LifeState> checkHabit(LifeState s0, int id, DateTime now) {
    final s = ensureDay(s0, now);
    final today = dayKey(now);
    final yesterday = dayKey(DateTime(now.year, now.month, now.day - 1));
    final h = s.habits.where((x) => x.id == id).firstOrNull;
    if (h == null) return const Err(Failure(FailureKind.rule, 'habit_not_found'));
    if (h.lastDay == today) return Ok(s);
    final streak = h.lastDay == yesterday ? h.streak + 1 : 1;
    final habits = [
      for (final x in s.habits)
        x.id == id
            ? x.copyWith(streak: streak, best: streak > x.best ? streak : x.best, lastDay: today)
            : x,
    ];
    return Ok(_addPoints(s.copyWith(habits: habits), cfg.pointsTask ~/ 2));
  }

  // ---------- المال ----------
  /// يوحّد رمز العملة (SAR/YER/USD؛ غير ذلك → YER كما في الأصل).
  String normalizeCurrency(String c) {
    switch (c.trim().toUpperCase()) {
      case 'SAR':
      case 'ر.س':
      case 'ريال سعودي':
      case 'السعودي':
        return 'SAR';
      case 'USD':
      case r'$':
        return 'USD';
      default:
        return 'YER';
    }
  }

  /// يضيف حركة مالية ويعدّل رصيد المحفظة المقابلة للعملة (يُنشئها إن لم توجد).
  Result<LifeState> addLedger(
    LifeState s,
    DateTime now, {
    required String title,
    required double amount,
    required bool income,
    required String category,
    String note = '',
    String currency = 'YER',
    int? at,
  }) {
    if (title.trim().isEmpty || !amount.isFinite || amount <= 0) {
      return const Err(Failure(FailureKind.rule, 'ledger_invalid'));
    }
    final code = normalizeCurrency(currency);
    var seq = s.seq;
    final entry = LedgerEntry(
      id: seq++,
      title: title.trim(),
      amount: amount,
      income: income,
      category: categoryKeys.contains(category) ? category : 'other',
      at: at ?? now.millisecondsSinceEpoch,
      note: note.trim(),
      currency: code,
    );
    var wallets = s.wallets;
    final delta = income ? amount : -amount;
    final i = wallets.indexWhere((w) => w.currency == code);
    if (i >= 0) {
      wallets = [for (final w in wallets) w.id == wallets[i].id ? w.copyWith(balance: w.balance + delta) : w];
    } else {
      // بلا اسم نصي صلب هنا (يصلح البندين 3.3/4.3): حقل `name` يبقى فارغاً،
      // وطبقة العرض (money_screen.dart) تولّد اسماً مُترجماً من مفتاح
      // `wallet_<currency>` عند الفراغ — فلا تُقحَم نصوص عرض داخل Domain.
      wallets = [...wallets, Wallet(id: seq++, name: '', balance: delta, currency: code)];
    }
    return Ok(s.copyWith(ledger: [...s.ledger, entry], wallets: wallets, seq: seq));
  }

  /// حذف حركة مع عكس أثرها على المحفظة (تحسين: الأصل لا يعكس رصيد المحفظة عند الحذف).
  Result<LifeState> deleteLedger(LifeState s, int id) {
    final e = s.ledger.where((x) => x.id == id).firstOrNull;
    if (e == null) return const Err(Failure(FailureKind.rule, 'ledger_not_found'));
    final delta = e.income ? -e.amount : e.amount;
    final target = s.wallets.where((w) => w.currency == e.currency).firstOrNull;
    return Ok(s.copyWith(
      ledger: s.ledger.where((x) => x.id != id).toList(),
      wallets: [
        for (final w in s.wallets)
          if (w.id == target?.id) w.copyWith(balance: w.balance + delta) else w,
      ],
    ));
  }

  // ---------- الماء ----------
  /// إضافة/إنقاص ماء (مل). تُمنح النقاط لكل 250 مل حتى بلوغ هدف اليوم فقط.
  LifeState addWater(LifeState s0, int deltaMl, DateTime now) {
    final s = ensureDay(s0, now);
    if (deltaMl == 0) return s;
    final day = dayKey(now);
    final current = s.water[day] ?? 0;
    final next = _capInt(current + deltaMl, _waterMaxMl);
    if (next == current) return s;
    final cap = s.waterGoalMl;
    // حدود خطوات متّسقة في الاتجاهين (طرح/قسمة صحيحة بالأرضية للسالب
    // والموجب كليهما) بدل منح الإضافة بسقف الخطوة (ceil) وعقاب الإنقاص
    // بأرضيتها مع حدّ أدنى خطوة واحدة — عدم التناظر السابق كان يسمح بتضخيم
    // النقاط بتكرار ‎+خطوة/−خطوة بلا حدود (يصلح البند 1.13). الكود القديم
    // منقول حرفياً من Store.kt الأصل وبه نفس العيب، فهذا تحسين حقيقي وليس
    // مجرد نقل أمين لمنطق معيب.
    int cappedSteps(int ml) => (ml < cap ? ml : cap) ~/ _waterRewardStepMl;
    final steps = cappedSteps(next) - cappedSteps(current);
    var out = s.copyWith(water: {...s.water, day: next});
    if (steps > 0) {
      out = _addPoints(out, cfg.pointsWater * steps);
    } else if (steps < 0) {
      out = _takePoints(out, cfg.pointsWater * -steps);
    }
    return out;
  }

  // ---------- الصلاة ----------
  /// تبديل صلاة اليوم؛ اكتمال الخمس يمنح نقاط الإيمان مرة واحدة ويُسحب إن أُلغي.
  Result<LifeState> togglePrayer(LifeState s0, String key, DateTime now) {
    if (!prayerKeys.contains(key)) return const Err(Failure(FailureKind.rule, 'prayer_unknown'));
    final s = ensureDay(s0, now);
    final day = dayKey(now);
    final current = s.prayers[day] ?? const <String>{};
    final next = current.contains(key) ? ({...current}..remove(key)) : {...current, key};
    var out = s.copyWith(prayers: {...s.prayers, day: next});
    final full = next.length >= prayerKeys.length;
    final rewarded = s.faithDays.contains(day);
    if (full && !rewarded) {
      out = _addPoints(out.copyWith(faithDays: {...s.faithDays, day}), cfg.pointsFaith);
    } else if (!full && rewarded) {
      out = _takePoints(out.copyWith(faithDays: ({...s.faithDays}..remove(day))), cfg.pointsFaith);
    }
    return Ok(out);
  }

  // ---------- مساعدات ----------
  static DateTime _dateOnly(DateTime d) => DateTime(d.year, d.month, d.day);

  static DateTime? _nextOccurrence(DateTime base, RepeatRule r) => switch (r) {
        RepeatRule.daily => DateTime(base.year, base.month, base.day + 1),
        RepeatRule.weekly => DateTime(base.year, base.month, base.day + 7),
        // plusMonths في Java يقصّ اليوم لآخر الشهر (31 يناير → 28 فبراير)؛ نفعل المثل.
        RepeatRule.monthly => _plusMonth(base),
        RepeatRule.none => null,
      };

  static DateTime _plusMonth(DateTime d) {
    final y = d.month == 12 ? d.year + 1 : d.year;
    final m = d.month == 12 ? 1 : d.month + 1;
    final last = DateTime(y, m + 1, 0).day;
    return DateTime(y, m, d.day > last ? last : d.day);
  }
}
