// هيكل شاشة موحّد: عنوان كبير يتقلّص عند التمرير + محتوى سلايفرات + حشوات موحّدة.
import 'package:flutter/material.dart';

import '../tokens.dart';

class ScreenScaffold extends StatelessWidget {
  const ScreenScaffold({
    super.key,
    required this.title,
    required this.slivers,
    this.actions,
    this.showBack = false,
    this.onRefresh,
    this.floatingActionButton,
  });

  final String title;
  final List<Widget> slivers;
  final List<Widget>? actions;
  final bool showBack;
  final Future<void> Function()? onRefresh;
  final Widget? floatingActionButton;

  @override
  Widget build(BuildContext context) {
    Widget scroll = CustomScrollView(
      physics: const AlwaysScrollableScrollPhysics(),
      slivers: [
        SliverAppBar.large(
          title: Text(title),
          actions: actions,
          automaticallyImplyLeading: showBack,
        ),
        ...slivers,
        // مساحة سفلية كي لا يغطي الـ FAB آخر عنصر.
        const SliverToBoxAdapter(child: SizedBox(height: 96)),
      ],
    );
    if (onRefresh != null) scroll = RefreshIndicator(onRefresh: onRefresh!, child: scroll);
    return Scaffold(body: scroll, floatingActionButton: floatingActionButton);
  }
}

/// عنصر قائمة يظهر بحركة دخول متدرّجة (stagger) حسب ترتيبه.
class StaggerIn extends StatelessWidget {
  const StaggerIn({super.key, required this.index, required this.child});
  final int index;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    final delay = (index > 8 ? 8 : (index < 0 ? 0 : index)) * 40;
    return TweenAnimationBuilder<double>(
      tween: Tween(begin: 0, end: 1),
      duration: Duration(milliseconds: 300 + delay),
      curve: Motion.emphasizedDecelerate,
      builder: (_, v, c) => Opacity(
        opacity: v.clamp(0.0, 1.0).toDouble(),
        child: Transform.translate(offset: Offset(0, (1 - v) * 16), child: c),
      ),
      child: child,
    );
  }
}
