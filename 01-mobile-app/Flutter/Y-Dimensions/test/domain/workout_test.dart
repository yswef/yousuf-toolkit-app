import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/data/workout_data.dart';
import 'package:yousuf_toolkit/domain/economy/economy_config.dart';
import 'package:yousuf_toolkit/domain/entities/workout.dart';
import 'package:yousuf_toolkit/domain/services/workout_tracker.dart';

void main() {
  const tracker = WorkoutTracker(EconomyConfig());

  test('recordSession appends progress and grants pointsWorkout', () {
    final result = tracker.recordSession([], 'ex_pushup', 1000, seconds: 60);
    final prog = result.$1;
    final pts = result.$2;
    expect(prog, hasLength(1));
    expect(prog.first.completions, 1);
    expect(prog.first.totalSeconds, 60);
    expect(pts, EconomyConfig().pointsWorkout);
  });

  test('second session increments completions and seconds', () {
    var result = tracker.recordSession([], 'ex_pushup', 1000, seconds: 30);
    result = tracker.recordSession(result.$1, 'ex_pushup', 2000, seconds: 30);
    expect(result.$1.first.completions, 2);
    expect(result.$1.first.totalSeconds, 60);
    expect(result.$1.first.lastDoneAt, 2000);
  });

  test('planExercises resolves only known ids from the library', () {
    final ex = planExercises(kWorkoutPlans.first);
    expect(ex, hasLength(4));
    expect(ex.first.id, 'ex_pushup');
  });

  test('static libraries are non-empty and plans reference valid ids', () {
    expect(kExerciseLibrary.length, greaterThan(0));
    for (final p in kWorkoutPlans) {
      for (final id in p.exerciseIds) {
        expect(kExerciseLibrary.any((e) => e.id == id), isTrue);
      }
    }
  });
}
