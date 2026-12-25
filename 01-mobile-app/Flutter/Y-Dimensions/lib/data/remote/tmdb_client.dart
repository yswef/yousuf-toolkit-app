// عميل TMDB باللغة العربية. النقل قابل للحقن في الاختبارات بلا شبكة.
import 'package:dio/dio.dart';

import '../../core/error/failure.dart';
import '../../domain/entities/media.dart';

typedef TmdbTransport = Future<Map<String, Object?>> Function(
  String path,
  Map<String, Object?> queryParameters,
);

abstract interface class MediaGateway {
  Future<Result<List<MediaTitle>>> search(
    String query, {
    MediaKind kind = MediaKind.movie,
  });
  Future<Result<List<MediaTitle>>> latest({MediaKind kind = MediaKind.movie});
}

class TmdbMediaClient implements MediaGateway {
  TmdbMediaClient({
    required this.apiKey,
    Dio? dio,
    TmdbTransport? transport,
  })  : _dio = dio ??
            Dio(BaseOptions(
              connectTimeout: const Duration(seconds: 8),
              receiveTimeout: const Duration(seconds: 15),
              validateStatus: (_) => true,
            )),
        _transport = transport;

  final String apiKey;
  final Dio _dio;
  final TmdbTransport? _transport;

  @override
  Future<Result<List<MediaTitle>>> search(
    String query, {
    MediaKind kind = MediaKind.movie,
  }) async {
    if (query.trim().isEmpty) return const Ok([]);
    final path = switch (kind) {
      MediaKind.movie => '/search/movie',
      MediaKind.series => '/search/tv',
      MediaKind.anime => '/search/multi',
    };
    return _list(path, {
      'query': query.trim(),
      if (kind == MediaKind.anime) 'include_adult': false,
    }, kind);
  }

  @override
  Future<Result<List<MediaTitle>>> latest({MediaKind kind = MediaKind.movie}) async {
    final path = switch (kind) {
      MediaKind.movie => '/discover/movie',
      MediaKind.series || MediaKind.anime => '/discover/tv',
    };
    return _list(path, {
      'sort_by': kind == MediaKind.movie
          ? 'primary_release_date.desc'
          : 'first_air_date.desc',
      if (kind == MediaKind.anime) 'with_original_language': 'ja',
    }, kind);
  }

  Future<Result<List<MediaTitle>>> _list(
    String path,
    Map<String, Object?> query,
    MediaKind kind,
  ) async {
    if (apiKey.trim().isEmpty) {
      return const Err(Failure(FailureKind.rule, 'tmdb_api_key_required'));
    }
    try {
      final response = await _request(path, {
        ...query,
        'api_key': apiKey,
        'language': 'ar',
      });
      final results = response['results'];
      if (results is! List) {
        return const Err(Failure(FailureKind.server, 'tmdb_bad_response'));
      }
      final titles = [
        for (final item in results)
          if (item is Map<String, Object?>)
            MediaTitle.fromTmdb(item, kind),
      ];
      return Ok(titles);
    } on DioException catch (error) {
      return Err(_mapDio(error));
    } catch (_) {
      return const Err(Failure(FailureKind.server, 'tmdb_bad_response'));
    }
  }

  Future<Map<String, Object?>> _request(
    String path,
    Map<String, Object?> query,
  ) async {
    final transport = _transport;
    if (transport != null) return transport(path, query);
    final response = await _dio.get<Object?>(
      'https://api.themoviedb.org/3$path',
      queryParameters: query,
    );
    final data = response.data;
    if (data is! Map<String, Object?>) {
      throw const Failure(FailureKind.server, 'tmdb_bad_response');
    }
    if (response.statusCode == null ||
        response.statusCode! < 200 ||
        response.statusCode! >= 300) {
      throw Failure(FailureKind.server, 'tmdb_http_error', code: '${response.statusCode}');
    }
    return data;
  }

  Failure _mapDio(DioException error) => switch (error.type) {
        DioExceptionType.connectionTimeout ||
        DioExceptionType.receiveTimeout ||
        DioExceptionType.sendTimeout =>
          const Failure(FailureKind.timeout, 'timeout'),
        DioExceptionType.connectionError => const Failure(FailureKind.offline, 'offline'),
        _ => const Failure(FailureKind.server, 'tmdb_http_error'),
      };
}
