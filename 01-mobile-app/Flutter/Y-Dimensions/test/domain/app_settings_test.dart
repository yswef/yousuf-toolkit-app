import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/core/network/api_client.dart';
import 'package:yousuf_toolkit/data/remote/app_settings_api.dart';
import 'package:yousuf_toolkit/domain/entities/app_settings.dart';

class FakeSettingsApiClient extends ApiClient {
  FakeSettingsApiClient(this.result) : super(baseUrl: 'https://example.test');
  final Result<Map<String, Object?>> result;
  String? path;

  @override
  Future<Result<Map<String, Object?>>> call(
    String path, {
    String method = 'GET',
    Map<String, Object?>? body,
    String sessionToken = '',
  }) async {
    this.path = path;
    return result;
  }
}

void main() {
  test('app settings drive feature flags and update gate', () async {
    final client = FakeSettingsApiClient(Ok({
      'settings': {
        'maintenance_mode': true,
        'maintenance_message': 'Soon',
        'minimum_version_code': 2,
        'required_update_url': 'https://example.test/update',
        'features': {'alarms': true, 'media': false},
        'updated_at': '2026-12-25 00:00:00',
      },
    }));
    final result = await AppSettingsApiClient(client).get();
    expect(result, isA<Ok<AppSettings>>());
    final settings = (result as Ok<AppSettings>).value;
    expect(settings.featureEnabled('alarms'), isTrue);
    expect(settings.featureEnabled('media'), isFalse);
    expect(settings.featureEnabled('unknown'), isFalse);
    expect(settings.requiresUpdate(1), isTrue);
    expect(settings.requiresUpdate(2), isFalse);
    expect(settings.canRun(2), isFalse);
    expect(client.path, '/api/app_settings.php?action=get');
  });

  test('settings API returns malformed and network errors', () async {
    final malformed = FakeSettingsApiClient(Ok({'settings': 'bad'}));
    expect(await AppSettingsApiClient(malformed).get(), isA<Err<AppSettings>>());

    final failure = const Failure(FailureKind.offline, 'offline');
    final offline = FakeSettingsApiClient(Err(failure));
    final result = await AppSettingsApiClient(offline).get();
    expect((result as Err<AppSettings>).failure, same(failure));
  });
}
