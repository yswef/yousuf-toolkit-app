import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import 'core/design/app_theme.dart';
import 'core/l10n/l10n_loader.dart';
import 'core/l10n/strings.dart';
import 'core/l10n/supported_locales.dart';
import 'presentation/providers.dart';
import 'presentation/router.dart';
import 'presentation/shell/failure_listener.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // تحميل كل ملفات الترجمة (JSON) مرة واحدة قبل بناء الواجهة.
  await L10nLoader.load();
  runApp(const ProviderScope(child: YousufApp()));
}

class YousufApp extends ConsumerWidget {
  const YousufApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final exp = ref.watch(experienceProvider);
    final mode = ref.watch(uiModeProvider);
    final lang = ref.watch(langProvider);
    final life = ref.watch(lifeProvider);

    return MaterialApp.router(
      title: Strings(lang).t('app_name'),
      debugShowCheckedModeBanner: false,
      routerConfig: ref.watch(routerProvider),
      theme: buildTheme(exp, Brightness.light, mode),
      darkTheme: buildTheme(exp, Brightness.dark, mode),
      themeMode: ref.watch(themeModeProvider), // تلقائي مع النظام افتراضياً
      locale: Locale(lang),
      supportedLocales: kSupportedFlutterLocales,
      localizationsDelegates: const [
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      builder: (context, child) => FailureListener(
        child: life.when(
          // التحميل الأول: شاشة بسيطة بدل وميض.
          loading: () => const _Splash(),
          error: (e, _) => _BootError(onRetry: () => ref.invalidate(lifeProvider)),
          data: (_) => child ?? const SizedBox.shrink(),
        ),
      ),
    );
  }
}

class _Splash extends StatelessWidget {
  const _Splash();
  @override
  Widget build(BuildContext context) => const Scaffold(body: Center(child: CircularProgressIndicator()));
}

class _BootError extends StatelessWidget {
  const _BootError({required this.onRetry});
  final VoidCallback onRetry;
  @override
  Widget build(BuildContext context) => Scaffold(
        body: Center(
          child: Column(mainAxisSize: MainAxisSize.min, children: [
            const Icon(Icons.error_outline, size: 48),
            const SizedBox(height: 12),
            Text(context.l.t('storage_read_failed')),
            const SizedBox(height: 12),
            FilledButton(onPressed: onRetry, child: Text(context.l.t('retry'))),
          ]),
        ),
      );
}
