// شاشة المهام.
// قرارات التصميم:
//  • قائمة نشطة ثم «أُنجز اليوم» في قسم قابل للطي — تركيز على المتبقي.
//  • السحب (Dismissible): ← حذف مع Undo، → تأجيل لغد (كانت موجودة في الأصل كـ«سحب حذف-تأجيل»).
//  • دائرة الإنجاز تتحرك (AnimatedSwitcher) وتُظهر فشل الطاقة بهزّة خفيفة عبر SnackBar.
//  • الأولوية بلون شريط جانبي بدل نص — قراءة أسرع.
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/entities.dart';
import '../../providers.dart';
import '../../router.dart';
import 'add_task_sheet.dart';

class TasksScreen extends ConsumerWidget {
  const TasksScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final life = ref.watch(lifeProvider).valueOrNull;
    final tasks = life?.tasks ?? const <Task>[];
    final open = tasks.where((t) => !t.done).toList()
      ..sort((a, b) {
        final p = b.priority.index.compareTo(a.priority.index);
        if (p != 0) return p;
        final ad = a.dueAt == 0 ? 1 << 62 : a.dueAt;
        final bd = b.dueAt == 0 ? 1 << 62 : b.dueAt;
        return ad.compareTo(bd);
      });
    final done = tasks.where((t) => t.done).toList()..sort((a, b) => b.completedAt.compareTo(a.completedAt));

    return ScreenScaffold(
      title: l.t('tab_tasks'),
      actions: [
        IconButton(
          tooltip: l.t('habits'),
          onPressed: () => context.push(Routes.habits),
          icon: const Icon(Icons.local_fire_department_outlined),
        ),
      ],
      slivers: [
        if (tasks.isEmpty)
          SliverFillRemaining(
            hasScrollBody: false,
            child: EmptyState(
              emoji: '📝',
              title: l.t('no_tasks'),
              subtitle: l.t('no_tasks_sub'),
              action: FilledButton.icon(
                onPressed: () => showAddTaskSheet(context),
                icon: const Icon(Icons.add),
                label: Text(l.t('add_task')),
              ),
            ),
          )
        else ...[
          SliverList.builder(
            itemCount: open.length,
            itemBuilder: (_, i) => StaggerIn(index: i, child: _TaskTile(task: open[i])),
          ),
          if (done.isNotEmpty) ...[
            SliverToBoxAdapter(child: SectionHeader(l.t('done_today'))),
            SliverList.builder(
              itemCount: done.length,
              itemBuilder: (_, i) => _TaskTile(task: done[i]),
            ),
          ],
        ],
      ],
    );
  }
}

class _TaskTile extends ConsumerWidget {
  const _TaskTile({required this.task});
  final Task task;

  Color _priorityColor(ColorScheme s) => switch (task.priority) {
        Priority.high => s.error,
        Priority.normal => s.primary,
        Priority.low => s.outline,
      };

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final notifier = ref.read(lifeProvider.notifier);

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.xs),
      child: Dismissible(
        key: ValueKey('task-${task.id}'),
        background: _swipeBg(scheme.tertiaryContainer, Icons.schedule, AlignmentDirectional.centerStart),
        secondaryBackground: _swipeBg(scheme.errorContainer, Icons.delete_outline, AlignmentDirectional.centerEnd),
        confirmDismiss: (dir) async {
          // سحب نحو «البدء» (اليمين في LTR) = تأجيل لا يزيل العنصر من القائمة.
          if (dir == DismissDirection.startToEnd) {
            HapticFeedback.selectionClick();
            notifier.postponeTask(task.id);
            return false;
          }
          return true;
        },
        onDismissed: (_) {
          final removed = task;
          notifier.deleteTask(removed.id);
          ScaffoldMessenger.of(context)
            ..hideCurrentSnackBar()
            ..showSnackBar(SnackBar(
              content: Text(l.t('task_deleted')),
              action: SnackBarAction(label: l.t('undo'), onPressed: () => notifier.restoreTask(removed)),
            ));
        },
        child: ExpressiveCard(
          padding: EdgeInsets.zero,
          child: IntrinsicHeight(
            child: Row(children: [
              Container(width: 6, color: _priorityColor(scheme)),
              Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: Sp.md, vertical: Sp.sm),
                  child: Row(children: [
                    IconButton(
                      tooltip: task.done ? l.t('undo') : l.t('done_today'),
                      onPressed: () => notifier.toggleTask(task.id),
                      icon: AnimatedSwitcher(
                        duration: Motion.medium,
                        transitionBuilder: (c, a) => ScaleTransition(scale: a, child: c),
                        child: Icon(
                          task.done ? Icons.check_circle : Icons.radio_button_unchecked,
                          key: ValueKey(task.done),
                          color: task.done ? scheme.primary : scheme.outline,
                        ),
                      ),
                    ),
                    Expanded(
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                        AnimatedDefaultTextStyle(
                          duration: Motion.medium,
                          style: text.titleMedium!.copyWith(
                            decoration: task.done ? TextDecoration.lineThrough : null,
                            color: task.done ? scheme.onSurfaceVariant : scheme.onSurface,
                          ),
                          child: Text(task.title),
                        ),
                        if (task.note.isNotEmpty)
                          Text(task.note,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: text.bodySmall?.copyWith(color: scheme.onSurfaceVariant)),
                      ]),
                    ),
                    if (task.repeat != RepeatRule.none)
                      Icon(Icons.repeat, size: Sizes.iconSm, color: scheme.onSurfaceVariant),
                  ]),
                ),
              ),
            ]),
          ),
        ),
      ),
    );
  }

  Widget _swipeBg(Color c, IconData icon, AlignmentGeometry a) => Container(
        decoration: BoxDecoration(color: c, borderRadius: Rad.card),
        alignment: a,
        padding: const EdgeInsets.symmetric(horizontal: Sp.xl),
        child: Icon(icon),
      );
}
