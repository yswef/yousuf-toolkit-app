// شاشة مبدّل الحسابات (AccountSwitcher) — فوق منطق domain/usecases/account_switcher.dart.
// ملاحظة صادقة (قرار موثَّق، لا تخمين): لا يوجد بعد عميل Flutter لتسجيل دخول
// حساب ثانٍ عبر الشبكة (AuthApi الحالي أحادي الجلسة)؛ لذا "إضافة حساب" هنا
// تُسجِّل تسمية + رمزاً (token) يُدخله المستخدم يدوياً مؤقتاً، إلى أن يُضاف
// مسار "تسجيل دخول حساب إضافي" الحقيقي لاحقاً في طبقة Data.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../../core/design/tokens.dart';
import '../../../core/design/widgets/screen_scaffold.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/entities/account.dart';
import '../../providers.dart';

class AccountSwitcherScreen extends ConsumerWidget {
  const AccountSwitcherScreen({super.key});

  Future<void> _addAccountDialog(BuildContext context, WidgetRef ref) async {
    final l = context.l;
    final labelCtrl = TextEditingController();
    final tokenCtrl = TextEditingController();
    final ok = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(l.t('account_add_title')),
        content: Column(mainAxisSize: MainAxisSize.min, children: [
          TextField(controller: labelCtrl, decoration: InputDecoration(labelText: l.t('account_label'))),
          const SizedBox(height: Sp.sm),
          TextField(controller: tokenCtrl, decoration: InputDecoration(labelText: l.t('account_token'))),
        ]),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialogContext, false), child: Text(l.t('cancel'))),
          FilledButton(onPressed: () => Navigator.pop(dialogContext, true), child: Text(l.t('add'))),
        ],
      ),
    );
    if (ok != true || labelCtrl.text.trim().isEmpty) return;
    await ref.read(accountProvider.notifier).addAccount(Account(
          id: DateTime.now().microsecondsSinceEpoch.toString(),
          label: labelCtrl.text.trim(),
          token: tokenCtrl.text.trim(),
        ));
  }

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final l = context.l;
    final accounts = ref.watch(accountProvider);
    final notifier = ref.read(accountProvider.notifier);

    return ScreenScaffold(
      title: l.t('account_switcher'),
      showBack: true,
      actions: [
        IconButton(
          icon: const Icon(Icons.person_add_alt_rounded),
          onPressed: () => _addAccountDialog(context, ref),
          tooltip: l.t('account_add_title'),
        ),
      ],
      slivers: [
        accounts.when(
          loading: () => const SliverToBoxAdapter(child: Center(child: CircularProgressIndicator())),
          error: (_, __) => SliverToBoxAdapter(child: Center(child: Text(l.t('error_generic')))),
          data: (s) {
            if (s.accounts.isEmpty) {
              return SliverToBoxAdapter(
                child: Padding(
                  padding: const EdgeInsets.all(Sp.xl),
                  child: Center(child: Text(l.t('account_empty'), textAlign: TextAlign.center)),
                ),
              );
            }
            return SliverList.builder(
              itemCount: s.accounts.length,
              itemBuilder: (_, i) {
                final a = s.accounts[i];
                final active = a.id == s.activeId;
                return Padding(
                  padding: Sp.page.copyWith(top: Sp.xs, bottom: Sp.xs),
                  child: Card(
                    shape: RoundedRectangleBorder(borderRadius: Rad.card),
                    child: ListTile(
                      leading: CircleAvatar(child: Text(a.label.isNotEmpty ? a.label[0].toUpperCase() : '?')),
                      title: Text(a.label),
                      subtitle: active ? Text(l.t('account_active')) : null,
                      trailing: active
                          ? const Icon(Icons.check_circle_rounded)
                          : IconButton(
                              icon: const Icon(Icons.delete_outline),
                              onPressed: () => notifier.removeAccount(a.id),
                            ),
                      onTap: active ? null : () => notifier.switchTo(a.id),
                    ),
                  ),
                );
              },
            );
          },
        ),
      ],
    );
  }
}
