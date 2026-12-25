import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/core/storage/secure_storage.dart';
import 'package:yousuf_toolkit/data/local/life_state_codec.dart';
import 'package:yousuf_toolkit/data/local/sensitive_health_store.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/entities/sensitive_health.dart';

void main() {
  test('sensitive health round-trips only through its secure key', () async {
    final storage = MemorySecureStorage();
    await storage.write('ydim.token', 'keep-me');
    final store = SensitiveHealthStore(storage);
    const original = SensitiveHealthState(
      cycleEntries: [
        CycleEntry(id: 1, startedAt: 100, endedAt: 200, note: 'خاص'),
      ],
      privateHabitEntries: [
        PrivateHabitEntry(id: 2, habitKey: 'private', at: 300),
      ],
    );

    expect((await store.save(original)).isOk, isTrue);
    final loaded = await store.load();
    expect(loaded, isA<Ok<SensitiveHealthState>>());
    final state = (loaded as Ok<SensitiveHealthState>).value;
    expect(state.cycleEntries.single.note, 'خاص');
    expect(state.privateHabitEntries.single.habitKey, 'private');
    expect(await storage.read('ydim.token'), 'keep-me');

    expect((await store.clear()).isOk, isTrue);
    expect((await store.load() as Ok<SensitiveHealthState>).value.cycleEntries, isEmpty);
    expect(await storage.read('ydim.token'), 'keep-me');
  });

  test('malformed secure payload returns a storage failure', () async {
    final storage = MemorySecureStorage();
    await storage.write(SensitiveHealthStore.storageKey, 'not-json');
    final store = SensitiveHealthStore(storage);
    expect(await store.load(), isA<Err<SensitiveHealthState>>());
  });

  test('regular LifeState codec never includes sensitive health fields', () {
    final encoded = encodeLifeState(const LifeState());
    expect(encoded.containsKey('cycleEntries'), isFalse);
    expect(encoded.containsKey('privateHabitEntries'), isFalse);
  });
}
