// يستمع لأي فشل (قاعدة عمل/تخزين/شبكة) ويعرضه كـ SnackBar موحّد مترجَم.
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

import '../../core/l10n/strings.dart';
import '../providers.dart';

class FailureListener extends ConsumerWidget {
  const FailureListener({super.key, required this.child});
  final Widget child;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    ref.listen(lastFailureProvider, (_, f) {
      if (f == null) return;
      final strings = Strings(ref.read(langProvider));
      final text = strings.t(f.message);
      final messenger = ScaffoldMessenger.maybeOf(context);
      messenger
        ?..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(content: Text(text)));
      // نمسح الفشل بعد عرضه كي لا يتكرر.
      Future.microtask(() => ref.read(lastFailureProvider.notifier).state = null);
    });
    return child;
  }
}
