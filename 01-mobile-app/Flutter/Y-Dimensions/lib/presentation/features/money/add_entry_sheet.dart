// ورقة إضافة حركة مالية — تتحقق من المبلغ بنفس منطق positiveMoneyAmount في الأصل
// (تقبل الأرقام العربية والفاصلة العشرية العربية).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/entities.dart';
import '../../../domain/services/money_math.dart';
import '../../providers.dart';

Future<void> showAddEntrySheet(BuildContext context, {bool income = false}) =>
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      useSafeArea: true,
      builder: (_) => _AddEntrySheet(income: income),
    );

class _AddEntrySheet extends ConsumerStatefulWidget {
  const _AddEntrySheet({required this.income});
  final bool income;
  @override
  ConsumerState<_AddEntrySheet> createState() => _AddEntrySheetState();
}

class _AddEntrySheetState extends ConsumerState<_AddEntrySheet> {
  final _title = TextEditingController();
  final _amount = TextEditingController();
  late bool _income = widget.income;
  String _category = 'food';
  String _currency = 'YER';
  String? _amountError;
  String? _titleError;

  @override
  void dispose() {
    _title.dispose();
    _amount.dispose();
    super.dispose();
  }

  void _submit() {
    final l = context.l;
    final amount = positiveMoneyAmount(_amount.text);
    setState(() {
      _amountError = amount == null ? l.t('amount_invalid') : null;
      _titleError = _title.text.trim().isEmpty ? l.t('task_title_required') : null;
    });
    if (amount == null || _titleError != null) return;
    final ok = ref.read(lifeProvider.notifier).addLedger(
          title: _title.text,
          amount: amount,
          income: _income,
          category: _income && _category == 'food' ? 'salary' : _category,
          currency: _currency,
        );
    if (ok) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Padding(
      padding: EdgeInsets.fromLTRB(Sp.lg, 0, Sp.lg, MediaQuery.viewInsetsOf(context).bottom + Sp.lg),
      child: SingleChildScrollView(
        child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(l.t('add_entry'), style: Theme.of(context).textTheme.titleLarge),
          const SizedBox(height: Sp.lg),
          SegmentedButton<bool>(
            showSelectedIcon: false,
            segments: [
              ButtonSegment(value: false, label: Text(l.t('expense')), icon: const Icon(Icons.arrow_upward)),
              ButtonSegment(value: true, label: Text(l.t('income')), icon: const Icon(Icons.arrow_downward)),
            ],
            selected: {_income},
            onSelectionChanged: (s) => setState(() => _income = s.first),
          ),
          const SizedBox(height: Sp.lg),
          TextField(
            controller: _title,
            decoration: InputDecoration(labelText: l.t('title'), errorText: _titleError),
          ),
          const SizedBox(height: Sp.md),
          TextField(
            controller: _amount,
            keyboardType: const TextInputType.numberWithOptions(decimal: true),
            decoration: InputDecoration(labelText: l.t('amount'), errorText: _amountError),
          ),
          const SizedBox(height: Sp.lg),
          Wrap(spacing: Sp.sm, children: [
            for (final c in categoryKeys)
              ChoiceChip(
                label: Text(l.t('cat_$c')),
                selected: _category == c,
                onSelected: (_) => setState(() => _category = c),
              ),
          ]),
          const SizedBox(height: Sp.md),
          SegmentedButton<String>(
            showSelectedIcon: false,
            segments: const [
              ButtonSegment(value: 'YER', label: Text('YER')),
              ButtonSegment(value: 'SAR', label: Text('SAR')),
              ButtonSegment(value: 'USD', label: Text('USD')),
            ],
            selected: {_currency},
            onSelectionChanged: (s) => setState(() => _currency = s.first),
          ),
          const SizedBox(height: Sp.xl),
          SizedBox(width: double.infinity, child: FilledButton(onPressed: _submit, child: Text(l.t('save')))),
        ]),
      ),
    );
  }
}
