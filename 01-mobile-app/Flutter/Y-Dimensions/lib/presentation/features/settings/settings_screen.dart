// الإعدادات: وضع السطوع، وضع الواجهة، اللغة، وثيم التجربة (مع معاينة لونية).
// الثيمات المدفوعة (premium) تُعرض مقفلة بسعرها؛ الشراء الفعلي مرحلة لاحقة (المتجر).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/experience_themes.dart';
import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../core/l10n/supported_locales.dart';
import '../../providers.dart';
import '../auth/app_lock_screen.dart';
import 'account_switcher_screen.dart';

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final s = ref.watch(lifeProvider).valueOrNull;
    final n = ref.read(lifeProvider.notifier);
    final lang = ref.watch(langProvider);
    final text = Theme.of(context).textTheme;

    return ScreenScaffold(
      title: l.t('settings'),
      showBack: true,
      slivers: [
        SliverToBoxAdapter(child: SectionHeader(l.t('theme_mode'))),
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: SegmentedButton<String>(
              segments: [
                ButtonSegment(value: 'system', label: Text(l.t('mode_system')), icon: const Icon(Icons.brightness_auto)),
                ButtonSegment(value: 'light', label: Text(l.t('mode_light')), icon: const Icon(Icons.light_mode)),
                ButtonSegment(value: 'dark', label: Text(l.t('mode_dark')), icon: const Icon(Icons.dark_mode)),
              ],
              selected: {s?.themeMode ?? 'system'},
              onSelectionChanged: (v) => n.setThemeMode(v.first),
            ),
          ),
        ),
        SliverToBoxAdapter(child: SectionHeader(l.t('ui_mode'))),
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: SegmentedButton<String>(
              segments: [
                ButtonSegment(value: 'simple', label: Text(l.t('ui_simple'))),
                ButtonSegment(value: 'professional', label: Text(l.t('ui_pro'))),
              ],
              selected: {s?.uiMode ?? 'professional'},
              onSelectionChanged: (v) => n.setUiMode(v.first),
            ),
          ),
        ),
        SliverToBoxAdapter(child: SectionHeader(l.t('language'))),
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: SegmentedButton<String>(
              // القائمة تُبنى من kSupportedLocales — إضافة لغة في ذلك الملف
              // تُظهرها هنا تلقائياً دون أي تعديل في هذه الشاشة.
              segments: [
                for (final loc in kSupportedLocales)
                  ButtonSegment(value: loc.code, label: Text(loc.nativeName)),
              ],
              selected: {lang},
              onSelectionChanged: (v) => n.setLang(v.first),
            ),
          ),
        ),
        SliverToBoxAdapter(child: SectionHeader(l.t('experience'))),
        SliverPadding(
          padding: Sp.page,
          sliver: SliverGrid.builder(
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 200,
              mainAxisSpacing: Sp.md,
              crossAxisSpacing: Sp.md,
              childAspectRatio: 1.3,
            ),
            itemCount: ExperienceCatalog.all.length,
            itemBuilder: (_, i) {
              final t = ExperienceCatalog.all[i];
              final selected = (s?.themeKey ?? 'neon') == t.key;
              final locked = t.premium && (s?.points ?? 0) < t.pricePoints && !selected;
              return AnimatedContainer(
                duration: Motion.medium,
                curve: Motion.emphasized,
                decoration: BoxDecoration(
                  borderRadius: Rad.card,
                  border: Border.all(
                    color: selected ? t.seed : Colors.transparent,
                    width: 3,
                  ),
                ),
                child: ExpressiveCard(
                  color: t.seed.withAlpha(40),
                  onTap: locked ? null : () => n.setTheme(t.key),
                  child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                    Row(children: [
                      Text(t.primaryCharacter, style: const TextStyle(fontSize: 24)),
                      const Spacer(),
                      if (locked) const Icon(Icons.lock_outline, size: Sizes.iconSm),
                    ]),
                    const Spacer(),
                    Text(l.t(t.nameKey), style: text.titleSmall),
                    if (locked)
                      Text(l.t('premium_theme', {'n': t.pricePoints}), style: text.labelSmall),
                  ]),
                ),
              );
            },
          ),
        ),
        SliverToBoxAdapter(child: SectionHeader(l.t('security'))),
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: Card(
              shape: RoundedRectangleBorder(borderRadius: Rad.card),
              child: Column(children: [
                SwitchListTile(
                  secondary: const Icon(Icons.lock_outline),
                  title: Text(l.t('applock_toggle')),
                  subtitle: Text(l.t('applock_toggle_sub')),
                  value: s?.appLockEnabled ?? false,
                  onChanged: (enable) {
                    if (enable) {
                      Navigator.of(context).push(MaterialPageRoute<void>(
                        builder: (_) => const AppLockScreen(mode: AppLockMode.setup),
                      ));
                    } else {
                      Navigator.of(context).push(MaterialPageRoute<void>(
                        builder: (_) => const AppLockScreen(mode: AppLockMode.disable),
                      ));
                    }
                  },
                ),
                if (s?.appLockEnabled ?? false)
                  ListTile(
                    leading: const Icon(Icons.password_rounded),
                    title: Text(l.t('applock_change')),
                    onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
                      builder: (_) => const AppLockScreen(mode: AppLockMode.setup),
                    )),
                  ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.switch_account_rounded),
                  title: Text(l.t('account_switcher')),
                  onTap: () => Navigator.of(context).push(MaterialPageRoute<void>(
                    builder: (_) => const AccountSwitcherScreen(),
                  )),
                ),
              ]),
            ),
          ),
        ),
      ],
    );
  }
}
