// تخزين الجلسة الآمن — يحفظ التوكن وبيانات المستخدم في التخزين الآمن (SecureStorage).
import '../../core/error/failure.dart';
import '../../core/storage/secure_storage.dart';

/// جلسة مستخدم محفوظة محلياً.
class Session {
  const Session({
    required this.token,
    required this.userId,
    required this.email,
    required this.name,
    this.licenseCode = '',
  });

  final String token;
  final int userId;
  final String email;
  final String name;
  final String licenseCode;

  bool get isEmpty => token.isEmpty && email.isEmpty;
}

/// يحفظ/يقرأ/يمسح الجلسة عبر مفاتيح مُسمّاة بمساحة اسم لتفادي التصادم.
class SessionStore {
  SessionStore(this.storage, {this.namespace = 'ydim'});
  final SecureStorage storage;
  final String namespace;

  String _k(String s) => '$namespace.$s';

  static const _token = 'token';
  static const _userId = 'user_id';
  static const _email = 'user_email';
  static const _name = 'user_name';
  static const _license = 'license_code';

  Future<Result<Session>> read() async {
    final token = await storage.read(_k(_token)) ?? '';
    final email = await storage.read(_k(_email)) ?? '';
    if (token.isEmpty && email.isEmpty) return const Ok(Session(token: '', userId: 0, email: '', name: ''));
    final uid = int.tryParse(await storage.read(_k(_userId)) ?? '') ?? 0;
    final name = await storage.read(_k(_name)) ?? '';
    final license = await storage.read(_k(_license)) ?? '';
    return Ok(Session(token: token, userId: uid, email: email, name: name, licenseCode: license));
  }

  Future<Result<void>> save({
    required String token,
    required int userId,
    required String email,
    required String name,
    String licenseCode = '',
  }) async {
    await storage.write(_k(_token), token);
    await storage.write(_k(_userId), '$userId');
    await storage.write(_k(_email), email);
    await storage.write(_k(_name), name);
    await storage.write(_k(_license), licenseCode);
    return const Ok(null);
  }

  /// يحدّث التوكن فقط (بعد التجديد) دون مسح باقي بيانات المستخدم.
  Future<Result<void>> updateToken(String token) async {
    await storage.write(_k(_token), token);
    return const Ok(null);
  }

  /// يحدّث رمز الترخيص المخزَّن (بعد تنشيط الترخيص).
  Future<Result<void>> saveLicense(String code) async {
    await storage.write(_k(_license), code);
    return const Ok(null);
  }

  Future<Result<void>> clear() async {
    for (final k in const [_token, _userId, _email, _name, _license]) {
      await storage.delete(_k(k));
    }
    return const Ok(null);
  }
}
