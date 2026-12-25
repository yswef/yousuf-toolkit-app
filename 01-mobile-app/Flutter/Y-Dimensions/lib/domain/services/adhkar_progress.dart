// تقدّم قراءة الأذكار — عدّاد لكل ذكر + نسبة الإكمال. نقي بلا Flutter.
import '../entities/adhkar.dart';

class AdhkarProgress {
  const AdhkarProgress([this.counts = const {}]);
  final Map<String, int> counts; // dhikrId -> عدد ما حُفِظ فعلاً

  AdhkarProgress increment(String id, {int by = 1}) {
    final next = {...counts};
    next[id] = (next[id] ?? 0) + (by < 0 ? 0 : by);
    return AdhkarProgress(next);
  }

  int count(String id) => counts[id] ?? 0;

  /// اكتمل الذكر إن بلغ العدّاد عدد التكرارات المستهدفة.
  bool isComplete(Dhikr d) => count(d.id) >= d.repeat;

  /// نسبة الإكمال [0..1].
  double ratio(Dhikr d) => d.repeat <= 0 ? 1.0 : (count(d.id) / d.repeat).clamp(0.0, 1.0);

  /// عدد الأذكار المكتملة من مجموعة محدّدة.
  int completedCount(List<Dhikr> dhikr) =>
      dhikr.where((d) => isComplete(d)).length;
}
