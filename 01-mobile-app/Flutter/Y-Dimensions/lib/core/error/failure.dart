// نموذج أخطاء موحّد: كل الطبقات تُرجع Result بدل رمي استثناءات مبهمة للواجهة.
import 'package:flutter/foundation.dart' show immutable;

enum FailureKind {
  /// لا اتصال بالشبكة.
  offline,

  /// انتهت مهلة الاتصال.
  timeout,

  /// رفض الخادم (4xx) — الرسالة جاهزة للعرض.
  server,

  /// 401/403: الجلسة منتهية.
  unauthorized,

  /// قاعدة عمل مخالفة (مثل: الطاقة غير كافية).
  rule,

  /// فشل قراءة/كتابة التخزين المحلي.
  storage,

  unknown,
}

@immutable
class Failure {
  const Failure(this.kind, this.message, {this.code});
  final FailureKind kind;

  /// مفتاح ترجمة أو رسالة خادم جاهزة للعرض.
  final String message;
  final String? code;

  @override
  String toString() => 'Failure($kind, $message)';
}

/// Result بسيط (Ok/Err) — بلا اعتماد على مكتبة خارجية.
sealed class Result<T> {
  const Result();
  R when<R>({required R Function(T v) ok, required R Function(Failure f) err}) => switch (this) {
        Ok<T>(:final value) => ok(value),
        Err<T>(:final failure) => err(failure),
      };

  bool get isOk => this is Ok<T>;
}

final class Ok<T> extends Result<T> {
  const Ok(this.value);
  final T value;
}

final class Err<T> extends Result<T> {
  const Err(this.failure);
  final Failure failure;
}
