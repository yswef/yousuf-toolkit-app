// منطق تتبّع تقدّم التمرين — منقول نقياً من منطق التمارين في الأصل.
// كل دالة ترجع الحالة الجديدة (قائمة التقدّم) والنقاط الممنوحة، بلا Flutter.
import '../economy/economy_config.dart';
import '../entities/workout.dart';

class WorkoutTracker {
  const WorkoutTracker(this.cfg);
  final EconomyConfig cfg;

  /// يسجّل جلسة لتمرين واحد: يحدّث/يضيف تقدّمه ويقابله بنقاط التمرين (مرة لكل جلسة).
  (List<ExerciseProgress>, int) recordSession(
    List<ExerciseProgress> progress,
    String exerciseId,
    int now, {
    int seconds = 0,
  }) {
    final i = progress.indexWhere((p) => p.exerciseId == exerciseId);
    final updated = i < 0
        ? ExerciseProgress(exerciseId: exerciseId).record(now, seconds)
        : progress[i].record(now, seconds);
    final next = [...progress];
    if (i < 0) {
      next.add(updated);
    } else {
      next[i] = updated;
    }
    return (next, cfg.pointsWorkout);
  }

  /// إجمالي الإكمالات عبر كل التمارين.
  int totalCompletions(List<ExerciseProgress> progress) =>
      progress.fold(0, (sum, p) => sum + p.completions);

  /// إجمالي الدقائق المتمرّنة (لعرض بسيط في الشاشة لاحقاً).
  int totalMinutes(List<ExerciseProgress> progress) =>
      progress.fold(0, (sum, p) => sum + (p.totalSeconds ~/ 60));
}
