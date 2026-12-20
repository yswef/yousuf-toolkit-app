import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/economy/economy_config.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/usecases/life_usecases.dart';

void main() {
  const rules = LifeRules(EconomyConfig());
  final now = DateTime(2026, 12, 19, 10);

  LifeState withTask({RepeatRule repeat = RepeatRule.none, int dueAt = 0}) {
    final r = rules.addTask(const LifeState(), now, title: 'مهمة', repeat: repeat, dueAt: dueAt);
    return (r as Ok<LifeState>).value;
  }

  test('empty title is rejected', () {
    final r = rules.addTask(const LifeState(), now, title: '  ');
    expect(r, isA<Err<LifeState>>());
  });

  test('completing a task costs energy and grants points/xp; undo reverts', () {
    final s = withTask();
    final done = (rules.toggleTask(s, s.tasks.first.id, now) as Ok<LifeState>).value;
    expect(done.tasks.first.done, isTrue);
    expect(done.energy, 100 - 10);
    expect(done.points, 10);
    expect(done.xp, 10);
    final undone = (rules.toggleTask(done, done.tasks.first.id, now) as Ok<LifeState>).value;
    expect(undone.tasks.first.done, isFalse);
    expect(undone.energy, 100);
    expect(undone.points, 0);
  });

  test('not enough energy blocks completion', () {
    final s = withTask().copyWith(energy: 5, energyDay: dayKey(now));
    final r = rules.toggleTask(s, s.tasks.first.id, now);
    expect(r, isA<Err<LifeState>>());
    expect((r as Err<LifeState>).failure.message, 'not_enough_energy');
  });

  test('daily repeating task spawns next occurrence once', () {
    final s = withTask(repeat: RepeatRule.daily);
    final done = (rules.toggleTask(s, s.tasks.first.id, now) as Ok<LifeState>).value;
    expect(done.tasks.length, 2);
    expect(done.tasks.last.repeatParentId, s.tasks.first.id);
    expect(done.tasks.last.done, isFalse);
    // التراجع يحذف النسخة التالية غير المنجزة.
    final undone = (rules.toggleTask(done, s.tasks.first.id, now) as Ok<LifeState>).value;
    expect(undone.tasks.length, 1);
  });

  test('ledger add updates wallet and delete reverses it', () {
    final added = (rules.addLedger(const LifeState(), now,
            title: 'غداء', amount: 500, income: false, category: 'food') as Ok<LifeState>)
        .value;
    expect(added.wallets.single.balance, -500);
    final removed = (rules.deleteLedger(added, added.ledger.single.id) as Ok<LifeState>).value;
    expect(removed.ledger, isEmpty);
    expect(removed.wallets.single.balance, 0);
  });

  test('water rewards up to goal only and revert on decrease', () {
    var s = rules.addWater(const LifeState(), 250, now);
    expect(s.points, 5);
    s = rules.addWater(s, -250, now);
    expect(s.points, 0);
    expect(s.water[dayKey(now)], 0);
  });

  test('five prayers award faith points once and revoke when unchecked', () {
    var s = const LifeState();
    for (final k in prayerKeys) {
      s = (rules.togglePrayer(s, k, now) as Ok<LifeState>).value;
    }
    expect(s.points, 20);
    s = (rules.togglePrayer(s, 'fajr', now) as Ok<LifeState>).value;
    expect(s.points, 0);
  });

  test('habit streak continues only on consecutive days', () {
    var s = (rules.addHabit(const LifeState(), 'قراءة') as Ok<LifeState>).value;
    final id = s.habits.single.id;
    s = (rules.checkHabit(s, id, now) as Ok<LifeState>).value;
    s = (rules.checkHabit(s, id, now.add(const Duration(days: 1))) as Ok<LifeState>).value;
    expect(s.habits.single.streak, 2);
    s = (rules.checkHabit(s, id, now.add(const Duration(days: 4))) as Ok<LifeState>).value;
    expect(s.habits.single.streak, 1);
    expect(s.habits.single.best, 2);
  });
}
