// شاشة العادات: تتابع (streak) يومي، أفضل رقم، وتأكيد بضغطة واحدة.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/usecases/life_usecases.dart';
import '../../providers.dart';

class HabitsScreen extends ConsumerWidget {
  const HabitsScreen({super.key});

  Future<void> _add(BuildContext context, WidgetRef ref) async {
    final l = context.l;
    final c = TextEditingController();
    final title = await showDialog<String>(
      context: context,
      builder: (d) => AlertDialog(
        title: Text(l.t('habits')),
        content: TextField(controller: c, autofocus: true, decoration: InputDecoration(labelText: l.t('title'))),
        actions: [
          TextButton(onPressed: () => Navigator.pop(d), child: Text(l.t('cancel'))),
          FilledButton(onPressed: () => Navigator.pop(d, c.text), child: Text(l.t('save'))),
        ],
      ),
    );
    c.dispose();
    if (title != null && title.trim().isNotEmpty) ref.read(lifeProvider.notifier).addHabit(title);
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final habits = ref.watch(lifeProvider.select((s) => s.valueOrNull?.habits)) ?? const [];
    final today = dayKey(DateTime.now());
    final text = Theme.of(context).textTheme;
    final scheme = Theme.of(context).colorScheme;

    return ScreenScaffold(
      title: l.t('habits'),
      showBack: true,
      floatingActionButton: FloatingActionButton(onPressed: () => _add(context, ref), child: const Icon(Icons.add)),
      slivers: [
          if (habits.isEmpty)
            SliverFillRemaining(
              hasScrollBody: false,
              child: EmptyState(emoji: '🔥', title: l.t('habits')),
            )
          else
            SliverList.builder(
              itemCount: habits.length,
              itemBuilder: (_, i) {
                final h = habits[i];
                final doneToday = h.lastDay == today;
                return StaggerIn(
                  index: i,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.xs),
                    child: ExpressiveCard(
                      color: doneToday ? scheme.primaryContainer : null,
                      child: Row(children: [
                        Expanded(
                          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                            Text(h.title, style: text.titleMedium),
                            Text(l.t('streak', {'n': h.streak}),
                                style: text.bodySmall?.copyWith(color: scheme.onSurfaceVariant)),
                          ]),
                        ),
                        Text('🏆 ${h.best}', style: text.labelLarge),
                        const SizedBox(width: Sp.md),
                        FilledButton.tonal(
                          onPressed: doneToday ? null : () => ref.read(lifeProvider.notifier).checkHabit(h.id),
                          child: Icon(doneToday ? Icons.check : Icons.local_fire_department),
                        ),
                      ]),
                    ),
                  ),
                );
              },
            ),
      ],
    );
  }
}
