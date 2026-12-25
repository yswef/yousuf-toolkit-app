// منطق المكافآت: فتح الإنجازات + الشراء بالنقاط فوق LifeState الموجود.
import '../../core/error/failure.dart';
import '../economy/economy_config.dart';
import '../entities/achievement.dart';
import '../entities/entities.dart';
import '../entities/life_state.dart';

/// كتالوج الإنجازات الثابتة (المعايير تُقيَّم في RewardRules بناءً على LifeState).
const List<Achievement> kAchievements = [
  Achievement(id: 'ach_first_task', title: 'First Step', description: 'Complete your first task', pointsReward: 10, iconKey: 'task'),
  Achievement(id: 'ach_level5', title: 'Rising Star', description: 'Reach level 5', pointsReward: 50, iconKey: 'level'),
  Achievement(id: 'ach_faithful', title: 'Faithful', description: 'Complete 7 faith days', pointsReward: 30, iconKey: 'faith'),
  Achievement(id: 'ach_hydrated', title: 'Hydrated', description: 'Drink 2000ml in a single day', pointsReward: 20, iconKey: 'water'),
  Achievement(id: 'ach_rich', title: 'Well Off', description: 'Hold 5000+ in any wallet', pointsReward: 25, iconKey: 'wallet'),
  Achievement(id: 'ach_collector', title: 'Collector', description: 'Own 3 wallets', pointsReward: 15, iconKey: 'wallets'),
];

/// كتالوج المتجر (الأسعار بالنقاط).
const List<ShopItem> kShopItems = [
  ShopItem(id: 'shop_theme_neon', title: 'Neon Theme', cost: 60, type: 'permanent', iconKey: 'theme'),
  ShopItem(id: 'shop_shield', title: 'Energy Shield', cost: 50, type: 'consumable', iconKey: 'shield'),
  ShopItem(id: 'shop_freeze', title: 'Progress Freeze', cost: 30, type: 'consumable', iconKey: 'freeze'),
  ShopItem(id: 'shop_boost', title: 'XP Boost', cost: 40, type: 'consumable', iconKey: 'boost'),
];

class RewardRules {
  const RewardRules(this.cfg);
  final EconomyConfig cfg;

  /// يقيّم الإنجازات غير المفتوحة بعد ويفتح ما تحقّق شرطه، مانحاً نقاطه مرة واحدة.
  LifeState evaluateAchievements(LifeState s) {
    var out = s;
    final unlocked = {...out.unlockedAchievements};
    var points = out.points;
    var xp = out.xp;
    for (final a in kAchievements) {
      if (unlocked.contains(a.id)) continue;
      if (_check(a.id, out)) {
        unlocked.add(a.id);
        points += a.pointsReward;
        xp += a.pointsReward;
      }
    }
    return out.copyWith(
      unlockedAchievements: unlocked,
      points: points,
      xp: xp,
    );
  }

  bool _check(String id, LifeState s) => switch (id) {
        'ach_first_task' => s.tasks.any((t) => t.done),
        'ach_level5' => s.level(cfg.xpPerLevel) >= 5,
        'ach_faithful' => s.faithDays.length >= 7,
        'ach_hydrated' => s.water.values.where((v) => v >= 2000).isNotEmpty,
        'ach_rich' => s.wallets.any((w) => w.balance >= 5000),
        'ach_collector' => s.wallets.length >= 3,
        _ => false,
      };

  /// يشتري عنصراً من المتجر بالنقاط. يفشل إن لم تكن النقاط كافية أو العنصر غير معروف.
  Result<LifeState> purchase(LifeState s, String itemId) {
    final item = kShopItems.where((i) => i.id == itemId).firstOrNull;
    if (item == null) return const Err(Failure(FailureKind.rule, 'shop_item_not_found'));
    if (s.points < item.cost) {
      return const Err(Failure(FailureKind.rule, 'not_enough_points'));
    }
    final purchased = {...s.purchasedShopItems, itemId};
    return Ok(s.copyWith(
      points: s.points - item.cost,
      purchasedShopItems: purchased,
    ));
  }

  /// يستهلك عنصراً استهلاكياً (يُزال من القائمة المملوكة بعد استخدامه).
  Result<LifeState> consume(LifeState s, String itemId) {
    if (!s.purchasedShopItems.contains(itemId)) {
      return const Err(Failure(FailureKind.rule, 'shop_item_not_owned'));
    }
    final item = kShopItems.where((i) => i.id == itemId).firstOrNull;
    if (item != null && item.type == 'permanent') {
      return const Err(Failure(FailureKind.rule, 'shop_item_permanent'));
    }
    return Ok(s.copyWith(
      purchasedShopItems: {...s.purchasedShopItems}..remove(itemId),
    ));
  }
}
