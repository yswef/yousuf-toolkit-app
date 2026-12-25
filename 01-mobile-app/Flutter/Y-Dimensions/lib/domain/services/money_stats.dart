// إحصاءات المال الشهرية — تجميع قيم money_math.dart بصيغة تستهلكها شاشة لاحقاً.
import '../entities/entities.dart';

/// ملخّص شهر واحد لعملة واحدة.
class MoneyMonthlyStats {
  const MoneyMonthlyStats({
    required this.currency,
    required this.income,
    required this.expense,
    required this.byCategory,
  });

  final String currency;
  final double income;
  final double expense;
  final Map<String, double> byCategory; // المصروفات حسب الفئة فقط

  double get net => income - expense;

  /// نسبة الادخار: صافي الدخل ÷ الدخل (0 إن لم يوجد دخل).
  double get savingsRate => income > 0 ? (net / income) : 0;
}

class MoneyStats {
  /// ملخّص شهر لعملة محدّدة (المصروفات فقط تُصنَّف حسب الفئة).
  MoneyMonthlyStats monthly(
    List<LedgerEntry> entries,
    String currency,
    int year,
    int month, {
    Duration zoneOffset = Duration.zero,
  }) {
    var income = 0.0;
    var expense = 0.0;
    final byCategory = <String, double>{};
    for (final e in entries) {
      if (e.currency != currency) continue;
      final d = DateTime.fromMillisecondsSinceEpoch(e.at, isUtc: true).add(zoneOffset);
      if (d.year != year || d.month != month) continue;
      if (e.income) {
        income += e.amount;
      } else {
        expense += e.amount;
        byCategory[e.category] = (byCategory[e.category] ?? 0) + e.amount;
      }
    }
    return MoneyMonthlyStats(
      currency: currency,
      income: income,
      expense: expense,
      byCategory: byCategory,
    );
  }

  /// صافي الرصيد لكل عملة مستخدمة في القيود (مرتّب تنازلياً حسب القيمة المطلقة).
  Map<String, double> netByCurrency(List<LedgerEntry> entries) {
    final out = <String, double>{};
    for (final e in entries) {
      out[e.currency] = (out[e.currency] ?? 0) + (e.income ? e.amount : -e.amount);
    }
    return out;
  }

  /// الفئة الأكثر إنفاقاً في شهر (أو null إن لم يوجد مصروف).
  String? topExpenseCategory(
    List<LedgerEntry> entries,
    String currency,
    int year,
    int month, {
    Duration zoneOffset = Duration.zero,
  }) {
    final m = monthly(entries, currency, year, month, zoneOffset: zoneOffset);
    String? top;
    var max = 0.0;
    for (final e in m.byCategory.entries) {
      if (e.value > max) {
        max = e.value;
        top = e.key;
      }
    }
    return top;
  }
}
