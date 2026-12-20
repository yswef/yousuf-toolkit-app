// ورقة إضافة مهمة: عنوان، ملاحظة، أولوية، تكرار، وموعد اختياري.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/entities.dart';
import '../../providers.dart';

Future<void> showAddTaskSheet(BuildContext context) => showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (_) => const _AddTaskSheet(),
    );

class _AddTaskSheet extends ConsumerStatefulWidget {
  const _AddTaskSheet();
  @override
  ConsumerState<_AddTaskSheet> createState() => _AddTaskSheetState();
}

class _AddTaskSheetState extends ConsumerState<_AddTaskSheet> {
  final _title = TextEditingController();
  final _note = TextEditingController();
  Priority _priority = Priority.normal;
  RepeatRule _repeat = RepeatRule.none;
  DateTime? _due;
  String? _error;

  @override
  void dispose() {
    _title.dispose();
    _note.dispose();
    super.dispose();
  }

  Future<void> _pickDue() async {
    final now = DateTime.now();
    final d = await showDatePicker(
      context: context,
      initialDate: _due ?? now,
      firstDate: DateTime(now.year, now.month, now.day),
      lastDate: DateTime(now.year + 5),
    );
    if (d != null) setState(() => _due = d);
  }

  void _submit() {
    final l = context.l;
    if (_title.text.trim().isEmpty) {
      setState(() => _error = l.t('task_title_required'));
      return;
    }
    final ok = ref.read(lifeProvider.notifier).addTask(
          _title.text,
          note: _note.text,
          priority: _priority,
          repeat: _repeat,
          dueAt: _due?.millisecondsSinceEpoch ?? 0,
        );
    if (ok) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final text = Theme.of(context).textTheme;
    return Padding(
      padding: EdgeInsets.fromLTRB(Sp.lg, 0, Sp.lg, MediaQuery.viewInsetsOf(context).bottom + Sp.lg),
      child: SingleChildScrollView(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(l.t('add_task'), style: text.titleLarge),
          const SizedBox(height: Sp.lg),
          TextField(
            controller: _title,
            autofocus: true,
            textInputAction: TextInputAction.next,
            decoration: InputDecoration(labelText: l.t('task_title'), errorText: _error),
            onChanged: (_) => _error == null ? null : setState(() => _error = null),
          ),
          const SizedBox(height: Sp.md),
          TextField(
            controller: _note,
            maxLines: 2,
            decoration: InputDecoration(labelText: l.t('task_note')),
          ),
          const SizedBox(height: Sp.lg),
          Text(l.t('priority'), style: text.labelLarge),
          const SizedBox(height: Sp.sm),
          SegmentedButton<Priority>(
            showSelectedIcon: false,
            segments: [
              ButtonSegment(value: Priority.low, label: Text(l.t('priority_low'))),
              ButtonSegment(value: Priority.normal, label: Text(l.t('priority_normal'))),
              ButtonSegment(value: Priority.high, label: Text(l.t('priority_high'))),
            ],
            selected: {_priority},
            onSelectionChanged: (s) => setState(() => _priority = s.first),
          ),
          const SizedBox(height: Sp.lg),
          Text(l.t('repeat'), style: text.labelLarge),
          const SizedBox(height: Sp.sm),
          Wrap(spacing: Sp.sm, children: [
            for (final r in RepeatRule.values)
              ChoiceChip(
                label: Text(l.t('repeat_${r == RepeatRule.none ? 'none' : r.code}')),
                selected: _repeat == r,
                onSelected: (_) => setState(() => _repeat = r),
              ),
          ]),
          const SizedBox(height: Sp.md),
          Row(children: [
            OutlinedButton.icon(
              onPressed: _pickDue,
              icon: const Icon(Icons.event),
              label: Text(_due == null
                  ? '—'
                  : '${_due!.year}-${_due!.month.toString().padLeft(2, '0')}-${_due!.day.toString().padLeft(2, '0')}'),
            ),
            if (_due != null) IconButton(onPressed: () => setState(() => _due = null), icon: const Icon(Icons.clear)),
          ]),
          const SizedBox(height: Sp.xl),
          SizedBox(width: double.infinity, child: FilledButton(onPressed: _submit, child: Text(l.t('save')))),
        ]),
      ),
    );
  }
}
