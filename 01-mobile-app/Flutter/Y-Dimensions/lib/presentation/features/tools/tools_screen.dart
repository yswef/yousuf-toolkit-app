// شاشة الأدوات: شبكة بلاطات مع بحث فوري. تُضاف أدوات المراحل القادمة إلى _tools فقط.
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../router.dart';

class _Tool {
  const _Tool(this.key, this.icon, this.route);
  final String key;
  final IconData icon;
  final String route;
}

const _tools = [
  _Tool('tool_water', Icons.water_drop, Routes.water),
  _Tool('tool_prayer', Icons.mosque, Routes.prayer),
  _Tool('tool_habits', Icons.local_fire_department, Routes.habits),
  _Tool('tool_sleep', Icons.bedtime, Routes.sleep),
  _Tool('tool_workouts', Icons.fitness_center, Routes.workouts),
  _Tool('tool_journal', Icons.menu_book_rounded, Routes.journal),
  _Tool('tool_settings', Icons.settings, Routes.settings),
];

class ToolsScreen extends StatefulWidget {
  const ToolsScreen({super.key});
  @override
  State<ToolsScreen> createState() => _ToolsScreenState();
}

class _ToolsScreenState extends State<ToolsScreen> {
  String _q = '';

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final shown = _tools.where((t) => l.t(t.key).contains(_q.trim())).toList();
    return ScreenScaffold(
      title: l.t('tools'),
      slivers: [
        SliverToBoxAdapter(
          child: Padding(
            padding: Sp.page,
            child: SearchBar(
              hintText: l.t('search_tools'),
              leading: const Icon(Icons.search),
              onChanged: (v) => setState(() => _q = v),
            ),
          ),
        ),
        SliverPadding(
          padding: const EdgeInsets.all(Sp.lg),
          sliver: SliverGrid.builder(
            gridDelegate: const SliverGridDelegateWithMaxCrossAxisExtent(
              maxCrossAxisExtent: 180,
              mainAxisSpacing: Sp.md,
              crossAxisSpacing: Sp.md,
              childAspectRatio: 1,
            ),
            itemCount: shown.length,
            itemBuilder: (_, i) {
              final t = shown[i];
              return StaggerIn(
                index: i,
                child: ExpressiveCard(
                  onTap: () => context.push(t.route),
                  child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(t.icon, size: Sizes.iconLg, color: Theme.of(context).colorScheme.primary),
                    const SizedBox(height: Sp.sm),
                    Text(l.t(t.key), style: Theme.of(context).textTheme.titleMedium),
                  ]),
                ),
              );
            },
          ),
        ),
      ],
    );
  }
}
