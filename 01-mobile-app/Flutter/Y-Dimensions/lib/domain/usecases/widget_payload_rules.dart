// بناء حمولات الودجات من LifeState وترميزها للمشاركة مع Native/Android.
import '../entities/entities.dart';
import '../entities/life_state.dart';
import '../entities/widget_data.dart';

class WidgetPayloadRules {
  const WidgetPayloadRules();

  static const int xpPerLevel = 100;

  List<WidgetData> fromLifeState(LifeState state, {DateTime? now}) {
    final today = _dayKey(now ?? DateTime.now());
    final done = state.tasks.where((task) => task.done).length;
    final water = state.water[today] ?? 0;
    final goal = state.waterGoalMl;
    final prayers = state.prayers[today]?.length ?? 0;
    final balance = state.wallets.fold<double>(0, (sum, wallet) => sum + wallet.balance);
    return [
      WidgetData(
        kind: WidgetKind.tasks,
        titleKey: 'widget_tasks',
        value: '$done/${state.tasks.length}',
        progress: state.tasks.isEmpty ? 0 : done / state.tasks.length,
        actionId: 'tasks',
      ),
      WidgetData(
        kind: WidgetKind.habits,
        titleKey: 'widget_habits',
        value: '${state.habits.length}',
        subtitle: '${state.habits.fold<int>(0, (sum, habit) => sum + habit.streak)}',
        actionId: 'habits',
      ),
      WidgetData(
        kind: WidgetKind.water,
        titleKey: 'widget_water',
        value: '$water/$goal ml',
        progress: goal <= 0 ? 0 : (water / goal).clamp(0.0, 1.0),
        actionId: 'water',
      ),
      WidgetData(
        kind: WidgetKind.money,
        titleKey: 'widget_money',
        value: balance.toStringAsFixed(2),
        actionId: 'money',
      ),
      WidgetData(
        kind: WidgetKind.prayer,
        titleKey: 'widget_prayer',
        value: '$prayers/${prayerKeys.length}',
        progress: prayers / prayerKeys.length,
        actionId: 'prayer',
      ),
      WidgetData(
        kind: WidgetKind.level,
        titleKey: 'widget_level',
        value: 'L${state.level(xpPerLevel)}',
        progress: state.levelProgress(xpPerLevel),
        actionId: 'level',
      ),
    ];
  }

  Map<String, Object?> encode(List<WidgetData> items) => {
        'schema': 1,
        'items': items.map((item) => item.toJson()).toList(),
      };

  List<WidgetData> decode(Map<String, Object?> json) => [
        for (final item in (json['items'] as List?) ?? const [])
          if (item is Map<String, Object?>) WidgetData.fromJson(item),
      ];

  String _dayKey(DateTime value) =>
      '${value.year.toString().padLeft(4, '0')}-'
      '${value.month.toString().padLeft(2, '0')}-'
      '${value.day.toString().padLeft(2, '0')}';
}
