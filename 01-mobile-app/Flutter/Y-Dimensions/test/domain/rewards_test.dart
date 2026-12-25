import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/economy/economy_config.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/usecases/rewards_usecases.dart';

void main() {
  const rules = RewardRules(EconomyConfig());

  test('unlocks first_task and awards its points once', () {
    final s = const LifeState().copyWith(
      tasks: const [Task(id: 1, title: 't', createdAt: 0, done: true)],
    );
    final out = rules.evaluateAchievements(s);
    expect(out.unlockedAchievements, contains('ach_first_task'));
    expect(out.points, 10);
    expect(out.xp, 10);
  });

  test('does not double-award an already unlocked achievement', () {
    final s = const LifeState().copyWith(
      tasks: const [Task(id: 1, title: 't', createdAt: 0, done: true)],
      unlockedAchievements: {'ach_first_task'},
      points: 5,
      xp: 5,
    );
    final out = rules.evaluateAchievements(s);
    expect(out.points, 5);
    expect(out.xp, 5);
  });

  test('unlocks hydrated on a single 2000ml day', () {
    final s = const LifeState().copyWith(water: const {'2026-01-01': 2000});
    final out = rules.evaluateAchievements(s);
    expect(out.unlockedAchievements, contains('ach_hydrated'));
    expect(out.points, 20);
  });

  test('unlocks collector at 3 wallets', () {
    final wallets = [
      const Wallet(id: 1, name: '', balance: 0, currency: 'YER'),
      const Wallet(id: 2, name: '', balance: 0, currency: 'SAR'),
      const Wallet(id: 3, name: '', balance: 0, currency: 'USD'),
    ];
    final out = rules.evaluateAchievements(const LifeState().copyWith(wallets: wallets));
    expect(out.unlockedAchievements, contains('ach_collector'));
    expect(out.points, 15);
  });

  test('purchase deducts points and records the item', () {
    final r = rules.purchase(const LifeState().copyWith(points: 100), 'shop_freeze');
    expect(r, isA<Ok<LifeState>>());
    final out = (r as Ok<LifeState>).value;
    expect(out.points, 70);
    expect(out.purchasedShopItems, contains('shop_freeze'));
  });

  test('purchase fails when points are insufficient', () {
    final r = rules.purchase(const LifeState().copyWith(points: 10), 'shop_theme_neon');
    expect(r, isA<Err<LifeState>>());
    expect((r as Err<LifeState>).failure.message, 'not_enough_points');
  });

  test('purchase fails for unknown item', () {
    expect(rules.purchase(const LifeState(), 'nope'), isA<Err<LifeState>>());
  });

  test('consume removes a consumable but rejects permanent items', () {
    final s = const LifeState().copyWith(
      purchasedShopItems: {'shop_freeze', 'shop_theme_neon'},
    );
    final r = rules.consume(s, 'shop_freeze');
    expect((r as Ok<LifeState>).value.purchasedShopItems, isNot(contains('shop_freeze')));
    expect(rules.consume(s, 'shop_theme_neon'), isA<Err<LifeState>>());
  });
}
