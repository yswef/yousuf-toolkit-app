// عقد مستودع اليوميات (Domain). التنفيذ في طبقة Data.
import '../../core/error/failure.dart';
import '../entities/journal.dart';

abstract interface class JournalRepository {
  Future<Result<List<JournalEntry>>> load();
  Future<Result<void>> save(List<JournalEntry> entries);
  Future<Result<void>> add(JournalEntry entry);
}
