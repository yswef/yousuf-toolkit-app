// قواعد pure لقائمة الوسائط: البحث، الأحدث، والقادم للمفضلة.
import '../entities/media.dart';

class MediaRules {
  const MediaRules();

  List<MediaTitle> search(List<MediaTitle> titles, String query) {
    final needle = query.trim().toLowerCase();
    if (needle.isEmpty) return const [];
    return titles.where((title) {
      return title.title.toLowerCase().contains(needle) ||
          title.overview.toLowerCase().contains(needle);
    }).toList();
  }

  List<MediaTitle> latest(List<MediaTitle> titles) {
    final out = [...titles];
    out.sort((a, b) {
      final aDate = DateTime.tryParse(a.releaseDate);
      final bDate = DateTime.tryParse(b.releaseDate);
      if (aDate == null && bDate == null) return a.title.compareTo(b.title);
      if (aDate == null) return 1;
      if (bDate == null) return -1;
      final byDate = bDate.compareTo(aDate);
      return byDate != 0 ? byDate : a.title.compareTo(b.title);
    });
    return out;
  }

  List<MediaTitle> upcomingFavorites(
    List<MediaTitle> titles,
    Set<String> favoriteIds,
    DateTime from,
  ) {
    final out = titles.where((title) {
      if (!favoriteIds.contains(title.id.toString())) return false;
      final date = DateTime.tryParse(title.releaseDate);
      return date != null && !date.isBefore(from);
    }).toList();
    out.sort((a, b) => DateTime.parse(a.releaseDate).compareTo(DateTime.parse(b.releaseDate)));
    return out;
  }
}
