// نماذج المنبه القوي ومهام الإيقاط — pure data، بلاAndroid أو إشعارات.
import 'package:flutter/foundation.dart' show immutable;

enum AlarmTaskType { location, motion, math, speech }

@immutable
class AlarmTask {
  const AlarmTask({
    required this.id,
    required this.type,
    this.locationKey = '',
    this.mathSeed = 0,
    this.requiredPhrases = const [],
  });

  final String id;
  final AlarmTaskType type;
  final String locationKey;
  final int mathSeed;
  final List<String> requiredPhrases;

  Map<String, Object?> toJson() => {
        'id': id,
        'type': type.name,
        'locationKey': locationKey,
        'mathSeed': mathSeed,
        'requiredPhrases': requiredPhrases,
      };

  factory AlarmTask.fromJson(Map<String, Object?> j) => AlarmTask(
        id: j['id'] as String? ?? '',
        type: AlarmTaskType.values.firstWhere(
          (value) => value.name == j['type'],
          orElse: () => AlarmTaskType.math,
        ),
        locationKey: j['locationKey'] as String? ?? '',
        mathSeed: (j['mathSeed'] as num?)?.toInt() ?? 0,
        requiredPhrases: [
          for (final phrase in (j['requiredPhrases'] as List?) ?? const [])
            phrase.toString(),
        ],
      );
}

@immutable
class Alarm {
  const Alarm({
    required this.id,
    required this.title,
    required this.timeMinutes,
    this.enabled = true,
    this.tasks = const [],
    this.preNoticeMinutes = 60,
    this.preRepeatMinutes = 5,
  });

  final String id;
  final String title;
  /// minute of day، 0..1439.
  final int timeMinutes;
  final bool enabled;
  final List<AlarmTask> tasks;
  final int preNoticeMinutes;
  final int preRepeatMinutes;

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'timeMinutes': timeMinutes,
        'enabled': enabled,
        'tasks': tasks.map((task) => task.toJson()).toList(),
        'preNoticeMinutes': preNoticeMinutes,
        'preRepeatMinutes': preRepeatMinutes,
      };

  factory Alarm.fromJson(Map<String, Object?> j) => Alarm(
        id: j['id'] as String? ?? '',
        title: j['title'] as String? ?? '',
        timeMinutes: (j['timeMinutes'] as num?)?.toInt() ?? 0,
        enabled: j['enabled'] as bool? ?? true,
        tasks: [
          for (final task in (j['tasks'] as List?) ?? const [])
            if (task is Map<String, Object?>) AlarmTask.fromJson(task),
        ],
        preNoticeMinutes: (j['preNoticeMinutes'] as num?)?.toInt() ?? 60,
        preRepeatMinutes: (j['preRepeatMinutes'] as num?)?.toInt() ?? 5,
      );
}
