// منقول من MoneyMathTest.kt — نفس الحالات والنتائج.
import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/services/money_math.dart';

void main() {
  test('accepts Arabic and decimal amounts but rejects invalid values', () {
    expect(positiveMoneyAmount('١٬٢٣٤٫٥'), 1234.5);
    expect(positiveMoneyAmount('19,75'), 19.75);
    for (final bad in ['', '0', '-5', 'NaN', 'Infinity', '1e999', '1.2.3']) {
      expect(positiveMoneyAmount(bad), isNull, reason: 'input "$bad"');
    }
  });

  test('converts using units per base currency', () {
    expect(convertCurrency(100, 4, 1), 25.0);
    expect(convertCurrency(100, 1, 4), 400.0);
    expect(convertCurrency(100, 0, 1), isNull);
    expect(convertCurrency(double.infinity, 1, 1), isNull);
  });

  test('budget counts only expenses in the chosen month and currency', () {
    final day = DateTime.utc(2026, 12, 2, 12).millisecondsSinceEpoch;
    final previous = DateTime.utc(2026, 11, 30, 12).millisecondsSinceEpoch;
    LedgerEntry e(int id, double amt, bool inc, String cat, int at, String cur) => LedgerEntry(
        id: id, title: 't$id', amount: amt, income: inc, category: cat, at: at, currency: cur);
    final rows = [
      e(1, 50, false, 'food', day, 'SAR'),
      e(2, 500, false, 'food', day, 'YER'),
      e(3, 10, true, 'food', day, 'SAR'),
      e(4, 20, false, 'food', previous, 'SAR'),
      e(5, 30, false, 'bills', day, 'SAR'),
    ];
    expect(monthlyCategorySpending(rows, 'food', 'SAR', 2026, 12), 50.0);
    expect(monthlyCategorySpending(rows, 'food', 'YER', 2026, 12), 500.0);
  });
}
