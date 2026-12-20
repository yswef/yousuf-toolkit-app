// شاشة الماء: كوب متحرك يمتلئ بحسب التقدم + أزرار إضافة/إنقاص كوب (250 مل).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/usecases/life_usecases.dart';
import '../../providers.dart';

class WaterScreen extends ConsumerWidget {
  const WaterScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final goal = ref.watch(lifeProvider.select((s) => s.valueOrNull?.waterGoalMl ?? 2000));
    final ml = ref.watch(lifeProvider.select((s) => s.valueOrNull?.water[dayKey(DateTime.now())] ?? 0));
    final progress = goal == 0 ? 0.0 : (ml / goal).clamp(0.0, 1.0).toDouble();
    final notifier = ref.read(lifeProvider.notifier);

    return ScreenScaffold(
      title: l.t('water_title'),
      showBack: true,
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.all(Sp.xl),
            child: Column(children: [
              SizedBox(
                width: 220,
                height: 260,
                child: ClipRRect(
                  borderRadius: Rad.of(Rad.xl),
                  child: Stack(alignment: Alignment.bottomCenter, children: [
                    Container(color: scheme.surfaceContainerHighest),
                    // الماء يرتفع بحركة ناعمة.
                    TweenAnimationBuilder<double>(
                      tween: Tween(end: progress),
                      duration: Motion.slow,
                      curve: Motion.emphasized,
                      builder: (_, v, __) => FractionallySizedBox(
                        heightFactor: v,
                        widthFactor: 1,
                        child: Container(color: scheme.primary.withAlpha(180)),
                      ),
                    ),
                    Center(child: Text('$ml', style: text.displaySmall)),
                  ]),
                ),
              ),
              const SizedBox(height: Sp.md),
              Text(l.t('water_goal', {'ml': goal}), style: text.bodyLarge),
              const SizedBox(height: Sp.xl),
              Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                FilledButton.tonal(onPressed: () => notifier.addWater(-250), child: Text(l.t('remove_glass'))),
                const SizedBox(width: Sp.md),
                FilledButton(onPressed: () => notifier.addWater(250), child: Text(l.t('add_glass'))),
              ]),
            ]),
          ),
        ),
      ],
    );
  }
}
