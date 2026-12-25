// منطق قفل التطبيق (AppLock) — تخزين/تحقق رمز PIN في Domain/Data بلا واجهة.
// يُجعَّد PIN بـ SHA-256 مع ملح عشوائي وخزّنه في LifeState (يُدوَّم عبر الترميز).
import 'dart:convert';
import 'dart:math';

import 'package:crypto/crypto.dart';

import '../../core/error/failure.dart';
import '../entities/life_state.dart';

class AppLock {
  const AppLock();

  static const int minLength = 4;
  static const int maxLength = 8;

  /// يولّد ملحاً عشوائياً بطول 16 بايت (hex).
  static String _randomSalt() {
    final rng = Random.secure();
    final bytes = [for (var i = 0; i < 16; i++) rng.nextInt(256)];
    return bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join();
  }

  /// يُجعَّد PIN كـ "salt:hash" (hex). يُستخدم الملح المُمرَّر في الاختبارات.
  static String hashPin(String pin, {String? salt}) {
    final s = salt ?? _randomSalt();
    final digest = sha256.convert(utf8.encode('$s:$pin'));
    return '$s:${digest.bytes.map((b) => b.toRadixString(16).padLeft(2, '0')).join()}';
  }

  /// يتحقق أن PIN يطابق القيمة المخزَّنة "salt:hash".
  static bool verify(String pin, String stored) {
    if (!stored.contains(':')) return false;
    final salt = stored.split(':').first;
    return hashPin(pin, salt: salt) == stored;
  }

  /// PIN صالح = أرقام فقط بطول 4..8.
  static bool isValidPin(String pin) =>
      pin.length >= minLength &&
      pin.length <= maxLength &&
      pin.runes.every((r) => r >= 0x30 && r <= 0x39);

  /// يضبط PIN جديداً في الحالة (يشترط طولاً صالحاً من أرقام فقط).
  Result<LifeState> setPin(LifeState s, String pin) {
    if (!isValidPin(pin)) return const Err(Failure(FailureKind.rule, 'pin_invalid'));
    return Ok(s.copyWith(appLockEnabled: true, appLockPinHash: hashPin(pin)));
  }

  /// يلغي قفل PIN.
  LifeState clearPin(LifeState s) =>
      s.copyWith(appLockEnabled: false, appLockPinHash: '');

  /// هل الحالة مفتوحة؟ (بلا قفل، أو PIN مطابق).
  bool isUnlocked(LifeState s, String pin) =>
      !s.appLockEnabled ||
      (s.appLockPinHash.isNotEmpty && verify(pin, s.appLockPinHash));
}
