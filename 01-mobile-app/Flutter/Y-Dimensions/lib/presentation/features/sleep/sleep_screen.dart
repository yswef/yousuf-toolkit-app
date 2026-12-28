// شاشة النوم: سجلّ ليالٍ سابقة (المدة + الجودة) + ورقة تسجيل سريعة لليلة جديدة.
// فوق منطق domain/entities/sleep.dart + LifeRules.addSleep (موجودان مسبقاً).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/sleep.dart';
import '../../providers.dart';

class SleepScreen extends ConsumerWidget {
  const SleepScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final log = ref.watch(lifeProvider.select((s) => s.valueOrNull?.sleepLog ?? const <SleepEntry>[]));
    final sorted = [...log]..sort((a, b) => b.bedAt.compareTo(a.bedAt));
    final avgMin = sorted.isEmpty ? 0 : sorted.map((e) => e.durationMinutes).reduce((a, b) => a + b) ~/ sorted.length;

    return ScreenScaffold(
      title: l.t('sleep_title'),
      showBack: true,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openAddSheet(context, ref),
        icon: const Icon(Icons.add),
        label: Text(l.t('sleep_add')),
      ),
      slivers: [
        if (sorted.isNotEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: Sp.page,
              child: ExpressiveCard(
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  const Icon(Icons.bedtime_rounded),
                  const SizedBox(width: Sp.sm),
                  Text(l.t('sleep_average', {'d': _fmtDuration(avgMin)}), style: Theme.of(context).textTheme.titleMedium),
                ]),
              ),
            ),
          ),
        if (sorted.isEmpty)
          SliverToBoxAdapter(
            child: Padding(
              padding: const EdgeInsets.all(Sp.xl),
              child: Center(child: Text(l.t('sleep_empty'), textAlign: TextAlign.center)),
            ),
          )
        else
          SliverList.builder(
            itemCount: sorted.length,
            itemBuilder: (_, i) {
              final e = sorted[i];
              final bed = DateTime.fromMillisecondsSinceEpoch(e.bedAt);
              final wake = DateTime.fromMillisecondsSinceEpoch(e.wakeAt);
              return StaggerIn(
                index: i,
                child: Padding(
                  padding: Sp.page.copyWith(top: Sp.xs, bottom: Sp.xs),
                  child: Card(
                    shape: RoundedRectangleBorder(borderRadius: Rad.card),
                    child: ListTile(
                      leading: CircleAvatar(child: Text(_fmtDuration(e.durationMinutes), style: const TextStyle(fontSize: 11))),
                      title: Text(l.t('sleep_range', {'bed': _fmtTime(bed), 'wake': _fmtTime(wake)})),
                      subtitle: Row(children: [
                        for (var s = 1; s <= 5; s++)
                          Icon(s <= e.quality ? Icons.star_rounded : Icons.star_outline_rounded, size: 16),
                        if (e.note.isNotEmpty) ...[const SizedBox(width: Sp.sm), Expanded(child: Text(e.note, overflow: TextOverflow.ellipsis))],
                      ]),
                    ),
                  ),
                ),
              );
            },
          ),
      ],
    );
  }

  Future<void> _openAddSheet(BuildContext context, WidgetRef ref) async {
    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(Rad.lg))),
      builder: (_) => const _AddSleepSheet(),
    );
  }
}

String _fmtTime(DateTime t) => '${t.hour.toString().padLeft(2, '0')}:${t.minute.toString().padLeft(2, '0')}';

String _fmtDuration(int minutes) {
  final h = minutes ~/ 60;
  final m = minutes % 60;
  return '${h}h ${m}m';
}

class _AddSleepSheet extends ConsumerStatefulWidget {
  const _AddSleepSheet();
  @override
  ConsumerState<_AddSleepSheet> createState() => _AddSleepSheetState();
}

class _AddSleepSheetState extends ConsumerState<_AddSleepSheet> {
  TimeOfDay _bed = const TimeOfDay(hour: 22, minute: 30);
  TimeOfDay _wake = const TimeOfDay(hour: 6, minute: 30);
  int _quality = 3;
  final _note = TextEditingController();
  String? _error;

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  Future<void> _pick(bool bed) async {
    final picked = await showTimePicker(context: context, initialTime: bed ? _bed : _wake);
    if (picked == null) return;
    setState(() => bed ? _bed = picked : _wake = picked);
  }

  void _submit() {
    final l = context.l;
    final now = DateTime.now();
    // النوم الليلي المعتاد (بعد الظهر/المساء) يُحسب على أساس اليوم السابق لوقت
    // الاستيقاظ؛ قيلولة الصباح (قبل الظهر) تبقى على نفس اليوم.
    final bedDay = _bed.hour >= 12 ? DateTime(now.year, now.month, now.day - 1) : DateTime(now.year, now.month, now.day);
    final bedAt = DateTime(bedDay.year, bedDay.month, bedDay.day, _bed.hour, _bed.minute).millisecondsSinceEpoch;
    final wakeAt = DateTime(now.year, now.month, now.day, _wake.hour, _wake.minute).millisecondsSinceEpoch;
    final ok = ref.read(lifeProvider.notifier).addSleep(bedAt: bedAt, wakeAt: wakeAt, quality: _quality, note: _note.text.trim());
    if (ok && mounted) {
      Navigator.of(context).pop();
    } else if (mounted) {
      setState(() => _error = l.t('sleep_invalid'));
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Padding(
      padding: EdgeInsets.only(left: Sp.xl, right: Sp.xl, top: Sp.xl, bottom: MediaQuery.of(context).viewInsets.bottom + Sp.xl),
      child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
        Text(l.t('sleep_add'), style: Theme.of(context).textTheme.titleLarge),
        const SizedBox(height: Sp.md),
        Row(children: [
          Expanded(
            child: OutlinedButton.icon(
              onPressed: () => _pick(true),
              icon: const Icon(Icons.nightlight_round),
              label: Text('${l.t('sleep_bed_time')}: ${_bed.format(context)}'),
            ),
          ),
        ]),
        const SizedBox(height: Sp.sm),
        Row(children: [
          Expanded(
            child: OutlinedButton.icon(
              onPressed: () => _pick(false),
              icon: const Icon(Icons.wb_sunny_outlined),
              label: Text('${l.t('sleep_wake_time')}: ${_wake.format(context)}'),
            ),
          ),
        ]),
        const SizedBox(height: Sp.md),
        Text(l.t('sleep_quality'), style: Theme.of(context).textTheme.labelLarge),
        Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            for (var s = 1; s <= 5; s++)
              IconButton(
                onPressed: () => setState(() => _quality = s),
                icon: Icon(s <= _quality ? Icons.star_rounded : Icons.star_outline_rounded),
              ),
          ],
        ),
        TextField(
          controller: _note,
          decoration: InputDecoration(
            labelText: l.t('sleep_note'),
            errorText: _error,
            border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
          ),
        ),
        const SizedBox(height: Sp.md),
        FilledButton(onPressed: _submit, child: Text(l.t('applock_confirm'))),
      ]),
    );
  }
}
