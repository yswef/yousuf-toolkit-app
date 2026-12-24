// شاشة «اليوم»: لوحة قيادة مصغّرة.
// قرارات التصميم:
//  • رأس بتدرّج من لون الثيم: تحية + مستوى + شريط XP متحرك.
//  • شريطا الحيوية والنقاط في بطاقة واحدة (معلومة الاقتصاد الأساسية بلمحة).
//  • شبكة بلاطات سريعة (ماء/صلاة/مهام) تنتقل بـ Hero إلى شاشتها.
//  • قائمة «مهام اليوم» أعلى 3 فقط + زر عرض الكل — تركيز بدل ازدحام.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/economy/economy_config.dart';
import '../../../domain/entities/entities.dart';
import '../../../domain/entities/life_state.dart';
import '../../../domain/usecases/life_usecases.dart';
import '../../providers.dart';
import '../../router.dart';

class TodayScreen extends ConsumerWidget {
  const TodayScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final s = ref.watch(lifeProvider).valueOrNull ?? const LifeState();
    final cfg = ref.watch(economyConfigProvider).valueOrNull ?? const EconomyConfig();
    final exp = ref.watch(experienceProvider);
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final today = dayKey(DateTime.now());

    final energyMax = s.energyMax(cfg.energyMax);
    final water = s.water[today] ?? 0;
    final prayed = (s.prayers[today] ?? const <String>{}).length;
    final openTasks = s.tasks.where((t) => !t.done).toList()
      ..sort((a, b) => b.priority.index.compareTo(a.priority.index));
    final doneCount = s.tasks.where((t) => t.done).length;

    return ScreenScaffold(
      title: s.profileName.isEmpty ? l.t('greeting_anon') : l.t('greeting', {'name': s.profileName}),
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: StaggerIn(
              index: 0,
              child: Container(
                padding: const EdgeInsets.all(Sp.xl),
                decoration: BoxDecoration(
                  borderRadius: Rad.of(Rad.xl),
                  gradient: LinearGradient(
                    begin: AlignmentDirectional.topStart,
                    end: AlignmentDirectional.bottomEnd,
                    colors: [scheme.primaryContainer, Color.alphaBlend(exp.tertiary.withAlpha(60), scheme.primaryContainer)],
                  ),
                ),
                child: Row(children: [
                  Expanded(
                    child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                      Text(l.t('level', {'n': s.level(cfg.xpPerLevel)}),
                          style: text.titleLarge?.copyWith(color: scheme.onPrimaryContainer)),
                      const SizedBox(height: Sp.md),
                      AnimatedMeter(value: s.levelProgress(cfg.xpPerLevel), color: scheme.primary),
                      const SizedBox(height: Sp.md),
                      Text('${l.t('points')}: ${s.points}',
                          style: text.bodyMedium?.copyWith(color: scheme.onPrimaryContainer)),
                    ]),
                  ),
                  const SizedBox(width: Sp.lg),
                  Text(exp.primaryCharacter, style: const TextStyle(fontSize: 56)),
                ]),
              ),
            ),
          ),
        ),
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(Sp.lg, Sp.lg, Sp.lg, 0),
            child: StaggerIn(
              index: 1,
              child: ExpressiveCard(
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  Row(children: [
                    Icon(Icons.bolt, color: scheme.tertiary),
                    const SizedBox(width: Sp.sm),
                    Text('${l.t('energy')}  ${s.energy}/$energyMax', style: text.titleMedium),
                  ]),
                  const SizedBox(height: Sp.sm),
                  AnimatedMeter(value: energyMax == 0 ? 0 : s.energy / energyMax, color: scheme.tertiary),
                ]),
              ),
            ),
          ),
        ),
        SliverPadding(
          padding: const EdgeInsets.fromLTRB(Sp.lg, Sp.lg, Sp.lg, 0),
          sliver: SliverGrid.count(
            crossAxisCount: 2,
            mainAxisSpacing: Sp.md,
            crossAxisSpacing: Sp.md,
            childAspectRatio: 1.35,
            children: [
              StatTile(
                icon: Icons.water_drop,
                label: '${l.t('water')} / ${s.waterGoalMl}',
                value: water,
                onTap: () => context.push(Routes.water),
              ),
              StatTile(
                icon: Icons.mosque,
                label: '${l.t('prayers')} / 5',
                value: prayed,
                onTap: () => context.push(Routes.prayer),
              ),
              StatTile(
                icon: Icons.task_alt,
                label: l.t('done_today'),
                value: doneCount,
                onTap: () => context.go(Routes.tasks),
              ),
              StatTile(
                icon: Icons.local_fire_department,
                label: l.t('habits'),
                value: s.habits.length,
                onTap: () => context.push(Routes.habits),
              ),
            ],
          ),
        ),
        SliverToBoxAdapter(
          child: SectionHeader(
            l.t('tasks_today'),
            action: TextButton(onPressed: () => context.go(Routes.tasks), child: Text(l.t('tab_tasks'))),
          ),
        ),
        if (openTasks.isEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: Sp.page,
              child: EmptyStateInline(emoji: exp.secondaryCharacter, title: l.t('no_tasks')),
            ),
          )
        else
          SliverList.builder(
            itemCount: openTasks.length > 3 ? 3 : openTasks.length,
            itemBuilder: (_, i) => _MiniTask(task: openTasks[i]),
          ),
      ],
    );
  }
}

class _MiniTask extends ConsumerWidget {
  const _MiniTask({required this.task});
  final Task task;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.xs),
      child: ExpressiveCard(
        padding: const EdgeInsets.symmetric(horizontal: Sp.sm, vertical: Sp.xs),
        child: Row(children: [
          IconButton(
            onPressed: () => ref.read(lifeProvider.notifier).toggleTask(task.id),
            icon: const Icon(Icons.radio_button_unchecked),
          ),
          Expanded(child: Text(task.title, style: Theme.of(context).textTheme.titleMedium)),
        ]),
      ),
    );
  }
}

class EmptyStateInline extends StatelessWidget {
  const EmptyStateInline({super.key, required this.emoji, required this.title});
  final String emoji;
  final String title;
  @override
  Widget build(BuildContext context) => ExpressiveCard(
        child: Row(children: [
          Text(emoji, style: const TextStyle(fontSize: 32)),
          const SizedBox(width: Sp.md),
          Expanded(child: Text(title, style: Theme.of(context).textTheme.titleMedium)),
        ]),
      );
}
