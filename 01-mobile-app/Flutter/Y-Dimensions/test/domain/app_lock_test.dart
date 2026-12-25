import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/domain/entities/life_state.dart';
import 'package:yousuf_toolkit/domain/usecases/app_lock.dart';

void main() {
  const lock = AppLock();

  test('hashPin produces salt:hash and verifies correctly', () {
    const salt = 'abcdef0123456789abcdef0123456789';
    final h = AppLock.hashPin('1234', salt: salt);
    final parts = h.split(':');
    expect(parts, hasLength(2));
    expect(parts[0], salt);
    expect(parts[0].length, 32); // 16 bytes -> 32 hex
    expect(parts[1].length, 64); // sha256 hex
    expect(AppLock.verify('1234', h), isTrue);
    expect(AppLock.verify('0000', h), isFalse);
    expect(AppLock.verify('12345', h), isFalse);
  });

  test('isValidPin only accepts 4..8 digit strings', () {
    expect(AppLock.isValidPin('1234'), isTrue);
    expect(AppLock.isValidPin('12345678'), isTrue);
    expect(AppLock.isValidPin('123'), isFalse);
    expect(AppLock.isValidPin('123456789'), isFalse);
    expect(AppLock.isValidPin('12a4'), isFalse);
  });

  test('setPin stores hash, enables lock and verifies', () {
    final r = lock.setPin(const LifeState(), '2468');
    expect(r, isA<Ok<LifeState>>());
    final s = (r as Ok<LifeState>).value;
    expect(s.appLockEnabled, isTrue);
    expect(s.appLockPinHash, isNotEmpty);
    expect(lock.isUnlocked(s, '2468'), isTrue);
    expect(lock.isUnlocked(s, '0000'), isFalse);
  });

  test('setPin rejects invalid pin', () {
    expect(lock.setPin(const LifeState(), '12'), isA<Err<LifeState>>());
  });

  test('no lock means always unlocked', () {
    expect(lock.isUnlocked(const LifeState(), ''), isTrue);
  });

  test('clearPin disables the lock', () {
    final s = (lock.setPin(const LifeState(), '1234') as Ok<LifeState>).value;
    final cleared = lock.clearPin(s);
    expect(cleared.appLockEnabled, isFalse);
    expect(cleared.appLockPinHash, '');
  });
}
