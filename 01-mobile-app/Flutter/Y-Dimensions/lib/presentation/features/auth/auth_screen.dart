// تسجيل الدخول/إنشاء حساب. التطبيق يعمل كاملاً بدون حساب (offline-first)،
// لذا فشل الشبكة يعرض رسالة مترجمة ولا يمنع المتابعة.
// ملاحظة: حفظ الجلسة في flutter_secure_storage وربط عنوان الخادم من environments.json
// مؤجّلان للمرحلة التالية؛ هنا نتحقق من العقد فقط.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../providers.dart';
import '../../router.dart';

class AuthScreen extends ConsumerStatefulWidget {
  const AuthScreen({super.key});
  @override
  ConsumerState<AuthScreen> createState() => _AuthScreenState();
}

class _AuthScreenState extends ConsumerState<AuthScreen> {
  final _name = TextEditingController();
  final _email = TextEditingController();
  final _pass = TextEditingController();
  bool _register = false;
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _name.dispose();
    _email.dispose();
    _pass.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    setState(() {
      _busy = true;
      _error = null;
    });
    final api = ref.read(authApiProvider);
    final r = _register
        ? await api.register(_name.text.trim(), _email.text.trim(), _pass.text)
        : await api.login(_email.text.trim(), _pass.text);
    if (!mounted) return;
    r.when(
      ok: (auth) {
        ref.read(lifeProvider.notifier).completeOnboarding(name: auth.user.name);
        context.go(Routes.today);
      },
      err: (f) => setState(() => _error = f.message),
    );
    if (mounted) setState(() => _busy = false);
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    return Scaffold(
      appBar: AppBar(title: Text(_register ? l.t('register') : l.t('login'))),
      body: ListView(padding: const EdgeInsets.all(Sp.xl), children: [
        if (_register) ...[
          TextField(controller: _name, decoration: InputDecoration(labelText: l.t('name'))),
          const SizedBox(height: Sp.md),
        ],
        TextField(
          controller: _email,
          keyboardType: TextInputType.emailAddress,
          decoration: InputDecoration(labelText: l.t('email')),
        ),
        const SizedBox(height: Sp.md),
        TextField(
          controller: _pass,
          obscureText: true,
          decoration: InputDecoration(labelText: l.t('password')),
        ),
        AnimatedSize(
          duration: Motion.medium,
          child: _error == null
              ? const SizedBox(width: double.infinity)
              : Padding(
                  padding: const EdgeInsets.only(top: Sp.md),
                  child: Text(
                    // رسالة الخادم تُعرض كما هي؛ مفاتيحنا تُترجم.
                    Strings(ref.read(langProvider)).t(_error!),
                    style: TextStyle(color: Theme.of(context).colorScheme.error),
                  ),
                ),
        ),
        const SizedBox(height: Sp.xl),
        FilledButton(
          onPressed: _busy ? null : _submit,
          child: _busy
              ? const SizedBox(height: 20, width: 20, child: CircularProgressIndicator(strokeWidth: 2))
              : Text(_register ? l.t('register') : l.t('login')),
        ),
        TextButton(
          onPressed: () => setState(() => _register = !_register),
          child: Text(_register ? l.t('login') : l.t('register')),
        ),
        TextButton(
          onPressed: () {
            ref.read(lifeProvider.notifier).completeOnboarding();
            context.go(Routes.today);
          },
          child: Text(l.t('continue_offline')),
        ),
      ]),
    );
  }
}
