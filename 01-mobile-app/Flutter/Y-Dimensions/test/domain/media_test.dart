import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/core/error/failure.dart';
import 'package:yousuf_toolkit/data/remote/tmdb_client.dart';
import 'package:yousuf_toolkit/domain/entities/media.dart';
import 'package:yousuf_toolkit/domain/usecases/media_rules.dart';

void main() {
  const rules = MediaRules();
  const titles = [
    MediaTitle(id: 1, title: 'قديمة', kind: MediaKind.movie, releaseDate: '2024-01-01'),
    MediaTitle(id: 2, title: 'جديد', kind: MediaKind.series, releaseDate: '2026-01-01'),
    MediaTitle(id: 3, title: 'قصة عربية', kind: MediaKind.anime, overview: 'مغامرة', releaseDate: '2027-01-01'),
  ];

  test('latest sorts by release date and search matches Arabic overview', () {
    expect(rules.latest(titles).first.id, 3);
    expect(rules.search(titles, 'مغامرة').single.id, 3);
    expect(rules.search(titles, '  '), isEmpty);
  });

  test('upcomingFavorites filters and sorts ascending', () {
    final result = rules.upcomingFavorites(titles, const {'2', '3'}, DateTime(2026, 1, 1));
    expect(result.map((title) => title.id), [2, 3]);
  });

  test('TMDB mapper keeps Arabic overview and builds poster URL', () {
    final title = MediaTitle.fromTmdb({
      'id': 7,
      'name': 'مسلسل',
      'overview': 'ملخص عربي',
      'first_air_date': '2026-02-01',
      'poster_path': '/poster.jpg',
      'vote_average': 8.5,
    }, MediaKind.series);
    expect(title.overview, 'ملخص عربي');
    expect(title.posterUrl, 'https://image.tmdb.org/t/p/w500/poster.jpg');
    expect(title.releaseDate, '2026-02-01');
  });

  test('TMDB client requests Arabic and parses results through injected transport', () async {
    late String requestedPath;
    late Map<String, Object?> requestedQuery;
    final client = TmdbMediaClient(
      apiKey: 'secret',
      transport: (path, query) async {
        requestedPath = path;
        requestedQuery = query;
        return {
          'results': [
            {'id': 9, 'title': 'فيلم', 'overview': 'عربي', 'release_date': '2026-01-01'},
          ],
        };
      },
    );
    final result = await client.search('فيلم');
    expect(result, isA<Ok<List<MediaTitle>>>());
    expect((result as Ok<List<MediaTitle>>).value.single.overview, 'عربي');
    expect(requestedPath, '/search/movie');
    expect(requestedQuery['language'], 'ar');
    expect(requestedQuery['api_key'], 'secret');
  });

  test('TMDB client requires an API key', () async {
    final client = TmdbMediaClient(
      apiKey: '',
      transport: (path, query) async => <String, Object?>{},
    );
    expect(await client.latest(), isA<Err<List<MediaTitle>>>());
  });
}
