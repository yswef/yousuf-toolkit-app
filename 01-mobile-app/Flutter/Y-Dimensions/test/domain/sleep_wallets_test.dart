import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/economy/economy_config.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/usecases/life_usecases.dart';

void main() {
  const rules = LifeRules(EconomyConfig());

  test('addSleep appends entry, grants pointsSleep and computes duration', () {
    final bed = DateTime(2026, 12, 19, 22).millisecondsSinceEpoch;
    final wake = DateTime(2026, 12, 20, 6).millisecondsSinceEpoch;
    final r = rules.addSleep(const LifeState(), DateTime(2026, 12, 19, 22),
        bedAt: bed, wakeAt: wake, quality: 4);
    expect(r, isA<Ok<LifeState>>());
    final s = (r as Ok<LifeState>).value;
    expect(s.sleepLog, hasLength(1));
    expect(s.sleepLog.first.durationMinutes, 8 * 60);
    expect(s.sleepLog.first.quality, 4);
    expect(s.points, EconomyConfig().pointsSleep);
  });

  test('addSleep rejects wakeAt <= bedAt', () {
    final t = DateTime(2026, 12, 19, 22).millisecondsSinceEpoch;
    expect(rules.addSleep(const LifeState(), DateTime(2026, 12, 19, 22),
        bedAt: t, wakeAt: t), isA<Err<LifeState>>());
  });

  test('addWallet requires non-empty name and normalizes currency', () {
    expect(rules.addWallet(const LifeState(), name: '', currency: 'YER'),
        isA<Err<LifeState>>());
    final r = rules.addWallet(const LifeState(), name: 'نقدي', currency: 'sar');
    final s = (r as Ok<LifeState>).value;
    expect(s.wallets.single.currency, 'SAR');
    expect(s.wallets.single.name, 'نقدي');
    expect(s.seq, 1);
  });

  test('updateWallet edits only provided fields', () {
    final added = (rules.addWallet(const LifeState(), name: 'a', currency: 'YER')
        as Ok<LifeState>).value;
    final r = rules.updateWallet(added, added.wallets.first.id, name: 'b', balance: 500);
    final s = (r as Ok<LifeState>).value;
    expect(s.wallets.single.name, 'b');
    expect(s.wallets.single.balance, 500);
    expect(s.wallets.single.currency, 'YER');
  });

  test('updateWallet fails on unknown id', () {
    expect(rules.updateWallet(const LifeState(), 99, name: 'x'),
        isA<Err<LifeState>>());
  });

  test('deleteWallet removes the wallet', () {
    final added = (rules.addWallet(const LifeState(), name: 'a', currency: 'YER')
        as Ok<LifeState>).value;
    final r = rules.deleteWallet(added, added.wallets.first.id);
    expect((r as Ok<LifeState>).value.wallets, isEmpty);
  });

  test('deleteWallet fails on unknown id', () {
    expect(rules.deleteWallet(const LifeState(), 7), isA<Err<LifeState>>());
  });

  test('sleepStreak counts consecutive nights', () {
    LifeState s = const LifeState();
    s = (rules.addSleep(s, DateTime(2026, 12, 19, 22),
            bedAt: DateTime(2026, 12, 18, 22).millisecondsSinceEpoch,
            wakeAt: DateTime(2026, 12, 19, 6).millisecondsSinceEpoch) as Ok<LifeState>)
        .value;
    s = (rules.addSleep(s, DateTime(2026, 12, 19, 22),
            bedAt: DateTime(2026, 12, 19, 22).millisecondsSinceEpoch,
            wakeAt: DateTime(2026, 12, 20, 6).millisecondsSinceEpoch) as Ok<LifeState>)
        .value;
    expect(rules.sleepStreak(s), 2);
  });
}
