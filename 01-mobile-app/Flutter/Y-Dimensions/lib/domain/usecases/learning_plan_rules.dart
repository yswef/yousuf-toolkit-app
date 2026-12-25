// إعادة حساب الخطة عند الغياب: إزاحة الأيام، ومراجعة إجبارية للغياب الطويل.
import '../entities/learning.dart';

class StudyPlanRules {
  const StudyPlanRules();

  StudyPlan reschedule(
    StudyPlan plan, {
    required String absentFrom,
    required int absentDays,
    int reviewMinutes = 30,
  }) {
    if (absentDays <= 0) return plan;
    final start = _date(absentFrom);
    final resume = start.add(Duration(days: absentDays));
    final shifted = [
      for (final session in plan.sessions)
        if (!_date(session.date).isBefore(start))
          session.copyWith(date: _key(_date(session.date).add(Duration(days: absentDays))))
        else
          session,
    ];
    final sessions = [...shifted];
    if (absentDays >= 3 && reviewMinutes > 0) {
      sessions.add(
        StudySession(
          id: 'review-$absentFrom-$absentDays',
          title: 'مراجعة إجبارية',
          date: _key(resume),
          minutes: reviewMinutes,
          kind: StudySessionKind.review,
        ),
      );
    }
    sessions.sort((a, b) {
      final byDate = _date(a.date).compareTo(_date(b.date));
      if (byDate != 0) return byDate;
      if (a.kind == StudySessionKind.review && b.kind != StudySessionKind.review) {
        return -1;
      }
      if (a.kind != StudySessionKind.review && b.kind == StudySessionKind.review) {
        return 1;
      }
      return 0;
    });
    return plan.copyWith(sessions: sessions);
  }

  DateTime _date(String key) => DateTime.parse(key);

  String _key(DateTime value) =>
      '${value.year.toString().padLeft(4, '0')}-'
      '${value.month.toString().padLeft(2, '0')}-'
      '${value.day.toString().padLeft(2, '0')}';
}
