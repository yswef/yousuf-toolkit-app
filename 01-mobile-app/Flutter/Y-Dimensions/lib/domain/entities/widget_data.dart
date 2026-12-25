// حمولة الودجة المشتركة مع Kotlin — بيانات فقط، بلا RemoteViews أو واجهة.
import 'package:flutter/foundation.dart' show immutable;

enum WidgetKind { tasks, habits, water, money, prayer, level }

@immutable
class WidgetData {
  const WidgetData({
    required this.kind,
    required this.titleKey,
    required this.value,
    this.subtitle = '',
    this.progress = 0,
    this.actionId = '',
  });

  final WidgetKind kind;
  final String titleKey;
  final String value;
  final String subtitle;
  final double progress;
  final String actionId;

  Map<String, Object?> toJson() => {
        'kind': kind.name,
        'titleKey': titleKey,
        'value': value,
        'subtitle': subtitle,
        'progress': progress,
        'actionId': actionId,
      };

  factory WidgetData.fromJson(Map<String, Object?> json) => WidgetData(
        kind: WidgetKind.values.firstWhere(
          (value) => value.name == json['kind'],
          orElse: () => WidgetKind.tasks,
        ),
        titleKey: json['titleKey'] as String? ?? '',
        value: json['value'] as String? ?? '',
        subtitle: json['subtitle'] as String? ?? '',
        progress: (json['progress'] as num?)?.toDouble() ?? 0,
        actionId: json['actionId'] as String? ?? '',
      );
}
