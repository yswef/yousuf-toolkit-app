// شاشة الصلاة: مواقيت اليوم (حساب فلكي محلي بلا إنترنت) + تأشير الصلوات المؤداة.
// الصلاة القادمة تُبرز بلون الثيم. فرق التوقيت هنا من جهاز المستخدم.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/life_state.dart';
import '../../../domain/services/prayer_times.dart';
import '../../../domain/usecases/life_usecases.dart';
import '../../providers.dart';

class PrayerScreen extends ConsumerWidget {
  const PrayerScreen({super.key});

  String _hm(int ms) {
    final d = DateTime.fromMillisecondsSinceEpoch(ms);
    return '${d.hour.toString().padLeft(2, '0')}:${d.minute.toString().padLeft(2, '0')}';
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final s = ref.watch(lifeProvider).valueOrNull ?? const LifeState();
    final scheme = Theme.of(context).colorScheme;
    final now = DateTime.now();
    final offset = now.timeZoneOffset.inMinutes / 60.0;
    final t = PrayerTimes.compute(now.year, now.month, now.day, s.prayerLat, s.prayerLng, offset);
    final done = s.prayers[dayKey(now)] ?? const <String>{};

    final rows = <(String, int, bool)>[
      ('fajr', t.fajr, true),
      ('sunrise', t.sunrise, false), // الشروق ليس صلاة
      ('dhuhr', t.dhuhr, true),
      ('asr', t.asr, true),
      ('maghrib', t.maghrib, true),
      ('isha', t.isha, true),
    ];
    final nowMs = now.millisecondsSinceEpoch;
    final nextKey = rows.where((r) => r.$3 && r.$2 > nowMs).map((r) => r.$1).firstOrNull;

    return ScreenScaffold(
      title: l.t('prayer_times'),
      showBack: true,
      slivers: [
        SectionHeader(s.prayerCity).asSliver(),
        SliverList.builder(
          itemCount: rows.length,
          itemBuilder: (_, i) {
            final (key, ms, isPrayer) = rows[i];
            final isNext = key == nextKey;
            final checked = done.contains(key);
            return StaggerIn(
              index: i,
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.xs),
                child: ExpressiveCard(
                  color: isNext ? scheme.primaryContainer : null,
                  padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.sm),
                  child: Row(children: [
                    Expanded(child: Text(l.t(key), style: Theme.of(context).textTheme.titleMedium)),
                    Text(_hm(ms), style: Theme.of(context).textTheme.titleMedium),
                    const SizedBox(width: Sp.sm),
                    if (isPrayer)
                      Checkbox(
                        value: checked,
                        onChanged: (_) => ref.read(lifeProvider.notifier).togglePrayer(key),
                      )
                    else
                      const SizedBox(width: 48),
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

extension on Widget {
  Widget asSliver() => SliverToBoxAdapter(child: this);
}
