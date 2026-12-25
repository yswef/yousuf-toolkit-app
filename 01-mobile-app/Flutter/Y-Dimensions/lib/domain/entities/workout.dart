// كيانات التمارين والخطط — نقية، بلا اعتماد على Flutter أو أي مكتبة عرض.
import 'package:flutter/foundation.dart' show immutable;

@immutable
class Exercise {
  const Exercise({
    required this.id,
    required this.name,
    this.targetMuscle = '',
    this.met = 0.0,
    this.instructions = '',
  });

  final String id;
  final String name;
  final String targetMuscle;
  final double met; // معامل الأيض التقديري (لحساب السعرات لاحقاً)
  final String instructions;

  Map<String, Object?> toJson() => {
        'id': id,
        'name': name,
        'targetMuscle': targetMuscle,
        'met': met,
        'instructions': instructions,
      };

  factory Exercise.fromJson(Map<String, Object?> j) => Exercise(
        id: j['id'] as String? ?? '',
        name: j['name'] as String? ?? '',
        targetMuscle: j['targetMuscle'] as String? ?? '',
        met: (j['met'] as num?)?.toDouble() ?? 0,
        instructions: j['instructions'] as String? ?? '',
      );
}

@immutable
class WorkoutPlan {
  const WorkoutPlan({
    required this.id,
    required this.name,
    required this.exerciseIds,
    this.difficulty = 'beginner',
    this.sessionsPerWeek = 3,
  });

  final String id;
  final String name;
  final List<String> exerciseIds;
  final String difficulty; // beginner | intermediate | advanced
  final int sessionsPerWeek;

  Map<String, Object?> toJson() => {
        'id': id,
        'name': name,
        'exerciseIds': exerciseIds,
        'difficulty': difficulty,
        'sessionsPerWeek': sessionsPerWeek,
      };

  factory WorkoutPlan.fromJson(Map<String, Object?> j) => WorkoutPlan(
        id: j['id'] as String? ?? '',
        name: j['name'] as String? ?? '',
        exerciseIds: [
          for (final e in (j['exerciseIds'] as List?) ?? const []) e.toString()
        ],
        difficulty: j['difficulty'] as String? ?? 'beginner',
        sessionsPerWeek: (j['sessionsPerWeek'] as num?)?.toInt() ?? 3,
      );
}

@immutable
class ExerciseProgress {
  const ExerciseProgress({
    required this.exerciseId,
    this.lastDoneAt = 0,
    this.completions = 0,
    this.totalSeconds = 0,
  });

  final String exerciseId;
  final int lastDoneAt; // epoch ms
  final int completions;
  final int totalSeconds;

  /// يسجّل جلسة جديدة لهذا التمرين (لا يعدّل القديم).
  ExerciseProgress record(int now, int seconds) => ExerciseProgress(
        exerciseId: exerciseId,
        lastDoneAt: now,
        completions: completions + 1,
        totalSeconds: totalSeconds + (seconds < 0 ? 0 : seconds),
      );

  Map<String, Object?> toJson() => {
        'exerciseId': exerciseId,
        'lastDoneAt': lastDoneAt,
        'completions': completions,
        'totalSeconds': totalSeconds,
      };

  factory ExerciseProgress.fromJson(Map<String, Object?> j) => ExerciseProgress(
        exerciseId: j['exerciseId'] as String? ?? '',
        lastDoneAt: (j['lastDoneAt'] as num?)?.toInt() ?? 0,
        completions: (j['completions'] as num?)?.toInt() ?? 0,
        totalSeconds: (j['totalSeconds'] as num?)?.toInt() ?? 0,
      );
}
