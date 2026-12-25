import 'dart:convert';
import 'dart:io';

import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/data/local/json_file_store.dart';
import 'package:yousuf_toolkit/data/repositories/journal_repository_impl.dart';
import 'package:yousuf_toolkit/domain/entities/journal.dart';
import 'package:yousuf_toolkit/domain/services/my_diary_importer.dart';

void main() {
  const importer = MyDiaryImporter();

  test('parses an array of diary entries (snake_case tolerated)', () {
    final json = jsonEncode([
      {
        'id': 1,
        'title': 'يومي',
        'body': 'نص',
        'created_at': 1700000000000,
        'mood': 'happy',
        'tags': ['a', 'b'],
      },
      {'id': 2, 'title': '', 'body': 'بلا عنوان'}, // يجب تخطّيه
    ]);
    final entries = importer.parse(json);
    expect(entries, hasLength(1));
    expect(entries.first.id, 1);
    expect(entries.first.mood, 'happy');
    expect(entries.first.tags, ['a', 'b']);
    expect(entries.first.createdAt, 1700000000000);
  });

  test('parses an object with an entries key', () {
    final json = jsonEncode({
      'entries': [
        {'id': 5, 'title': 'x', 'body': 'y'}
      ]
    });
    expect(importer.parse(json).single.id, 5);
  });

  test('returns empty list for invalid input', () {
    expect(importer.parse('not json'), isEmpty);
    expect(importer.parse(''), isEmpty);
  });

  test('repository round-trips through a temp file', () async {
    final dir = await Directory.systemTemp.createTemp('journal');
    final repo = JournalRepositoryImpl(JsonFileStore(File('${dir.path}/j.json')));
    final empty = await repo.load();
    expect(empty, isA<Ok<List<JournalEntry>>>());
    expect((empty as Ok<List<JournalEntry>>).value, isEmpty);

    await repo.add(const JournalEntry(id: 1, title: 't', body: 'b', createdAt: 0));
    final loaded = await repo.load();
    expect(loaded, isA<Ok<List<JournalEntry>>>());
    expect((loaded as Ok<List<JournalEntry>>).value.single.title, 't');
  });
}
