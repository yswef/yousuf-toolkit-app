// إعدادات التشغيل القادمة من الخادم؛ لا تحتوي على واجهة أو حالة محلية.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class AppSettings {
  const AppSettings({
    this.maintenanceMode = false,
    this.maintenanceMessage = '',
    this.minimumVersionCode = 0,
    this.requiredUpdateUrl = '',
    this.features = const {},
    this.updatedAt,
  });

  final bool maintenanceMode;
  final String maintenanceMessage;
  final int minimumVersionCode;
  final String requiredUpdateUrl;
  final Map<String, bool> features;
  final String? updatedAt;

  bool featureEnabled(String key) => features[key] ?? false;

  bool requiresUpdate(int currentVersionCode) =>
      minimumVersionCode > 0 && currentVersionCode < minimumVersionCode;

  bool canRun(int currentVersionCode) =>
      !maintenanceMode && !requiresUpdate(currentVersionCode);

  factory AppSettings.fromJson(Map<String, Object?> json) {
    final rawFeatures = json['features'];
    final features = <String, bool>{};
    if (rawFeatures is Map<String, Object?>) {
      for (final entry in rawFeatures.entries) {
        if (entry.value is bool) features[entry.key] = entry.value as bool;
      }
    }
    return AppSettings(
      maintenanceMode: json['maintenance_mode'] as bool? ?? false,
      maintenanceMessage: json['maintenance_message'] as String? ?? '',
      minimumVersionCode: (json['minimum_version_code'] as num?)?.toInt() ?? 0,
      requiredUpdateUrl: json['required_update_url'] as String? ?? '',
      features: features,
      updatedAt: json['updated_at'] as String?,
    );
  }
}
