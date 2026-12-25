// تخزين الصحة الخاصة في SecureStorage حصراً؛ لا يوجد repository للمزامنة السحابية.
import 'dart:convert';

import '../../core/error/failure.dart';
import '../../core/storage/secure_storage.dart';
import '../../domain/entities/sensitive_health.dart';

class SensitiveHealthStore {
  const SensitiveHealthStore(this.storage);

  static const String storageKey = 'ydim.sensitive_health.v1';
  final SecureStorage storage;

  Future<Result<SensitiveHealthState>> load() async {
    try {
      final raw = await storage.read(storageKey);
      if (raw == null || raw.trim().isEmpty) {
        return const Ok(SensitiveHealthState());
      }
      final decoded = jsonDecode(raw);
      if (decoded is! Map<String, Object?>) {
        return const Err(Failure(FailureKind.storage, 'storage_read_failed'));
      }
      return Ok(SensitiveHealthState.fromJson(decoded));
    } catch (_) {
      return const Err(Failure(FailureKind.storage, 'storage_read_failed'));
    }
  }

  Future<Result<void>> save(SensitiveHealthState state) async {
    try {
      await storage.write(storageKey, jsonEncode(state.toJson()));
      return const Ok(null);
    } catch (_) {
      return const Err(Failure(FailureKind.storage, 'storage_write_failed'));
    }
  }

  /// يمسح مفتاح الصحة فقط، ولا يمسح الجلسة أو مفاتيح SecureStorage الأخرى.
  Future<Result<void>> clear() async {
    try {
      await storage.delete(storageKey);
      return const Ok(null);
    } catch (_) {
      return const Err(Failure(FailureKind.storage, 'storage_write_failed'));
    }
  }
}
