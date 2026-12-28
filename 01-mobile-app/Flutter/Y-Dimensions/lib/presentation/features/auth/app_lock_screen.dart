// شاشة قفل التطبيق (AppLock) — تُستخدم بثلاث طرائق فوق نفس منطق
// domain/usecases/app_lock.dart:
//  - verify: بوابة الدخول (موجّهة إليها من router.dart عبر Routes.appLock).
//  - setup: إنشاء/تغيير رمز من الإعدادات (دفعتان: رمز ثم تأكيد).
//  - disable: تعطيل القفل من الإعدادات (يشترط إدخال الرمز الحالي أولاً).
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';

import '../../../core/design/tokens.dart';
import '../../../core/l10n/strings.dart';
import '../../../domain/usecases/app_lock.dart';
import '../../providers.dart';
import '../../router.dart';

enum AppLockMode { verify, setup, disable }

class AppLockScreen extends ConsumerStatefulWidget {
  const AppLockScreen({super.key, this.mode = AppLockMode.verify});
  final AppLockMode mode;

  @override
  ConsumerState<AppLockScreen> createState() => _AppLockScreenState();
}

class _AppLockScreenState extends ConsumerState<AppLockScreen> {
  final _pin = TextEditingController();
  final _confirm = TextEditingController();
  String? _firstStepPin; // بوضع setup فقط: الرمز المُدخَل في الخطوة الأولى.
  String? _error;
  bool _busy = false;

  @override
  void dispose() {
    _pin.dispose();
    _confirm.dispose();
    super.dispose();
  }

  bool get _isConfirmStep => widget.mode == AppLockMode.setup && _firstStepPin != null;

  void _submit() {
    final l = context.l;
    final value = (_isConfirmStep ? _confirm : _pin).text.trim();
    if (!AppLock.isValidPin(value)) {
      setState(() => _error = l.t('pin_invalid'));
      return;
    }
    final notifier = ref.read(lifeProvider.notifier);
    switch (widget.mode) {
      case AppLockMode.verify:
        if (notifier.verifyAppLockPin(value)) {
          ref.read(sessionLockedProvider.notifier).state = false;
          context.go(Routes.today);
        } else {
          setState(() {
            _error = l.t('pin_incorrect');
            _pin.clear();
          });
        }
      case AppLockMode.disable:
        if (notifier.verifyAppLockPin(value)) {
          notifier.clearAppLockPin();
          Navigator.of(context).pop();
        } else {
          setState(() {
            _error = l.t('pin_incorrect');
            _pin.clear();
          });
        }
      case AppLockMode.setup:
        if (!_isConfirmStep) {
          setState(() {
            _firstStepPin = value;
            _error = null;
          });
          return;
        }
        if (value != _firstStepPin) {
          setState(() {
            _error = l.t('pin_mismatch');
            _confirm.clear();
          });
          return;
        }
        setState(() => _busy = true);
        final ok = notifier.setAppLockPin(value);
        if (ok && mounted) {
          Navigator.of(context).pop();
        } else if (mounted) {
          setState(() {
            _busy = false;
            _error = l.t('pin_invalid');
            _firstStepPin = null;
            _pin.clear();
            _confirm.clear();
          });
        }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l = context.l;
    final text = Theme.of(context).textTheme;
    final controller = _isConfirmStep ? _confirm : _pin;
    final title = switch (widget.mode) {
      AppLockMode.verify => l.t('applock_verify_title'),
      AppLockMode.disable => l.t('applock_disable_title'),
      AppLockMode.setup => _isConfirmStep ? l.t('applock_confirm_title') : l.t('applock_setup_title'),
    };

    return Scaffold(
      appBar: widget.mode == AppLockMode.verify ? null : AppBar(title: Text(title)),
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(Sp.xl),
          child: Column(mainAxisAlignment: MainAxisAlignment.center, crossAxisAlignment: CrossAxisAlignment.stretch, children: [
            if (widget.mode == AppLockMode.verify) ...[
              Icon(Icons.lock_rounded, size: 64, color: Theme.of(context).colorScheme.primary),
              const SizedBox(height: Sp.lg),
              Text(title, textAlign: TextAlign.center, style: text.headlineSmall),
              const SizedBox(height: Sp.sm),
            ],
            TextField(
              key: ValueKey(_isConfirmStep),
              controller: controller,
              autofocus: true,
              obscureText: true,
              keyboardType: TextInputType.number,
              maxLength: AppLock.maxLength,
              textAlign: TextAlign.center,
              style: text.headlineSmall,
              decoration: InputDecoration(
                counterText: '',
                labelText: l.t('applock_pin_label'),
                errorText: _error,
                border: OutlineInputBorder(borderRadius: Rad.of(Rad.sm)),
              ),
              onChanged: (_) => _error == null ? null : setState(() => _error = null),
              onSubmitted: (_) => _submit(),
            ),
            const SizedBox(height: Sp.md),
            FilledButton(
              onPressed: _busy ? null : _submit,
              child: Text(_isConfirmStep || widget.mode != AppLockMode.setup ? l.t('applock_confirm') : l.t('applock_next')),
            ),
          ]),
        ),
      ),
    );
  }
}
