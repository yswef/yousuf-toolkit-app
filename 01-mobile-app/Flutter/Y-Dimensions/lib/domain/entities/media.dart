// نماذج الأعمال الإعلامية وقواعد ترتيبها — pure data.
import 'package:flutter/foundation.dart' show immutable;

enum MediaKind { movie, series, anime }

@immutable
class MediaTitle {
  const MediaTitle({
    required this.id,
    required this.title,
    required this.kind,
    this.overview = '',
    this.releaseDate = '',
    this.posterUrl = '',
    this.rating = 0,
    this.source = 'tmdb',
  });

  final int id;
  final String title;
  final MediaKind kind;
  final String overview;
  /// yyyy-MM-dd كما يعيدها المصدر.
  final String releaseDate;
  final String posterUrl;
  final double rating;
  final String source;

  factory MediaTitle.fromTmdb(Map<String, Object?> json, MediaKind kind) {
    final poster = json['poster_path'] as String?;
    return MediaTitle(
      id: (json['id'] as num?)?.toInt() ?? 0,
      title: (json['title'] ?? json['name']) as String? ?? '',
      kind: kind,
      overview: json['overview'] as String? ?? '',
      releaseDate: (json['release_date'] ?? json['first_air_date']) as String? ?? '',
      posterUrl: poster == null || poster.isEmpty
          ? ''
          : 'https://image.tmdb.org/t/p/w500$poster',
      rating: (json['vote_average'] as num?)?.toDouble() ?? 0,
      source: 'tmdb',
    );
  }

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'kind': kind.name,
        'overview': overview,
        'releaseDate': releaseDate,
        'posterUrl': posterUrl,
        'rating': rating,
        'source': source,
      };

  factory MediaTitle.fromJson(Map<String, Object?> json) => MediaTitle(
        id: (json['id'] as num?)?.toInt() ?? 0,
        title: json['title'] as String? ?? '',
        kind: MediaKind.values.firstWhere(
          (value) => value.name == json['kind'],
          orElse: () => MediaKind.movie,
        ),
        overview: json['overview'] as String? ?? '',
        releaseDate: json['releaseDate'] as String? ?? '',
        posterUrl: json['posterUrl'] as String? ?? '',
        rating: (json['rating'] as num?)?.toDouble() ?? 0,
        source: json['source'] as String? ?? 'tmdb',
      );
}
