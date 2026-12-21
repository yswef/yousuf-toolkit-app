// مكوّنات الواجهة المشتركة (Design System). كل الشاشات تبني عليها فقط.
import 'package:flutter/material.dart';

import '../tokens.dart';
import 'pressable.dart';

/// بطاقة معبّرة: زوايا كبيرة + ضغط نابض + لون سطح من النظام.
class ExpressiveCard extends StatelessWidget {
  const ExpressiveCard({
    super.key,
    required this.child,
    this.onTap,
    this.color,
    this.padding = const EdgeInsets.all(Sp.lg),
    this.heroTag,
  });

  final Widget child;
  final VoidCallback? onTap;
  final Color? color;
  final EdgeInsetsGeometry padding;

  /// عند تحديده تُحاط البطاقة بـ Hero لانتقال سلس بين الشاشات.
  final Object? heroTag;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    Widget card = Material(
      color: color ?? scheme.surfaceContainerHigh,
      borderRadius: Rad.card,
      clipBehavior: Clip.antiAlias,
      child: Padding(padding: padding, child: child),
    );
    if (heroTag != null) card = Hero(tag: heroTag!, child: card);
    return onTap == null ? card : Pressable(onTap: onTap, child: card);
  }
}

/// رأس قسم موحّد.
class SectionHeader extends StatelessWidget {
  const SectionHeader(this.title, {super.key, this.action});
  final String title;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(Sp.lg, Sp.xl, Sp.lg, Sp.sm),
      child: Row(children: [
        Expanded(child: Text(title, style: Theme.of(context).textTheme.titleMedium)),
        if (action != null) action!,
      ]),
    );
  }
}

/// بلاط إحصائي مع رقم متحرّك.
class StatTile extends StatelessWidget {
  const StatTile({
    super.key,
    required this.icon,
    required this.label,
    required this.value,
    this.color,
    this.onTap,
  });

  final IconData icon;
  final String label;
  final num value;
  final Color? color;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final tint = color ?? scheme.primary;
    return ExpressiveCard(
      onTap: onTap,
      child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Icon(icon, color: tint),
        const SizedBox(height: Sp.sm),
        TweenAnimationBuilder<double>(
          tween: Tween(end: value.toDouble()),
          duration: Motion.slow,
          curve: Motion.emphasizedDecelerate,
          builder: (_, v, __) => Text(v.round().toString(), style: text.headlineMedium),
        ),
        Text(label, style: text.bodySmall?.copyWith(color: scheme.onSurfaceVariant)),
      ]),
    );
  }
}

/// حالة فارغة ودّية (مع «شخصية» الثيم).
class EmptyState extends StatelessWidget {
  const EmptyState({super.key, required this.emoji, required this.title, this.subtitle, this.action});
  final String emoji;
  final String title;
  final String? subtitle;
  final Widget? action;

  @override
  Widget build(BuildContext context) {
    final text = Theme.of(context).textTheme;
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(Sp.xl),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          Text(emoji, style: const TextStyle(fontSize: 56)),
          const SizedBox(height: Sp.md),
          Text(title, style: text.titleLarge, textAlign: TextAlign.center),
          if (subtitle != null) ...[
            const SizedBox(height: Sp.xs),
            Text(subtitle!,
                style: text.bodyMedium?.copyWith(color: Theme.of(context).colorScheme.onSurfaceVariant),
                textAlign: TextAlign.center),
          ],
          if (action != null) ...[const SizedBox(height: Sp.lg), action!],
        ]),
      ),
    );
  }
}

/// شريط مستوى/طاقة متحرك.
class AnimatedMeter extends StatelessWidget {
  const AnimatedMeter({super.key, required this.value, this.height = 10, this.color});
  final double value; // 0..1
  final double height;
  final Color? color;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return ClipRRect(
      borderRadius: Rad.of(Rad.pill),
      child: TweenAnimationBuilder<double>(
        tween: Tween(end: value.clamp(0.0, 1.0).toDouble()),
        duration: Motion.medium,
        curve: Motion.emphasized,
        builder: (_, v, __) => LinearProgressIndicator(
          value: v,
          minHeight: height,
          color: color ?? scheme.primary,
          backgroundColor: scheme.surfaceContainerHighest,
        ),
      ),
    );
  }
}
