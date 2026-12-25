// جلسة المصادقة — ينسّق بين AuthGateway والـ SessionStore:
// تسجيل دخول يخزّن الجلسة، تجديد توكن حقيقي، تسجيل خروج يمسح التخزين الآمن
// ويستدعي نقطة logout فعلياً (تسجيل خروج حقيقي لا مجرد حذف محلي).
import '../../core/error/failure.dart';
import '../remote/auth_api.dart';
import 'session_store.dart';

class AuthSession {
  AuthSession({required this.gateway, required this.store});
  final AuthGateway gateway;
  final SessionStore store;

  /// يسجّل الدخول ويخزّن الجلسة. يرجع الجلسة المحفوظة أو الخطأ.
  Future<Result<Session>> login(
    String email,
    String password, {
    String deviceName = '',
  }) async {
    final r = await gateway.login(email, password, deviceName: deviceName);
    return switch (r) {
      Ok(:final value) =>
        switch (await store.save(
          token: value.token,
          userId: value.user.id,
          email: value.user.email,
          name: value.user.name,
        )) {
          Ok() => Ok(Session(
              token: value.token,
              userId: value.user.id,
              email: value.user.email,
              name: value.user.name,
            )),
          Err(:final failure) => Err(failure),
        },
      Err(:final failure) => Err(failure),
    };
  }

  /// يقرأ الجلسة الحالية من التخزين.
  Future<Result<Session>> current() => store.read();

  /// يُجدّد التوكن: يقرأ الجلسة، ينادي نقطة التجديد، يحدّث التخزين بالتوكن الجديد.
  Future<Result<String>> refresh() async {
    final sess = await store.read();
    return switch (sess) {
      Ok(value: final session) => session.token.isEmpty
          ? const Err(Failure(FailureKind.unauthorized, 'no_session'))
          : switch (await gateway.refreshToken(session.token)) {
              Ok(value: final token) =>
                switch (await store.updateToken(token)) {
                  Ok() => Ok(token),
                  Err(:final failure) => Err(failure),
                },
              Err(:final failure) => Err(failure),
            },
      Err(:final failure) => Err(failure),
    };
  }

  /// تسجيل خروج حقيقي: يستدعي logout على الخادم ثم يمسح التخزين الآمن.
  Future<Result<void>> logout() async {
    final sess = await store.read();
    final token = sess is Ok<Session> ? sess.value.token : '';
    if (token.isNotEmpty) await gateway.logout(token);
    return store.clear();
  }
}
