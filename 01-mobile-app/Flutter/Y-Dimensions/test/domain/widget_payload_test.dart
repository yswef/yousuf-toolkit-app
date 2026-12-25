import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/entities/widget_data.dart';
import 'package:yousuf_toolkit/domain/usecases/widget_payload_rules.dart';

void main() {
  const rules = WidgetPayloadRules();

  test('builds six widget payloads with real progress values', () {
    final now = DateTime.now();
    final day = '${now.year}-${now.month.toString().padLeft(2, '0')}-${now.day.toString().padLeft(2, '0')}';
    final state = LifeState(
      tasks: const [
        Task(id: 1, title: 'a', createdAt: 0, done: true),
        Task(id: 2, title: 'b', createdAt: 0),
      ],
      water: {day: 1000},
      waterGoalMlOverride: 2000,
      wallets: const [Wallet(id: 1, name: 'cash', balance: 500)],
      prayers: {day: {'fajr', 'dhuhr'}},
      xp: 250,
    );
    final items = rules.fromLifeState(state, now: now);
    expect(items, hasLength(6));
    expect(items.singleWhere((item) => item.kind == WidgetKind.tasks).progress, 0.5);
    expect(items.singleWhere((item) => item.kind == WidgetKind.water).progress, 0.5);
    expect(items.singleWhere((item) => item.kind == WidgetKind.prayer).value, '2/5');
    expect(items.singleWhere((item) => item.kind == WidgetKind.level).value, 'L3');
  });

  test('JSON codec round-trips widget data', () {
    final original = const [
      WidgetData(kind: WidgetKind.water, titleKey: 'widget_water', value: '1000/2000', progress: 0.5),
    ];
    final decoded = rules.decode(rules.encode(original));
    expect(decoded, hasLength(1));
    expect(decoded.single.kind, WidgetKind.water);
    expect(decoded.single.progress, 0.5);
  });
}
