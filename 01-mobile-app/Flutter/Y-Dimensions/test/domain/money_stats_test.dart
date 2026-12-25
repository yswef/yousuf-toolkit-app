import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/services/money_stats.dart';

void main() {
  final entries = [
    LedgerEntry(id: 1, title: 'a', amount: 1000, income: true, category: 'salary',
        at: DateTime.utc(2026, 3, 5).millisecondsSinceEpoch, currency: 'YER'),
    LedgerEntry(id: 2, title: 'b', amount: 200, income: false, category: 'food',
        at: DateTime.utc(2026, 3, 10).millisecondsSinceEpoch, currency: 'YER'),
    LedgerEntry(id: 3, title: 'c', amount: 50, income: false, category: 'food',
        at: DateTime.utc(2026, 3, 12).millisecondsSinceEpoch, currency: 'YER'),
    LedgerEntry(id: 4, title: 'd', amount: 300, income: false, category: 'bills',
        at: DateTime.utc(2026, 4, 1).millisecondsSinceEpoch, currency: 'YER'),
    LedgerEntry(id: 5, title: 'e', amount: 10, income: false, category: 'food',
        at: DateTime.utc(2026, 3, 15).millisecondsSinceEpoch, currency: 'USD'),
  ];
  final stats = MoneyStats();

  test('monthly aggregates income/expense and per-category expense', () {
    final m = stats.monthly(entries, 'YER', 2026, 3);
    expect(m.income, 1000);
    expect(m.expense, 250);
    expect(m.net, 750);
    expect(m.byCategory['food'], 250);
    expect(m.savingsRate, closeTo(0.75, 1e-9));
  });

  test('ignores other months and currencies', () {
    final m = stats.monthly(entries, 'YER', 2026, 3);
    expect(m.byCategory.containsKey('bills'), isFalse);
  });

  test('netByCurrency sums per currency', () {
    final net = stats.netByCurrency(entries);
    expect(net['YER'], 1000 - 200 - 50 - 300);
    expect(net['USD'], -10);
  });

  test('topExpenseCategory finds the largest expense bucket', () {
    expect(stats.topExpenseCategory(entries, 'YER', 2026, 3), 'food');
  });
}
