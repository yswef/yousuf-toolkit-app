// كيانات النطاق (Domain entities) — نقية، بلا اعتماد على Flutter أو أي مكتبة.
// منقولة من domain/model/*.kt مع الحفاظ على أسماء الحقول لتسهيل ترحيل state.json.
import 'package:flutter/foundation.dart' show immutable;

enum Priority { low, normal, high }

/// قاعدة تكرار المهمة. القيم النصية تطابق ما يحفظه التطبيق الأصلي ("daily"…).
enum RepeatRule {
  none(''),
  daily('daily'),
  weekly('weekly'),
  monthly('monthly');

  const RepeatRule(this.code);
  final String code;

  static RepeatRule fromCode(String? c) =>
      RepeatRule.values.firstWhere((r) => r.code == c, orElse: () => RepeatRule.none);
}

@immutable
class Task {
  const Task({
    required this.id,
    required this.title,
    this.note = '',
    this.priority = Priority.normal,
    this.done = false,
    required this.createdAt,
    this.dueAt = 0,
    this.repeat = RepeatRule.none,
    this.list = '',
    this.repeatParentId = 0,
    this.completedAt = 0,
  });

  final int id;
  final String title;
  final String note;
  final Priority priority;
  final bool done;
  final int createdAt; // epoch ms
  final int dueAt; // epoch ms، 0 = بلا موعد
  final RepeatRule repeat;
  final String list;
  final int repeatParentId;
  final int completedAt;

  Task copyWith({
    String? title,
    String? note,
    Priority? priority,
    bool? done,
    int? dueAt,
    int? completedAt,
  }) =>
      Task(
        id: id,
        title: title ?? this.title,
        note: note ?? this.note,
        priority: priority ?? this.priority,
        done: done ?? this.done,
        createdAt: createdAt,
        dueAt: dueAt ?? this.dueAt,
        repeat: repeat,
        list: list,
        repeatParentId: repeatParentId,
        completedAt: completedAt ?? this.completedAt,
      );

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'note': note,
        'priority': priority.name,
        'done': done,
        'createdAt': createdAt,
        'dueAt': dueAt,
        'repeat': repeat.code,
        'list': list,
        'repeatParentId': repeatParentId,
        'completedAt': completedAt,
      };

  factory Task.fromJson(Map<String, Object?> j) => Task(
        id: (j['id'] as num).toInt(),
        title: j['title'] as String? ?? '',
        note: j['note'] as String? ?? '',
        priority: Priority.values.firstWhere(
          (p) => p.name == (j['priority'] as String?)?.toLowerCase(),
          orElse: () => Priority.normal,
        ),
        done: j['done'] as bool? ?? false,
        createdAt: (j['createdAt'] as num?)?.toInt() ?? 0,
        dueAt: (j['dueAt'] as num?)?.toInt() ?? 0,
        repeat: RepeatRule.fromCode(j['repeat'] as String?),
        list: j['list'] as String? ?? '',
        repeatParentId: (j['repeatParentId'] as num?)?.toInt() ?? 0,
        completedAt: (j['completedAt'] as num?)?.toInt() ?? 0,
      );
}

/// مفاتيح فئات المال كما في الأصل.
const List<String> categoryKeys = ['salary', 'food', 'transport', 'bills', 'shopping', 'other'];

@immutable
class LedgerEntry {
  const LedgerEntry({
    required this.id,
    required this.title,
    required this.amount,
    required this.income,
    required this.category,
    required this.at,
    this.note = '',
    this.currency = 'YER',
    this.source = 'manual',
  });

  final int id;
  final String title;
  final double amount;
  final bool income;
  final String category;
  final int at;
  final String note;
  final String currency;
  final String source;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'amount': amount,
        'income': income,
        'category': category,
        'at': at,
        'note': note,
        'currency': currency,
        'source': source,
      };

  factory LedgerEntry.fromJson(Map<String, Object?> j) => LedgerEntry(
        id: (j['id'] as num).toInt(),
        title: j['title'] as String? ?? '',
        amount: (j['amount'] as num?)?.toDouble() ?? 0,
        income: j['income'] as bool? ?? false,
        category: j['category'] as String? ?? 'other',
        at: (j['at'] as num?)?.toInt() ?? 0,
        note: j['note'] as String? ?? '',
        currency: j['currency'] as String? ?? 'YER',
        source: j['source'] as String? ?? 'manual',
      );
}

@immutable
class Habit {
  const Habit({
    required this.id,
    required this.title,
    this.streak = 0,
    this.best = 0,
    this.lastDay = '',
  });

  final int id;
  final String title;
  final int streak;
  final int best;
  final String lastDay; // yyyy-MM-dd

  Habit copyWith({int? streak, int? best, String? lastDay}) => Habit(
        id: id,
        title: title,
        streak: streak ?? this.streak,
        best: best ?? this.best,
        lastDay: lastDay ?? this.lastDay,
      );

  Map<String, Object?> toJson() =>
      {'id': id, 'title': title, 'streak': streak, 'best': best, 'lastDay': lastDay};

  factory Habit.fromJson(Map<String, Object?> j) => Habit(
        id: (j['id'] as num).toInt(),
        title: j['title'] as String? ?? '',
        streak: (j['streak'] as num?)?.toInt() ?? 0,
        best: (j['best'] as num?)?.toInt() ?? 0,
        lastDay: j['lastDay'] as String? ?? '',
      );
}

@immutable
class Wallet {
  const Wallet({required this.id, required this.name, required this.balance, this.currency = 'YER'});
  final int id;
  final String name;
  final double balance;
  final String currency;

  Wallet copyWith({double? balance}) =>
      Wallet(id: id, name: name, balance: balance ?? this.balance, currency: currency);

  Map<String, Object?> toJson() =>
      {'id': id, 'name': name, 'balance': balance, 'currency': currency};

  factory Wallet.fromJson(Map<String, Object?> j) => Wallet(
        id: (j['id'] as num).toInt(),
        name: j['name'] as String? ?? '',
        balance: (j['balance'] as num?)?.toDouble() ?? 0,
        currency: j['currency'] as String? ?? 'YER',
      );
}

/// مفاتيح الصلوات الخمس.
const List<String> prayerKeys = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
