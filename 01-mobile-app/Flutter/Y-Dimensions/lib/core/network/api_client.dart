// عميل الشبكة — يطابق عقد Api.kt:
//  • إن وُجد appToken: بوابة اللوحة الأم `/api/v1/...` مع X-App-Token و X-Session-Token.
//  • وإلا: خادم التطبيق المستقل `/api/*.php` مع Authorization: Bearer.
//  • الأخطاء: {"error":"..."} أو {"error":{"code","message"}}؛ ردود HTML تُعدّ خطأ خادم.
import 'package:dio/dio.dart';

import '../error/failure.dart';

/// يزيل شرطة النهاية وأي لاحقة /api أو /api/v1 (نفس normalizeBase في الأصل).
String normalizeBase(String raw) {
  var value = raw.trim();
  while (value.endsWith('/')) {
    value = value.substring(0, value.length - 1);
  }
  final re = RegExp(r'/api(/v1)?$', caseSensitive: false);
  while (true) {
    var stripped = value.replaceFirst(re, '');
    while (stripped.endsWith('/')) {
      stripped = stripped.substring(0, stripped.length - 1);
    }
    if (stripped == value) return value;
    value = stripped;
  }
}

bool isValidBase(String base) {
  final uri = Uri.tryParse(base.trim());
  return uri != null && (uri.scheme == 'https' || uri.scheme == 'http') && uri.host.isNotEmpty;
}

const _knownCodes = {
  'missing_app_token', 'invalid_app_token', 'app_token_invalid',
  'missing_token', 'invalid_token', 'unauthorized', 'forbidden', 'legacy_endpoint',
};

class ApiClient {
  ApiClient({Dio? dio, this.baseUrl = '', this.appToken = '', this.deviceUid = ''})
      : _dio = dio ??
            Dio(BaseOptions(
              connectTimeout: const Duration(seconds: 8),
              receiveTimeout: const Duration(seconds: 15),
              headers: {'Accept': 'application/json'},
              // نعالج كل رموز الحالة بأنفسنا لنقرأ جسم الخطأ.
              validateStatus: (_) => true,
            ));

  final Dio _dio;
  String baseUrl;
  String appToken;
  String deviceUid;

  bool get gateway => appToken.isNotEmpty;

  Future<Result<Map<String, Object?>>> call(
    String path, {
    String method = 'GET',
    Map<String, Object?>? body,
    String sessionToken = '',
  }) async {
    if (!isValidBase(baseUrl)) {
      return const Err(Failure(FailureKind.server, 'invalid_base'));
    }
    final headers = <String, Object?>{};
    if (gateway) {
      headers['X-App-Token'] = appToken;
      if (sessionToken.isNotEmpty) headers['X-Session-Token'] = sessionToken;
    } else if (sessionToken.isNotEmpty) {
      headers['Authorization'] = 'Bearer $sessionToken';
    }
    try {
      final res = await _dio.request<Object?>(
        normalizeBase(baseUrl) + path,
        data: body,
        options: Options(method: method, headers: headers, contentType: body == null ? null : 'application/json; charset=utf-8'),
      );
      return _parse(res);
    } on DioException catch (e) {
      return Err(_mapDio(e));
    } catch (_) {
      return const Err(Failure(FailureKind.unknown, 'unknown'));
    }
  }

  Result<Map<String, Object?>> _parse(Response<Object?> res) {
    final code = res.statusCode ?? 0;
    final type = res.headers.value('content-type') ?? '';
    final raw = res.data;
    if (raw is String && raw.trimLeft().startsWith('<') || type.contains('text/html')) {
      return Err(Failure(FailureKind.server, 'server_html', code: '$code'));
    }
    final map = raw is Map<String, Object?> ? raw : null;
    if (map == null) {
      return Err(Failure(FailureKind.server, 'bad_json', code: '$code'));
    }
    if (code >= 200 && code < 300) return Ok(map);

    final err = map['error'];
    final errObj = err is Map<String, Object?> ? err : null;
    final rawCode = (errObj?['code'] ?? map['code'])?.toString() ?? '';
    final serverCode = _knownCodes.contains(rawCode) ? rawCode : '';
    final message = (errObj?['message'] as String?)?.trim().isNotEmpty == true
        ? errObj!['message']! as String
        : (err is String && err.isNotEmpty ? err : (map['message'] as String? ?? ''));
    final kind = (code == 401 || code == 403) ? FailureKind.unauthorized : FailureKind.server;
    return Err(Failure(kind, message.isEmpty ? (serverCode.isEmpty ? 'HTTP $code' : serverCode) : message,
        code: serverCode.isEmpty ? '$code' : serverCode));
  }

  Failure _mapDio(DioException e) => switch (e.type) {
        DioExceptionType.connectionTimeout ||
        DioExceptionType.receiveTimeout ||
        DioExceptionType.sendTimeout =>
          const Failure(FailureKind.timeout, 'timeout'),
        DioExceptionType.connectionError => const Failure(FailureKind.offline, 'offline'),
        _ => const Failure(FailureKind.unknown, 'unknown'),
      };
}
