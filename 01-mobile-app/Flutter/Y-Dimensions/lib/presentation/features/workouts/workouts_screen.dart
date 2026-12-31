// شاشة التمارين: خطط جاهزة (domain/data/workout_data.dart) + تسجيل سريع لكل
// تمرين (✓) فوق WorkoutTracker/ExerciseProgress الجاهزين بلا أي تعديل عليهما.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/data/workout_data.dart';
import '../../../domain/entities/workout.dart';
import '../../providers.dart';

class WorkoutsScreen extends ConsumerWidget {
  const WorkoutsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final progress = ref.watch(workoutProvider);

    return ScreenScaffold(
      title: l.t('workouts_title'),
      showBack: true,
      slivers: [
        progress.when(
          loading: () => const SliverToBoxAdapter(child: Center(child: CircularProgressIndicator())),
          error: (_, __) => SliverToBoxAdapter(child: Center(child: Text(l.t('error_generic')))),
          data: (list) {
            final completions = list.fold(0, (sum, p) => sum + p.completions);
            final minutes = list.fold(0, (sum, p) => sum + (p.totalSeconds ~/ 60));
            return SliverToBoxAdapter(
              child: Padding(
                padding: Sp.page,
                child: ExpressiveCard(
                  child: Row(mainAxisAlignment: MainAxisAlignment.spaceEvenly, children: [
                    _Stat(icon: Icons.check_circle_outline, label: l.t('workouts_completions'), value: '$completions'),
                    _Stat(icon: Icons.timer_outlined, label: l.t('workouts_minutes'), value: '$minutes'),
                  ]),
                ),
              ),
            );
          },
        ),
        SliverList.builder(
          itemCount: kWorkoutPlans.length,
          itemBuilder: (_, i) {
            final plan = kWorkoutPlans[i];
            final exercises = planExercises(plan);
            return Padding(
              padding: Sp.page.copyWith(top: Sp.xs, bottom: Sp.xs),
              child: Card(
                shape: RoundedRectangleBorder(borderRadius: Rad.card),
                clipBehavior: Clip.antiAlias,
                child: ExpansionTile(
                  leading: const Icon(Icons.fitness_center_rounded),
                  title: Text(plan.name),
                  subtitle: Text(l.t('workouts_plan_sub', {
                    'difficulty': l.t('workouts_difficulty_${plan.difficulty}'),
                    'n': '${plan.sessionsPerWeek}',
                  })),
                  children: [
                    for (final ex in exercises)
                      _ExerciseRow(exercise: ex, progress: progress.valueOrNull),
                    const SizedBox(height: Sp.sm),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat({required this.icon, required this.label, required this.value});
  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Column(children: [
      Icon(icon, color: Theme.of(context).colorScheme.primary),
      Text(value, style: text.titleLarge),
      Text(label, style: text.bodySmall),
    ]);
  }
}

class _ExerciseRow extends ConsumerWidget {
  const _ExerciseRow({required this.exercise, required this.progress});
  final Exercise exercise;
  final List<ExerciseProgress>? progress;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    ExerciseProgress? p;
    for (final e in progress ?? const <ExerciseProgress>[]) {
      if (e.exerciseId == exercise.id) {
        p = e;
        break;
      }
    }
    return ListTile(
      title: Text(exercise.name),
      subtitle: Text(
        p == null || p.completions == 0
            ? exercise.instructions
            : l.t('workouts_done_count', {'n': '${p.completions}'}),
        maxLines: 2,
        overflow: TextOverflow.ellipsis,
      ),
      trailing: IconButton(
        icon: const Icon(Icons.check_circle_outline_rounded),
        tooltip: l.t('workouts_mark_done'),
        onPressed: () async {
          await ref.read(workoutProvider.notifier).recordSession(exercise.id);
          if (context.mounted) {
            ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(l.t('workouts_logged'))));
          }
        },
      ),
    );
  }
}
