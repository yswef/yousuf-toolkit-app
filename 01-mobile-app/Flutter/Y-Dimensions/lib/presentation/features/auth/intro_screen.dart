// شاشة المقدّمة (Intro) — بوابة الترخيص في `resolveRoute`: بعد rights+onboarded،
// إن كان licenseCode فارغاً تُعرض هذه الشاشة بدل الرئيسية مباشرة.
// تتيح تفعيل كود ترخيص حقيقي، أو المتابعة بوضع مجاني (قرار منتجي موثَّق في
// providers.dart::continueWithFreeTier، إلى حين ربط عميل /api/license.php).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../providers.dart';
import '../../router.dart';

class IntroScreen extends ConsumerStatefulWidget {
  const IntroScreen({super.key});
  @override
  ConsumerState<IntroScreen> createState() => _IntroScreenState();
}

class _IntroScreenState extends ConsumerState<IntroScreen> {
  final _code = TextEditingController();
  String? _error;

  @override
  void dispose() {
    _code.dispose();
    super.dispose();
  }

  void _activate() {
    final v = _code.text.trim();
    if (v.isEmpty) {
      setState(() => _error = context.l.t('intro_code_required'));
      return;
    }
    ref.read(lifeProvider.notifier).activateLicense(v);
    context.go(Routes.today);
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final text = Theme.of(context).textTheme;
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(Sp.xl),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            const Spacer(),
            Icon(Icons.vpn_key_rounded, size: 72, color: Theme.of(context).colorScheme.primary),
            const SizedBox(height: Sp.lg),
            Text(l.t('intro_title'), textAlign: TextAlign.center, style: text.headlineSmall),
            const SizedBox(height: Sp.sm),
            Text(l.t('intro_sub'), textAlign: TextAlign.center, style: text.bodyMedium),
            const SizedBox(height: Sp.xl),
            TextField(
              controller: _code,
              textAlign: TextAlign.center,
              decoration: InputDecoration(
                labelText: l.t('intro_code_label'),
                errorText: _error,
                border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
              ),
              onChanged: (_) => _error == null ? null : setState(() => _error = null),
            ),
            const SizedBox(height: Sp.md),
            FilledButton(onPressed: _activate, child: Text(l.t('intro_activate'))),
            const SizedBox(height: Sp.sm),
            TextButton(
              onPressed: () {
                ref.read(lifeProvider.notifier).continueWithFreeTier();
                context.go(Routes.today);
              },
              child: Text(l.t('intro_continue_free')),
            ),
            const Spacer(),
          ]),
        ),
      ),
    );
  }
}
