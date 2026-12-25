// واجهة المصادقة — تطابق login/register/forgot/logout في Api.kt.
import '../../core/error/failure.dart';
import '../../core/network/api_client.dart';

class RemoteUser {
  const RemoteUser({required this.id, required this.name, required this.email});
  final int id;
  final String name;
  final String email;
}

class AuthResult {
  const AuthResult(this.token, this.user);
  final String token;
  final RemoteUser user;
}

/// عقد المصادقة (مستقل عن التنفيذ) ليسهّل اختبار AuthSession بفئة وهمية.
abstract interface class AuthGateway {
  Future<Result<AuthResult>> login(String email, String password, {String deviceName});
  Future<Result<AuthResult>> register(String name, String email, String password, {String deviceName});
  Future<Result<void>> forgot(String email);
  Future<Result<void>> logout(String token);
  Future<Result<String>> refreshToken(String token);
}

class AuthApi implements AuthGateway {
  AuthApi(this._client);
  final ApiClient _client;

  Map<String, Object?> _gatewayBody(String email, String password, String deviceName) => {
        'email': email,
        'password': password,
        'device_uid': _client.deviceUid,
        'platform': 'android',
        'device_name': deviceName.isEmpty ? 'Android' : deviceName,
      };

  Result<AuthResult> _toAuth(Result<Map<String, Object?>> r, {required bool gateway}) => r.when(
        ok: (m) {
          final token = (gateway ? m['session_token'] : m['token']) as String? ?? '';
          final u = m['user'];
          if (token.isEmpty || u is! Map<String, Object?>) {
            return const Err(Failure(FailureKind.server, 'bad_json'));
          }
          final name = gateway
              ? ((u['display_name'] as String?)?.isNotEmpty == true ? u['display_name'] as String : (u['name'] as String? ?? ''))
              : (u['name'] as String? ?? '');
          return Ok(AuthResult(
            token,
            RemoteUser(id: (u['id'] as num?)?.toInt() ?? 0, name: name, email: u['email'] as String? ?? ''),
          ));
        },
        err: Err.new,
      );

  @override
  Future<Result<AuthResult>> login(String email, String password, {String deviceName = ''}) async {
    final r = _client.gateway
        ? await _client.call('/api/v1/auth/login', method: 'POST', body: _gatewayBody(email, password, deviceName))
        : await _client.call('/api/auth.php?action=login', method: 'POST', body: {
            'email': email,
            'password': password,
            'device_label': deviceName,
            'device_model': '',
          });
    return _toAuth(r, gateway: _client.gateway);
  }

  @override
  Future<Result<AuthResult>> register(String name, String email, String password, {String deviceName = ''}) async {
    final r = _client.gateway
        ? await _client.call('/api/v1/auth/register',
            method: 'POST', body: {..._gatewayBody(email, password, deviceName), 'display_name': name})
        : await _client.call('/api/auth.php?action=register', method: 'POST', body: {
            'name': name,
            'email': email,
            'password': password,
            'device_label': deviceName,
            'device_model': '',
          });
    return _toAuth(r, gateway: _client.gateway);
  }

  @override
  Future<Result<void>> forgot(String email) async {
    final r = await _client.call('/api/auth.php?action=forgot', method: 'POST', body: {'email': email});
    return r.when(ok: (_) => const Ok(null), err: Err.new);
  }

  @override
  Future<Result<void>> logout(String token) async {
    final r = _client.gateway
        ? await _client.call('/api/v1/auth/logout', method: 'POST', body: {}, sessionToken: token)
        : await _client.call('/api/auth.php?action=logout', method: 'POST', sessionToken: token);
    return r.when(ok: (_) => const Ok(null), err: Err.new);
  }

  /// يُجدّد التوكن عبر نقطة التجديد (بوابة اللوحة الأم أو الخادم المستقل).
  /// يرجع التوكن الجديد أو خطأ إن كان التوكن الحالي غير صالح.
  @override
  Future<Result<String>> refreshToken(String token) async {
    final r = _client.gateway
        ? await _client.call('/api/v1/auth/refresh', method: 'POST', body: {}, sessionToken: token)
        : await _client.call('/api/auth.php?action=refresh', method: 'POST', sessionToken: token);
    return r.when(
      ok: (m) {
        final t = (m['token'] as String?) ?? (m['session_token'] as String?) ?? '';
        return t.isEmpty ? const Err(Failure(FailureKind.server, 'bad_json')) : Ok(t);
      },
      err: Err.new,
    );
  }
}
