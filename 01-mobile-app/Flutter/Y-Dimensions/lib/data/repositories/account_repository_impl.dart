// تنفيذ مستودع مبدّل الحسابات: تخزين JSON ذرّي عبر JsonFileStore.
import '../../core/error/failure.dart';
import '../../domain/entities/account.dart';
import '../../domain/repositories/account_repository.dart';
import '../../domain/usecases/account_switcher.dart';
import '../local/json_file_store.dart';

class AccountRepositoryImpl implements AccountRepository {
  AccountRepositoryImpl(this._store);
  final JsonFileStore _store;

  @override
  Future<Result<AccountSwitcher>> load() async {
    try {
      final json = await _store.read();
      if (json == null) {
        return Ok(AccountSwitcher(accounts: const [], activeId: ''));
      }
      return Ok(AccountSwitcher.fromJson(json));
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'account_read_failed', code: e.toString()));
    }
  }

  @override
  Future<Result<void>> save(AccountSwitcher switcher) async {
    try {
      await _store.write(switcher.toJson());
      return const Ok(null);
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'account_write_failed', code: e.toString()));
    }
  }
}
