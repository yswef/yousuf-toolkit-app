// شاشة المذكرات (Journal): قائمة قيود مرتّبة تنازلياً + ورقة إضافة/تعديل واحدة
// تُستخدم للحالتين، فوق JournalController/JournalRepository الجاهزين في domain/data.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/journal.dart';
import '../../providers.dart';

const _moods = ['happy', 'calm', 'neutral', 'tired', 'sad', 'grateful'];

IconData _moodIcon(String mood) => switch (mood) {
      'happy' => Icons.sentiment_very_satisfied_rounded,
      'calm' => Icons.self_improvement_rounded,
      'tired' => Icons.bedtime_rounded,
      'sad' => Icons.sentiment_dissatisfied_rounded,
      'grateful' => Icons.favorite_rounded,
      _ => Icons.sentiment_neutral_rounded,
    };

String _fmtDate(DateTime d) =>
    '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';

class JournalScreen extends ConsumerWidget {
  const JournalScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final entries = ref.watch(journalProvider).valueOrNull ?? const <JournalEntry>[];
    final sorted = [...entries]..sort((a, b) => b.createdAt.compareTo(a.createdAt));

    return ScreenScaffold(
      title: l.t('journal_title'),
      showBack: true,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openSheet(context, ref),
        icon: const Icon(Icons.add),
        label: Text(l.t('journal_add')),
      ),
      slivers: [
        if (sorted.isEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(Sp.xl),
              child: Center(child: Text(l.t('journal_empty'), textAlign: TextAlign.center)),
            ),
          )
        else
          SliverList.builder(
            itemCount: sorted.length,
            itemBuilder: (_, i) {
              final e = sorted[i];
              final created = DateTime.fromMillisecondsSinceEpoch(e.createdAt);
              return StaggerIn(
                index: i,
                child: Padding(
                  padding: Sp.page.copyWith(top: Sp.xs, bottom: Sp.xs),
                  child: Dismissible(
                    key: ValueKey(e.id),
                    direction: DismissDirection.endToStart,
                    background: Container(
                      alignment: AlignmentDirectional.centerEnd,
                      padding: const EdgeInsets.symmetric(horizontal: Sp.lg),
                      decoration: BoxDecoration(color: Theme.of(context).colorScheme.errorContainer, borderRadius: Rad.card),
                      child: Icon(Icons.delete_outline, color: Theme.of(context).colorScheme.onErrorContainer),
                    ),
                    confirmDismiss: (_) => _confirmDelete(context, l),
                    onDismissed: (_) => ref.read(journalProvider.notifier).deleteEntry(e.id),
                    child: Card(
                      shape: RoundedRectangleBorder(borderRadius: Rad.card),
                      child: ListTile(
                        onTap: () => _openSheet(context, ref, existing: e),
                        leading: CircleAvatar(child: Icon(_moodIcon(e.mood), size: 18)),
                        title: Text(e.title, maxLines: 1, overflow: TextOverflow.ellipsis),
                        subtitle: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          Text(_fmtDate(created), style: Theme.of(context).textTheme.labelSmall),
                          if (e.body.isNotEmpty) Text(e.body, maxLines: 2, overflow: TextOverflow.ellipsis),
                          if (e.tags.isNotEmpty)
                            Wrap(
                              spacing: Sp.xs,
                              children: [for (final t in e.tags) Chip(label: Text(t), visualDensity: VisualDensity.compact)],
                            ),
                        ]),
                        isThreeLine: e.body.isNotEmpty || e.tags.isNotEmpty,
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
      ],
    );
  }

  Future<bool> _confirmDelete(BuildContext context, Strings l) async {
    final result = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l.t('journal_delete_confirm_title')),
        content: Text(l.t('journal_delete_confirm_body')),
        actions: [
          TextButton(onPressed: () => Navigator.of(ctx).pop(false), child: Text(l.t('cancel'))),
          FilledButton(onPressed: () => Navigator.of(ctx).pop(true), child: Text(l.t('delete'))),
        ],
      ),
    );
    return result ?? false;
  }

  Future<void> _openSheet(BuildContext context, WidgetRef ref, {JournalEntry? existing}) async {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(Rad.lg))),
      builder: (_) => _JournalEntrySheet(existing: existing),
    );
  }
}

class _JournalEntrySheet extends ConsumerStatefulWidget {
  const _JournalEntrySheet({this.existing});
  final JournalEntry? existing;

  @override
  ConsumerState<_JournalEntrySheet> createState() => _JournalEntrySheetState();
}

class _JournalEntrySheetState extends ConsumerState<_JournalEntrySheet> {
  late final TextEditingController _title = TextEditingController(text: widget.existing?.title ?? '');
  late final TextEditingController _body = TextEditingController(text: widget.existing?.body ?? '');
  late final TextEditingController _tags = TextEditingController(text: (widget.existing?.tags ?? const []).join(', '));
  late String _mood = widget.existing?.mood ?? '';
  String? _error;

  @override
  void dispose() {
    _title.dispose();
    _body.dispose();
    _tags.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final l = context.l;
    final title = _title.text.trim();
    if (title.isEmpty) {
      setState(() => _error = l.t('journal_title_required'));
      return;
    }
    final tags = [
      for (final t in _tags.text.split(','))
        if (t.trim().isNotEmpty) t.trim(),
    ];
    final notifier = ref.read(journalProvider.notifier);
    final existing = widget.existing;
    final ok = existing == null
        ? await notifier.addEntry(title: title, body: _body.text.trim(), mood: _mood, tags: tags)
        : await notifier.updateEntry(existing.id, title: title, body: _body.text.trim(), mood: _mood, tags: tags);
    if (ok && mounted) {
      Navigator.of(context).pop();
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Padding(
      padding: EdgeInsets.only(left: Sp.xl, right: Sp.xl, top: Sp.xl, bottom: MediaQuery.of(context).viewInsets.bottom + Sp.xl),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(l.t(widget.existing == null ? 'journal_add' : 'journal_edit'), style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: Sp.md),
        TextField(
          controller: _title,
          decoration: InputDecoration(
            labelText: l.t('journal_title_label'),
            errorText: _error,
            border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
          ),
        ),
        const SizedBox(height: Sp.sm),
        TextField(
          controller: _body,
          minLines: 3,
          maxLines: 6,
          decoration: InputDecoration(
            labelText: l.t('journal_body_label'),
            border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
          ),
        ),
        const SizedBox(height: Sp.md),
        Text(l.t('journal_mood_label'), style: Theme.of(context).textTheme.labelLarge),
        const SizedBox(height: Sp.xs),
        Wrap(
          spacing: Sp.xs,
          children: [
            for (final m in _moods)
              ChoiceChip(
                label: Row(mainAxisSize: MainAxisSize.min, children: [
                  Icon(_moodIcon(m), size: 16),
                  const SizedBox(width: 4),
                  Text(l.t('mood_$m')),
                ]),
                selected: _mood == m,
                onSelected: (sel) => setState(() => _mood = sel ? m : ''),
              ),
          ],
        ),
        const SizedBox(height: Sp.md),
        TextField(
          controller: _tags,
          decoration: InputDecoration(
            labelText: l.t('journal_tags_label'),
            hintText: l.t('journal_tags_hint'),
            border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
          ),
        ),
        const SizedBox(height: Sp.md),
        FilledButton(onPressed: _submit, child: Text(l.t('save'))),
      ]),
    );
  }
}
