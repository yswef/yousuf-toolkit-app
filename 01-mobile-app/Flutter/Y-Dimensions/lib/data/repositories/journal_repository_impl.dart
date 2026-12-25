// تنفيذ مستودع اليوميات: تخزين JSON ذرّي عبر JsonFileStore.
import '../../core/error/failure.dart';
import '../../domain/entities/journal.dart';
import '../../domain/repositories/journal_repository.dart';
import '../local/json_file_store.dart';

class JournalRepositoryImpl implements JournalRepository {
  JournalRepositoryImpl(this._store);
  final JsonFileStore _store;

  @override
  Future<Result<List<JournalEntry>>> load() async {
    try {
      final json = await _store.read();
      if (json == null) return const Ok([]);
      final list = json['entries'];
      if (list is! List) return const Ok([]);
      final out = <JournalEntry>[];
      for (final e in list) {
        if (e is! Map<String, Object?>) continue;
        try {
          out.add(JournalEntry.fromJson(e));
        } catch (_) {
          // عنصر تالف → تخطَّه
        }
      }
      return Ok(out);
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'journal_read_failed', code: e.toString()));
    }
  }

  @override
  Future<Result<void>> save(List<JournalEntry> entries) async {
    try {
      await _store.write({
        'entries': entries.map((e) => e.toJson()).toList(),
      });
      return const Ok(null);
    } catch (e) {
      return Err(Failure(FailureKind.storage, 'journal_write_failed', code: e.toString()));
    }
  }

  @override
  Future<Result<void>> add(JournalEntry entry) async {
    final current = await load();
    return current.when(
      ok: (list) => save([...list, entry]),
      err: Err.new,
    );
  }
}
