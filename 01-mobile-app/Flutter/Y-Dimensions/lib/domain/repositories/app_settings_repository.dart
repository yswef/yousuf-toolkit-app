// عقد قراءة إعدادات التشغيل من الخادم.
import '../../core/error/failure.dart';
import '../entities/app_settings.dart';

abstract interface class AppSettingsRepository {
  Future<Result<AppSettings>> get();
}
