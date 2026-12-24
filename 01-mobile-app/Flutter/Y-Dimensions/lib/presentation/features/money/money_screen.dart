// شاشة المال: أرصدة المحافظ (لكل عملة) + سجل الحركات مجمّعاً بالأحدث.
// قرارات التصميم:
//  • بطاقات أرصدة أفقية قابلة للتمرير — عملة لكل بطاقة بدل رقم واحد مضلّل.
//  • مصروف الشهر الحالي لكل عملة بجانب الرصيد (يُحسب بـ monthlyCategorySpending).
//  • حذف حركة يعكس أثرها على المحفظة (تحسين على الأصل).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/components.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/entities.dart';
import '../../../domain/entities/life_state.dart';
import '../../providers.dart';
import 'add_entry_sheet.dart';

String formatAmount(double v) {
  final negative = v < 0;
  final fixed = v.abs().toStringAsFixed(v.abs() == v.abs().roundToDouble() ? 0 : 2);
  final parts = fixed.split('.');
  final intPart = parts[0].replaceAllMapped(RegExp(r'\B(?=(\d{3})+(?!\d))'), (_) => ',');
  return '${negative ? '-' : ''}$intPart${parts.length > 1 ? '.${parts[1]}' : ''}';
}

class MoneyScreen extends ConsumerWidget {
  const MoneyScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final s = ref.watch(lifeProvider).valueOrNull ?? const LifeState();
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final entries = [...s.ledger]..sort((a, b) => b.at.compareTo(a.at));
    final now = DateTime.now();

    double monthSpend(String cur) {
      var sum = 0.0;
      for (final e in s.ledger) {
        if (e.income || e.currency != cur) continue;
        final d = DateTime.fromMillisecondsSinceEpoch(e.at);
        if (d.year == now.year && d.month == now.month) sum += e.amount;
      }
      return sum;
    }

    return ScreenScaffold(
      title: l.t('tab_money'),
      slivers: [
        if (s.wallets.isNotEmpty)
          SliverToBoxAdapter(
            child: SizedBox(
              height: 140,
              child: ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: Sp.page,
                itemCount: s.wallets.length,
                separatorBuilder: (_, __) => const SizedBox(width: Sp.md),
                itemBuilder: (_, i) {
                  final w = s.wallets[i];
                  return SizedBox(
                    width: 220,
                    child: ExpressiveCard(
                      color: scheme.primaryContainer,
                      child: Column(crossAxisAlignment: CrossAxisAlignment.start, mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
                        Text(
                          // اسم المحفظة تلقائي الإنشاء يصل فارغاً من Domain؛ يُترجَم هنا
                          // حسب العملة بدل تضمين نص عرض صلب في طبقة المجال (3.3/4.3).
                          w.name.isNotEmpty ? w.name : l.t('wallet_${w.currency.toLowerCase()}'),
                          style: text.labelLarge?.copyWith(color: scheme.onPrimaryContainer),
                        ),
                        Text('${formatAmount(w.balance)} ${w.currency}',
                            style: text.headlineSmall?.copyWith(color: scheme.onPrimaryContainer)),
                        Text('− ${formatAmount(monthSpend(w.currency))}',
                            style: text.bodySmall?.copyWith(color: scheme.onPrimaryContainer.withAlpha(200))),
                      ]),
                    ),
                  );
                },
              ),
            ),
          ),
        SliverToBoxAdapter(
          child: SectionHeader(
            l.t('add_entry'),
            action: Row(mainAxisSize: MainAxisSize.min, children: [
              IconButton.filledTonal(
                tooltip: l.t('income'),
                onPressed: () => showAddEntrySheet(context, income: true),
                icon: const Icon(Icons.arrow_downward),
              ),
              const SizedBox(width: Sp.xs),
              IconButton.filled(
                tooltip: l.t('expense'),
                onPressed: () => showAddEntrySheet(context),
                icon: const Icon(Icons.arrow_upward),
              ),
            ]),
          ),
        ),
        if (entries.isEmpty)
          SliverFillRemaining(
            hasScrollBody: false,
            child: EmptyState(emoji: '💸', title: l.t('no_entries'), subtitle: l.t('no_entries_sub')),
          )
        else
          SliverList.builder(
            itemCount: entries.length,
            itemBuilder: (_, i) => StaggerIn(index: i, child: _EntryTile(entry: entries[i])),
          ),
      ],
    );
  }
}

class _EntryTile extends ConsumerWidget {
  const _EntryTile({required this.entry});
  final LedgerEntry entry;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final scheme = Theme.of(context).colorScheme;
    final text = Theme.of(context).textTheme;
    final d = DateTime.fromMillisecondsSinceEpoch(entry.at);
    final color = entry.income ? scheme.primary : scheme.error;

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.xs),
      child: Dismissible(
        key: ValueKey('ledger-${entry.id}'),
        direction: DismissDirection.endToStart,
        background: Container(
          decoration: BoxDecoration(color: scheme.errorContainer, borderRadius: Rad.card),
          alignment: AlignmentDirectional.centerEnd,
          padding: const EdgeInsets.symmetric(horizontal: Sp.xl),
          child: const Icon(Icons.delete_outline),
        ),
        onDismissed: (_) => ref.read(lifeProvider.notifier).deleteLedger(entry.id),
        child: ExpressiveCard(
          padding: const EdgeInsets.symmetric(horizontal: Sp.lg, vertical: Sp.md),
          child: Row(children: [
            CircleAvatar(
              backgroundColor: color.withAlpha(30),
              child: Icon(entry.income ? Icons.arrow_downward : Icons.arrow_upward, color: color),
            ),
            const SizedBox(width: Sp.md),
            Expanded(
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(entry.title, style: text.titleMedium),
                Text('${l.t('cat_${entry.category}')} · ${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}',
                    style: text.bodySmall?.copyWith(color: scheme.onSurfaceVariant)),
              ]),
            ),
            Text('${entry.income ? '+' : '-'}${formatAmount(entry.amount)} ${entry.currency}',
                style: text.titleSmall?.copyWith(color: color, fontWeight: FontWeight.w700)),
          ]),
        ),
      ),
    );
  }
}
