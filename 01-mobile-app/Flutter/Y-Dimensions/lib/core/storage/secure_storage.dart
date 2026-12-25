// تجريد التخزين الآمن — واجهة بلا Flutter لتسهيل الاختبار بـ MemorySecureStorage.
// التطبيق الفعلي على الأجهزة يستخدم flutter_secure_storage (FlutterSecureStorageAdapter).
import 'package:flutter_secure_storage/flutter_secure_storage.dart';

abstract interface class SecureStorage {
  Future<String?> read(String key);
  Future<void> write(String key, String value);
  Future<void> delete(String key);
  Future<void> deleteAll();
}

/// تنفيذ في الذاكرة للاختبارات (لا يعتمد على منصة).
class MemorySecureStorage implements SecureStorage {
  final Map<String, String> _m = {};

  @override
  Future<String?> read(String key) async => _m[key];

  @override
  Future<void> write(String key, String value) async => _m[key] = value;

  @override
  Future<void> delete(String key) async => _m.remove(key);

  @override
  Future<void> deleteAll() async => _m.clear();
}

/// محوّل إلى flutter_secure_storage (يُستخدم فعلياً على الجهاز).
class FlutterSecureStorageAdapter implements SecureStorage {
  FlutterSecureStorageAdapter([FlutterSecureStorage? inner])
      : _inner = inner ?? const FlutterSecureStorage();

  final FlutterSecureStorage _inner;

  @override
  Future<String?> read(String key) => _inner.read(key: key);

  @override
  Future<void> write(String key, String value) => _inner.write(key: key, value: value);

  @override
  Future<void> delete(String key) => _inner.delete(key: key);

  @override
  Future<void> deleteAll() => _inner.deleteAll();
}
