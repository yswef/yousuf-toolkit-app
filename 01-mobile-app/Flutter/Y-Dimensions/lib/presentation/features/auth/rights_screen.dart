// شاشة الشروط والأحكام (Rights) — أول بوابة في `resolveRoute` (routing_gate.dart):
// !rightsAccepted → هذه الشاشة. تُعرض مرة واحدة فقط قبل أي حساب أو بيانات.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../providers.dart';
import '../../router.dart';

class RightsScreen extends ConsumerStatefulWidget {
  const RightsScreen({super.key});
  @override
  ConsumerState<RightsScreen> createState() => _RightsScreenState();
}

class _RightsScreenState extends ConsumerState<RightsScreen> {
  bool _agreed = false;

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final text = Theme.of(context).textTheme;
    final exp = ref.watch(experienceProvider);
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: Sp.page.copyWith(top: Sp.xxl, bottom: Sp.lg),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            Text(exp.primaryCharacter, textAlign: TextAlign.center, style: const TextStyle(fontSize: 56)),
            const SizedBox(height: Sp.lg),
            Text(l.t('rights_title'), textAlign: TextAlign.center, style: text.headlineSmall),
            const SizedBox(height: Sp.sm),
            Text(l.t('rights_sub'), textAlign: TextAlign.center, style: text.bodyMedium),
            const SizedBox(height: Sp.lg),
            Expanded(
              child: Card(
                shape: RoundedRectangleBorder(borderRadius: Rad.card),
                child: Padding(
                  padding: const EdgeInsets.all(Sp.lg),
                  child: SingleChildScrollView(
                    child: Text(l.t('rights_body'), style: text.bodyMedium),
                  ),
                ),
              ),
            ),
            const SizedBox(height: Sp.md),
            CheckboxListTile(
              contentPadding: EdgeInsets.zero,
              value: _agreed,
              onChanged: (v) => setState(() => _agreed = v ?? false),
              title: Text(l.t('rights_agree')),
              controlAffinity: ListTileControlAffinity.leading,
            ),
            const SizedBox(height: Sp.sm),
            FilledButton(
              onPressed: _agreed
                  ? () {
                      ref.read(lifeProvider.notifier).acceptRights();
                      context.go(Routes.welcome);
                    }
                  : null,
              child: Text(l.t('rights_continue')),
            ),
          ]),
        ),
      ),
    );
  }
}
