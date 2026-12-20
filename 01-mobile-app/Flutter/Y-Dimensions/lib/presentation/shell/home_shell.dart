// الغلاف الرئيسي: يطبّق NavMode الخاص بثيم التجربة (4 أساليب تنقّل كما في الأصل)،
// ويتحوّل تلقائياً إلى NavigationRail على الشاشات العريضة (تابلت/ويب).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../core/design/experience_themes.dart';
import '../../core/design/tokens.dart';
import '../../core/l10n/strings.dart';
import '../features/money/add_entry_sheet.dart';
import '../features/tasks/add_task_sheet.dart';
import '../providers.dart';

class _Dest {
  const _Dest(this.key, this.icon, this.iconOn);
  final String key;
  final IconData icon;
  final IconData iconOn;
}

const _dests = [
  _Dest('tab_today', Icons.today_outlined, Icons.today),
  _Dest('tab_tasks', Icons.check_circle_outline, Icons.check_circle),
  _Dest('tab_money', Icons.account_balance_wallet_outlined, Icons.account_balance_wallet),
  _Dest('tab_tools', Icons.apps_outlined, Icons.apps),
];

class HomeShell extends ConsumerWidget {
  const HomeShell({super.key, required this.shell});
  final StatefulNavigationShell shell;

  void _go(int i) => shell.goBranch(i, initialLocation: i == shell.currentIndex);

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final exp = ref.watch(experienceProvider);
    final l = context.l;
    final wide = MediaQuery.sizeOf(context).width >= Sizes.wideBreakpoint;
    final mode = wide && exp.nav == NavMode.bottomBar ? NavMode.sideRail : exp.nav;
    final online = ref.watch(onlineProvider).valueOrNull ?? true;

    final body = Column(children: [
      // لافتة انقطاع الشبكة: تنزلق وتختفي بسلاسة.
      AnimatedSize(
        duration: Motion.medium,
        curve: Motion.emphasized,
        child: online
            ? const SizedBox(width: double.infinity)
            : Material(
                color: Theme.of(context).colorScheme.errorContainer,
                child: SafeArea(
                  bottom: false,
                  child: Padding(
                    padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.sm),
                    child: Row(children: [
                      Icon(Icons.cloud_off, size: Sizes.iconSm, color: Theme.of(context).colorScheme.onErrorContainer),
                      const SizedBox(width: Sp.sm),
                      Expanded(
                        child: Text(l.t('offline_banner'),
                            style: TextStyle(color: Theme.of(context).colorScheme.onErrorContainer)),
                      ),
                    ]),
                  ),
                ),
              ),
      ),
      Expanded(child: shell),
    ]);

    final fab = FloatingActionButton.extended(
      onPressed: () => _quickAdd(context, ref),
      icon: const Icon(Icons.add),
      label: Text(l.t('quick_add')),
      shape: const StadiumBorder(),
    );

    switch (mode) {
      case NavMode.sideRail:
        return Scaffold(
          floatingActionButton: fab,
          body: Row(children: [
            NavigationRail(
              selectedIndex: shell.currentIndex,
              onDestinationSelected: _go,
              labelType: NavigationRailLabelType.all,
              destinations: [
                for (final d in _dests)
                  NavigationRailDestination(
                    icon: Icon(d.icon),
                    selectedIcon: Icon(d.iconOn),
                    label: Text(l.t(d.key)),
                  ),
              ],
            ),
            Expanded(child: body),
          ]),
        );
      case NavMode.dropdown:
        return Scaffold(
          appBar: AppBar(
            title: MenuAnchor(
              builder: (_, c, __) => TextButton.icon(
                onPressed: () => c.isOpen ? c.close() : c.open(),
                icon: const Icon(Icons.arrow_drop_down),
                label: Text(l.t(_dests[shell.currentIndex].key),
                    style: Theme.of(context).textTheme.titleLarge),
              ),
              menuChildren: [
                for (var i = 0; i < _dests.length; i++)
                  MenuItemButton(
                    leadingIcon: Icon(shell.currentIndex == i ? _dests[i].iconOn : _dests[i].icon),
                    onPressed: () => _go(i),
                    child: Text(l.t(_dests[i].key)),
                  ),
              ],
            ),
          ),
          floatingActionButton: fab,
          body: body,
        );
      case NavMode.dashboard:
        return Scaffold(
          floatingActionButton: fab,
          body: body,
          bottomNavigationBar: _DashboardBar(index: shell.currentIndex, onSelect: _go),
        );
      case NavMode.bottomBar:
        return Scaffold(
          floatingActionButton: fab,
          body: body,
          bottomNavigationBar: NavigationBar(
            selectedIndex: shell.currentIndex,
            onDestinationSelected: _go,
            destinations: [
              for (final d in _dests)
                NavigationDestination(icon: Icon(d.icon), selectedIcon: Icon(d.iconOn), label: l.t(d.key)),
            ],
          ),
        );
    }
  }

  void _quickAdd(BuildContext context, WidgetRef ref) {
    final l = context.l;
    showModalBottomSheet<void>(
      context: context,
      builder: (sheet) => SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(Sp.lg, 0, Sp.lg, Sp.xl),
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            ListTile(
              leading: const Icon(Icons.task_alt),
              title: Text(l.t('add_task')),
              onTap: () {
                Navigator.pop(sheet);
                showAddTaskSheet(context);
              },
            ),
            ListTile(
              leading: const Icon(Icons.payments_outlined),
              title: Text(l.t('add_entry')),
              onTap: () {
                Navigator.pop(sheet);
                showAddEntrySheet(context);
              },
            ),
            ListTile(
              leading: const Icon(Icons.water_drop_outlined),
              title: Text(l.t('add_glass')),
              onTap: () {
                Navigator.pop(sheet);
                ref.read(lifeProvider.notifier).addWater(250);
              },
            ),
          ]),
        ),
      ),
    );
  }
}

/// شريط «لوحة كلية»: بلاطات كبيرة بدل شريط تقليدي.
class _DashboardBar extends StatelessWidget {
  const _DashboardBar({required this.index, required this.onSelect});
  final int index;
  final ValueChanged<int> onSelect;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return SafeArea(
      child: Padding(
        padding: const EdgeInsets.all(Sp.sm),
        child: Row(children: [
          for (var i = 0; i < _dests.length; i++)
            Expanded(
              child: Padding(
                padding: const EdgeInsets.symmetric(horizontal: Sp.xs),
                child: AnimatedContainer(
                  duration: Motion.medium,
                  curve: Motion.emphasized,
                  decoration: BoxDecoration(
                    color: i == index ? scheme.primaryContainer : scheme.surfaceContainerHigh,
                    borderRadius: Rad.of(i == index ? Rad.xl : Rad.md), // تحوّل شكل تعبيري
                  ),
                  child: InkWell(
                    borderRadius: Rad.of(Rad.xl),
                    onTap: () => onSelect(i),
                    child: Padding(
                      padding: const EdgeInsets.symmetric(vertical: Sp.md),
                      child: Column(mainAxisSize: MainAxisSize.min, children: [
                        Icon(i == index ? _dests[i].iconOn : _dests[i].icon),
                        const SizedBox(height: 2),
                        Text(context.l.t(_dests[i].key), style: Theme.of(context).textTheme.labelSmall),
                      ]),
                    ),
                  ),
                ),
              ),
            ),
        ]),
      ),
    );
  }
}
