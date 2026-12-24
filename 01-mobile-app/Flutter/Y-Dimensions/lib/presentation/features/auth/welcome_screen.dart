// شاشة الترحيب (تدمج intro + onboarding الأصليين في خطوة واحدة أخف):
// اسم اختياري + بدء بدون حساب أو الانتقال لتسجيل الدخول.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../providers.dart';
import '../../router.dart';

class WelcomeScreen extends ConsumerStatefulWidget {
  const WelcomeScreen({super.key});
  @override
  ConsumerState<WelcomeScreen> createState() => _WelcomeScreenState();
}

class _WelcomeScreenState extends ConsumerState<WelcomeScreen> {
  final _name = TextEditingController();

  @override
  void dispose() {
    _name.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final text = Theme.of(context).textTheme;
    final exp = ref.watch(experienceProvider);
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(Sp.xl),
          child: Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            const Spacer(),
            TweenAnimationBuilder<double>(
              tween: Tween(begin: 0.6, end: 1),
              duration: Motion.slow,
              curve: Curves.elasticOut,
              builder: (_, v, c) => Transform.scale(scale: v, child: c),
              child: Text(exp.primaryCharacter, textAlign: TextAlign.center, style: const TextStyle(fontSize: 96)),
            ),
            const SizedBox(height: Sp.xl),
            Text(l.t('welcome_title'), textAlign: TextAlign.center, style: text.headlineMedium),
            const SizedBox(height: Sp.sm),
            Text(l.t('welcome_sub'), textAlign: TextAlign.center, style: text.bodyLarge),
            const SizedBox(height: Sp.xl),
            TextField(controller: _name, decoration: InputDecoration(labelText: l.t('name'))),
            const Spacer(),
            FilledButton(
              onPressed: () {
                ref.read(lifeProvider.notifier).completeOnboarding(name: _name.text);
                context.go(Routes.today);
              },
              child: Text(l.t('get_started')),
            ),
            const SizedBox(height: Sp.sm),
            TextButton(onPressed: () => context.push(Routes.auth), child: Text(l.t('login'))),
          ]),
        ),
      ),
    );
  }
}
