// قراءة إعدادات التطبيق العامة عبر ApiClient الموجود.
import '../../core/error/failure.dart';
import '../../core/network/api_client.dart';
import '../../domain/entities/app_settings.dart';
import '../../domain/repositories/app_settings_repository.dart';

class AppSettingsApiClient implements AppSettingsRepository {
  const AppSettingsApiClient(this._client);
  final ApiClient _client;

  @override
  Future<Result<AppSettings>> get() async {
    final response = await _client.call('/api/app_settings.php?action=get');
    return response.when<Result<AppSettings>>(
      ok: (map) {
        final row = map['settings'];
        if (row is! Map<String, Object?>) {
          return const Err(Failure(FailureKind.server, 'bad_json'));
        }
        return Ok(AppSettings.fromJson(row));
      },
      err: Err.new,
    );
  }
}
