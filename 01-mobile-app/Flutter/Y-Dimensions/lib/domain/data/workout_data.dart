// بيانات ثابتة: مكتبة التمارين وخطط التمرين الجاهزة.
// مكافئ لـ WorkoutPlans/ExerciseLibrary في الأصل، كبيانات Dart ثابتة قابلة
// للاختبار بلا تحميل أصول (assets). طبقة العرض قد تستبدلها لاحقاً بتحميل من خادم.
import '../entities/workout.dart';

const List<Exercise> kExerciseLibrary = [
  Exercise(id: 'ex_pushup', name: 'Push-ups', targetMuscle: 'chest', met: 8.0, instructions: 'Keep your body straight and lower until elbows reach 90 degrees.'),
  Exercise(id: 'ex_squat', name: 'Squats', targetMuscle: 'legs', met: 5.0, instructions: 'Feet shoulder-width apart, hips back, knees tracking toes.'),
  Exercise(id: 'ex_plank', name: 'Plank', targetMuscle: 'core', met: 3.0, instructions: 'Hold a straight-arm or forearm position, brace the core.'),
  Exercise(id: 'ex_lunge', name: 'Lunges', targetMuscle: 'legs', met: 5.0, instructions: 'Step forward, lower hips until both knees are bent ~90 degrees.'),
  Exercise(id: 'ex_crunch', name: 'Crunches', targetMuscle: 'core', met: 3.5, instructions: 'Lift shoulders off the floor, engage the abdominals.'),
  Exercise(id: 'ex_burpee', name: 'Burpees', targetMuscle: 'full_body', met: 8.0, instructions: 'Squat, kick back, push-up, jump. Full-body movement.'),
  Exercise(id: 'ex_jog', name: 'Jogging in place', targetMuscle: 'cardio', met: 7.0, instructions: 'Light jog lifting knees, keep a steady rhythm.'),
  Exercise(id: 'ex_pullup', name: 'Pull-ups', targetMuscle: 'back', met: 8.0, instructions: 'Hang from a bar, pull chin above it, lower with control.'),
];

const List<WorkoutPlan> kWorkoutPlans = [
  WorkoutPlan(
    id: 'plan_beginner',
    name: 'Beginner Full Body',
    difficulty: 'beginner',
    sessionsPerWeek: 3,
    exerciseIds: ['ex_pushup', 'ex_squat', 'ex_plank', 'ex_jog'],
  ),
  WorkoutPlan(
    id: 'plan_core',
    name: 'Core Strength',
    difficulty: 'intermediate',
    sessionsPerWeek: 4,
    exerciseIds: ['ex_plank', 'ex_crunch', 'ex_lunge', 'ex_burpee'],
  ),
  WorkoutPlan(
    id: 'plan_upper',
    name: 'Upper Body',
    difficulty: 'advanced',
    sessionsPerWeek: 4,
    exerciseIds: ['ex_pushup', 'ex_pullup', 'ex_plank', 'ex_burpee'],
  ),
];

/// يجمع التمارين الفعلية لخطة من المكتبة (يتجاهل أي معرّف غير موجود).
List<Exercise> planExercises(WorkoutPlan plan) {
  final byId = {for (final e in kExerciseLibrary) e.id: e};
  return [for (final id in plan.exerciseIds) byId[id]].whereType<Exercise>().toList();
}
