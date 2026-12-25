import 'package:flutter_test/flutter_test.dart';
import 'package:yousuf_toolkit/domain/entities/learning.dart';
import 'package:yousuf_toolkit/domain/usecases/learning_plan_rules.dart';

void main() {
  const rules = StudyPlanRules();
  const plan = StudyPlan(
    courseId: 'c1',
    sessions: [
      StudySession(id: 'l1', title: 'Lesson 1', date: '2026-01-10', minutes: 30),
      StudySession(id: 'l2', title: 'Lesson 2', date: '2026-01-11', minutes: 30),
      StudySession(id: 'e1', title: 'Exam', date: '2026-01-12', minutes: 45, kind: StudySessionKind.exam),
    ],
  );

  test('one or two absent days shift the plan without review', () {
    final adapted = rules.reschedule(plan, absentFrom: '2026-01-10', absentDays: 2);
    expect(adapted.sessions.map((session) => session.date), ['2026-01-12', '2026-01-13', '2026-01-14']);
    expect(adapted.sessions.where((session) => session.kind == StudySessionKind.review), isEmpty);
  });

  test('long absence inserts mandatory review before resumed lesson', () {
    final adapted = rules.reschedule(plan, absentFrom: '2026-01-10', absentDays: 4);
    expect(adapted.sessions.first.kind, StudySessionKind.review);
    expect(adapted.sessions.first.date, '2026-01-14');
    expect(adapted.sessions[1].date, '2026-01-14');
    expect(adapted.sessions[1].id, 'l1');
  });

  test('zero absence leaves the plan untouched', () {
    expect(identical(rules.reschedule(plan, absentFrom: '2026-01-10', absentDays: 0), plan), isTrue);
  });
}
