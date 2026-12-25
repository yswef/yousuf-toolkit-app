// مبدّل الحسابات (AccountSwitcher) — منطق خالص بلا واجهة، مكافئ لـ switchAccount.
// يحفظ قائمة حسابات ويبقي معرّف الحساب النشط؛ طبقة Data تدوّمه.
import '../../core/error/failure.dart';
import '../entities/account.dart';

class AccountSwitcher {
  const AccountSwitcher({
    required this.accounts,
    required this.activeId,
  });

  final List<Account> accounts;
  final String activeId;

  Account? get active =>
      accounts.where((a) => a.id == activeId).firstOrNull;

  /// يبدّل إلى حساب موجود. يفشل إن لم يوجد المعرّف.
  Result<AccountSwitcher> switchTo(String id) {
    if (!accounts.any((a) => a.id == id)) {
      return const Err(Failure(FailureKind.rule, 'account_not_found'));
    }
    return Ok(AccountSwitcher(accounts: accounts, activeId: id));
  }

  /// يضيف حساباً ويجعله النشط.
  Result<AccountSwitcher> addAccount(Account account) {
    if (accounts.any((a) => a.id == account.id)) {
      return const Err(Failure(FailureKind.rule, 'account_exists'));
    }
    return Ok(AccountSwitcher(
      accounts: [...accounts, account],
      activeId: account.id,
    ));
  }

  /// يحدّث رمز حساب نشط (مثل بعد التجديد).
  Result<AccountSwitcher> updateToken(String id, String token) {
    if (!accounts.any((a) => a.id == id)) {
      return const Err(Failure(FailureKind.rule, 'account_not_found'));
    }
    return Ok(AccountSwitcher(
      accounts: [
        for (final a in accounts) a.id == id ? a.copyWith(token: token) : a,
      ],
      activeId: activeId,
    ));
  }

  /// يحذف حساباً. يمنع حذف آخر حساب متبقٍّ (تجنّب جلسة فارغة).
  Result<AccountSwitcher> removeAccount(String id) {
    if (accounts.length <= 1) {
      return const Err(Failure(FailureKind.rule, 'account_last'));
    }
    if (!accounts.any((a) => a.id == id)) {
      return const Err(Failure(FailureKind.rule, 'account_not_found'));
    }
    final next = accounts.where((a) => a.id != id).toList();
    final newActive = activeId == id ? next.first.id : activeId;
    return Ok(AccountSwitcher(accounts: next, activeId: newActive));
  }

  Map<String, Object?> toJson() => {
        'accounts': accounts.map((a) => a.toJson()).toList(),
        'activeId': activeId,
      };

  factory AccountSwitcher.fromJson(Map<String, Object?> j) {
    final list = (j['accounts'] as List?) ?? const [];
    final accounts = [
      for (final e in list)
        if (e is Map<String, Object?>) Account.fromJson(e)
    ];
    final activeId = j['activeId'] as String? ?? accounts.firstOrNull?.id ?? '';
    return AccountSwitcher(
      accounts: accounts,
      activeId: accounts.any((a) => a.id == activeId)
          ? activeId
          : (accounts.firstOrNull?.id ?? ''),
    );
  }
}
