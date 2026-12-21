import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/data/local/life_state_codec.dart';
import 'package:yousuf_toolkit/domain/entities/entities.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';

void main() {
  test('round-trips state through JSON', () {
    final s = LifeState(
      points: 42,
      tasks: const [Task(id: 1, title: 'a', createdAt: 5, repeat: RepeatRule.weekly)],
      water: const {'2026-12-19': 750},
      prayers: const {'2026-12-19': {'fajr', 'asr'}},
      themeKey: 'sunset',
    );
    final back = decodeLifeState(encodeLifeState(s));
    expect(back.points, 42);
    expect(back.tasks.single.repeat, RepeatRule.weekly);
    expect(back.water['2026-12-19'], 750);
    expect(back.prayers['2026-12-19'], {'fajr', 'asr'});
    expect(back.themeKey, 'sunset');
  });

  test('decoder tolerates missing and malformed fields', () {
    final s = decodeLifeState({'points': 'bad', 'tasks': [1, 'x', {'id': 3, 'title': 't'}]});
    expect(s.points, 0);
    expect(s.tasks.single.id, 3);
  });
}
