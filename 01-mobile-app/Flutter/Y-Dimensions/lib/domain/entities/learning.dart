// نماذج الخطة الدراسية التكيّفية —pure data، لا تعتمد على موقع الكورس.
import 'package:flutter/foundation.dart' show immutable;

enum StudySessionKind { lesson, review, exam, rest }

@immutable
class StudySession {
  const StudySession({
    required this.id,
    required this.title,
    required this.date,
    required this.minutes,
    this.kind = StudySessionKind.lesson,
  });

  final String id;
  final String title;
  /// yyyy-MM-dd، لتجنب مشاكل المنطقة الزمنية في الجدولة.
  final String date;
  final int minutes;
  final StudySessionKind kind;

  StudySession copyWith({String? date, int? minutes, StudySessionKind? kind}) =>
      StudySession(
        id: id,
        title: title,
        date: date ?? this.date,
        minutes: minutes ?? this.minutes,
        kind: kind ?? this.kind,
      );

  Map<String, Object?> toJson() => {
        'id': id,
        'title': title,
        'date': date,
        'minutes': minutes,
        'kind': kind.name,
      };

  factory StudySession.fromJson(Map<String, Object?> j) => StudySession(
        id: j['id'] as String? ?? '',
        title: j['title'] as String? ?? '',
        date: j['date'] as String? ?? '',
        minutes: (j['minutes'] as num?)?.toInt() ?? 0,
        kind: StudySessionKind.values.firstWhere(
          (value) => value.name == j['kind'],
          orElse: () => StudySessionKind.lesson,
        ),
      );
}

@immutable
class StudyPlan {
  const StudyPlan({required this.courseId, this.sessions = const []});
  final String courseId;
  final List<StudySession> sessions;

  StudyPlan copyWith({List<StudySession>? sessions}) =>
      StudyPlan(courseId: courseId, sessions: sessions ?? this.sessions);

  Map<String, Object?> toJson() => {
        'courseId': courseId,
        'sessions': sessions.map((session) => session.toJson()).toList(),
      };

  factory StudyPlan.fromJson(Map<String, Object?> j) => StudyPlan(
        courseId: j['courseId'] as String? ?? '',
        sessions: [
          for (final session in (j['sessions'] as List?) ?? const [])
            if (session is Map<String, Object?>) StudySession.fromJson(session),
        ],
      );
}
