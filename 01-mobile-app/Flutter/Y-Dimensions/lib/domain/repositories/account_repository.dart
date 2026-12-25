// عقد مستودع مبدّل الحسابات (Domain). التنفيذ في طبقة Data.
import '../../core/error/failure.dart';
import '../entities/account.dart';
import '../usecases/account_switcher.dart';

abstract interface class AccountRepository {
  Future<Result<AccountSwitcher>> load();
  Future<Result<void>> save(AccountSwitcher switcher);
}
