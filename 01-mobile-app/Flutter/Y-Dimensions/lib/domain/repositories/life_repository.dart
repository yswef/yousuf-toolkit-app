// عقد المستودع: طبقة Domain تعرّف الواجهة، وطبقة Data تنفّذها.
import '../../core/error/failure.dart';
import '../entities/life_state.dart';

abstract interface class LifeRepository {
  /// يقرأ الحالة المحفوظة (أو حالة افتراضية إن لم يوجد ملف).
  Future<Result<LifeState>> load();

  /// يحفظ الحالة. التنفيذ يجب أن يكون ذرّياً (لا ملف نصف مكتوب).
  Future<Result<void>> save(LifeState state);
}
