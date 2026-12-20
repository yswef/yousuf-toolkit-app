import '../../core/error/failure.dart';
import '../../domain/entities/life_state.dart';
import '../../domain/repositories/life_repository.dart';
import '../local/json_file_store.dart';
import '../local/life_state_codec.dart';

class LifeRepositoryImpl implements LifeRepository {
  LifeRepositoryImpl(this._store);
  final JsonFileStore _store;

  @override
  Future<Result<LifeState>> load() async {
    try {
      final json = await _store.read();
      return Ok(json == null ? const LifeState() : decodeLifeState(json));
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'storage_read_failed', code: e.toString()));
    }
  }

  @override
  Future<Result<void>> save(LifeState state) async {
    try {
      await _store.write(encodeLifeState(state));
      return const Ok(null);
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'storage_write_failed', code: e.toString()));
    }
  }
}
